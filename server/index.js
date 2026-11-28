// @ts-check
import express from 'express';
import Parser from 'rss-parser';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const parser = new Parser();

/* ═══════════════════════════════════════════════════════════════
   LOCATIONS: 5 Factory Sites + 36 Indian States / UTs
   ═══════════════════════════════════════════════════════════════ */
const LOCATIONS = [
  // Factory locations
  { name: 'Chennai Factory',  lat: 13.0827, lon: 80.2707, type: 'factory' },
  { name: 'Paradip Port',     lat: 20.3165, lon: 86.6114, type: 'factory' },
  { name: 'Cuttack Plant',    lat: 20.4625, lon: 85.8830, type: 'factory' },
  { name: 'Haldia Terminal',  lat: 22.0629, lon: 88.0772, type: 'factory' },
  { name: 'Mumbai Port',      lat: 18.9438, lon: 72.8354, type: 'factory' },
  // 28 States
  { name: 'Andhra Pradesh',      lat: 15.9129, lon: 79.7400, type: 'state' },
  { name: 'Arunachal Pradesh',   lat: 28.2180, lon: 94.7278, type: 'state' },
  { name: 'Assam',               lat: 26.2006, lon: 92.9376, type: 'state' },
  { name: 'Bihar',               lat: 25.0961, lon: 85.3131, type: 'state' },
  { name: 'Chhattisgarh',        lat: 21.2787, lon: 81.8661, type: 'state' },
  { name: 'Goa',                 lat: 15.2993, lon: 74.1240, type: 'state' },
  { name: 'Gujarat',             lat: 22.2587, lon: 71.1924, type: 'state' },
  { name: 'Haryana',             lat: 29.0588, lon: 76.0856, type: 'state' },
  { name: 'Himachal Pradesh',    lat: 31.1048, lon: 77.1734, type: 'state' },
  { name: 'Jharkhand',           lat: 23.6102, lon: 85.2799, type: 'state' },
  { name: 'Karnataka',           lat: 15.3173, lon: 75.7139, type: 'state' },
  { name: 'Kerala',              lat: 10.8505, lon: 76.2711, type: 'state' },
  { name: 'Madhya Pradesh',      lat: 22.9734, lon: 78.6569, type: 'state' },
  { name: 'Maharashtra',         lat: 19.7515, lon: 75.7139, type: 'state' },
  { name: 'Manipur',             lat: 24.6637, lon: 93.9063, type: 'state' },
  { name: 'Meghalaya',           lat: 25.4670, lon: 91.3662, type: 'state' },
  { name: 'Mizoram',             lat: 23.1645, lon: 92.9376, type: 'state' },
  { name: 'Nagaland',            lat: 26.1584, lon: 94.5624, type: 'state' },
  { name: 'Odisha',              lat: 20.9517, lon: 85.0985, type: 'state' },
  { name: 'Punjab',              lat: 31.1471, lon: 75.3412, type: 'state' },
  { name: 'Rajasthan',           lat: 27.0238, lon: 74.2179, type: 'state' },
  { name: 'Sikkim',              lat: 27.5330, lon: 88.5122, type: 'state' },
  { name: 'Tamil Nadu',          lat: 11.1271, lon: 78.6569, type: 'state' },
  { name: 'Telangana',           lat: 18.1124, lon: 79.0193, type: 'state' },
  { name: 'Tripura',             lat: 23.9408, lon: 91.9882, type: 'state' },
  { name: 'Uttar Pradesh',       lat: 26.8467, lon: 80.9462, type: 'state' },
  { name: 'Uttarakhand',         lat: 30.0668, lon: 79.0193, type: 'state' },
  { name: 'West Bengal',         lat: 22.9868, lon: 87.8550, type: 'state' },
  // 8 Union Territories
  { name: 'Delhi',                   lat: 28.7041, lon: 77.1025, type: 'ut' },
  { name: 'Chandigarh',              lat: 30.7333, lon: 76.7794, type: 'ut' },
  { name: 'Puducherry',              lat: 11.9416, lon: 79.8083, type: 'ut' },
  { name: 'Jammu & Kashmir',         lat: 33.7782, lon: 76.5762, type: 'ut' },
  { name: 'Ladakh',                  lat: 34.1526, lon: 77.5771, type: 'ut' },
  { name: 'Andaman & Nicobar',       lat: 11.7401, lon: 92.6586, type: 'ut' },
  { name: 'Lakshadweep',             lat: 10.5667, lon: 72.6417, type: 'ut' },
  { name: 'Dadra & Nagar Haveli',    lat: 20.1809, lon: 73.0169, type: 'ut' },
];

/* ═══════════════════════════════════════════════════════════════
   Disruption thresholds
   ═══════════════════════════════════════════════════════════════ */
const THRESHOLDS = {
  heavyRain: 65,
  highWind: 40,
  extremeHeat: 42,
  extremeCold: 3,
  thunderstormCodes: [95, 96, 99],
  fogCodes: [45, 48],
};

function wmoDescription(code) {
  if (code === 0) return 'Clear Sky';
  if (code <= 3)  return 'Partly Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain Showers';
  if (code <= 86) return 'Snow Showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

function checkDisruptions(cur) {
  const flags = [];
  if (cur.precipitation >= THRESHOLDS.heavyRain)        flags.push('Heavy Rain');
  if (cur.windSpeed >= THRESHOLDS.highWind)              flags.push('High Wind');
  if (cur.temperature >= THRESHOLDS.extremeHeat)         flags.push('Extreme Heat');
  if (cur.temperature <= THRESHOLDS.extremeCold)         flags.push('Extreme Cold');
  if (THRESHOLDS.thunderstormCodes.includes(cur.weatherCode)) flags.push('Thunderstorm');
  if (THRESHOLDS.fogCodes.includes(cur.weatherCode))          flags.push('Dense Fog');
  return flags;
}

/* ═══════════════════════════════════════════════════════════════
   Cache layer with file persistence
   ═══════════════════════════════════════════════════════════════ */
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

let weatherCache = { data: null, ts: 0 };
const detailCache = new Map();
let newsCache    = { data: null, ts: 0 };
let lastNewsForce = 0;

const WEATHER_TTL  = 15 * 60_000;
const DETAIL_TTL   = 10 * 60_000;
const NEWS_TTL     =  3 * 60_000;
const FORCE_COOLDOWN = 20_000;

function persist(file, obj) {
  try { fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(obj)); } catch {}
}
function loadPersisted(file) {
  try {
    const p = path.join(DATA_DIR, file);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {}
  return null;
}

// Restore on boot
const wSaved = loadPersisted('weather-cache.json');
if (wSaved) weatherCache = { data: wSaved.data, ts: wSaved.ts || 0 };
const nSaved = loadPersisted('news-cache.json');
if (nSaved) newsCache = { data: nSaved.data, ts: nSaved.ts || 0 };

/* ═══════════════════════════════════════════════════════════════
   WEATHER ENDPOINTS
   ═══════════════════════════════════════════════════════════════ */

function parseOMResult(r, loc) {
  const cur = {
    temperature:   Math.round(r.current?.temperature_2m ?? 0),
    humidity:      Math.round(r.current?.relative_humidity_2m ?? 0),
    precipitation: r.current?.precipitation ?? 0,
    windSpeed:     Math.round(r.current?.wind_speed_10m ?? 0),
    weatherCode:   r.current?.weather_code ?? 0,
    description:   wmoDescription(r.current?.weather_code ?? 0),
    time:          r.current?.time ?? null,
  };
  const daily = (r.daily?.time || []).map((t, j) => ({
    date: t,
    day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(t).getDay()],
    weatherCode: r.daily.weather_code[j],
    tempMax: Math.round(r.daily.temperature_2m_max[j]),
    tempMin: Math.round(r.daily.temperature_2m_min[j]),
  }));
  const disruptions = checkDisruptions(cur);
  return { name: loc.name, type: loc.type, lat: loc.lat, lon: loc.lon, current: cur, daily, disruptions, hasDisruption: disruptions.length > 0 };
}

// GET /api/weather/overview
app.get('/api/weather/overview', async (_req, res) => {
  const now = Date.now();
  if (weatherCache.data && (now - weatherCache.ts) < WEATHER_TTL) {
    return res.json({ ...weatherCache.data, cached: true, fetchedAt: new Date(weatherCache.ts).toISOString() });
  }
  try {
    const lats = LOCATIONS.map(l => l.lat).join(',');
    const lons = LOCATIONS.map(l => l.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Open-Meteo ${resp.status}`);
    const raw = await resp.json();
    const results = Array.isArray(raw) ? raw : [raw];
    const locations = results.map((r, i) => parseOMResult(r, LOCATIONS[i]));

    const disruptionCount = locations.filter(l => l.hasDisruption).length;
    const parts = [];
    const hr = locations.filter(l => l.disruptions.includes('Heavy Rain'));
    const hw = locations.filter(l => l.disruptions.includes('High Wind'));
    const eh = locations.filter(l => l.disruptions.includes('Extreme Heat'));
    if (hr.length) parts.push(`${hr.length} location(s) with heavy rain`);
    if (hw.length) parts.push(`${hw.length} location(s) with high wind`);
    if (eh.length) parts.push(`${eh.length} location(s) with extreme heat`);

    const payload = {
      locations,
      totalLocations: locations.length,
      disruptionCount,
      disruptionSummary: parts.join(', ') || 'No active disruptions',
      fetchedAt: new Date().toISOString(),
      source: 'Open-Meteo.com',
    };
    weatherCache = { data: payload, ts: now };
    persist('weather-cache.json', weatherCache);
    return res.json(payload);
  } catch (err) {
    console.error('[Weather Overview]', err.message);
    if (weatherCache.data) return res.json({ ...weatherCache.data, stale: true, error: err.message, fetchedAt: new Date(weatherCache.ts).toISOString() });
    return res.status(502).json({ error: err.message });
  }
});

// GET /api/weather/detail?name=X
app.get('/api/weather/detail', async (req, res) => {
  const name = req.query.name;
  if (!name) return res.status(400).json({ error: 'Missing ?name=' });
  const loc = LOCATIONS.find(l => l.name.toLowerCase() === String(name).toLowerCase());
  if (!loc) return res.status(404).json({ error: `"${name}" not found` });

  const now = Date.now();
  const cached = detailCache.get(loc.name);
  if (cached && (now - cached.ts) < DETAIL_TTL) return res.json({ ...cached.data, cached: true });

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7&past_days=30`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Open-Meteo ${resp.status}`);
    const r = await resp.json();
    const parsed = parseOMResult(r, loc);

    const temps = parsed.daily.map(d => (d.tempMax + d.tempMin) / 2);
    const half = Math.floor(temps.length / 2);
    const avg1 = temps.slice(0, half).reduce((a, b) => a + b, 0) / (half || 1);
    const avg2 = temps.slice(half).reduce((a, b) => a + b, 0) / ((temps.length - half) || 1);
    const trend30 = avg2 > avg1 + 0.5 ? 'Warming' : avg2 < avg1 - 0.5 ? 'Cooling' : 'Stable';

    const payload = {
      ...parsed,
      forecast: parsed.daily.slice(-7),
      history: parsed.daily.slice(0, -7),
      trend30,
      fetchedAt: new Date().toISOString(),
      source: 'Open-Meteo.com',
    };
    detailCache.set(loc.name, { data: payload, ts: now });
    return res.json(payload);
  } catch (err) {
    console.error(`[Weather Detail] ${loc.name}:`, err.message);
    if (cached?.data) return res.json({ ...cached.data, stale: true, error: err.message });
    return res.status(502).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════
   NEWS ENDPOINT – Google News RSS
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
  if (force && (now - lastNewsForce) < FORCE_COOLDOWN) {
    return res.json({ ...(newsCache.data || { articles: [] }), rateLimited: true, message: 'Wait before forcing another refresh' });
  }
  if (force) lastNewsForce = now;
  if (!force && newsCache.data && (now - newsCache.ts) < NEWS_TTL) {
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
    persist('news-cache.json', newsCache);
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

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok', uptime: process.uptime(),
    weather: { lastFetch: weatherCache.ts ? new Date(weatherCache.ts).toISOString() : null, cached: !!weatherCache.data },
    news:    { lastFetch: newsCache.ts ? new Date(newsCache.ts).toISOString() : null, cached: !!newsCache.data },
  });
});

app.listen(PORT, () => {
  console.log(`[ClearView API] http://localhost:${PORT}`);
  console.log(`[ClearView API] /api/weather/overview  /api/weather/detail  /api/news  /api/health`);
});
