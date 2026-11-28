import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle, CloudLightning, CloudFog,
  TrendingUp, TrendingDown, ExternalLink, RefreshCw, AlertCircle, Loader2,
  Newspaper, ChevronDown, ChevronUp, Activity, Search, Clock, AlertTriangle,
  Droplets, Wind, MapPin, X, Building, Check
} from 'lucide-react';
import { IntelligenceEvent } from '../../types';
import { useLive } from '../../hooks/useLive';
import {
  fetchWeatherDetail, fetchWeatherAlerts, fetchDistricts, fetchNews,
  WeatherDetail, WeatherAlertsResponse, DistrictItem, NewsResponse, NewsArticle
} from '../../services/intelligenceApi';

/* ───────────────────────── props ───────────────────────── */
interface IntelligenceViewProps {
  events?: IntelligenceEvent[];
  onNavigateTab?: (tab: string) => void;
  onSelectEventForImpact?: (event: IntelligenceEvent) => void;
}

/* ───────────────────────── Static Searchable Locations ───────────────────────── */
interface SearchLocationItem {
  id: string;
  name: string;
  type: 'factory' | 'state' | 'ut';
  slug: string;
}

const SEARCHABLE_LOCATIONS: SearchLocationItem[] = [
  // 5 Factories
  { id: 'factory:chennai', name: 'Chennai Factory', type: 'factory', slug: 'chennai' },
  { id: 'factory:paradip', name: 'Paradip Port', type: 'factory', slug: 'paradip' },
  { id: 'factory:cuttack', name: 'Cuttack Plant', type: 'factory', slug: 'cuttack' },
  { id: 'factory:haldia', name: 'Haldia Terminal', type: 'factory', slug: 'haldia' },
  { id: 'factory:mumbai', name: 'Mumbai Port', type: 'factory', slug: 'mumbai' },
  // 28 States
  { id: 'state:andhra-pradesh', name: 'Andhra Pradesh', type: 'state', slug: 'andhra-pradesh' },
  { id: 'state:arunachal-pradesh', name: 'Arunachal Pradesh', type: 'state', slug: 'arunachal-pradesh' },
  { id: 'state:assam', name: 'Assam', type: 'state', slug: 'assam' },
  { id: 'state:bihar', name: 'Bihar', type: 'state', slug: 'bihar' },
  { id: 'state:chhattisgarh', name: 'Chhattisgarh', type: 'state', slug: 'chhattisgarh' },
  { id: 'state:goa', name: 'Goa', type: 'state', slug: 'goa' },
  { id: 'state:gujarat', name: 'Gujarat', type: 'state', slug: 'gujarat' },
  { id: 'state:haryana', name: 'Haryana', type: 'state', slug: 'haryana' },
  { id: 'state:himachal-pradesh', name: 'Himachal Pradesh', type: 'state', slug: 'himachal-pradesh' },
  { id: 'state:jharkhand', name: 'Jharkhand', type: 'state', slug: 'jharkhand' },
  { id: 'state:karnataka', name: 'Karnataka', type: 'state', slug: 'karnataka' },
  { id: 'state:kerala', name: 'Kerala', type: 'state', slug: 'kerala' },
  { id: 'state:madhya-pradesh', name: 'Madhya Pradesh', type: 'state', slug: 'madhya-pradesh' },
  { id: 'state:maharashtra', name: 'Maharashtra', type: 'state', slug: 'maharashtra' },
  { id: 'state:manipur', name: 'Manipur', type: 'state', slug: 'manipur' },
  { id: 'state:meghalaya', name: 'Meghalaya', type: 'state', slug: 'meghalaya' },
  { id: 'state:mizoram', name: 'Mizoram', type: 'state', slug: 'mizoram' },
  { id: 'state:nagaland', name: 'Nagaland', type: 'state', slug: 'nagaland' },
  { id: 'state:odisha', name: 'Odisha', type: 'state', slug: 'odisha' },
  { id: 'state:punjab', name: 'Punjab', type: 'state', slug: 'punjab' },
  { id: 'state:rajasthan', name: 'Rajasthan', type: 'state', slug: 'rajasthan' },
  { id: 'state:sikkim', name: 'Sikkim', type: 'state', slug: 'sikkim' },
  { id: 'state:tamil-nadu', name: 'Tamil Nadu', type: 'state', slug: 'tamil-nadu' },
  { id: 'state:telangana', name: 'Telangana', type: 'state', slug: 'telangana' },
  { id: 'state:tripura', name: 'Tripura', type: 'state', slug: 'tripura' },
  { id: 'state:uttar-pradesh', name: 'Uttar Pradesh', type: 'state', slug: 'uttar-pradesh' },
  { id: 'state:uttarakhand', name: 'Uttarakhand', type: 'state', slug: 'uttarakhand' },
  { id: 'state:west-bengal', name: 'West Bengal', type: 'state', slug: 'west-bengal' },
  // 8 UTs
  { id: 'ut:andaman-nicobar', name: 'Andaman & Nicobar', type: 'ut', slug: 'andaman-nicobar' },
  { id: 'ut:chandigarh', name: 'Chandigarh', type: 'ut', slug: 'chandigarh' },
  { id: 'ut:dadra-nagar-haveli', name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'ut', slug: 'dadra-nagar-haveli' },
  { id: 'ut:delhi', name: 'Delhi', type: 'ut', slug: 'delhi' },
  { id: 'ut:jammu-kashmir', name: 'Jammu & Kashmir', type: 'ut', slug: 'jammu-kashmir' },
  { id: 'ut:ladakh', name: 'Ladakh', type: 'ut', slug: 'ladakh' },
  { id: 'ut:lakshadweep', name: 'Lakshadweep', type: 'ut', slug: 'lakshadweep' },
  { id: 'ut:puducherry', name: 'Puducherry', type: 'ut', slug: 'puducherry' },
];

/* ───────────────────────── Weather icon helper ───────────────────────── */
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

/* ───────────────────────── Time formatter ───────────────────────── */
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

const STORAGE_KEY = 'clearview_weather_selection';

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export const IntelligenceView: React.FC<IntelligenceViewProps> = () => {

  /* ── 1. Selection State (restored from localStorage or default to factory:chennai) ── */
  const initialSelection = useMemo(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.locationId) {
          return {
            locationId: parsed.locationId,
            selectedStateSlug: parsed.selectedStateSlug || null,
            selectedDistrictId: parsed.selectedDistrictId || null,
          };
        }
      }
    } catch {}
    return {
      locationId: 'factory:chennai',
      selectedStateSlug: null,
      selectedDistrictId: null,
    };
  }, []);

  const [activeLocationId, setActiveLocationId] = useState<string>(initialSelection.locationId);
  const [selectedStateSlug, setSelectedStateSlug] = useState<string | null>(initialSelection.selectedStateSlug);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(initialSelection.selectedDistrictId);

  // Debounced location id for API call (300ms debounce to prevent thrashing)
  const [debouncedLocationId, setDebouncedLocationId] = useState<string>(initialSelection.locationId);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedLocationId(activeLocationId);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          locationId: activeLocationId,
          selectedStateSlug,
          selectedDistrictId,
        }));
      } catch {}
    }, 300);
    return () => clearTimeout(handler);
  }, [activeLocationId, selectedStateSlug, selectedDistrictId]);

  /* ── 2. Weather Detail Live Query (10 min poll) ── */
  const weatherDetail = useLive<WeatherDetail>({
    fetcher: useCallback((sig: AbortSignal) => fetchWeatherDetail(debouncedLocationId, sig), [debouncedLocationId]),
    intervalMs: 10 * 60_000,
    key: debouncedLocationId,
  });

  /* ── 3. Districts List for Selected State/UT ── */
  const [districtsList, setDistrictsList] = useState<DistrictItem[]>([]);
  const [loadingDistricts, setLoadingDistricts] = useState(false);

  useEffect(() => {
    if (!selectedStateSlug) {
      setDistrictsList([]);
      return;
    }
    const ac = new AbortController();
    setLoadingDistricts(true);
    fetchDistricts(selectedStateSlug, ac.signal)
      .then(res => {
        if (!ac.signal.aborted) {
          setDistrictsList(res.districts || []);
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.warn('[IntelligenceView] Could not load districts for', selectedStateSlug, err);
          setDistrictsList([]);
        }
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoadingDistricts(false);
      });
    return () => ac.abort();
  }, [selectedStateSlug]);

  /* ── 4. Disruption Alerts Strip (15 min lazy query) ── */
  const weatherAlerts = useLive<WeatherAlertsResponse>({
    fetcher: useCallback((sig: AbortSignal) => fetchWeatherAlerts(sig), []),
    intervalMs: 15 * 60_000,
  });

  /* ── 5. News Live Query (3 min poll) ── */
  const news = useLive<NewsResponse>({
    fetcher: useCallback((sig: AbortSignal) => fetchNews(false, sig), []),
    intervalMs: 3 * 60_000,
  });
  const [newsSearch, setNewsSearch] = useState('');
  const [refreshingNews, setRefreshingNews] = useState(false);

  /* ── 6. Search Combobox State ── */
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);

  // Close combobox on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(e.target as Node) &&
          searchInputRef.current && !searchInputRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered search results grouped
  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return SEARCHABLE_LOCATIONS;
    return SEARCHABLE_LOCATIONS.filter(l => l.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const groupedResults = useMemo(() => {
    return {
      factories: searchResults.filter(l => l.type === 'factory'),
      states: searchResults.filter(l => l.type === 'state'),
      uts: searchResults.filter(l => l.type === 'ut'),
    };
  }, [searchResults]);

  // Flattened array for keyboard navigation
  const flatSearchResults = useMemo(() => [
    ...groupedResults.factories,
    ...groupedResults.states,
    ...groupedResults.uts,
  ], [groupedResults]);

  const handleSelectLocation = useCallback((item: SearchLocationItem) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    if (item.type === 'factory') {
      setSelectedStateSlug(null);
      setSelectedDistrictId(null);
      setActiveLocationId(item.id);
    } else {
      // State or UT
      setSelectedStateSlug(item.slug);
      setSelectedDistrictId(null);
      setActiveLocationId(item.id);
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setIsSearchOpen(false);
    searchInputRef.current?.focus();
  }, []);

  // Keyboard navigation for combobox
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!isSearchOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsSearchOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % (flatSearchResults.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + flatSearchResults.length) % (flatSearchResults.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flatSearchResults[highlightedIndex]) {
        handleSelectLocation(flatSearchResults[highlightedIndex]);
      }
    }
  };

  /* ── 7. District Selector State ── */
  const [districtSearchQuery, setDistrictSearchQuery] = useState('');
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState(false);
  const districtDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutsideDistrict(e: MouseEvent) {
      if (districtDropdownRef.current && !districtDropdownRef.current.contains(e.target as Node)) {
        setIsDistrictDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutsideDistrict);
    return () => document.removeEventListener('mousedown', handleClickOutsideDistrict);
  }, []);

  const filteredDistricts = useMemo(() => {
    const q = districtSearchQuery.toLowerCase().trim();
    if (!q) return districtsList;
    return districtsList.filter(d => d.name.toLowerCase().includes(q));
  }, [districtsList, districtSearchQuery]);

  const handleSelectDistrict = (distId: string | null) => {
    setIsDistrictDropdownOpen(false);
    setDistrictSearchQuery('');
    if (!selectedStateSlug) return;
    if (distId === null) {
      // "State overview" selected
      setSelectedDistrictId(null);
      const isUT = SEARCHABLE_LOCATIONS.find(l => l.slug === selectedStateSlug)?.type === 'ut';
      setActiveLocationId(`${isUT ? 'ut' : 'state'}:${selectedStateSlug}`);
    } else {
      setSelectedDistrictId(distId);
      setActiveLocationId(`district:${selectedStateSlug}:${distId}`);
    }
  };

  /* ── 8. News helpers ── */
  const filteredNews = useMemo(() => {
    const articles = news.data?.articles || [];
    if (!newsSearch) return articles;
    return articles.filter(a =>
      a.title.toLowerCase().includes(newsSearch.toLowerCase()) ||
      a.publisher.toLowerCase().includes(newsSearch.toLowerCase()) ||
      a.snippet.toLowerCase().includes(newsSearch.toLowerCase())
    );
  }, [news.data, newsSearch]);

  const handleForceRefresh = async () => {
    setRefreshingNews(true);
    try {
      await fetchNews(true);
      news.refresh();
    } catch {}
    setRefreshingNews(false);
  };

  /* ── Card details & formatting ── */
  const detail = weatherDetail.data;
  const isSwitching = weatherDetail.loading && !detail;
  const DetailIcon = detail ? weatherIcon(detail.current.weatherCode) : Sun;
  const detailImpact = detail && (detail.current.precipitation > 10 || detail.current.windSpeed > 40)
    ? 'Potential disruption' : 'Normal operations';
  const detailImpactColor = detailImpact === 'Normal operations'
    ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
    : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';

  // Type badge styling
  const typeBadge = useMemo(() => {
    if (!detail) return null;
    const t = detail.type;
    if (t === 'factory') return { label: 'Factory Site', bg: 'bg-[#3B82F6]/15 text-[#93C5FD] border-[#3B82F6]/30' };
    if (t === 'state') return { label: 'State', bg: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/30' };
    if (t === 'ut') return { label: 'Union Territory', bg: 'bg-[#06B6D4]/15 text-[#67E8F9] border-[#06B6D4]/30' };
    return { label: 'District', bg: 'bg-[#10B981]/15 text-[#6EE7B7] border-[#10B981]/30' };
  }, [detail]);

  // Selected district name display
  const selectedDistrictName = useMemo(() => {
    if (!selectedDistrictId) return null;
    return districtsList.find(d => d.id === selectedDistrictId)?.name || null;
  }, [selectedDistrictId, districtsList]);

  // Should district selector appear? (Only for state/UT with 2+ districts)
  const showDistrictSelector = Boolean(selectedStateSlug && districtsList.length > 1);

  return (
    <div className="space-y-6">

      {/* ═══ PAGE HEADER ═══ */}
      <div>
        <h2 className="text-2xl font-bold text-[#E6EDF7]">Disruption Intelligence</h2>
        <p className="text-sm text-[#9FB0C9] mt-1">
          Live weather conditions across India and real-time business news affecting manufacturing operations.
        </p>
      </div>

      {/* ═══ 1. WEATHER SECTION ═══ */}
      <SectionErrorBoundary title="Weather">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg space-y-5">
          
          {/* Controls Bar: Search Combobox + District Selector */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#24324D]">
            <div>
              <h3 className="text-base font-bold text-[#E6EDF7] mb-2">1. Weather</h3>
              <div className="flex flex-wrap items-center gap-3">

                {/* ── Type-Ahead Search Combobox ── */}
                <div className="relative w-72 sm:w-80">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={e => {
                        setSearchQuery(e.target.value);
                        setIsSearchOpen(true);
                        setHighlightedIndex(0);
                      }}
                      onFocus={() => setIsSearchOpen(true)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder={detail?.label ? `Current: ${detail.label}` : "Search a state, UT or factory..."}
                      className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-8 py-2 text-xs text-[#E6EDF7] placeholder-[#9FB0C9] focus:outline-none focus:ring-1 focus:ring-[#60A5FA]"
                    />
                    {searchQuery && (
                      <button
                        onClick={handleClearSearch}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8BA8] hover:text-[#E6EDF7]"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Dropdown Menu */}
                  {isSearchOpen && (
                    <div
                      ref={searchDropdownRef}
                      className="absolute z-50 left-0 right-0 mt-1 max-h-72 overflow-y-auto bg-[#16223A] border border-[#24324D] rounded-lg shadow-xl py-1 text-xs no-scrollbar"
                    >
                      {flatSearchResults.length === 0 ? (
                        <div className="px-3 py-3 text-center text-[#7A8BA8]">
                          No match found for "{searchQuery}"
                        </div>
                      ) : (
                        <>
                          {/* Factories Group */}
                          {groupedResults.factories.length > 0 && (
                            <div>
                              <div className="px-3 py-1.5 text-[10px] font-bold text-[#60A5FA] uppercase tracking-wider bg-[#0E1726]/60">
                                Factories
                              </div>
                              {groupedResults.factories.map(item => {
                                const isSelected = activeLocationId === item.id;
                                return (
                                  <button
                                    key={item.id}
                                    onClick={() => handleSelectLocation(item)}
                                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#1E293B] transition-colors ${
                                      isSelected ? 'bg-[#2563EB]/20 text-[#60A5FA] font-semibold' : 'text-[#E6EDF7]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <Building className="w-3.5 h-3.5 text-[#3B82F6]" />
                                      <span>{item.name}</span>
                                    </div>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-[#60A5FA]" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* States Group */}
                          {groupedResults.states.length > 0 && (
                            <div>
                              <div className="px-3 py-1.5 text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider bg-[#0E1726]/60">
                                States
                              </div>
                              {groupedResults.states.map(item => {
                                const isSelected = activeLocationId === item.id || (selectedStateSlug === item.slug && !selectedDistrictId);
                                return (
                                  <button
                                    key={item.id}
                                    onClick={() => handleSelectLocation(item)}
                                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#1E293B] transition-colors ${
                                      isSelected ? 'bg-[#2563EB]/20 text-[#60A5FA] font-semibold' : 'text-[#E6EDF7]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" />
                                      <span>{item.name}</span>
                                    </div>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-[#60A5FA]" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Union Territories Group */}
                          {groupedResults.uts.length > 0 && (
                            <div>
                              <div className="px-3 py-1.5 text-[10px] font-bold text-[#67E8F9] uppercase tracking-wider bg-[#0E1726]/60">
                                Union Territories
                              </div>
                              {groupedResults.uts.map(item => {
                                const isSelected = activeLocationId === item.id || (selectedStateSlug === item.slug && !selectedDistrictId);
                                return (
                                  <button
                                    key={item.id}
                                    onClick={() => handleSelectLocation(item)}
                                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#1E293B] transition-colors ${
                                      isSelected ? 'bg-[#2563EB]/20 text-[#60A5FA] font-semibold' : 'text-[#E6EDF7]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <MapPin className="w-3.5 h-3.5 text-[#06B6D4]" />
                                      <span>{item.name}</span>
                                    </div>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-[#60A5FA]" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* ── Searchable District Selector (Revealed for State/UT with 2+ districts) ── */}
                {showDistrictSelector && (
                  <div className="relative w-64" ref={districtDropdownRef}>
                    <button
                      onClick={() => setIsDistrictDropdownOpen(!isDistrictDropdownOpen)}
                      className="w-full bg-[#16223A] border border-[#24324D] rounded-lg px-3 py-2 text-xs text-[#E6EDF7] flex items-center justify-between hover:border-[#60A5FA]/40 transition-colors"
                    >
                      <span className="truncate">
                        {selectedDistrictName ? selectedDistrictName : `Select a district (${districtsList.length})`}
                      </span>
                      {loadingDistricts ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#60A5FA]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A8BA8]" />
                      )}
                    </button>

                    {isDistrictDropdownOpen && (
                      <div className="absolute z-50 left-0 right-0 mt-1 max-h-72 bg-[#16223A] border border-[#24324D] rounded-lg shadow-xl py-1 text-xs">
                        {/* Search filter inside district list */}
                        <div className="p-2 border-b border-[#24324D]">
                          <input
                            type="text"
                            value={districtSearchQuery}
                            onChange={e => setDistrictSearchQuery(e.target.value)}
                            placeholder="Filter districts..."
                            className="w-full bg-[#0E1726] border border-[#24324D] rounded px-2.5 py-1 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus:outline-none focus:ring-1 focus:ring-[#60A5FA]"
                            autoFocus
                          />
                        </div>

                        <div className="max-h-56 overflow-y-auto no-scrollbar">
                          {/* Option 1: State overview */}
                          <button
                            onClick={() => handleSelectDistrict(null)}
                            className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#1E293B] font-semibold border-b border-[#24324D]/60 ${
                              selectedDistrictId === null ? 'bg-[#2563EB]/20 text-[#60A5FA]' : 'text-[#93C5FD]'
                            }`}
                          >
                            <span>State overview</span>
                            {selectedDistrictId === null && <Check className="w-3.5 h-3.5 text-[#60A5FA]" />}
                          </button>

                          {/* Districts */}
                          {filteredDistricts.length === 0 ? (
                            <div className="px-3 py-2 text-center text-[#7A8BA8]">No district found</div>
                          ) : (
                            filteredDistricts.map(d => {
                              const isSelected = selectedDistrictId === d.id;
                              return (
                                <button
                                  key={d.id}
                                  onClick={() => handleSelectDistrict(d.id)}
                                  className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-[#1E293B] transition-colors ${
                                    isSelected ? 'bg-[#2563EB]/20 text-[#60A5FA] font-semibold' : 'text-[#E6EDF7]'
                                  }`}
                                >
                                  <span>{d.name}</span>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-[#60A5FA]" />}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>

            {/* Badges: Impact & Stale */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              {weatherDetail.stale && <StaleBadge lastUpdated={weatherDetail.lastUpdated} />}
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${detailImpactColor}`}>
                {detailImpact}
              </span>
            </div>
          </div>

          {/* ── Weather Detail Card (Smooth Transition, No Jump) ── */}
          {isSwitching ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-7 h-7 text-[#60A5FA] animate-spin mb-2" />
              <p className="text-xs text-[#9FB0C9]">Loading weather conditions...</p>
            </div>
          ) : detail ? (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                
                {/* Left: Temp & Primary Readings */}
                <div className="flex items-center gap-5 min-w-0">
                  <div className="flex items-center gap-3">
                    <DetailIcon className="w-14 h-14 text-[#F59E0B]" />
                    <div>
                      <div className="text-4xl font-bold text-[#E6EDF7]">{detail.current.temperature}°C</div>
                      <div className="text-sm text-[#9FB0C9]">{detail.current.description}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-[#CBD5E1] font-semibold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#60A5FA]" /> {detail.label}
                        </span>
                        {typeBadge && (
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${typeBadge.bg}`}>
                            {typeBadge.label}
                          </span>
                        )}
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
                      <span className="text-[#7A8BA8]">30-Day Trend</span>
                      <div className="text-[#E6EDF7] font-semibold flex items-center gap-1">
                        {detail.trend30 === 'Warming' && <TrendingUp className="w-3.5 h-3.5 text-[#EF4444]" />}
                        {detail.trend30 === 'Cooling' && <TrendingDown className="w-3.5 h-3.5 text-[#3B82F6]" />}
                        {detail.trend30}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="hidden lg:block w-px h-20 bg-[#24324D]" />

                {/* Center: 7-day forecast strip */}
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

                {/* Right: Disruption flags */}
                {detail.disruptions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 self-start">
                    {detail.disruptions.map(d => (
                      <span key={d} className="px-2 py-1 rounded text-[10px] font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                        ⚠ {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* District headquarters disclaimer note (shown under district cards) */}
              {detail.type === 'district' && (
                <p className="text-[11px] text-[#7A8BA8] italic">
                  * Forecast for the district headquarters point, not a district-wide average.
                </p>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#9FB0C9]">
              Select a location to view weather intelligence.
            </div>
          )}

          {/* ── Disruption Alert Line (Lazy & Clickable) ── */}
          {weatherAlerts.data?.alertStripEnabled && (
            <div className="pt-3 border-t border-[#24324D] flex items-center justify-between text-xs flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-[#60A5FA]" />
                {weatherAlerts.data.disruptions.length === 0 ? (
                  <span className="text-[#9FB0C9]">No active disruptions across monitored locations</span>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[#EF4444] font-semibold">Active disruptions:</span>
                    {weatherAlerts.data.disruptions.map(d => (
                      <button
                        key={d.id}
                        onClick={() => {
                          const item = SEARCHABLE_LOCATIONS.find(l => l.id === d.id);
                          if (item) handleSelectLocation(item);
                        }}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#EF4444] border border-[#EF4444]/30 transition-colors cursor-pointer"
                      >
                        {d.name} ({d.flags.join(', ')})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-[10px] text-[#7A8BA8]">
                Coordinates: {detail?.lat?.toFixed(2)}°N, {detail?.lon?.toFixed(2)}°E
              </div>
            </div>
          )}

          {/* Footer Strip */}
          <div className="flex items-center justify-between pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
            <span>Last Updated: {formatTime(detail?.fetchedAt)}</span>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#60A5FA] hover:underline"
            >
              Weather data by Open-Meteo.com
            </a>
          </div>

        </div>
      </SectionErrorBoundary>

      {/* ═══ 2. DAILY BUSINESS UPDATES (UNTOUCHED GOOGLE NEWS RSS) ═══ */}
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
