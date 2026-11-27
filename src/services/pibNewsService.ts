/**
 * PIB (Press Information Bureau) RSS News Service
 * ─────────────────────────────────────────────────
 * Fetches, parses, filters, deduplicates and caches government business
 * announcements from the official PIB RSS feed.
 *
 * Official source: https://www.pib.gov.in/ViewRss.aspx
 *
 * Because the browser cannot fetch pib.gov.in directly (CORS), we route
 * through public CORS proxy services with automatic fallback.
 */

/* ───────────────── types ───────────────── */
export interface PIBNewsItem {
  id: string;               // deterministic hash of link+title
  title: string;
  summary: string;
  link: string;
  pubDate: string;          // ISO string
  displayDate: string;      // human-readable "Nov 27, 2026"
  category: string;         // classified category label
  categoryColor: string;    // hex colour for the pill
  isNew?: boolean;          // true when just fetched and not seen before
}

export interface PIBFetchResult {
  items: PIBNewsItem[];
  newCount: number;
  lastRefreshed: string;    // human-readable timestamp
  error?: string;
}

/* ───────────────── constants ───────────────── */
const PIB_RSS_URL = 'https://www.pib.gov.in/ViewRss.aspx';

// Multiple CORS proxies for resilience — try in order
const CORS_PROXIES = [
  (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
  (u: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`,
];

const STORAGE_KEY = 'clearview_pib_news';
const STORAGE_TS_KEY = 'clearview_pib_last_refresh';

/* ───────────────── manufacturing keyword filter ───────────────── */
const RELEVANT_KEYWORDS = [
  // Manufacturing & Industry
  'manufactur', 'industr', 'factory', 'production', 'make in india',
  'pli scheme', 'pli', 'atma nirbhar', 'self-relian',
  // Petroleum & Chemicals
  'petroleum', 'petrochemical', 'chemical', 'polymer', 'plastic',
  'hdpe', 'ldpe', 'polypropylene', 'polyethylene', 'naphtha',
  'crude oil', 'refiner', 'feedstock', 'fertilizer', 'fertiliser',
  // Trade & Commerce
  'export', 'import', 'tariff', 'customs duty', 'trade',
  'commerce', 'free trade', 'anti-dumping', 'subsid',
  // Logistics & Infrastructure
  'logistic', 'freight', 'corridor', 'port', 'shipping',
  'transport', 'infrastructure', 'highway', 'rail',
  'warehouse', 'supply chain', 'cold chain',
  // Energy & Power
  'energy', 'power', 'electricity', 'solar', 'renewable',
  'gas pipeline', 'natural gas', 'lng',
  // Policy & Finance
  'gst', 'tax', 'fiscal', 'budget', 'rbi', 'msme',
  'startup', 'investment', 'fdi', 'disinvestment',
  'procurement', 'tender', 'regulation', 'policy',
  // Mining & Materials
  'mining', 'steel', 'iron', 'aluminium', 'copper', 'zinc',
  'cement', 'textile', 'pharma', 'semiconductor',
];

/* ───────────────── category classification ───────────────── */
interface CategoryRule {
  keywords: string[];
  label: string;
  color: string;
}

const CATEGORY_RULES: CategoryRule[] = [
  { keywords: ['manufactur', 'factory', 'production', 'pli', 'make in india', 'atma nirbhar'], label: 'Manufacturing Policy', color: '#8B5CF6' },
  { keywords: ['petroleum', 'petrochemical', 'polymer', 'plastic', 'hdpe', 'ldpe', 'naphtha', 'crude oil', 'refiner', 'chemical', 'fertilizer', 'fertiliser'], label: 'Petrochemicals', color: '#F59E0B' },
  { keywords: ['logistic', 'freight', 'corridor', 'port', 'shipping', 'transport', 'highway', 'rail', 'warehouse', 'supply chain'], label: 'Logistics', color: '#3B82F6' },
  { keywords: ['export', 'import', 'tariff', 'customs duty', 'trade', 'commerce', 'anti-dumping', 'free trade'], label: 'Trade & Tariffs', color: '#EF4444' },
  { keywords: ['energy', 'power', 'electricity', 'solar', 'renewable', 'gas pipeline', 'lng'], label: 'Energy', color: '#22C55E' },
  { keywords: ['gst', 'tax', 'fiscal', 'budget', 'rbi', 'msme', 'startup', 'investment', 'fdi', 'procurement'], label: 'Business & Finance', color: '#EC4899' },
  { keywords: ['mining', 'steel', 'iron', 'aluminium', 'copper', 'zinc', 'cement', 'textile', 'pharma', 'semiconductor'], label: 'Industry & Materials', color: '#14B8A6' },
];

const DEFAULT_CATEGORY = { label: 'Government Update', color: '#6B7280' };

/* ───────────────── helpers ───────────────── */

/** Simple deterministic hash for deduplication */
function hashId(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return 'pib_' + Math.abs(h).toString(36);
}

/** Check if text matches any manufacturing-relevant keyword */
function isRelevant(text: string): boolean {
  const lower = text.toLowerCase();
  return RELEVANT_KEYWORDS.some(kw => lower.includes(kw));
}

/** Classify into a category */
function classifyCategory(text: string): { label: string; color: string } {
  const lower = text.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some(kw => lower.includes(kw))) {
      return { label: rule.label, color: rule.color };
    }
  }
  return DEFAULT_CATEGORY;
}

/** Format date for display */
function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

/** Strip HTML tags */
function stripHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').trim();
}

/** Current human-readable timestamp */
function nowTimestamp(): string {
  return new Date().toLocaleString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

/* ───────────────── localStorage cache ───────────────── */

export function getCachedNews(): PIBNewsItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as PIBNewsItem[];
  } catch {
    return [];
  }
}

export function getLastRefreshTime(): string | null {
  return localStorage.getItem(STORAGE_TS_KEY);
}

function saveToCache(items: PIBNewsItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(STORAGE_TS_KEY, nowTimestamp());
  } catch {
    // quota exceeded — silently ignore
  }
}

/* ───────────────── RSS XML parser ───────────────── */

function parseRssXml(xmlText: string): PIBNewsItem[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/xml');

  // Check for parse errors
  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    // Sometimes the response is HTML (error page) — try to parse as HTML
    const htmlDoc = parser.parseFromString(xmlText, 'text/html');
    const items = htmlDoc.querySelectorAll('item');
    if (items.length === 0) throw new Error('RSS parse failed: ' + parseError.textContent);
    // Fall through — sometimes HTML wrapping works
  }

  const items = doc.querySelectorAll('item');
  const results: PIBNewsItem[] = [];

  items.forEach((item) => {
    const title = item.querySelector('title')?.textContent?.trim() || '';
    const link = item.querySelector('link')?.textContent?.trim() || '';
    const description = item.querySelector('description')?.textContent?.trim() || '';
    const pubDateRaw = item.querySelector('pubDate')?.textContent?.trim() || '';

    if (!title) return;

    const cleanSummary = stripHtml(description);
    const combinedText = `${title} ${cleanSummary}`;
    const cat = classifyCategory(combinedText);

    const newsItem: PIBNewsItem = {
      id: hashId(link + title),
      title: stripHtml(title),
      summary: cleanSummary.length > 200 ? cleanSummary.substring(0, 200) + '...' : cleanSummary,
      link: link || 'https://www.pib.gov.in',
      pubDate: pubDateRaw ? new Date(pubDateRaw).toISOString() : new Date().toISOString(),
      displayDate: pubDateRaw ? formatDate(pubDateRaw) : formatDate(new Date().toISOString()),
      category: cat.label,
      categoryColor: cat.color,
    };

    results.push(newsItem);
  });

  // Sort by date descending
  results.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return results;
}

/* ───────────────── main fetch function ───────────────── */

export async function fetchPIBNews(filterRelevant: boolean = true): Promise<PIBFetchResult> {
  const existingItems = getCachedNews();
  const existingIds = new Set(existingItems.map(i => i.id));
  let xmlText = '';
  let fetchSuccess = false;

  // Try each CORS proxy until one works
  for (const proxyFn of CORS_PROXIES) {
    try {
      const proxyUrl = proxyFn(PIB_RSS_URL);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const res = await fetch(proxyUrl, {
        signal: controller.signal,
        headers: { 'Accept': 'application/rss+xml, application/xml, text/xml, */*' },
      });
      clearTimeout(timeoutId);

      if (!res.ok) continue;

      xmlText = await res.text();

      // Basic sanity check — must contain RSS/XML markers
      if (xmlText.includes('<item>') || xmlText.includes('<item ') || xmlText.includes('<entry>')) {
        fetchSuccess = true;
        break;
      }
    } catch {
      continue; // try next proxy
    }
  }

  if (!fetchSuccess || !xmlText) {
    // Return cached data with error message
    return {
      items: existingItems,
      newCount: 0,
      lastRefreshed: getLastRefreshTime() || 'Never',
      error: 'Unable to reach PIB RSS feed. Displaying cached results. Check your internet connection and try again.',
    };
  }

  // Parse the RSS XML
  let parsedItems: PIBNewsItem[];
  try {
    parsedItems = parseRssXml(xmlText);
  } catch (e) {
    return {
      items: existingItems,
      newCount: 0,
      lastRefreshed: getLastRefreshTime() || 'Never',
      error: `RSS parsing error: ${e instanceof Error ? e.message : 'Unknown error'}. Displaying cached results.`,
    };
  }

  if (parsedItems.length === 0) {
    return {
      items: existingItems,
      newCount: 0,
      lastRefreshed: nowTimestamp(),
      error: 'PIB RSS feed returned no items. The feed may be temporarily unavailable.',
    };
  }

  // Filter for manufacturing-relevant content (optional)
  const relevantItems = filterRelevant
    ? parsedItems.filter(item => isRelevant(`${item.title} ${item.summary}`))
    : parsedItems;

  // If strict filter yields nothing, fall back to all parsed items
  const itemsToProcess = relevantItems.length > 0 ? relevantItems : parsedItems;

  // Deduplicate against existing cache
  let newCount = 0;
  const mergedItems: PIBNewsItem[] = [];

  for (const item of itemsToProcess) {
    if (!existingIds.has(item.id)) {
      item.isNew = true;
      newCount++;
    }
    mergedItems.push(item);
  }

  // Also keep old cached items that aren't in the new batch (for history)
  const newIds = new Set(mergedItems.map(i => i.id));
  for (const old of existingItems) {
    if (!newIds.has(old.id)) {
      old.isNew = false;
      mergedItems.push(old);
    }
  }

  // Sort merged items by date descending, new items first
  mergedItems.sort((a, b) => {
    // New items always at top
    if (a.isNew && !b.isNew) return -1;
    if (!a.isNew && b.isNew) return 1;
    return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
  });

  // Keep only the latest 30 items
  const finalItems = mergedItems.slice(0, 30);

  // Persist to cache
  saveToCache(finalItems);

  const ts = nowTimestamp();

  return {
    items: finalItems,
    newCount,
    lastRefreshed: ts,
  };
}

/* ───────────────── fallback seed data ───────────────── */
/**
 * Returns a set of realistic seed items so the section is never empty
 * on first load before the user clicks Refresh.
 */
export function getFallbackNews(): PIBNewsItem[] {
  return [
    {
      id: 'pib_seed_1',
      title: 'Government Announces New PLI Scheme for Petrochemical Sector',
      summary: 'The Ministry of Chemicals and Fertilizers has announced an expanded Production-Linked Incentive scheme covering petrochemical intermediates, aiming to reduce import dependence and boost domestic manufacturing capacity.',
      link: 'https://www.pib.gov.in',
      pubDate: new Date(Date.now() - 1 * 86400000).toISOString(),
      displayDate: formatDate(new Date(Date.now() - 1 * 86400000).toISOString()),
      category: 'Manufacturing Policy',
      categoryColor: '#8B5CF6',
    },
    {
      id: 'pib_seed_2',
      title: 'National Logistics Policy: Dedicated Freight Corridor Progress Update',
      summary: 'Ministry of Commerce reports significant progress on the Eastern and Western Dedicated Freight Corridors. New sections commissioned will reduce transit times for industrial cargo by up to 40%.',
      link: 'https://www.pib.gov.in',
      pubDate: new Date(Date.now() - 1.5 * 86400000).toISOString(),
      displayDate: formatDate(new Date(Date.now() - 1.5 * 86400000).toISOString()),
      category: 'Logistics',
      categoryColor: '#3B82F6',
    },
    {
      id: 'pib_seed_3',
      title: 'Customs Duty Exemption on Polymer Feedstock Imports Extended Until March 2027',
      summary: 'The Ministry of Finance has extended the customs duty exemption on import of polymer-grade naphtha and other feedstock materials used by the plastics manufacturing industry.',
      link: 'https://www.pib.gov.in',
      pubDate: new Date(Date.now() - 2 * 86400000).toISOString(),
      displayDate: formatDate(new Date(Date.now() - 2 * 86400000).toISOString()),
      category: 'Trade & Tariffs',
      categoryColor: '#EF4444',
    },
    {
      id: 'pib_seed_4',
      title: 'Petroleum Ministry Reviews Regional Crude and Naphtha Allocation for Q4',
      summary: 'The Ministry of Petroleum and Natural Gas reviewed the quarterly allocation of crude oil and naphtha to domestic refineries and petrochemical complexes across eastern and western India.',
      link: 'https://www.pib.gov.in',
      pubDate: new Date(Date.now() - 3 * 86400000).toISOString(),
      displayDate: formatDate(new Date(Date.now() - 3 * 86400000).toISOString()),
      category: 'Petrochemicals',
      categoryColor: '#F59E0B',
    },
    {
      id: 'pib_seed_5',
      title: 'MSME Ministry Launches Digital Platform for Industrial Procurement',
      summary: 'A new unified digital procurement platform has been launched to connect MSMEs with large industrial buyers, aiming to streamline supply chains and ensure timely payments under the MSME Act.',
      link: 'https://www.pib.gov.in',
      pubDate: new Date(Date.now() - 4 * 86400000).toISOString(),
      displayDate: formatDate(new Date(Date.now() - 4 * 86400000).toISOString()),
      category: 'Business & Finance',
      categoryColor: '#EC4899',
    },
  ];
}
