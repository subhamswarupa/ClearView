export interface ScenarioStepData {
  step: number;
  label: string;
  title: string;
  badge: string;
  badgeColor: 'warning' | 'primary' | 'danger' | 'success';
  description: string;
}

export const mockScenarioSteps: ScenarioStepData[] = [
  {
    step: 1,
    label: 'Step 1: Event Published',
    title: 'A supplier disruption has been reported in external market intelligence',
    badge: 'Unverified · Corroboration Pending',
    badgeColor: 'warning',
    description: 'PetroChem India Market Bulletin #014 reports that Supplier Y has scheduled a major maintenance turnaround at its Paradip petrochemical refinery starting in May 2027, with preliminary feedstock quotas taking effect immediately.'
  },
  {
    step: 2,
    label: 'Step 2: Matched to Your Business',
    title: 'Matched to your private Business Digital Twin with zero cloud leakage',
    badge: '4 Dependency Nodes Matched',
    badgeColor: 'primary',
    description: 'Local ClearView engine compares the broadcast event taxonomy against your private relational graph: Supplier Y → Raw Material A (Grade HD-500) → Production Line 2 (Extrusion) → 3 Confirmed Customer Orders.'
  },
  {
    step: 3,
    label: 'Step 3: Impact Calculated',
    title: 'Deterministic calculation engine projects stockout and order exposure',
    badge: 'High Operational Risk · 9 Days Cover',
    badgeColor: 'danger',
    description: 'Based on 4.3t usable inventory, 0.8t confirmed inbound, and 470 kg/day consumption, available stock will breach safety threshold on Day 9. Net material shortfall is 4.2 tonnes across the planned 30-day production schedule.'
  },
  {
    step: 4,
    label: 'Step 4: Options Compared',
    title: 'Constraint-ranked decision alternatives with full trade-off audibility',
    badge: 'Recommendation Ready for Approval',
    badgeColor: 'success',
    description: 'ClearView generates 3 auditable pathways. Sourcing 4.2 tonnes from pre-qualified Supplier Z (Apex Polymers) at ₹142/kg with 4-day delivery eliminates downtime risk while complying with working capital constraints.'
  }
];

export const mockDigitalTwinNodes = [
  {
    id: 'node-sup-y',
    type: 'Supplier',
    title: 'Supplier Y (Paradip)',
    category: 'supplier',
    status: 'warning',
    statusText: 'Rationing Alert',
    quantity: 'Supplies 82% of RMA-500',
    details: {
      location: 'Paradip Port Cluster, Odisha',
      leadTime: '8 days',
      reliabilityScore: '94%',
      contractStatus: 'Active Blanket PO',
      paymentTerms: 'Net 45 Days',
      riskFactor: 'Subject to 6-month planned turnaround bulletin'
    }
  },
  {
    id: 'node-sup-z',
    type: 'Supplier (Backup)',
    title: 'Supplier Z (Apex Polymers)',
    category: 'supplier',
    status: 'healthy',
    statusText: 'Qualified & Active',
    quantity: 'Supplies 18% of RMA-500',
    details: {
      location: 'Cuttack Industrial Estate, Odisha',
      leadTime: '4 days',
      reliabilityScore: '97%',
      contractStatus: 'Spot Contract Available',
      paymentTerms: 'Net 30 Days',
      riskFactor: 'Premium pricing (+₹6/kg)'
    }
  },
  {
    id: 'node-mat-a',
    type: 'Raw Material',
    title: 'Raw Material A (HDPE 500)',
    category: 'material',
    status: 'warning',
    statusText: 'Shortfall: 4.2 t',
    quantity: '8.3t available (4.3t usable)',
    details: {
      specification: 'Virgin High-Density Polyethylene Grade 500',
      safetyStock: '1,000 kg',
      dailyConsumption: '470 kg/day',
      daysOfCover: '9 Days',
      allocatedOrders: '3 Customer Orders'
    }
  },
  {
    id: 'node-mat-b',
    type: 'Raw Material',
    title: 'Raw Material B (PP Copolymer)',
    category: 'material',
    status: 'healthy',
    statusText: 'Buffer: 28 Days',
    quantity: '24.0t available',
    details: {
      specification: 'Polypropylene Copolymer Grade 200',
      safetyStock: '3,500 kg',
      dailyConsumption: '720 kg/day',
      daysOfCover: '28 Days',
      allocatedOrders: 'Line 1 Blow Molding'
    }
  },
  {
    id: 'node-line-2',
    type: 'Production Line',
    title: 'Line 2 — Extrusion Film',
    category: 'line',
    status: 'warning',
    statusText: 'Stop projected Day 9',
    quantity: 'Capacity: 1.2 t / day',
    details: {
      process: 'Cast Film & Multi-layer Extrusion',
      activeShift: '2 Shifts (16 hrs/day)',
      hourlyOutput: '75 kg/hr',
      idleCost: '₹38,000 / day',
      constraint: 'Requires continuous Grade HD-500 feedstock'
    }
  },
  {
    id: 'node-prod-01',
    type: 'Finished Product',
    title: 'Heavy-Duty Industrial Liner',
    category: 'product',
    status: 'warning',
    statusText: '3 Batches at Risk',
    quantity: 'Target: 18,000 Units',
    details: {
      bomCode: 'BOM-LINER-HD-v3',
      materialPerUnit: '0.68 kg Raw Material A',
      scrapRate: '2.5%',
      salesMargin: '24.2%',
      fulfillmentStatus: 'At Risk on Day 12'
    }
  },
  {
    id: 'node-order-4401',
    type: 'Customer Order',
    title: 'Tata Consumer PO#4401',
    category: 'order',
    status: 'warning',
    statusText: 'Due in 14 Days',
    quantity: '10,000 Units (₹14.2L)',
    details: {
      customer: 'Tata Consumer Products Ltd',
      destination: 'Kolkata Depot',
      dispatchDeadline: '2026-11-25',
      penaltyClause: '0.5% per day delay',
      commercialImportance: 'Tier 1 Enterprise Client'
    }
  },
  {
    id: 'node-order-4409',
    type: 'Customer Order',
    title: 'Marico Agro PO#4409',
    category: 'order',
    status: 'warning',
    statusText: 'Due in 18 Days',
    quantity: '5,000 Units (₹8.9L)',
    details: {
      customer: 'Marico Agro-Industrial Corp',
      destination: 'Ranchi Plant',
      dispatchDeadline: '2026-11-29',
      penaltyClause: 'Standard terms',
      commercialImportance: 'Recurring Monthly Account'
    }
  }
];

export const mockForecastingData = [
  { day: 'Day 1', stock: 5100, consumption: 470, safetyStock: 1000, projectedStock: 4630, incoming: 0 },
  { day: 'Day 2', stock: 4630, consumption: 470, safetyStock: 1000, projectedStock: 4160, incoming: 0 },
  { day: 'Day 3', stock: 4160, consumption: 470, safetyStock: 1000, projectedStock: 4490, incoming: 800 }, // Inbound +800
  { day: 'Day 4', stock: 4490, consumption: 470, safetyStock: 1000, projectedStock: 4020, incoming: 0 },
  { day: 'Day 5', stock: 4020, consumption: 470, safetyStock: 1000, projectedStock: 3550, incoming: 0 },
  { day: 'Day 6', stock: 3550, consumption: 470, safetyStock: 1000, projectedStock: 3080, incoming: 0 },
  { day: 'Day 7', stock: 3080, consumption: 470, safetyStock: 1000, projectedStock: 2610, incoming: 0 },
  { day: 'Day 8', stock: 2610, consumption: 470, safetyStock: 1000, projectedStock: 2140, incoming: 0 },
  { day: 'Day 9', stock: 2140, consumption: 470, safetyStock: 1000, projectedStock: 1670, incoming: 0 },
  { day: 'Day 10', stock: 1670, consumption: 470, safetyStock: 1000, projectedStock: 1200, incoming: 0 },
  { day: 'Day 11', stock: 1200, consumption: 470, safetyStock: 1000, projectedStock: 730, incoming: 0 }, // Breaches safety stock
  { day: 'Day 12', stock: 730, consumption: 470, safetyStock: 1000, projectedStock: 260, incoming: 0 },
  { day: 'Day 13', stock: 260, consumption: 470, safetyStock: 1000, projectedStock: -210, incoming: 0 }, // Stockout!
  { day: 'Day 14', stock: 0, consumption: 470, safetyStock: 1000, projectedStock: -680, incoming: 0 },
  { day: 'Day 15', stock: 0, consumption: 470, safetyStock: 1000, projectedStock: -1150, incoming: 0 }
];
