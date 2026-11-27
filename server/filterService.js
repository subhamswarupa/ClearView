// @ts-check
import crypto from 'node:crypto';

/**
 * 12 Manufacturing Intelligence Categories
 */
export const CATEGORY_DEFINITIONS = [
  {
    id: 'manufacturing',
    label: 'Manufacturing & Industrial Policy',
    color: '#8B5CF6',
    keywords: [
      'manufactur', 'factory', 'industrial policy', 'production', 'production-linked',
      'pli scheme', 'make in india', 'heavy industries', 'capital goods', 'machinery',
      'automation', 'plant capacity', 'indigenisation', 'foundry', 'fabrication'
    ]
  },
  {
    id: 'raw_materials',
    label: 'Raw Materials & Petrochemicals',
    color: '#F59E0B',
    keywords: [
      'raw material', 'petroleum', 'petrochemical', 'feedstock', 'naphtha', 'crude oil',
      'refinery', 'refining', 'chemical', 'fertilizer', 'bulk chemical', 'solvent',
      'olefin', 'benzene', 'toluene', 'xylene', 'ethylene', 'propylene'
    ]
  },
  {
    id: 'plastics_polymers',
    label: 'Plastics & Polymers',
    color: '#EC4899',
    keywords: [
      'plastic', 'polymer', 'hdpe', 'ldpe', 'lldpe', 'polypropylene', 'polyethylene',
      'masterbatch', 'resin', 'thermoplastic', 'injection mold', 'extrusion', 'blow molding',
      'pvc', 'pcr', 'recycled plastic', 'polymer prices', 'granules'
    ]
  },
  {
    id: 'trade_export',
    label: 'Import & Export',
    color: '#3B82F6',
    keywords: [
      'export', 'import', 'foreign trade', 'dgft', 'export promotion', 'shipment',
      'trade deficit', 'trade agreement', 'fta', 'anti-dumping duty', 'countervailing',
      'customs valuation', 'import substitution'
    ]
  },
  {
    id: 'tariffs',
    label: 'Trade & Tariffs',
    color: '#EF4444',
    keywords: [
      'customs duty', 'tariff', 'cess', 'basic customs duty', 'bcd', 'safeguard duty',
      'exemption notification', 'cbic', 'trade tariff', 'duty drawback', 'advance authorization'
    ]
  },
  {
    id: 'energy',
    label: 'Energy & Electricity',
    color: '#10B981',
    keywords: [
      'electricity', 'power tariff', 'grid', 'industrial power', 'power supply',
      'captive power', 'open access', 'renewable energy', 'solar', 'natural gas',
      'piped gas', 'lng', 'fuel price', 'cng', 'coal linkage'
    ]
  },
  {
    id: 'logistics',
    label: 'Logistics & Transportation',
    color: '#06B6D4',
    keywords: [
      'logistic', 'freight', 'freight corridor', 'dfccil', 'rail freight', 'container',
      'cargo', 'port congestion', 'turnaround time', 'coastal shipping', 'inland waterway',
      'trucking', 'warehouse', 'multimodal logistics', 'supply chain'
    ]
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    color: '#6366F1',
    keywords: [
      'infrastructure', 'expressway', 'highway', 'industrial corridor', 'industrial park',
      'plug and play', 'sez', 'pm gati shakti', 'national infrastructure pipeline', 'port expansion'
    ]
  },
  {
    id: 'msme_finance',
    label: 'MSME & Industrial Finance',
    color: '#F97316',
    keywords: [
      'msme', 'working capital', 'treds', 'credit guarantee', 'cgtmse', 'udyam',
      'invoicing', 'interest subvention', 'industrial finance', 'bank credit', 'capex'
    ]
  },
  {
    id: 'regulations',
    label: 'Government Regulations',
    color: '#A855F7',
    keywords: [
      'regulation', 'compliance', 'bis standard', 'quality control order', 'qco',
      'cpcb', 'pollution control', 'epr', 'extended producer responsibility',
      'factory act', 'labour code', 'industrial safety'
    ]
  },
  {
    id: 'economic_reports',
    label: 'Economic & Market Reports',
    color: '#14B8A6',
    keywords: [
      'index of industrial production', 'iip', 'pmi', 'gdp', 'inflation', 'wpi',
      'cpi', 'data.gov.in', 'economic report', 'industrial output', 'statistical estimate'
    ]
  },
  {
    id: 'business_updates',
    label: 'Other Business Updates',
    color: '#64748B',
    keywords: [
      'commerce', 'industry', 'minister', 'review meeting', 'advisory', 'tender',
      'procurement', 'cabinet approval', 'memorandum', 'mou', 'partnership'
    ]
  }
];

/**
 * Computes deterministic hash for deduplication
 */
export function computeContentHash(title, pubDate, url = '') {
  const normTitle = (title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const normDate = (pubDate || '').slice(0, 10);
  const normUrl = (url || '').split('?')[0].toLowerCase();
  return crypto.createHash('sha256').update(`${normTitle}:${normDate}:${normUrl}`).digest('hex').slice(0, 32);
}

/**
 * Strips HTML tags and entities
 */
export function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Analyzes text, returns matched category, relevance score, and keywords
 */
export function classifyArticle(title, description = '') {
  const fullText = `${title || ''} ${description || ''}`.toLowerCase();
  let bestCategory = CATEGORY_DEFINITIONS[CATEGORY_DEFINITIONS.length - 1]; // default 'Other'
  let highestMatchCount = 0;
  const matchedKeywords = [];

  for (const cat of CATEGORY_DEFINITIONS) {
    let matchCount = 0;
    for (const kw of cat.keywords) {
      if (fullText.includes(kw)) {
        matchCount++;
        if (!matchedKeywords.includes(kw)) matchedKeywords.push(kw);
      }
    }
    if (matchCount > highestMatchCount) {
      highestMatchCount = matchCount;
      bestCategory = cat;
    }
  }

  // Calculate Relevance Score (0-100)
  // Direct manufacturing or polymer keywords get higher baseline score
  const isDirectManufacturing = /pli|polymer|plastic|hdpe|ldpe|polypropylene|petrochem|naphtha|factory|industrial policy/i.test(fullText);
  const isTariffOrLogistics = /customs duty|tariff|freight|port|cargo|dfccil|import duty/i.test(fullText);
  const isEconomicOrEnergy = /power|electricity|iip|msme|capital goods|export/i.test(fullText);

  let score = 50;
  if (isDirectManufacturing) {
    score = Math.min(98, 85 + highestMatchCount * 3);
  } else if (isTariffOrLogistics) {
    score = Math.min(94, 78 + highestMatchCount * 3);
  } else if (isEconomicOrEnergy) {
    score = Math.min(88, 70 + highestMatchCount * 2);
  } else if (highestMatchCount > 0) {
    score = Math.min(75, 55 + highestMatchCount * 4);
  } else {
    // If no manufacturing keywords matched at all
    score = 30;
  }

  const isRelevant = score >= 50;

  return {
    category: bestCategory.label,
    categoryId: bestCategory.id,
    categoryColor: bestCategory.color,
    relevanceScore: score,
    isRelevant,
    keywords: matchedKeywords.slice(0, 8).join(', ')
  };
}
