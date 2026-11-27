// @ts-check
import { computeContentHash, classifyArticle, stripHtml } from './filterService.js';
import { db } from './db.js';

/**
 * Robust XML Item Parser
 * Parses <item>...</item> from RSS XML without requiring native binary dependencies
 */
export function parseRssItems(xmlText, sourceName, sourceType) {
  const items = [];
  const rawItems = xmlText.split(/<item[\s>]/i).slice(1);

  for (const raw of rawItems) {
    const itemBlock = raw.split(/<\/item>/i)[0];
    if (!itemBlock) continue;

    const titleMatch = itemBlock.match(/<title(?:\s+[^>]*)?>([\s\S]*?)<\/title>/i);
    const linkMatch = itemBlock.match(/<link(?:\s+[^>]*)?>([\s\S]*?)<\/link>/i);
    const descMatch = itemBlock.match(/<description(?:\s+[^>]*)?>([\s\S]*?)<\/description>/i);
    const pubDateMatch = itemBlock.match(/<pubDate(?:\s+[^>]*)?>([\s\S]*?)<\/pubDate>/i);
    const guidMatch = itemBlock.match(/<guid(?:\s+[^>]*)?>([\s\S]*?)<\/guid>/i);

    let title = stripHtml(titleMatch ? titleMatch[1] : '').trim();
    // Sometimes CDATA wraps the title
    title = title.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim();
    if (!title || title.length < 5) continue;

    let link = (linkMatch ? linkMatch[1] : '').replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim();
    if (!link.startsWith('http')) {
      link = link ? `https://pib.gov.in/${link.replace(/^\//, '')}` : 'https://pib.gov.in';
    }

    let summary = stripHtml(descMatch ? descMatch[1] : '').trim();
    summary = summary.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim();
    if (!summary || summary.length < 10) {
      summary = title; // fallback to title if description is empty
    }

    let pubDateStr = (pubDateMatch ? pubDateMatch[1] : '').trim();
    let publishedAt = new Date().toISOString();
    if (pubDateStr) {
      const parsedD = new Date(pubDateStr);
      if (!isNaN(parsedD.getTime())) {
        publishedAt = parsedD.toISOString();
      }
    }

    const guid = guidMatch ? stripHtml(guidMatch[1]).trim() : link;
    const contentHash = computeContentHash(title, publishedAt, link);
    const classification = classifyArticle(title, summary);

    items.push({
      title,
      summary,
      original_url: link,
      external_guid: guid,
      published_at: publishedAt,
      source_name: sourceName,
      source_type: sourceType,
      content_hash: contentHash,
      category: classification.category,
      keywords: classification.keywords,
      relevance_score: classification.relevanceScore,
      is_relevant: classification.isRelevant ? 1 : 0
    });
  }

  return items;
}

/**
 * Fetches a single news source with individual timeout, retry, and error tracking
 */
export async function fetchSource(source) {
  const startedAt = new Date().toISOString();
  const result = {
    sourceId: source.id,
    sourceName: source.source_name,
    feedUrl: source.feed_url,
    success: false,
    newArticles: 0,
    duplicateArticles: 0,
    totalParsed: 0,
    error: null
  };

  // Skip disabled sources
  if (!source.enabled) {
    return { ...result, error: 'Source is disabled' };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000); // 9 sec timeout

    const res = await fetch(source.feed_url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClearViewManufacturingIntelligence/2.0',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*'
      }
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const text = await res.text();
    if (!text || text.length < 50) {
      throw new Error('Received empty response body from source feed');
    }

    const parsedArticles = parseRssItems(text, source.source_name, source.source_type);
    result.totalParsed = parsedArticles.length;

    // Statements for checking duplicates
    const checkByUrl = db.prepare('SELECT id, source_name FROM news_articles WHERE original_url = ? LIMIT 1');
    const checkByGuid = db.prepare('SELECT id, source_name FROM news_articles WHERE external_guid = ? LIMIT 1');
    const checkByHash = db.prepare('SELECT id, source_name FROM news_articles WHERE content_hash = ? LIMIT 1');
    const updateAlsoReported = db.prepare(`
      UPDATE news_articles
      SET also_reported_by = CASE
        WHEN also_reported_by IS NULL OR also_reported_by = '' THEN ?
        WHEN instr(also_reported_by, ?) = 0 THEN also_reported_by || ', ' || ?
        ELSE also_reported_by
      END,
      updated_at = ?
      WHERE id = ?
    `);

    const insertArticle = db.prepare(`
      INSERT INTO news_articles (
        id, title, summary, content, source_name, source_type, original_url,
        external_guid, published_at, fetched_at, category, subcategory, keywords,
        language, content_hash, is_relevant, relevance_score, also_reported_by,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `);

    const nowIso = new Date().toISOString();

    for (const art of parsedArticles) {
      // 1. Exact URL Check
      // @ts-ignore
      let existing = checkByUrl.get(art.original_url);
      if (!existing && art.external_guid) {
        // 2. GUID Check
        // @ts-ignore
        existing = checkByGuid.get(art.external_guid);
      }
      if (!existing) {
        // 3. Content Hash Check (Title + Date + Domain)
        // @ts-ignore
        existing = checkByHash.get(art.content_hash);
      }

      if (existing) {
        result.duplicateArticles++;
        // If reported by another source, record it
        // @ts-ignore
        if (existing.source_name !== art.source_name) {
          // @ts-ignore
          updateAlsoReported.run(art.source_name, art.source_name, art.source_name, nowIso, existing.id);
        }
      } else {
        // Save new article
        const newId = `art_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        insertArticle.run(
          newId,
          art.title,
          art.summary,
          art.summary,
          art.source_name,
          art.source_type,
          art.original_url,
          art.external_guid,
          art.published_at,
          nowIso,
          art.category,
          null,
          art.keywords,
          'en',
          art.content_hash,
          art.is_relevant,
          art.relevance_score,
          null,
          nowIso,
          nowIso
        );
        result.newArticles++;
      }
    }

    result.success = true;

    // Update source status to 'live'
    db.prepare(`
      UPDATE news_sources
      SET status = 'live',
          last_attempted_at = ?,
          last_successful_at = ?,
          last_error = NULL,
          total_articles = (SELECT COUNT(*) FROM news_articles WHERE source_name = ?),
          updated_at = ?
      WHERE id = ?
    `).run(nowIso, nowIso, source.source_name, nowIso, source.id);

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    result.error = errorMsg;
    result.success = false;

    // Check if source has any cached articles
    // @ts-ignore
    const countRow = db.prepare('SELECT COUNT(*) as count FROM news_articles WHERE source_name = ?').get(source.source_name);
    // @ts-ignore
    const hasCached = countRow && countRow.count > 0;
    const newStatus = hasCached ? 'cached' : 'failed';
    const nowIso = new Date().toISOString();

    db.prepare(`
      UPDATE news_sources
      SET status = ?,
          last_attempted_at = ?,
          last_error = ?,
          updated_at = ?
      WHERE id = ?
    `).run(newStatus, nowIso, errorMsg, nowIso, source.id);
  }

  return result;
}
