/**
 * ClearView Manufacturing Intelligence - Business News API Client
 * ──────────────────────────────────────────────────────────────
 * Connects frontend directly to backend endpoints:
 * - GET  /api/intelligence/news
 * - GET  /api/intelligence/news/sources
 * - GET  /api/intelligence/news/summary
 * - POST /api/intelligence/news/refresh-all
 * - GET  /api/intelligence/news/refresh-status
 * - GET  /api/intelligence/news/logs
 */

export interface ArticleRecord {
  id: string;
  title: string;
  summary: string;
  content?: string;
  source_name: string;
  source_type: string;
  original_url: string;
  external_guid?: string;
  published_at: string;
  fetched_at: string;
  category: string;
  subcategory?: string;
  keywords?: string;
  language?: string;
  image_url?: string;
  content_hash: string;
  is_relevant: number;
  relevance_score: number;
  also_reported_by?: string;
  created_at: string;
  updated_at: string;
}

export interface NewsSourceItem {
  id: string;
  source_name: string;
  source_type: string;
  feed_url: string;
  enabled: number;
  status: 'live' | 'cached' | 'updating' | 'failed' | 'disabled';
  last_attempted_at?: string;
  last_successful_at?: string;
  last_error?: string;
  article_count?: number;
}

export interface NewsSummaryMetrics {
  totalRelevantArticles: number;
  newArticlesToday: number;
  activeNewsSources: number;
  lastSuccessfulRefresh: string | null;
}

export interface RefreshSourceReport {
  id: string;
  name: string;
  status: 'live' | 'cached' | 'failed';
  newArticles: number;
  duplicateArticles: number;
  totalParsed?: number;
  error?: string;
}

export interface RefreshAllResponse {
  success: boolean;
  status: 'success' | 'partial_success' | 'failed' | 'already_running';
  message: string;
  totalSources?: number;
  successfulSources?: number;
  failedSources?: number;
  newArticles?: number;
  duplicateArticles?: number;
  totalRelevantArticles?: number;
  completedAt?: string;
  sources?: RefreshSourceReport[];
  error?: string;
}

export interface NewsFilterParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  source?: string;
}

export interface PaginatedNewsResponse {
  success: boolean;
  items: ArticleRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const API_BASE = '/api/intelligence/news';

export async function fetchNewsArticles(params: NewsFilterParams = {}): Promise<PaginatedNewsResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.category && params.category !== 'all') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.source && params.source !== 'all') query.set('source', params.source);

  const res = await fetch(`${API_BASE}?${query.toString()}`);
  if (!res.ok) {
    throw new Error(`Failed to load news: ${res.statusText}`);
  }
  return res.json();
}

export async function refreshAllNewsSources(): Promise<RefreshAllResponse> {
  const res = await fetch(`${API_BASE}/refresh-all`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) {
    throw new Error(`Refresh failed: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchNewsSources(): Promise<{ success: boolean; sources: NewsSourceItem[] }> {
  const res = await fetch(`${API_BASE}/sources`);
  if (!res.ok) {
    throw new Error(`Failed to fetch sources: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchNewsSummary(): Promise<{ success: boolean; summary: NewsSummaryMetrics }> {
  const res = await fetch(`${API_BASE}/summary`);
  if (!res.ok) {
    throw new Error(`Failed to fetch summary: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchNewsRefreshStatus(): Promise<any> {
  const res = await fetch(`${API_BASE}/refresh-status`);
  if (!res.ok) return { isRefreshInProgress: false };
  return res.json();
}
