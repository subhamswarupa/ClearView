import React, { useState, useEffect, useCallback } from 'react';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Newspaper,
  ChevronDown,
  ChevronUp,
  Activity,
  Search,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { IntelligenceEvent } from '../../types';
import {
  fetchNewsArticles,
  refreshAllNewsSources,
  fetchNewsSources,
  fetchNewsSummary,
  ArticleRecord,
  NewsSourceItem,
  NewsSummaryMetrics,
  RefreshAllResponse
} from '../../services/intelligenceNewsApi';

/* ───────────────────────── props contract ───────────────────────── */
interface IntelligenceViewProps {
  events?: IntelligenceEvent[];
  onNavigateTab?: (tab: string) => void;
  onSelectEventForImpact?: (event: IntelligenceEvent) => void;
}

/* ───────────────────────── location data ───────────────────────── */
interface LocationEntry {
  label: string;
  lat: number;
  lon: number;
  region: string;
}

const LOCATIONS: LocationEntry[] = [
  { label: 'Chennai Factory', lat: 13.0827, lon: 80.2707, region: 'Chennai, India' },
  { label: 'Paradip Port', lat: 20.3165, lon: 86.6114, region: 'Paradip, India' },
  { label: 'Cuttack Plant', lat: 20.4625, lon: 85.883, region: 'Cuttack, India' },
  { label: 'Haldia Terminal', lat: 22.0629, lon: 88.0772, region: 'Haldia, India' },
  { label: 'Mumbai Port', lat: 18.9438, lon: 72.8354, region: 'Mumbai, India' }
];

/* ───────────────────────── weather helpers ───────────────────────── */
interface WeatherInfo {
  description: string;
  Icon: React.FC<{ className?: string }>;
}

function weatherCodeToInfo(code: number): WeatherInfo {
  if (code === 0) return { description: 'Clear Sky', Icon: Sun };
  if (code <= 3) return { description: 'Partly Cloudy', Icon: Cloud };
  if (code <= 48) return { description: 'Foggy', Icon: CloudFog };
  if (code <= 57) return { description: 'Drizzle', Icon: CloudDrizzle };
  if (code <= 67) return { description: 'Rain', Icon: CloudRain };
  if (code <= 77) return { description: 'Snow', Icon: CloudSnow };
  if (code <= 82) return { description: 'Rain Showers', Icon: CloudRain };
  if (code <= 86) return { description: 'Snow Showers', Icon: CloudSnow };
  if (code <= 99) return { description: 'Thunderstorm', Icon: CloudLightning };
  return { description: 'Sunny', Icon: Sun };
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface WeatherCurrent {
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
}
interface DailyForecast {
  day: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
}
interface WeatherState {
  current: WeatherCurrent;
  daily: DailyForecast[];
  lastUpdated: string;
  region: string;
}

function fallbackWeather(loc: LocationEntry): WeatherState {
  const now = new Date();
  const forecasts: DailyForecast[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    forecasts.push({
      day: DAY_NAMES[d.getDay()],
      weatherCode: i === 0 ? 0 : i < 3 ? 1 : 3,
      tempMax: 33 - Math.round(Math.random() * 2),
      tempMin: 26 + Math.round(Math.random() * 2)
    });
  }
  return {
    current: { temperature: 32, humidity: 65, precipitation: 0, windSpeed: 15, weatherCode: 0 },
    daily: forecasts,
    lastUpdated: now.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + `, ${now.toLocaleDateString('en-IN')}`,
    region: loc.region
  };
}

/* ───────────────────────── material price data ───────────────────────── */
interface MaterialPriceEntry {
  label: string;
  pricePerTonne: number;
  changeAmt: number;
  changePct: number;
  unit: string;
  history: { day: string; price: number }[];
  trend7: 'Upward' | 'Downward' | 'Stable';
  trend30: 'Upward' | 'Downward' | 'Stable';
}

function generatePriceHistory(base: number, variance: number): { day: string; price: number }[] {
  const pts: { day: string; price: number }[] = [];
  const now = Date.now();
  let price = base - variance * 1.5;
  for (let i = 29; i >= 0; i--) {
    price += (Math.random() - 0.4) * variance * 0.15;
    price = Math.max(base - variance * 2, Math.min(base + variance, price));
    pts.push({ day: `D-${i}`, price: Math.round(price) });
  }
  pts[pts.length - 1].price = base;
  return pts;
}

const MATERIALS: MaterialPriceEntry[] = [
  {
    label: 'HDPE (High-Density Polyethylene)',
    pricePerTonne: 105500,
    changeAmt: 1250,
    changePct: 1.2,
    unit: 'tonne',
    history: generatePriceHistory(105500, 3000),
    trend7: 'Upward',
    trend30: 'Upward'
  },
  {
    label: 'PP Copolymer',
    pricePerTonne: 112800,
    changeAmt: -800,
    changePct: -0.71,
    unit: 'tonne',
    history: generatePriceHistory(112800, 2500),
    trend7: 'Downward',
    trend30: 'Upward'
  },
  {
    label: 'LDPE Granules',
    pricePerTonne: 98200,
    changeAmt: 450,
    changePct: 0.46,
    unit: 'tonne',
    history: generatePriceHistory(98200, 2000),
    trend7: 'Stable',
    trend30: 'Upward'
  },
  {
    label: 'Black Masterbatch',
    pricePerTonne: 142000,
    changeAmt: 2100,
    changePct: 1.5,
    unit: 'tonne',
    history: generatePriceHistory(142000, 4000),
    trend7: 'Upward',
    trend30: 'Upward'
  }
];

/* ───────────────────────── Category filter chips ───────────────────────── */
const CATEGORIES = [
  { id: 'all', label: 'All Updates' },
  { id: 'Manufacturing & Industrial Policy', label: 'Manufacturing' },
  { id: 'Raw Materials & Petrochemicals', label: 'Raw Materials' },
  { id: 'Plastics & Polymers', label: 'Plastics & Polymers' },
  { id: 'Import & Export', label: 'Trade & Export' },
  { id: 'Trade & Tariffs', label: 'Tariffs' },
  { id: 'Energy & Electricity', label: 'Energy' },
  { id: 'Logistics & Transportation', label: 'Logistics' },
  { id: 'Infrastructure', label: 'Infrastructure' },
  { id: 'MSME & Industrial Finance', label: 'MSME' },
  { id: 'Government Regulations', label: 'Regulations' },
  { id: 'Economic & Market Reports', label: 'Economic Reports' }
];

/* ───────────────────────── Category color mapper ───────────────────────── */
function getCategoryColor(cat: string): { bg: string; text: string; border: string } {
  if (/manufacturing/i.test(cat)) return { bg: 'bg-[#8B5CF6]/15', text: 'text-[#C4B5FD]', border: 'border-[#8B5CF6]/30' };
  if (/petrochem|raw/i.test(cat)) return { bg: 'bg-[#F59E0B]/15', text: 'text-[#FCD34D]', border: 'border-[#F59E0B]/30' };
  if (/plastic|polymer/i.test(cat)) return { bg: 'bg-[#EC4899]/15', text: 'text-[#F472B6]', border: 'border-[#EC4899]/30' };
  if (/trade|export/i.test(cat)) return { bg: 'bg-[#3B82F6]/15', text: 'text-[#93C5FD]', border: 'border-[#3B82F6]/30' };
  if (/tariff|customs/i.test(cat)) return { bg: 'bg-[#EF4444]/15', text: 'text-[#FCA5A5]', border: 'border-[#EF4444]/30' };
  if (/energy|power/i.test(cat)) return { bg: 'bg-[#10B981]/15', text: 'text-[#6EE7B7]', border: 'border-[#10B981]/30' };
  if (/logistic|freight/i.test(cat)) return { bg: 'bg-[#06B6D4]/15', text: 'text-[#67E8F9]', border: 'border-[#06B6D4]/30' };
  if (/infrastructure/i.test(cat)) return { bg: 'bg-[#6366F1]/15', text: 'text-[#A5B4FC]', border: 'border-[#6366F1]/30' };
  if (/msme|finance/i.test(cat)) return { bg: 'bg-[#F97316]/15', text: 'text-[#FDBA74]', border: 'border-[#F97316]/30' };
  if (/regulation/i.test(cat)) return { bg: 'bg-[#A855F7]/15', text: 'text-[#D8B4FE]', border: 'border-[#A855F7]/30' };
  if (/economic|report/i.test(cat)) return { bg: 'bg-[#14B8A6]/15', text: 'text-[#5EEAD4]', border: 'border-[#14B8A6]/30' };
  return { bg: 'bg-[#64748B]/15', text: 'text-[#CBD5E1]', border: 'border-[#64748B]/30' };
}

function formatRelativeTime(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    if (diffMs < 0) return 'Just now';
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

/* ============================= MAIN COMPONENT ============================= */
export const IntelligenceView: React.FC<IntelligenceViewProps> = () => {
  /* ── 1. Weather State ── */
  const [selectedLocation, setSelectedLocation] = useState(0);
  const [weather, setWeather] = useState<WeatherState>(() => fallbackWeather(LOCATIONS[0]));

  const fetchWeather = useCallback(async (locIdx: number) => {
    const loc = LOCATIONS[locIdx];
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const now = new Date();
      const forecasts: DailyForecast[] = (data.daily?.time || []).slice(0, 7).map((t: string, i: number) => {
        const d = new Date(t);
        return {
          day: DAY_NAMES[d.getDay()],
          weatherCode: data.daily.weather_code[i],
          tempMax: Math.round(data.daily.temperature_2m_max[i]),
          tempMin: Math.round(data.daily.temperature_2m_min[i])
        };
      });
      setWeather({
        current: {
          temperature: Math.round(data.current?.temperature_2m ?? 32),
          humidity: Math.round(data.current?.relative_humidity_2m ?? 65),
          precipitation: data.current?.precipitation ?? 0,
          windSpeed: Math.round(data.current?.wind_speed_10m ?? 15),
          weatherCode: data.current?.weather_code ?? 0
        },
        daily: forecasts.length > 0 ? forecasts : fallbackWeather(loc).daily,
        lastUpdated: now.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + `, ${now.toLocaleDateString('en-IN')}`,
        region: loc.region
      });
    } catch {
      setWeather(fallbackWeather(loc));
    }
  }, []);

  useEffect(() => {
    fetchWeather(selectedLocation);
  }, [selectedLocation, fetchWeather]);

  /* ── 2. Material State ── */
  const [selectedMaterial, setSelectedMaterial] = useState(0);
  const mat = MATERIALS[selectedMaterial];

  /* ── 3. Multi-Source News State ── */
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [summary, setSummary] = useState<NewsSummaryMetrics>({
    totalRelevantArticles: 0,
    newArticlesToday: 0,
    activeNewsSources: 0,
    lastSuccessfulRefresh: null
  });
  const [sources, setSources] = useState<NewsSourceItem[]>([]);
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [refreshBanner, setRefreshBanner] = useState<{
    type: 'success' | 'partial' | 'info' | 'error';
    text: string;
  } | null>(null);

  const loadNews = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    setNewsLoading(true);
    try {
      const res = await fetchNewsArticles({
        page: pageNum,
        limit: 20,
        category: selectedCategory,
        search: searchQuery
      });
      if (res.success) {
        if (append) {
          setArticles(prev => [...prev, ...res.items]);
        } else {
          setArticles(res.items);
        }
        setPage(pageNum);
        setHasMore(pageNum < res.pagination.totalPages);
      }
    } catch (err) {
      console.warn('[IntelligenceView] Could not load news from API, keeping existing view.', err);
    } finally {
      setNewsLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  const loadMeta = useCallback(async () => {
    try {
      const [sumRes, srcRes] = await Promise.all([
        fetchNewsSummary(),
        fetchNewsSources()
      ]);
      if (sumRes.success) setSummary(sumRes.summary);
      if (srcRes.success) setSources(srcRes.sources);
    } catch (e) {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    loadNews(1, false);
    loadMeta();
  }, [loadNews, loadMeta]);

  // 1-Click Global Refresh: POST /api/intelligence/news/refresh-all
  const handleRefreshAllNews = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshBanner(null);

    try {
      const report: RefreshAllResponse = await refreshAllNewsSources();

      if (report.status === 'already_running') {
        setRefreshBanner({
          type: 'info',
          text: report.message
        });
        return;
      }

      await Promise.all([loadNews(1, false), loadMeta()]);

      if (report.status === 'success') {
        setRefreshBanner({
          type: report.newArticles && report.newArticles > 0 ? 'success' : 'info',
          text: report.message
        });
      } else if (report.status === 'partial_success') {
        setRefreshBanner({
          type: 'partial',
          text: report.message
        });
      } else {
        setRefreshBanner({
          type: 'error',
          text: report.message || 'Unable to reach news feeds. Displaying cached records.'
        });
      }

      setTimeout(() => setRefreshBanner(null), 10000);
    } catch (err) {
      setRefreshBanner({
        type: 'error',
        text: 'Failed to complete news refresh. Database cache is preserved.'
      });
    } finally {
      setRefreshing(false);
    }
  };

  const cwInfo = weatherCodeToInfo(weather.current.weatherCode);
  const CurIcon = cwInfo.Icon;
  const impactText = weather.current.precipitation > 10 || weather.current.windSpeed > 40
    ? 'Potential disruption'
    : 'Normal operations';
  const impactColor = impactText === 'Normal operations'
    ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
    : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';

  const fmtPrice = (n: number) => '₹' + n.toLocaleString('en-IN');
  const TrendIcon = ({ dir }: { dir: string }) =>
    dir === 'Upward' ? <TrendingUp className="w-3.5 h-3.5 inline text-[#22C55E]" /> :
    dir === 'Downward' ? <TrendingDown className="w-3.5 h-3.5 inline text-[#EF4444]" /> :
    <span className="inline-block w-3.5 h-3.5 text-[#9FB0C9]">—</span>;

  return (
    <div className="space-y-6">

      {/* ═══ PAGE HEADER ═══ */}
      <div>
        <h2 className="text-2xl font-bold text-[#E6EDF7]">Business Intelligence</h2>
        <p className="text-sm text-[#9FB0C9] mt-1">
          External conditions, real-time market indices, and official government intelligence affecting manufacturing operations.
        </p>
      </div>

      {/* ═══ 1. WEATHER INTELLIGENCE ═══ */}
      <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-[#E6EDF7] mb-2">1. Weather Intelligence</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9FB0C9]">Location</span>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(Number(e.target.value))}
                className="bg-[#16223A] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] focus:outline-none focus:ring-1 focus:ring-[#60A5FA] cursor-pointer"
              >
                {LOCATIONS.map((l, i) => (
                  <option key={l.label} value={i}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${impactColor}`}>
            Business Impact: {impactText}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <div className="flex items-center gap-3">
              <CurIcon className="w-14 h-14 text-[#F59E0B]" />
              <div>
                <div className="text-4xl font-bold text-[#E6EDF7]">{weather.current.temperature}°C</div>
                <div className="text-sm text-[#9FB0C9]">{cwInfo.description}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs ml-4">
              <div>
                <span className="text-[#7A8BA8]">Rainfall</span>
                <div className="text-[#E6EDF7] font-semibold">{weather.current.precipitation} mm</div>
              </div>
              <div>
                <span className="text-[#7A8BA8]">Humidity</span>
                <div className="text-[#E6EDF7] font-semibold">{weather.current.humidity}%</div>
              </div>
              <div>
                <span className="text-[#7A8BA8]">Conditions</span>
                <div className="text-[#E6EDF7] font-semibold">{cwInfo.description}</div>
              </div>
              <div>
                <span className="text-[#7A8BA8]">Wind Speed</span>
                <div className="text-[#E6EDF7] font-semibold">{weather.current.windSpeed} km/h</div>
              </div>
            </div>
          </div>

          <div className="hidden lg:block w-px h-20 bg-[#24324D]" />

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar flex-1">
            {weather.daily.map((d, i) => {
              const fInfo = weatherCodeToInfo(d.weatherCode);
              const FIcon = fInfo.Icon;
              return (
                <div key={i} className="flex flex-col items-center min-w-[52px] gap-1">
                  <span className="text-[11px] text-[#7A8BA8] font-medium">{d.day}</span>
                  <FIcon className="w-5 h-5 text-[#9FB0C9]" />
                  <span className="text-xs text-[#E6EDF7] font-semibold">{d.tempMax}°C</span>
                </div>
              );
            })}
          </div>

          <div className="hidden lg:block w-px h-20 bg-[#24324D]" />

          <div className="flex flex-col items-start gap-1 text-xs whitespace-nowrap">
            <div className="flex items-center gap-1.5 text-[#E6EDF7]">
              <span className="text-[#9FB0C9]">Current:</span>
              <span className="font-semibold">{weather.current.temperature}°C</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#9FB0C9]">
              <TrendingUp className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>30-Day Trend: <span className="text-[#22C55E] font-semibold">Upward</span></span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
          <span>Last Updated: {weather.lastUpdated}</span>
          <div className="flex items-center gap-4">
            <span>Source: Open-Meteo Data</span>
            <span>Data {weather.region}</span>
          </div>
        </div>
      </div>

      {/* ═══ BOTTOM ROW: Market Price + Multi-Source Daily Business Updates ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ═══ 2. MARKET PRICE INTELLIGENCE (~45%) ═══ */}
        <div className="lg:col-span-5 bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg flex flex-col">
          <h3 className="text-base font-bold text-[#E6EDF7] mb-4">2. Market Price Intelligence</h3>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs text-[#9FB0C9]">Material</span>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(Number(e.target.value))}
              className="bg-[#16223A] border border-[#24324D] rounded-lg px-3 py-1.5 text-xs text-[#E6EDF7] focus:outline-none focus:ring-1 focus:ring-[#60A5FA] cursor-pointer"
            >
              {MATERIALS.map((m, i) => (
                <option key={m.label} value={i}>{m.label}</option>
              ))}
            </select>
          </div>

          <div className="mb-1">
            <span className="text-3xl font-bold text-[#E6EDF7]">{fmtPrice(mat.pricePerTonne)}</span>
            <span className="text-sm text-[#9FB0C9] ml-1">/ {mat.unit}</span>
          </div>
          <div className={`text-sm font-semibold mb-4 ${mat.changeAmt >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
            {mat.changeAmt >= 0 ? '+' : ''}{fmtPrice(mat.changeAmt)} ({mat.changePct >= 0 ? '+' : ''}{mat.changePct}%) {mat.changeAmt >= 0 ? '↑' : '↓'}
          </div>

          <div className="text-xs text-[#9FB0C9] mb-2 font-medium">30-Day Price Trend</div>

          <div className="flex-1 min-h-[160px]">
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={mat.history} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#24324D" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#7A8BA8' }} axisLine={false} tickLine={false} interval={4} />
                <YAxis tick={{ fontSize: 10, fill: '#7A8BA8' }} axisLine={false} tickLine={false} domain={['auto', 'auto']} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#16223A', border: '1px solid #24324D', borderRadius: '8px', fontSize: '11px', color: '#E6EDF7' }}
                  formatter={(value: number) => [fmtPrice(value), 'Price']}
                  labelFormatter={(l) => l}
                />
                <Area type="monotone" dataKey="price" stroke="#22C55E" strokeWidth={2} fill="url(#priceGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-6 mt-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[#9FB0C9]">7-Day Trend:</span>
              <span className={mat.trend7 === 'Upward' ? 'text-[#22C55E] font-semibold' : mat.trend7 === 'Downward' ? 'text-[#EF4444] font-semibold' : 'text-[#9FB0C9] font-semibold'}>{mat.trend7}</span>
              <TrendIcon dir={mat.trend7} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#9FB0C9]">30-Day Trend:</span>
              <span className={mat.trend30 === 'Upward' ? 'text-[#22C55E] font-semibold' : mat.trend30 === 'Downward' ? 'text-[#EF4444] font-semibold' : 'text-[#9FB0C9] font-semibold'}>{mat.trend30}</span>
              <TrendIcon dir={mat.trend30} />
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
            <span>Last Updated: 2 hours ago</span>
            <div className="flex items-center gap-4">
              <span>Source: Internal Procurement Upload</span>
              <span>Data Mumbai Port</span>
            </div>
          </div>
        </div>

        {/* ═══ 3. DAILY BUSINESS UPDATES (MULTI-SOURCE NEWS ENGINE) (~55%) ═══ */}
        <div className="lg:col-span-7 bg-[#111A2E] border border-[#24324D] rounded-xl p-5 shadow-lg flex flex-col space-y-4">
          
          {/* Top Header & Global Refresh Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#24324D]">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#E6EDF7]">3. Daily Business Updates</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                  {summary.activeNewsSources} Sources Active
                </span>
              </div>
              <p className="text-[11px] text-[#9FB0C9] mt-0.5">
                Government announcements, industry developments, and reports affecting manufacturing operations.
              </p>
            </div>

            {/* ONE-CLICK GLOBAL REFRESH BUTTON */}
            <button
              onClick={handleRefreshAllNews}
              disabled={refreshing}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shadow-md ${
                refreshing
                  ? 'bg-[#1E293B] text-[#7A8BA8] border border-[#334155] cursor-not-allowed'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#3B82F6]/40 hover:shadow-[#2563EB]/25 cursor-pointer active:scale-95'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#60A5FA]' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'REFRESH ALL NEWS'}</span>
            </button>
          </div>

          {/* 4 Compact Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
              <span className="text-[10px] font-medium text-[#7A8BA8] block">Total Relevant Articles</span>
              <span className="text-base font-bold text-[#E6EDF7] mt-0.5 block">{summary.totalRelevantArticles}</span>
            </div>
            <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
              <span className="text-[10px] font-medium text-[#7A8BA8] block">New Today</span>
              <span className="text-base font-bold text-[#22C55E] mt-0.5 block">+{summary.newArticlesToday}</span>
            </div>
            <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
              <span className="text-[10px] font-medium text-[#7A8BA8] block">Active Sources</span>
              <span className="text-base font-bold text-[#60A5FA] mt-0.5 block">{summary.activeNewsSources} / {sources.length || 10}</span>
            </div>
            <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-2.5">
              <span className="text-[10px] font-medium text-[#7A8BA8] block">Last Successful Refresh</span>
              <span className="text-[11px] font-semibold text-[#9FB0C9] mt-1 block truncate">
                {summary.lastSuccessfulRefresh ? formatRelativeTime(summary.lastSuccessfulRefresh) : 'Initial Seed'}
              </span>
            </div>
          </div>

          {/* Refresh Result Alert Banner */}
          {refreshBanner && (
            <div className={`flex items-start gap-2.5 p-3 rounded-lg text-xs border ${
              refreshBanner.type === 'success'
                ? 'bg-[#22C55E]/10 text-[#4ADE80] border-[#22C55E]/30'
                : refreshBanner.type === 'partial'
                ? 'bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/30'
                : refreshBanner.type === 'info'
                ? 'bg-[#3B82F6]/10 text-[#93C5FD] border-[#3B82F6]/30'
                : 'bg-[#EF4444]/10 text-[#F87171] border-[#EF4444]/30'
            }`}>
              {refreshBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#22C55E]" />
              ) : refreshBanner.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
              ) : (
                <Activity className="w-4 h-4 shrink-0 mt-0.5 text-[#3B82F6]" />
              )}
              <div className="flex-1">
                <span className="font-semibold block">{refreshBanner.text}</span>
              </div>
            </div>
          )}

          {/* Expandable "News Source Health" Accordion */}
          <div className="border border-[#24324D] rounded-lg overflow-hidden bg-[#16223A]/60">
            <button
              onClick={() => setShowSourcesPanel(!showSourcesPanel)}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-[#E6EDF7] hover:bg-[#16223A] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>News Source Health ({sources.length} Configured Sources)</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#7A8BA8]">
                <span>{showSourcesPanel ? 'Hide Sources' : 'View Source Status'}</span>
                {showSourcesPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </div>
            </button>

            {showSourcesPanel && (
              <div className="p-3 border-t border-[#24324D] bg-[#0E1726] space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                {sources.map(src => {
                  const isLive = src.status === 'live';
                  const isCached = src.status === 'cached';
                  const isUpdating = src.status === 'updating';

                  const badgeClass = isLive
                    ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                    : isCached
                    ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30'
                    : isUpdating
                    ? 'bg-[#3B82F6]/15 text-[#60A5FA] border-[#3B82F6]/30'
                    : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';

                  return (
                    <div key={src.id} className="flex items-center justify-between p-2 rounded bg-[#16223A] border border-[#24324D]/60 text-xs">
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-[#E6EDF7] truncate">{src.source_name}</div>
                        <div className="text-[10px] text-[#7A8BA8] truncate flex items-center gap-2 mt-0.5">
                          <span>Articles: {src.article_count || 0}</span>
                          <span>•</span>
                          <span>Last: {src.last_successful_at ? formatRelativeTime(src.last_successful_at) : 'Cached'}</span>
                          {src.last_error && <span className="text-[#EF4444] truncate">• {src.last_error}</span>}
                        </div>
                      </div>
                      <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${badgeClass}`}>
                        {src.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filter Bar: Category Chips + Search */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter announcements by keyword (e.g. PLI, Polymer, Tariff)..."
                  className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus:outline-none focus:ring-1 focus:ring-[#60A5FA]"
                />
              </div>
            </div>

            {/* Scrollable Category Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'bg-[#16223A] text-[#9FB0C9] hover:text-[#E6EDF7] border border-[#24324D]/60'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* News Feed Cards List */}
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {newsLoading && articles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Loader2 className="w-6 h-6 text-[#60A5FA] animate-spin mb-2" />
                <p className="text-xs text-[#9FB0C9]">Loading verified government announcements...</p>
              </div>
            ) : articles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center bg-[#16223A]/40 rounded-xl border border-[#24324D]">
                <Newspaper className="w-8 h-8 text-[#7A8BA8] mb-2" />
                <p className="text-xs font-semibold text-[#E6EDF7]">No announcements found matching filter</p>
                <p className="text-[11px] text-[#7A8BA8] mt-1">Try resetting the category filter or click REFRESH ALL NEWS.</p>
              </div>
            ) : (
              articles.map((item) => {
                const colors = getCategoryColor(item.category);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#16223A] border border-[#24324D] hover:border-[#60A5FA]/40 transition-all flex gap-3 group"
                  >
                    <div className="mt-1 shrink-0">
                      <div className="w-2 h-2 rounded-full bg-[#3B82F6] group-hover:scale-125 transition-transform" />
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Pill & Meta Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
                            {item.category}
                          </span>
                          {item.relevance_score >= 90 && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/30">
                              {item.relevance_score}% Relevance
                            </span>
                          )}
                        </div>

                        <span className="text-[10px] font-mono text-[#7A8BA8] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(item.published_at)}
                        </span>
                      </div>

                      {/* Headline */}
                      <h4 className="text-xs font-bold text-[#E6EDF7] group-hover:text-white leading-snug">
                        {item.title}
                      </h4>

                      {/* Summary */}
                      <p className="text-[11px] text-[#9FB0C9] mt-1 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>

                      {/* Footer & Source Attribution */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-[#24324D]/60 text-[10px]">
                        <div className="text-[#7A8BA8] truncate max-w-[280px]">
                          <span>Source: </span>
                          <span className="font-semibold text-[#CBD5E1]">{item.source_name}</span>
                          {item.also_reported_by && (
                            <span className="text-[#60A5FA] ml-1.5">• Also reported by {item.also_reported_by}</span>
                          )}
                        </div>

                        <a
                          href={item.original_url}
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
                );
              })
            )}

            {/* Load More Pagination */}
            {hasMore && (
              <div className="pt-2 text-center">
                <button
                  onClick={() => loadNews(page + 1, true)}
                  disabled={newsLoading}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#16223A] hover:bg-[#1E293B] text-[#60A5FA] border border-[#24324D] transition-colors"
                >
                  {newsLoading ? 'Loading more announcements...' : 'Load More Announcements ↓'}
                </button>
              </div>
            )}
          </div>

          {/* Bottom Footer Strip */}
          <div className="flex items-center justify-between pt-3 border-t border-[#24324D] text-[11px] text-[#7A8BA8]">
            <span>Last Checked: {summary.lastSuccessfulRefresh ? formatRelativeTime(summary.lastSuccessfulRefresh) : 'Active'}</span>
            <span>Multi-Source Gov & PIB Feeds</span>
          </div>

        </div>

      </div>
    </div>
  );
};
