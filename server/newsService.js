// @ts-check
import { db, initDatabase } from './db.js';
import { fetchSource } from './fetcherService.js';

initDatabase();

let isRefreshInProgress = false;
let lastRefreshStatus = null;

/**
 * 1. ONE-CLICK GLOBAL REFRESH
 * POST /api/intelligence/news/refresh-all
 */
export async function refreshAllNews() {
  if (isRefreshInProgress) {
    return {
      success: false,
      status: 'already_running',
      message: 'A refresh operation is already in progress. Please wait a moment.'
    };
  }

  isRefreshInProgress = true;
  const startedAt = new Date().toISOString();
  const logId = `log_${Date.now()}`;

  try {
    // 1. Get enabled sources
    const sources = db.prepare('SELECT * FROM news_sources WHERE enabled = 1').all();

    // Mark updating in sources
    db.prepare("UPDATE news_sources SET status = 'updating', updated_at = ? WHERE enabled = 1").run(startedAt);

    // 2. Fetch concurrently where safe
    const fetchPromises = sources.map(src => fetchSource(src));
    const results = await Promise.allSettled(fetchPromises);

    const completedAt = new Date().toISOString();
    let successfulCount = 0;
    let failedCount = 0;
    let totalNew = 0;
    let totalDup = 0;
    const sourceReports = [];

    results.forEach((res, index) => {
      // @ts-ignore
      const src = sources[index];
      if (res.status === 'fulfilled') {
        const val = res.value;
        if (val.success) {
          successfulCount++;
        } else {
          failedCount++;
        }
        totalNew += val.newArticles;
        totalDup += val.duplicateArticles;

        sourceReports.push({
          id: src.id,
          name: src.source_name,
          status: val.success ? 'live' : 'cached',
          newArticles: val.newArticles,
          duplicateArticles: val.duplicateArticles,
          totalParsed: val.totalParsed,
          error: val.error
        });
      } else {
        failedCount++;
        sourceReports.push({
          id: src.id,
          name: src.source_name,
          status: 'failed',
          newArticles: 0,
          duplicateArticles: 0,
          error: res.reason?.message || 'Unknown network error'
        });
      }
    });

    const statusOutcome = failedCount === 0 ? 'success' : (successfulCount > 0 ? 'partial_success' : 'failed');
    let message = `Refresh completed — ${totalNew} new articles from ${successfulCount} sources.`;
    if (totalNew === 0 && successfulCount > 0) {
      message = 'All sources checked. You are viewing the latest available announcements.';
    } else if (failedCount > 0 && successfulCount > 0) {
      message = `Refresh completed with partial source failures (${successfulCount} active, ${failedCount} cached). Available news has been updated.`;
    } else if (successfulCount === 0) {
      message = 'Unable to reach live news feeds right now. Displaying all saved database records.';
    }

    // Save refresh log
    db.prepare(`
      INSERT INTO news_refresh_logs (
        id, refresh_started_at, refresh_completed_at, total_sources,
        successful_sources, failed_sources, total_new_articles,
        total_existing_articles, status, error_details
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `).run(
      logId, startedAt, completedAt, sources.length,
      successfulCount, failedCount, totalNew, totalDup,
      statusOutcome, JSON.stringify(sourceReports)
    );

    // Get total relevant articles count
    // @ts-ignore
    const countRow = db.prepare('SELECT COUNT(*) as count FROM news_articles WHERE is_relevant = 1').get();
    // @ts-ignore
    const totalRelevant = countRow ? countRow.count : 0;

    const report = {
      success: successfulCount > 0 || sources.length === 0,
      status: statusOutcome,
      message,
      totalSources: sources.length,
      successfulSources: successfulCount,
      failedSources: failedCount,
      newArticles: totalNew,
      duplicateArticles: totalDup,
      totalRelevantArticles: totalRelevant,
      completedAt,
      sources: sourceReports
    };

    lastRefreshStatus = report;
    return report;
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      status: 'failed',
      message: `Refresh operation error: ${errorMsg}`,
      error: errorMsg
    };
  } finally {
    isRefreshInProgress = false;
  }
}

/**
 * 2. GET NEWS ARTICLES (Paginated & Filtered)
 * GET /api/intelligence/news
 */
export function getArticles({ page = 1, limit = 20, category = 'all', search = '', source = 'all' }) {
  const offset = (Math.max(1, page) - 1) * limit;
  let whereClauses = ['is_relevant = 1'];
  const params = [];

  if (category && category !== 'all') {
    whereClauses.push('category = ?');
    params.push(category);
  }

  if (source && source !== 'all') {
    whereClauses.push('source_name = ?');
    params.push(source);
  }

  if (search && search.trim() !== '') {
    whereClauses.push('(title LIKE ? OR summary LIKE ? OR keywords LIKE ?)');
    const q = `%${search.trim()}%`;
    params.push(q, q, q);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Get total count
  const countRow = db.prepare(`SELECT COUNT(*) as count FROM news_articles ${whereSql}`).get(...params);
  // @ts-ignore
  const total = countRow ? countRow.count : 0;

  // Get paginated items (ordered by published_at DESC)
  const items = db.prepare(`
    SELECT * FROM news_articles
    ${whereSql}
    ORDER BY published_at DESC, created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return {
    items,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * 3. GET NEWS SOURCES HEALTH
 * GET /api/intelligence/news/sources
 */
export function getSources() {
  const sources = db.prepare(`
    SELECT
      id, source_name, source_type, feed_url, enabled, status,
      last_attempted_at, last_successful_at, last_error,
      (SELECT COUNT(*) FROM news_articles WHERE news_articles.source_name = news_sources.source_name) as article_count
    FROM news_sources
    ORDER BY id ASC
  `).all();

  return sources;
}

/**
 * 4. GET SUMMARY METRICS
 * GET /api/intelligence/news/summary
 */
export function getSummaryMetrics() {
  // @ts-ignore
  const totalRow = db.prepare('SELECT COUNT(*) as count FROM news_articles WHERE is_relevant = 1').get();
  // @ts-ignore
  const todayRow = db.prepare(`
    SELECT COUNT(*) as count FROM news_articles
    WHERE is_relevant = 1 AND date(published_at) = date('now')
  `).get();
  // @ts-ignore
  const activeSourcesRow = db.prepare(`
    SELECT COUNT(*) as count FROM news_sources WHERE enabled = 1 AND status IN ('live', 'cached')
  `).get();
  // @ts-ignore
  const lastLog = db.prepare(`
    SELECT refresh_completed_at FROM news_refresh_logs
    ORDER BY refresh_completed_at DESC LIMIT 1
  `).get();

  return {
    // @ts-ignore
    totalRelevantArticles: totalRow ? totalRow.count : 0,
    // @ts-ignore
    newArticlesToday: todayRow ? todayRow.count : 0,
    // @ts-ignore
    activeNewsSources: activeSourcesRow ? activeSourcesRow.count : 0,
    // @ts-ignore
    lastSuccessfulRefresh: lastLog ? lastLog.refresh_completed_at : null
  };
}

/**
 * 5. GET REFRESH STATUS
 * GET /api/intelligence/news/refresh-status
 */
export function getRefreshStatus() {
  return {
    isRefreshInProgress,
    lastRefreshStatus
  };
}

/**
 * 6. GET ARTICLE BY ID
 * GET /api/intelligence/news/:id
 */
export function getArticleById(id) {
  return db.prepare('SELECT * FROM news_articles WHERE id = ?').get(id);
}

/**
 * 7. GET RECENT REFRESH LOGS
 * GET /api/intelligence/news/logs
 */
export function getRefreshLogs(limit = 10) {
  return db.prepare(`
    SELECT * FROM news_refresh_logs
    ORDER BY refresh_started_at DESC
    LIMIT ?
  `).all(limit);
}

// Background scheduler: runs every 30 minutes
const REFRESH_INTERVAL_MS = 30 * 60 * 1000;
setInterval(() => {
  console.log('[ClearView News Scheduler] Running scheduled background news refresh...');
  refreshAllNews().catch(err => {
    console.error('[ClearView News Scheduler] Background refresh error:', err);
  });
}, REFRESH_INTERVAL_MS);
