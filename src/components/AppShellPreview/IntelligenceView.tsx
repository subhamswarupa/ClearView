import React, { useState, useCallback, useMemo } from 'react';
import {
  Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle, CloudLightning, CloudFog,
  TrendingUp, TrendingDown, ExternalLink, RefreshCw, AlertCircle, Loader2,
  Newspaper, ChevronDown, ChevronUp, Activity, Search, Clock, AlertTriangle,
  Thermometer, Droplets, Wind, MapPin, Filter
} from 'lucide-react';
import { IntelligenceEvent } from '../../types';
import { useLive } from '../../hooks/useLive';
import {
  fetchWeatherOverview, fetchWeatherDetail, fetchNews,
  WeatherOverview, WeatherDetail, WeatherLocation, NewsResponse, NewsArticle
} from '../../services/intelligenceApi';

/* ───────────────────────── props ───────────────────────── */
interface IntelligenceViewProps {
  events?: IntelligenceEvent[];
  onNavigateTab?: (tab: string) => void;
  onSelectEventForImpact?: (event: IntelligenceEvent) => void;
}

/* ───────────────────────── weather icon helper ───────────────────────── */
function weatherIcon(code: number): React.FC<{ className?: string }> {
  if (code === 0) return Sun;
  if (code <= 3) return Cloud;
  if (code <= 48) return CloudFog;
  if (code <= 57) return CloudDrizzle;
  if (code <= 67) return CloudRain;
  if (code <= 77) return CloudSnow;
  if (code <= 82) return CloudRain;
  if (code <= 86) return CloudSnow;
  if (code <= 99) return CloudLightning;
  return Sun;
}

/* ───────────────────────── time formatter ───────────────────────── */
function formatRelativeTime(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const diffMs = Date.now() - d.getTime();
    if (diffMs < 0) return 'Just now';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  } catch { return dateStr; }
}

function formatTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, day: 'numeric', month: 'short' });
  } catch { return '—'; }
}

/* ───────────────────────── Stale badge ───────────────────────── */
const StaleBadge: React.FC<{ lastUpdated: string | null }> = ({ lastUpdated }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
    <AlertTriangle className="w-3 h-3" /> Stale: last updated {formatTime(lastUpdated)}
  </span>
);

/* ───────────────────────── Error boundary wrapper ───────────────────────── */
class SectionErrorBoundary extends React.Component<
  { title: string; children: React.ReactNode },
  { hasError: boolean; error?: string }
> {
  constructor(props: any) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error: error.message }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-[#111A2E] border border-[#EF4444]/30 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-[#EF4444] mx-auto mb-2" />
          <p className="text-sm text-[#E6EDF7] font-semibold">{this.props.title} encountered an error</p>
          <p className="text-xs text-[#7A8BA8] mt-1">{this.state.error}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export const IntelligenceView: React.FC<IntelligenceViewProps> = () => {

  /* ── Weather overview (15-min poll) ── */
  const weatherOverview = useLive<WeatherOverview>({
    fetcher: useCallback((sig: AbortSignal) => fetchWeatherOverview(sig), []),
    intervalMs: 15 * 60_000,
  });

  /* ── Weather detail (10-min poll, re-triggers on selectedLocation) ── */
  const [selectedLocation, setSelectedLocation] = useState('Chennai Factory');
  const weatherDetail = useLive<WeatherDetail>({
    fetcher: useCallback((sig: AbortSignal) => fetchWeatherDetail(selectedLocation, sig), [selectedLocation]),
    intervalMs: 10 * 60_000,
    key: selectedLocation,
  });

  /* ── News (3-min poll) ── */
  const news = useLive<NewsResponse>({
    fetcher: useCallback((sig: AbortSignal) => fetchNews(false, sig), []),
    intervalMs: 3 * 60_000,
  });

  /* ── Weather grid state ── */
  const [weatherFilter, setWeatherFilter] = useState('');
  const [weatherSort, setWeatherSort] = useState<'name' | 'hottest' | 'wettest' | 'windiest'>('name');
  const [disruptionOnly, setDisruptionOnly] = useState(false);
  const [showAllStates, setShowAllStates] = useState(false);

  /* ── News state ── */
  const [newsSearch, setNewsSearch] = useState('');
  const [refreshingNews, setRefreshingNews] = useState(false);

  /* ── Sorted & filtered weather locations ── */
  const filteredLocations = useMemo(() => {
    let locs = weatherOverview.data?.locations || [];
    if (weatherFilter) locs = locs.filter(l => l.name.toLowerCase().includes(weatherFilter.toLowerCase()));
    if (disruptionOnly) locs = locs.filter(l => l.hasDisruption);
    switch (weatherSort) {
      case 'hottest':  return [...locs].sort((a, b) => b.current.temperature - a.current.temperature);
      case 'wettest':  return [...locs].sort((a, b) => b.current.precipitation - a.current.precipitation);
      case 'windiest': return [...locs].sort((a, b) => b.current.windSpeed - a.current.windSpeed);
      default:         return [...locs].sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [weatherOverview.data, weatherFilter, weatherSort, disruptionOnly]);

  const displayedLocations = showAllStates ? filteredLocations : filteredLocations.slice(0, 12);

  /* ── Filtered news ── */
  const filteredNews = useMemo(() => {
    const articles = news.data?.articles || [];
    if (!newsSearch) return articles;
    return articles.filter(a =>
      a.title.toLowerCase().includes(newsSearch.toLowerCase()) ||
      a.publisher.toLowerCase().includes(newsSearch.toLowerCase()) ||
      a.snippet.toLowerCase().includes(newsSearch.toLowerCase())
    );
  }, [news.data, newsSearch]);

  /* ── News refresh handler ── */
  const handleForceRefresh = async () => {
    setRefreshingNews(true);
    try {
      const res = await fetchNews(true);
      // useLive will pick it up on next poll; force a manual refresh too
      news.refresh();
    } catch {}
    setRefreshingNews(false);
  };

  /* ── Detail view helpers ── */
  const detail = weatherDetail.data;
  const DetailIcon = detail ? weatherIcon(detail.current.weatherCode) : Sun;
  const detailImpact = detail && (detail.current.precipitation > 10 || detail.current.windSpeed > 40)
    ? 'Potential disruption' : 'Normal operations';
  const detailImpactColor = detailImpact === 'Normal operations'
    ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
    : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';

  return (
    <div className="space-y-6">

      {/* ═══ PAGE HEADER ═══ */}
      <div>
        <h2 className="text-2xl font-bold text-[#E6EDF7]">Disruption Intelligence</h2>
        <p className="text-sm text-[#9FB0C9] mt-1">
          Live weather conditions across India and real-time business news affecting manufacturing operations.
        </p>
      </div>

      {/* ═══ 1. WEATHER ═══ */}
      <SectionErrorBoundary title="Weather">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-[#E6EDF7] mb-2">1. Weather</h3>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[#9FB0C9]">Detail view</span>
                <select
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="bg-[#16223A] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] focus:outline-none focus:ring-1 focus:ring-[#60A5FA] cursor-pointer max-w-[220px]"
                >
                  {(weatherOverview.data?.locations || []).map(l => (
                    <option key={l.name} value={l.name}>{l.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {weatherOverview.stale && <StaleBadge lastUpdated={weatherOverview.lastUpdated} />}
              {weatherDetail.stale && <StaleBadge lastUpdated={weatherDetail.lastUpdated} />}
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${detailImpactColor}`}>
                {detailImpact}
              </span>
            </div>
          </div>

          {/* ── Detail card ── */}
          {weatherDetail.loading && !detail ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-[#60A5FA] animate-spin" />
            </div>
          ) : detail ? (
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              <div className="flex items-center gap-5 min-w-0">
                <div className="flex items-center gap-3">
                  <DetailIcon className="w-14 h-14 text-[#F59E0B]" />
                  <div>
                    <div className="text-4xl font-bold text-[#E6EDF7]">{detail.current.temperature}°C</div>
                    <div className="text-sm text-[#9FB0C9]">{detail.current.description}</div>
                    <div className="text-[11px] text-[#7A8BA8] mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {detail.name}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs ml-4">
                  <div>
                    <span className="text-[#7A8BA8]">Rainfall</span>
                    <div className="text-[#E6EDF7] font-semibold">{detail.current.precipitation} mm</div>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8]">Humidity</span>
                    <div className="text-[#E6EDF7] font-semibold">{detail.current.humidity}%</div>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8]">Wind Speed</span>
                    <div className="text-[#E6EDF7] font-semibold">{detail.current.windSpeed} km/h</div>
                  </div>
                  <div>
                    <span className="text-[#7A8BA8]">Trend (30d)</span>
                    <div className="text-[#E6EDF7] font-semibold flex items-center gap-1">
                      {detail.trend30 === 'Warming' && <TrendingUp className="w-3.5 h-3.5 text-[#EF4444]" />}
                      {detail.trend30 === 'Cooling' && <TrendingDown className="w-3.5 h-3.5 text-[#3B82F6]" />}
                      {detail.trend30}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block w-px h-20 bg-[#24324D]" />

              {/* 7-day forecast strip */}
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar flex-1">
                {(detail.forecast || []).map((d, i) => {
                  const FIcon = weatherIcon(d.weatherCode);
                  return (
                    <div key={i} className="flex flex-col items-center min-w-[52px] gap-1">
                      <span className="text-[11px] text-[#7A8BA8] font-medium">{d.day}</span>
                      <FIcon className="w-5 h-5 text-[#9FB0C9]" />
                      <span className="text-xs text-[#E6EDF7] font-semibold">{d.tempMax}°</span>
                      <span className="text-[10px] text-[#7A8BA8]">{d.tempMin}°</span>
                    </div>
                  );
                })}
              </div>

              {/* Disruption flags */}
              {detail.disruptions.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {detail.disruptions.map(d => (
                    <span key={d} className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                      ⚠ {d}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* ── Disruption summary line ── */}
          {weatherOverview.data && (
            <div className="flex items-center gap-2 text-xs">
              <Activity className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span className="text-[#9FB0C9]">{weatherOverview.data.disruptionSummary}</span>
              <span className="text-[#7A8BA8]">• {weatherOverview.data.totalLocations} locations tracked</span>
            </div>
          )}

          {/* ── All states grid controls ── */}
          <div className="border-t border-[#24324D] pt-4">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h4 className="text-sm font-bold text-[#E6EDF7]">All Locations Overview</h4>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-2 top-1/2 -translate-y-1/2" />
                  <input
                    type="text" value={weatherFilter} onChange={e => setWeatherFilter(e.target.value)}
                    placeholder="Filter..."
                    className="bg-[#16223A] border border-[#24324D] rounded-lg pl-7 pr-3 py-1 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus:outline-none focus:ring-1 focus:ring-[#60A5FA] w-32"
                  />
                </div>
                <select value={weatherSort} onChange={e => setWeatherSort(e.target.value as any)}
                  className="bg-[#16223A] border border-[#24324D] rounded-lg px-2 py-1 text-xs text-[#E6EDF7] focus:outline-none cursor-pointer">
                  <option value="name">Sort: Name</option>
                  <option value="hottest">Sort: Hottest</option>
                  <option value="wettest">Sort: Wettest</option>
                  <option value="windiest">Sort: Windiest</option>
                </select>
                <button
                  onClick={() => setDisruptionOnly(!disruptionOnly)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    disruptionOnly ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30' : 'bg-[#16223A] text-[#9FB0C9] border border-[#24324D]'
                  }`}
                >
                  <Filter className="w-3 h-3 inline mr-1" />Disruptions only
                </button>
              </div>
            </div>

            {/* ── Weather grid ── */}
            {weatherOverview.loading && !weatherOverview.data ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-[#60A5FA] animate-spin" />
                <span className="text-xs text-[#9FB0C9] ml-2">Loading weather for all locations...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                  {displayedLocations.map(loc => {
                    const LIcon = weatherIcon(loc.current.weatherCode);
                    const isSelected = loc.name === selectedLocation;
                    return (
                      <button
                        key={loc.name}
                        onClick={() => setSelectedLocation(loc.name)}
                        className={`text-left p-2.5 rounded-lg border transition-all ${
                          isSelected
                            ? 'bg-[#2563EB]/15 border-[#2563EB]/40 ring-1 ring-[#2563EB]/30'
                            : 'bg-[#16223A] border-[#24324D] hover:border-[#60A5FA]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-semibold text-[#E6EDF7] truncate pr-1">{loc.name}</span>
                          <LIcon className="w-4 h-4 text-[#9FB0C9] shrink-0" />
                        </div>
                        <div className="text-lg font-bold text-[#E6EDF7]">{loc.current.temperature}°C</div>
                        <div className="flex items-center gap-2 text-[10px] text-[#7A8BA8] mt-0.5">
                          <span className="flex items-center gap-0.5"><Droplets className="w-3 h-3" />{loc.current.precipitation}mm</span>
                          <span className="flex items-center gap-0.5"><Wind className="w-3 h-3" />{loc.current.windSpeed}km/h</span>
                        </div>
                        {loc.hasDisruption && (
                          <div className="mt-1 flex flex-wrap gap-0.5">
                            {loc.disruptions.map(d => (
                              <span key={d} className="px-1 py-px rounded text-[8px] font-bold bg-[#EF4444]/20 text-[#EF4444]">
                                {d}
                              </span>
                            ))}
                          </div>
                        )}
                        <span className="text-[9px] text-[#7A8BA8] mt-1 block">
                          {loc.type === 'factory' ? '🏭' : loc.type === 'ut' ? '🏛️' : '📍'} {loc.type}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredLocations.length > 12 && (
                  <div className="text-center mt-3">
                    <button
                      onClick={() => setShowAllStates(!showAllStates)}
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                    >
                      {showAllStates ? (
                        <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
                      ) : (
                        <><ChevronDown className="w-3.5 h-3.5" /> Show all {filteredLocations.length} locations</>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
            <span>Last Updated: {formatTime(weatherOverview.data?.fetchedAt)}</span>
            <div className="flex items-center gap-4">
              <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] hover:underline">
                Weather data by Open-Meteo.com
              </a>
            </div>
          </div>
        </div>
      </SectionErrorBoundary>

      {/* ═══ 2. DAILY BUSINESS UPDATES ═══ */}
      <SectionErrorBoundary title="Daily Business Updates">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg space-y-4">

          {/* Header + Refresh */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#24324D]">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#E6EDF7]">2. Daily Business Updates</h3>
                {news.data?.stats && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    news.data.stats.sourceStatus === 'live'
                      ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                      : news.data.stats.sourceStatus === 'stale'
                      ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                      : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      news.data.stats.sourceStatus === 'live' ? 'bg-[#22C55E] animate-pulse' : 'bg-[#F59E0B]'
                    }`} />
                    {news.data.stats.sourceName} — {news.data.stats.sourceStatus}
                  </span>
                )}
                {news.stale && <StaleBadge lastUpdated={news.lastUpdated} />}
              </div>
              <p className="text-[11px] text-[#9FB0C9] mt-0.5">
                News headlines (third-party) from Google News India affecting manufacturing operations.
              </p>
            </div>
            <button
              onClick={handleForceRefresh}
              disabled={refreshingNews}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shadow-md ${
                refreshingNews
                  ? 'bg-[#1E293B] text-[#7A8BA8] border border-[#334155] cursor-not-allowed'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#3B82F6]/40 cursor-pointer active:scale-95'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingNews ? 'animate-spin text-[#60A5FA]' : ''}`} />
              {refreshingNews ? 'Refreshing...' : 'REFRESH ALL NEWS'}
            </button>
          </div>

          {/* Stats tiles */}
          {news.data?.stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
                <span className="text-[10px] font-medium text-[#7A8BA8] block">Total Articles</span>
                <span className="text-base font-bold text-[#E6EDF7] mt-0.5 block">{news.data.stats.totalArticles}</span>
              </div>
              <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
                <span className="text-[10px] font-medium text-[#7A8BA8] block">New Today</span>
                <span className="text-base font-bold text-[#22C55E] mt-0.5 block">+{news.data.stats.newToday}</span>
              </div>
              <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
                <span className="text-[10px] font-medium text-[#7A8BA8] block">Active Sources</span>
                <span className="text-base font-bold text-[#60A5FA] mt-0.5 block">{news.data.stats.activeSources} / {news.data.stats.totalSources}</span>
              </div>
              <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
                <span className="text-[10px] font-medium text-[#7A8BA8] block">Last Refresh</span>
                <span className="text-[11px] font-semibold text-[#9FB0C9] mt-1 block truncate">
                  {news.data.stats.lastRefresh ? formatRelativeTime(news.data.stats.lastRefresh) : '—'}
                </span>
              </div>
            </div>
          )}

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text" value={newsSearch} onChange={e => setNewsSearch(e.target.value)}
              placeholder="Filter articles by keyword..."
              className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus:outline-none focus:ring-1 focus:ring-[#60A5FA]"
            />
          </div>

          {/* News articles */}
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {news.loading && !news.data ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Loader2 className="w-6 h-6 text-[#60A5FA] animate-spin mb-2" />
                <p className="text-xs text-[#9FB0C9]">Loading business news...</p>
              </div>
            ) : filteredNews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 bg-[#16223A]/40 rounded-xl border border-[#24324D]">
                <Newspaper className="w-8 h-8 text-[#7A8BA8] mb-2" />
                <p className="text-xs font-semibold text-[#E6EDF7]">No articles found</p>
                <p className="text-[11px] text-[#7A8BA8] mt-1">Try a different keyword or click REFRESH ALL NEWS.</p>
              </div>
            ) : (
              filteredNews.map((item: NewsArticle) => (
                <div key={item.id} className="p-3.5 rounded-xl bg-[#16223A] border border-[#24324D] hover:border-[#60A5FA]/40 transition-all flex gap-3 group">
                  <div className="mt-1 shrink-0">
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] group-hover:scale-125 transition-transform" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {/* Meta bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#3B82F6]/15 text-[#93C5FD] border border-[#3B82F6]/30">
                          News headline (third-party)
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#7A8BA8] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(item.pubDate)}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="text-xs font-bold text-[#E6EDF7] group-hover:text-white leading-snug">
                      {item.title}
                    </h4>

                    {/* Snippet */}
                    {item.snippet && (
                      <p className="text-[11px] text-[#9FB0C9] mt-1 line-clamp-2 leading-relaxed">
                        {item.snippet}
                      </p>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-[#24324D]/60 text-[10px]">
                      <div className="text-[#7A8BA8]">
                        <span>Publisher: </span>
                        <span className="font-semibold text-[#CBD5E1]">{item.publisher}</span>
                        <span className="text-[#60A5FA] ml-1.5">• {item.source}</span>
                      </div>
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#60A5FA] hover:text-[#93C5FD] font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        Read Original Source
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
            <span>Last Checked: {news.data?.stats?.lastRefresh ? formatRelativeTime(news.data.stats.lastRefresh) : '—'}</span>
            <span>Source: Google News India RSS</span>
          </div>
        </div>
      </SectionErrorBoundary>

    </div>
  );
};
