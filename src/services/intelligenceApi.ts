/**
 * ClearView Intelligence API Client
 * Connects to Express backend at /api/weather/* and /api/news
 */

export interface WeatherCurrent {
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  time?: string;
}

export interface DailyEntry {
  date: string;
  day: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
}

export interface WeatherDetail {
  id: string;
  label: string;
  type: 'factory' | 'state' | 'ut' | 'district';
  lat: number;
  lon: number;
  current: WeatherCurrent;
  forecast: DailyEntry[];
  history: DailyEntry[];
  trend30: string;
  disruptions: string[];
  hasDisruption: boolean;
  fetchedAt: string;
  source: string;
  stale?: boolean;
  cached?: boolean;
  error?: string;
}

export interface DistrictItem {
  id: string;
  name: string;
}

export interface DistrictsResponse {
  stateSlug: string;
  stateName: string;
  count: number;
  districts: DistrictItem[];
}

export interface DisruptionAlertItem {
  id: string;
  name: string;
  type: string;
  flags: string[];
}

export interface WeatherAlertsResponse {
  alertStripEnabled: boolean;
  disruptions: DisruptionAlertItem[];
  summary: string;
  fetchedAt: string;
  stale?: boolean;
  cached?: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  publisher: string;
  link: string;
  pubDate: string;
  source: string;
  snippet: string;
}

export interface NewsStats {
  totalArticles: number;
  newToday: number;
  activeSources: number;
  totalSources: number;
  lastRefresh: string;
  sourceName: string;
  sourceStatus: string;
}

export interface NewsResponse {
  articles: NewsArticle[];
  stats: NewsStats;
  fetchedAt: string;
  stale?: boolean;
  cached?: boolean;
  error?: string;
  rateLimited?: boolean;
  message?: string;
}

export async function fetchDistricts(stateSlug: string, signal?: AbortSignal): Promise<DistrictsResponse> {
  const res = await fetch(`/api/districts?state=${encodeURIComponent(stateSlug)}`, { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`Districts fetch failed: ${res.statusText}`);
  return res.json();
}

export async function fetchWeatherDetail(locationId: string, signal?: AbortSignal): Promise<WeatherDetail> {
  const res = await fetch(`/api/weather/detail?id=${encodeURIComponent(locationId)}`, { cache: 'no-store', signal });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Weather detail failed: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchWeatherAlerts(signal?: AbortSignal): Promise<WeatherAlertsResponse> {
  const res = await fetch('/api/weather/alerts', { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`Weather alerts failed: ${res.statusText}`);
  return res.json();
}

export async function fetchNews(force = false, signal?: AbortSignal): Promise<NewsResponse> {
  const url = force ? '/api/news?force=1' : '/api/news';
  const res = await fetch(url, { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`News fetch failed: ${res.statusText}`);
  return res.json();
}
