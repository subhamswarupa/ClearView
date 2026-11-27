// @ts-check
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'clearview_news.db');
export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for high concurrency
try {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
} catch (e) {
  // Pragma failure is non-fatal
}

export function initDatabase() {
  // 1. News Sources Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS news_sources (
      id TEXT PRIMARY KEY,
      source_name TEXT NOT NULL,
      source_type TEXT NOT NULL,
      feed_url TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'cached',
      last_attempted_at TEXT,
      last_successful_at TEXT,
      last_error TEXT,
      total_articles INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 2. News Articles Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS news_articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT,
      source_name TEXT NOT NULL,
      source_type TEXT NOT NULL,
      original_url TEXT NOT NULL,
      external_guid TEXT,
      published_at TEXT NOT NULL,
      fetched_at TEXT NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT,
      keywords TEXT,
      language TEXT NOT NULL DEFAULT 'en',
      image_url TEXT,
      content_hash TEXT NOT NULL,
      is_relevant INTEGER NOT NULL DEFAULT 1,
      relevance_score INTEGER NOT NULL DEFAULT 85,
      also_reported_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 3. News Refresh Logs Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS news_refresh_logs (
      id TEXT PRIMARY KEY,
      refresh_started_at TEXT NOT NULL,
      refresh_completed_at TEXT NOT NULL,
      total_sources INTEGER NOT NULL DEFAULT 0,
      successful_sources INTEGER NOT NULL DEFAULT 0,
      failed_sources INTEGER NOT NULL DEFAULT 0,
      total_new_articles INTEGER NOT NULL DEFAULT 0,
      total_existing_articles INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'success',
      error_details TEXT
    );
  `);

  // 4. Create Indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_articles_url ON news_articles(original_url);
    CREATE INDEX IF NOT EXISTS idx_articles_guid ON news_articles(external_guid);
    CREATE INDEX IF NOT EXISTS idx_articles_hash ON news_articles(content_hash);
    CREATE INDEX IF NOT EXISTS idx_articles_published ON news_articles(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON news_articles(category);
    CREATE INDEX IF NOT EXISTS idx_articles_relevant ON news_articles(is_relevant);
  `);

  // Seed default news sources if table is empty
  seedDefaultSources();
  seedInitialArticles();
}

function seedDefaultSources() {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM news_sources').get();
  // @ts-ignore
  if (countRow && countRow.count > 0) return;

  const now = new Date().toISOString();
  const insertSource = db.prepare(`
    INSERT INTO news_sources (
      id, source_name, source_type, feed_url, enabled, status,
      last_attempted_at, last_successful_at, total_articles, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const defaultSources = [
    {
      id: 'src_pib_delhi',
      name: 'PIB National (Delhi HQ - All Ministries)',
      type: 'rss',
      url: process.env.PIB_FEED_URL || 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_pib_mumbai',
      name: 'PIB Commercial & Ports (Mumbai Region)',
      type: 'rss',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1',
      status: 'live'
    },
    {
      id: 'src_pib_briefings',
      name: 'PIB Inter-Ministerial Briefings (Petroleum, Shipping & Industry)',
      type: 'rss',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=10&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_min_commerce',
      name: 'Ministry of Commerce & Industry',
      type: 'official_gov',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_min_petroleum',
      name: 'Ministry of Petroleum & Natural Gas',
      type: 'official_gov',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_min_chemicals',
      name: 'Ministry of Chemicals & Petrochemicals',
      type: 'official_gov',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_min_heavy_ind',
      name: 'Ministry of Heavy Industries & Capital Goods',
      type: 'official_gov',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_min_msme',
      name: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
      type: 'official_gov',
      url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
      status: 'live'
    },
    {
      id: 'src_ogd_reports',
      name: 'Open Government Data Platform (data.gov.in)',
      type: 'dataset_feed',
      url: 'https://data.gov.in/',
      status: 'cached'
    },
    {
      id: 'src_pb_shabd',
      name: 'Prasar Bharati (PB-SHABD Feed Wire)',
      type: 'news_agency',
      url: 'https://shabd.prasarbharati.org/',
      status: 'cached'
    }
  ];

  for (const s of defaultSources) {
    insertSource.run(
      s.id, s.name, s.type, s.url, 1, s.status,
      now, now, 0, now, now
    );
  }
}

function seedInitialArticles() {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM news_articles').get();
  // @ts-ignore
  if (countRow && countRow.count > 0) return;

  const now = new Date();
  const insertArticle = db.prepare(`
    INSERT INTO news_articles (
      id, title, summary, content, source_name, source_type, original_url,
      external_guid, published_at, fetched_at, category, subcategory, keywords,
      language, content_hash, is_relevant, relevance_score, also_reported_by, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const seedArticles = [
    {
      id: 'art_pli_petrochem_01',
      title: 'Union Cabinet Approves Expanded PLI Scheme for Petrochemicals and Polymer Intermediates',
      summary: 'The Ministry of Chemicals & Fertilizers has announced a ₹15,000 Crore Production-Linked Incentive (PLI) scheme targeting key building blocks including ethylene, propylene, and engineering plastics to curb import reliance and accelerate downstream manufacturing.',
      source_name: 'PIB National (Delhi HQ - All Ministries)',
      source_type: 'rss',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2076412',
      external_guid: 'pib_prid_2076412',
      published_at: new Date(now.getTime() - 2 * 3600000).toISOString(),
      category: 'Plastics & Petrochemicals',
      subcategory: 'Incentives & Subsidies',
      keywords: 'PLI, petrochemicals, polymers, HDPE, LDPE, chemicals, manufacturing',
      relevance_score: 95,
      content_hash: 'hash_pli_petrochem_01'
    },
    {
      id: 'art_dfc_logistics_02',
      title: 'Western Dedicated Freight Corridor Completes High-Capacity Feeder Loop Connecting Gujarat Ports',
      summary: 'Dedicated Freight Corridor Corporation of India (DFCCIL) operationalized the feeder connection linking Mundra and Pipavav ports to northern industrial clusters, cutting bulk container turnaround times by 36 hours for plastic and chemical processors.',
      source_name: 'Ministry of Commerce & Industry',
      source_type: 'official_gov',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2075891',
      external_guid: 'pib_prid_2075891',
      published_at: new Date(now.getTime() - 6 * 3600000).toISOString(),
      category: 'Logistics',
      subcategory: 'Freight & Ports',
      keywords: 'freight corridor, logistics, ports, container shipping, transit times',
      relevance_score: 90,
      content_hash: 'hash_dfc_logistics_02'
    },
    {
      id: 'art_customs_exemption_03',
      title: 'Department of Revenue Extends Basic Customs Duty Concession on Polymer-Grade Feedstock',
      summary: 'The Central Board of Indirect Taxes and Customs (CBIC) issued a notification extending concessional import tariffs on polymer-grade naphtha and catalyst inputs through fiscal year 2026-27 to support domestic extrusion converters.',
      source_name: 'Ministry of Finance',
      source_type: 'official_gov',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2074320',
      external_guid: 'pib_prid_2074320',
      published_at: new Date(now.getTime() - 14 * 3600000).toISOString(),
      category: 'Trade & Tariffs',
      subcategory: 'Customs Duty',
      keywords: 'customs duty, tariffs, polymer feedstock, import duty, polymers',
      relevance_score: 92,
      content_hash: 'hash_customs_exemption_03'
    },
    {
      id: 'art_petroleum_allocation_04',
      title: 'Petroleum Ministry Concludes Quarterly Review on Domestic Refined Products & Industrial Fuel Allocations',
      summary: 'MoPNG reviewed allocation quotas across state-owned and private refineries, directing suppliers to maintain mandatory safety inventories of heavy fuel oils and petrochemical naphtha for continuous industrial consumers.',
      source_name: 'Ministry of Petroleum & Natural Gas',
      source_type: 'official_gov',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2073980',
      external_guid: 'pib_prid_2073980',
      published_at: new Date(now.getTime() - 24 * 3600000).toISOString(),
      category: 'Raw Materials',
      subcategory: 'Refining & Allocation',
      keywords: 'petroleum, naphtha, refineries, allocation, crude oil, fuel oil',
      relevance_score: 88,
      content_hash: 'hash_petroleum_allocation_04'
    },
    {
      id: 'art_msme_digital_credit_05',
      title: 'Ministry of MSME Integrates TReDS with Digital Supply Chain Invoicing for Ancillary Units',
      summary: 'A new framework mandates prompt 45-day clearance of commercial invoices for component suppliers serving Tier-1 manufacturing units, reducing working capital strain and improving liquidity in industrial clusters.',
      source_name: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
      source_type: 'official_gov',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2072110',
      external_guid: 'pib_prid_2072110',
      published_at: new Date(now.getTime() - 36 * 3600000).toISOString(),
      category: 'MSME & Industrial Finance',
      subcategory: 'Supply Chain Finance',
      keywords: 'MSME, working capital, TReDS, invoicing, supply chain finance',
      relevance_score: 85,
      content_hash: 'hash_msme_digital_credit_05'
    },
    {
      id: 'art_energy_tariff_06',
      title: 'Ministry of Power Issues Open Access Energy Banking Norms for High-Tension Manufacturing Plants',
      summary: 'New guidelines empower continuous-process manufacturing plants with contract loads above 1 MW to procure round-the-clock green captive power with predictable wheeling and cross-subsidy surcharges.',
      source_name: 'PIB National (Delhi HQ - All Ministries)',
      source_type: 'rss',
      original_url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2071850',
      external_guid: 'pib_prid_2071850',
      published_at: new Date(now.getTime() - 48 * 3600000).toISOString(),
      category: 'Energy',
      subcategory: 'Industrial Power',
      keywords: 'power, electricity tariffs, open access, industrial power, captive energy',
      relevance_score: 84,
      content_hash: 'hash_energy_tariff_06'
    },
    {
      id: 'art_ogd_industrial_report_07',
      title: 'Open Government Data: Monthly Index of Industrial Production (IIP) - Manufacturing Sector Records 5.8% Growth',
      summary: 'National Statistical Office (NSO) dataset released on data.gov.in shows capital goods and plastic products output expanding by 5.8% year-on-year, driven by infrastructure demand and automotive sub-assemblies.',
      source_name: 'Open Government Data Platform (data.gov.in)',
      source_type: 'dataset_feed',
      original_url: 'https://data.gov.in/resource/index-industrial-production-quick-estimates',
      external_guid: 'ogd_iip_report_latest',
      published_at: new Date(now.getTime() - 60 * 3600000).toISOString(),
      category: 'Economic Reports',
      subcategory: 'Industrial Production',
      keywords: 'IIP, industrial production, data.gov.in, growth rate, statistics',
      relevance_score: 82,
      content_hash: 'hash_ogd_industrial_report_07'
    }
  ];

  const nowIso = now.toISOString();
  for (const a of seedArticles) {
    insertArticle.run(
      a.id, a.title, a.summary, a.summary, a.source_name, a.source_type,
      a.original_url, a.external_guid, a.published_at, nowIso, a.category,
      a.subcategory, a.keywords, 'en', a.content_hash, 1, a.relevance_score,
      null, nowIso, nowIso
    );
  }

  // Update source total_articles counters
  db.exec(`
    UPDATE news_sources
    SET total_articles = (
      SELECT COUNT(*) FROM news_articles WHERE news_articles.source_name = news_sources.source_name
    );
  `);
}
