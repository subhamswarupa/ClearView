import { IntelligenceEvent } from '../types';

export const mockIntelligenceEvents: IntelligenceEvent[] = [
  {
    id: 'evt_014',
    headline: 'Supplier Y announces 6-month planned turnaround & maintenance at Paradip refinery',
    source: 'PetroChem India Market Bulletin #014',
    sourceType: 'Synthetic Industry Circular',
    date: '2026-11-08',
    category: 'supplier_disruption',
    verificationStatus: 'unverified',
    relevanceScore: 96,
    summary: 'Report indicates major overhaul beginning May 2027 with pre-turnaround volume rationing starting in 9 days.',
    impactPreview: 'Matches private twin: Supplier Y provides 82% of Raw Material A (Grade HD-500) for Line 2.',
    affectedEntities: ['Supplier Y', 'Raw Material A', 'Line 2', 'Tata Consumer PO#4401']
  },
  {
    id: 'evt_019',
    headline: 'Depression in central Bay of Bengal likely to intensify into cyclonic storm off Odisha coast',
    source: 'IMD Coastal Warning Bulletin',
    sourceType: 'Meteorological Department',
    date: '2026-11-10',
    category: 'weather',
    verificationStatus: 'verified',
    relevanceScore: 84,
    summary: 'Heavy rainfall and highway transit disruption expected along NH-16 corridor between Bhubaneswar and Paradip.',
    impactPreview: 'Inbound truck dispatches from Paradip hub may face 36-48 hr transit delays.',
    affectedEntities: ['Highway NH-16 Route', 'Inbound PO #8892', 'Bhubaneswar Plant']
  },
  {
    id: 'evt_022',
    headline: 'Domestic polymer virgin granule prices rise ₹3,200/tonne following crude surge',
    source: 'FCAInfoweb Commodity Index',
    sourceType: 'Government Benchmark Feed',
    date: '2026-11-09',
    category: 'raw_material',
    verificationStatus: 'verified',
    relevanceScore: 88,
    summary: 'Benchmark HDPE and PP polymer grades increased 2.8% week-on-week due to feedstock cost adjustments.',
    impactPreview: 'Estimated +₹1.25L monthly procurement cost impact if spot orders are not hedged or contracted.',
    affectedEntities: ['Raw Material A', 'Raw Material B', 'Procurement Budget']
  },
  {
    id: 'evt_025',
    headline: 'Ministry of Chemicals & Petrochemicals extends BIS Certification compliance deadline',
    source: 'Press Information Bureau (PIB)',
    sourceType: 'Government Gazette Notification',
    date: '2026-11-06',
    category: 'policy',
    verificationStatus: 'verified',
    relevanceScore: 71,
    summary: 'Enforcement of Quality Control Order for select imported specialty polymers deferred to Q3 2027.',
    impactPreview: 'Gives regulatory flexibility to import alternative additives without immediate penal compliance.',
    affectedEntities: ['Raw Material E', 'Compliance Registry']
  },
  {
    id: 'evt_028',
    headline: 'Social media rumour claims sudden nationwide transport strike across eastern states',
    source: 'Logistics Forum Social Post',
    sourceType: 'Unverified Social Wire',
    date: '2026-11-11',
    category: 'logistics',
    verificationStatus: 'contradicted',
    relevanceScore: 22,
    summary: 'Claim refuted by All India Motor Transport Congress (AIMTC); operations proceed normally.',
    impactPreview: 'Contradiction flagged. System down-weighted impact score to zero to prevent panic purchasing.',
    affectedEntities: ['Fleet Operations', 'Logistics Network']
  }
];
