// @ts-check
import url from 'node:url';
import {
  refreshAllNews,
  getArticles,
  getSources,
  getSummaryMetrics,
  getRefreshStatus,
  getArticleById,
  getRefreshLogs
} from './newsService.js';

/**
 * Connect/Express compatible API middleware for /api/intelligence/news/*
 */
export async function handleNewsApi(req, res, next) {
  const reqUrl = new URL(req.url, 'http://localhost');
  const pathname = reqUrl.pathname;
  const searchParams = reqUrl.searchParams;

  // Only handle /api/intelligence/news paths
  if (!pathname.startsWith('/api/intelligence/news')) {
    if (typeof next === 'function') return next();
    res.statusCode = 404;
    res.end('Not Found');
    return;
  }

  // Set standard JSON headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    // 1. POST /api/intelligence/news/refresh-all
    if (pathname === '/api/intelligence/news/refresh-all' && req.method === 'POST') {
      const result = await refreshAllNews();
      res.statusCode = 200;
      res.end(JSON.stringify(result));
      return;
    }

    // 2. GET /api/intelligence/news/sources
    if (pathname === '/api/intelligence/news/sources' && req.method === 'GET') {
      const sources = getSources();
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, sources }));
      return;
    }

    // 3. GET /api/intelligence/news/summary
    if (pathname === '/api/intelligence/news/summary' && req.method === 'GET') {
      const summary = getSummaryMetrics();
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, summary }));
      return;
    }

    // 4. GET /api/intelligence/news/refresh-status
    if (pathname === '/api/intelligence/news/refresh-status' && req.method === 'GET') {
      const status = getRefreshStatus();
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, ...status }));
      return;
    }

    // 5. GET /api/intelligence/news/logs
    if (pathname === '/api/intelligence/news/logs' && req.method === 'GET') {
      const limit = Number(searchParams.get('limit')) || 10;
      const logs = getRefreshLogs(limit);
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, logs }));
      return;
    }

    // 6. GET /api/intelligence/news/:id
    const articleMatch = pathname.match(/^\/api\/intelligence\/news\/(art_[a-zA-Z0-9_-]+)$/);
    if (articleMatch && req.method === 'GET') {
      const articleId = articleMatch[1];
      const article = getArticleById(articleId);
      if (!article) {
        res.statusCode = 404;
        res.end(JSON.stringify({ success: false, error: 'Article not found' }));
        return;
      }
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, article }));
      return;
    }

    // 7. GET /api/intelligence/news (Paginated & Filtered list)
    if ((pathname === '/api/intelligence/news' || pathname === '/api/intelligence/news/') && req.method === 'GET') {
      const page = Number(searchParams.get('page')) || 1;
      const limit = Number(searchParams.get('limit')) || 20;
      const category = searchParams.get('category') || 'all';
      const search = searchParams.get('search') || '';
      const source = searchParams.get('source') || 'all';

      const result = getArticles({ page, limit, category, search, source });
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, ...result }));
      return;
    }

    // Fallthrough for unmatched route
    if (typeof next === 'function') return next();
    res.statusCode = 404;
    res.end(JSON.stringify({ success: false, error: 'Unknown API endpoint' }));
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.statusCode = 500;
    res.end(JSON.stringify({ success: false, error: errorMsg }));
  }
}
