// @ts-check
import express from 'express';
import Parser from 'rss-parser';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FACTORIES, STATES, UNION_TERRITORIES, ALL_CONFIG_LOCATIONS, LOCATIONS_BY_ID, STATES_AND_UTS_BY_SLUG } from './config/locations.js';
import { WEATHER_THRESHOLDS, wmoDescription, checkDisruptions } from './config/weatherThresholds.js';
import { INTERVALS } from './config/intervals.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const parser = new Parser();

/* ═══════════════════════════════════════════════════════════════
   DATA / CACHE DIRECTORIES & DISTRICTS IN-MEMORY STORE
   ═══════════════════════════════════════════════════════════════ */
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Load data/districts.json into memory
const DISTRICTS_FILE = path.join(ROOT_DIR, 'data', 'districts.json');
/** @type {{ source?: string, generatedAt?: string, states: Record<string, { name: string, districts: Array<{ id: string, name: string, lat: number, lon: number, coordSource: string }> }> }} */
let districtsData = { states: {} };
if (fs.existsSync(DISTRICTS_FILE)) {
  try {
    districtsData = JSON.parse(fs.readFileSync(DISTRICTS_FILE, 'utf-8'));
    console.log(`[ClearView Server] Loaded districts for ${Object.keys(districtsData.states || {}).length} states/UTs`);
  } catch (err) {
    console.error('[ClearView Server] Error reading districts.json:', err.message);
  }
}

/* ═══════════════════════════════════════════════════════════════
   CACHE & RATE LIMITING STATE
   ═══════════════════════════════════════════════════════════════ */
/** @type {Map<string, { data: any, ts: number }>} */
const detailCache = new Map();
let alertsCache = { data: null, ts: 0 };
let newsCache = { data: null, ts: 0 };
let lastNewsForce = 0;

// Upstream call stats & rate limiting (20 calls per minute sliding window)
const stats = {
  weatherCacheHits: 0,
  weatherCacheMisses: 0,
  weatherUpstreamCalls: 0,
};
/** @type {number[]} */
let upstreamCallTimestamps = [];

function checkRateLimit() {
  const now = Date.now();
  upstreamCallTimestamps = upstreamCallTimestamps.filter(t => now - t < 60_000);
  return upstreamCallTimestamps.length < INTERVALS.MAX_UPSTREAM_CALLS_PER_MINUTE;
}

function recordUpstreamCall() {
  upstreamCallTimestamps.push(Date.now());
  stats.weatherUpstreamCalls++;
}

/* ═══════════════════════════════════════════════════════════════
   PERSISTENCE HELPERS (LRU capped at CACHE_LRU_CAP entries)
   ═══════════════════════════════════════════════════════════════ */
const WEATHER_CACHE_FILE = path.join(DATA_DIR, 'weather-cache.json');
const NEWS_CACHE_FILE = path.join(DATA_DIR, 'news-cache.json');

function loadPersistedWeatherCache() {
  if (fs.existsSync(WEATHER_CACHE_FILE)) {
    try {
      const saved = JSON.parse(fs.readFileSync(WEATHER_CACHE_FILE, 'utf-8'));
      if (Array.isArray(saved)) {
        for (const entry of saved) {
          if (entry.id && entry.data) {
            detailCache.set(entry.id, { data: entry.data, ts: entry.ts || 0 });
          }
        }
      }
    } catch {}
  }
}

function persistWeatherCache() {
  try {
    const entries = [];
    for (const [id, val] of detailCache.entries()) {
      entries.push({ id, data: val.data, ts: val.ts });
    }
    // Cap at CACHE_LRU_CAP entries
    const capped = entries.slice(-INTERVALS.CACHE_LRU_CAP);
    fs.writeFileSync(WEATHER_CACHE_FILE, JSON.stringify(capped));
  } catch {}
}

loadPersistedWeatherCache();

if (fs.existsSync(NEWS_CACHE_FILE)) {
  try {
    const nSaved = JSON.parse(fs.readFileSync(NEWS_CACHE_FILE, 'utf-8'));
    if (nSaved) newsCache = { data: nSaved.data, ts: nSaved.ts || 0 };
  } catch {}
}

/* ═══════════════════════════════════════════════════════════════
   LOCATION RESOLUTION
   ═══════════════════════════════════════════════════════════════ */
/**
 * Resolves a locationId into coordinates, label, and type
 * @param {string} locationId
 * @returns {{ id: string, label: string, type: string, lat: number, lon: number, stateName?: string, districtName?: string } | null}
 */
function resolveLocation(locationId) {
  if (!locationId || typeof locationId !== 'string') return null;

  // 1. Direct factory / state / ut in config
  if (LOCATIONS_BY_ID.has(locationId)) {
    const loc = LOCATIONS_BY_ID.get(locationId);
    return {
      id: loc.id,
      label: loc.name,
      type: loc.type,
      lat: loc.lat,
      lon: loc.lon
    };
  }

  // 2. District format: district:{stateSlug}:{districtId}
  if (locationId.startsWith('district:')) {
    const parts = locationId.split(':');
    if (parts.length === 3) {
      const stateSlug = parts[1];
      let districtId = parts[2];

      // Handle common aliases/renamed districts
      if (stateSlug === 'maharashtra' && districtId === 'aurangabad') districtId = 'chhatrapati-sambhajinagar';
      if (stateSlug === 'maharashtra' && districtId === 'osmanabad') districtId = 'dharashiv';

      const stateObj = districtsData.states?.[stateSlug];
      if (stateObj) {
        const dist = (stateObj.districts || []).find(d => d.id === districtId);
        if (dist) {
          return {
            id: locationId,
            label: `${dist.name}, ${stateObj.name}`,
            type: 'district',
            lat: dist.lat,
            lon: dist.lon,
            stateName: stateObj.name,
            districtName: dist.name
          };
        }
      }
    }
  }

  return null;
}

/* ═══════════════════════════════════════════════════════════════
   OPEN-METEO DETAIL PARSER
   ═══════════════════════════════════════════════════════════════ */
function parseDetailResponse(r, resolvedLoc) {
  const cur = {
    temperature:   Math.round(r.current?.temperature_2m ?? 0),
    humidity:      Math.round(r.current?.relative_humidity_2m ?? 0),
    precipitation: r.current?.precipitation ?? 0,
    windSpeed:     Math.round(r.current?.wind_speed_10m ?? 0),
    weatherCode:   r.current?.weather_code ?? 0,
    description:   wmoDescription(r.current?.weather_code ?? 0),
    time:          r.current?.time ?? null, // Open-Meteo's own timestamp
  };

  const daily = (r.daily?.time || []).map((t, j) => ({
    date: t,
    day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(t).getDay()],
    weatherCode: r.daily.weather_code[j],
    tempMax: Math.round(r.daily.temperature_2m_max[j]),
    tempMin: Math.round(r.daily.temperature_2m_min[j]),
  }));

  const disruptions = checkDisruptions(cur);

  const temps = daily.map(d => (d.tempMax + d.tempMin) / 2);
  const half = Math.floor(temps.length / 2);
  const avg1 = temps.slice(0, half).reduce((a, b) => a + b, 0) / (half || 1);
  const avg2 = temps.slice(half).reduce((a, b) => a + b, 0) / ((temps.length - half) || 1);
  const trend30 = avg2 > avg1 + 0.5 ? 'Warming' : avg2 < avg1 - 0.5 ? 'Cooling' : 'Stable';

  return {
    id: resolvedLoc.id,
    label: resolvedLoc.label,
    type: resolvedLoc.type,
    lat: r.latitude ?? resolvedLoc.lat,
    lon: r.longitude ?? resolvedLoc.lon,
    current: cur,
    forecast: daily.slice(-7),
    history: daily.slice(0, -7),
    trend30,
    disruptions,
    hasDisruption: disruptions.length > 0,
    fetchedAt: cur.time ? new Date(cur.time).toISOString() : new Date().toISOString(),
    source: 'Open-Meteo.com',
  };
}

/* ═══════════════════════════════════════════════════════════════
   ENDPOINT 1: GET /api/districts?state={stateSlug}
   ═══════════════════════════════════════════════════════════════ */
app.get('/api/districts', (req, res) => {
  const stateSlug = req.query.state;
  if (!stateSlug || typeof stateSlug !== 'string') {
    return res.status(400).json({ error: 'Missing ?state= parameter' });
  }

  const stateObj = districtsData.states?.[stateSlug.toLowerCase()];
  if (!stateObj) {
    return res.status(404).json({ error: `State or UT "${stateSlug}" not found` });
  }

  const districts = (stateObj.districts || []).map(d => ({
    id: d.id,
    name: d.name
  }));

  return res.json({
    stateSlug: stateSlug.toLowerCase(),
    stateName: stateObj.name,
    count: districts.length,
    districts
  });
});

/* ═══════════════════════════════════════════════════════════════
   ENDPOINT 2: GET /api/weather/detail?id={locationId}
   ═══════════════════════════════════════════════════════════════ */
app.get('/api/weather/detail', async (req, res) => {
  const locationId = req.query.id;
  if (!locationId || typeof locationId !== 'string') {
    return res.status(400).json({ error: 'Missing ?id= parameter. Expected format: "state:odisha", "factory:chennai", or "district:odisha:khordha"' });
  }

  const resolved = resolveLocation(locationId);
  if (!resolved) {
    return res.status(400).json({ error: `Invalid or unknown location id: "${locationId}". Server does not accept arbitrary coordinates.` });
  }

  const now = Date.now();
  const cached = detailCache.get(resolved.id);

  if (cached && (now - cached.ts) < INTERVALS.WEATHER_DETAIL_MS) {
    stats.weatherCacheHits++;
    console.log(`[Weather Detail] Cache HIT for ${resolved.id} (${stats.weatherCacheHits} hits, ${stats.weatherCacheMisses} misses)`);
    return res.json({ ...cached.data, cached: true });
  }

  stats.weatherCacheMisses++;
  console.log(`[Weather Detail] Cache MISS for ${resolved.id} (${stats.weatherCacheHits} hits, ${stats.weatherCacheMisses} misses)`);

  // Quota protection: rate limit upstream calls
  if (!checkRateLimit()) {
    console.warn(`[Weather Detail] Upstream rate limit reached (20 calls/min). Serving cache if available.`);
    if (cached?.data) {
      return res.json({ ...cached.data, stale: true, error: 'Rate limit reached; displaying cached data.' });
    }
    return res.status(429).json({ error: 'Rate limit exceeded: maximum 20 upstream weather calls per minute. Please try again shortly.' });
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${resolved.lat}&longitude=${resolved.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=7&past_days=30`;

  let responseData = null;
  let fetchError = null;

  // Try fetch with 1 automatic retry after 3 seconds on failure
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      recordUpstreamCall();
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Open-Meteo HTTP ${resp.status}: ${resp.statusText}`);
      const raw = await resp.json();
      responseData = parseDetailResponse(raw, resolved);
      break;
    } catch (err) {
      fetchError = err;
      console.warn(`[Weather Detail] Attempt ${attempt} failed for ${resolved.id}: ${err.message}`);
      if (attempt === 1) {
        await new Promise(r => setTimeout(r, 3000)); // 3 second retry delay
      }
    }
  }

  if (responseData) {
    detailCache.set(resolved.id, { data: responseData, ts: now });
    persistWeatherCache();
    return res.json(responseData);
  }

  // Failure: serve stale if cached, otherwise 502
  if (cached?.data) {
    return res.json({ ...cached.data, stale: true, error: fetchError?.message || 'Upstream fetch failed.' });
  }

  return res.status(502).json({ error: `Weather service unavailable: ${fetchError?.message || 'Unknown error'}` });
});

/* ═══════════════════════════════════════════════════════════════
   ENDPOINT 3: GET /api/weather/alerts (Lazy multi-location check)
   ═══════════════════════════════════════════════════════════════ */
app.get('/api/weather/alerts', async (_req, res) => {
  if (!INTERVALS.ALERT_STRIP_ENABLED) {
    return res.json({ alertStripEnabled: false, disruptions: [], summary: 'Disruption alerts disabled' });
  }

  const now = Date.now();
  if (alertsCache.data && (now - alertsCache.ts) < INTERVALS.WEATHER_ALERTS_MS) {
    return res.json({ ...alertsCache.data, cached: true });
  }

  try {
    if (!checkRateLimit()) {
      if (alertsCache.data) return res.json({ ...alertsCache.data, stale: true });
      return res.status(429).json({ error: 'Upstream rate limit reached' });
    }

    recordUpstreamCall();
    const lats = ALL_CONFIG_LOCATIONS.map(l => l.lat).join(',');
    const lons = ALL_CONFIG_LOCATIONS.map(l => l.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FKolkata`;

    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Open-Meteo HTTP ${resp.status}`);
    const raw = await resp.json();
    const results = Array.isArray(raw) ? raw : [raw];

    const disruptions = [];
    results.forEach((r, i) => {
      const loc = ALL_CONFIG_LOCATIONS[i];
      const cur = {
        precipitation: r.current?.precipitation ?? 0,
        windSpeed: Math.round(r.current?.wind_speed_10m ?? 0),
        temperature: Math.round(r.current?.temperature_2m ?? 0),
        weatherCode: r.current?.weather_code ?? 0
      };
      const flags = checkDisruptions(cur);
      if (flags.length > 0) {
        disruptions.push({
          id: loc.id,
          name: loc.name,
          type: loc.type,
          flags
        });
      }
    });

    const parts = [];
    if (disruptions.length > 0) {
      parts.push(`${disruptions.length} location(s) flagged for potential operational disruption`);
    }

    const payload = {
      alertStripEnabled: true,
      disruptions, // Only flagged locations
      summary: parts.join(', ') || 'No active disruptions',
      fetchedAt: new Date().toISOString()
    };

    alertsCache = { data: payload, ts: now };
    return res.json(payload);
  } catch (err) {
    console.error('[Weather Alerts]', err.message);
    if (alertsCache.data) return res.json({ ...alertsCache.data, stale: true, error: err.message });
    return res.json({ alertStripEnabled: true, disruptions: [], summary: 'No active disruptions (offline)', stale: true });
  }
});

/* ═══════════════════════════════════════════════════════════════
   ENDPOINT 4: GET /api/news (Untouched Google News RSS)
   ═══════════════════════════════════════════════════════════════ */
async function fetchGoogleNews() {
  const queries = [
    'manufacturing India',
    'industrial production India',
    'supply chain India',
    'raw materials plastics polymer India',
  ];
  const all = [];
  const seen = new Set();

  for (const q of queries) {
    try {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:2d')}&hl=en-IN&gl=IN&ceid=IN:en`;
      const feed = await parser.parseURL(url);
      for (const item of (feed.items || [])) {
        const uid = item.link || item.guid || item.title;
        if (seen.has(uid)) continue;
        seen.add(uid);
        let title = item.title || '';
        let publisher = 'Google News';
        const dash = title.lastIndexOf(' - ');
        if (dash > 0) { publisher = title.slice(dash + 3).trim(); title = title.slice(0, dash).trim(); }
        all.push({
          id: `gn_${Buffer.from(uid).toString('base64url').slice(0, 20)}`,
          title, publisher, link: item.link || '',
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          source: 'Google News India',
          snippet: item.contentSnippet || item.content || '',
        });
      }
    } catch (e) { console.warn(`[News] query "${q}":`, e.message); }
  }
  all.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
  return all;
}

app.get('/api/news', async (req, res) => {
  const force = req.query.force === '1';
  const now = Date.now();
  if (force && (now - lastNewsForce) < INTERVALS.FORCE_COOLDOWN) {
    return res.json({ ...(newsCache.data || { articles: [] }), rateLimited: true, message: 'Wait before forcing another refresh' });
  }
  if (force) lastNewsForce = now;
  if (!force && newsCache.data && (now - newsCache.ts) < INTERVALS.NEWS_TTL) {
    return res.json({ ...newsCache.data, cached: true });
  }
  try {
    const articles = await fetchGoogleNews();
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      articles,
      stats: {
        totalArticles: articles.length,
        newToday: articles.filter(a => a.pubDate?.startsWith(today)).length,
        activeSources: 1, totalSources: 1,
        lastRefresh: new Date().toISOString(),
        sourceName: 'Google News India', sourceStatus: 'live',
      },
      fetchedAt: new Date().toISOString(),
    };
    newsCache = { data: payload, ts: now };
    fs.writeFileSync(NEWS_CACHE_FILE, JSON.stringify(newsCache));
    return res.json(payload);
  } catch (err) {
    console.error('[News]', err.message);
    if (newsCache.data) {
      return res.json({ ...newsCache.data, stale: true, error: err.message,
        stats: { ...(newsCache.data.stats || {}), sourceStatus: 'stale', lastRefresh: new Date(newsCache.ts).toISOString() } });
    }
    return res.status(502).json({ error: err.message, articles: [], stats: { totalArticles: 0, newToday: 0, activeSources: 0, totalSources: 1, sourceStatus: 'failed' } });
  }
});

/* ═══════════════════════════════════════════════════════════════
   ENDPOINT 5: GET /api/health
   ═══════════════════════════════════════════════════════════════ */
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    weatherStats: {
      cacheHits: stats.weatherCacheHits,
      cacheMisses: stats.weatherCacheMisses,
      upstreamCalls: stats.weatherUpstreamCalls,
      cachedLocationsCount: detailCache.size,
    },
    newsStats: {
      lastFetch: newsCache.ts ? new Date(newsCache.ts).toISOString() : null,
      cached: !!newsCache.data,
      totalArticles: newsCache.data?.articles?.length || 0
    }
  });
});

app.listen(PORT, () => {
  console.log(`[ClearView API] http://localhost:${PORT}`);
  console.log(`[ClearView API] Endpoints: /api/districts  /api/weather/detail  /api/weather/alerts  /api/news  /api/health`);
});
