import { 
  Supplier, 
  MaterialInventoryItem, 
  WarehouseLocationItem,
  WarehouseStorageLocation,
  ProductionLineItem, 
  CustomerOrderItem,
  PurchaseOrderItem,
  FinancialMetric,
  IntelligenceEvent, 
  Recommendation, 
  DecisionRecord, 
  UploadedDataFile,
  OperationalConstraints 
} from '../types';

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup_y',
    name: 'Supplier Y (Paradip Polymers)',
    location: 'Paradip Hub, Odisha',
    leadTimeDays: 8,
    reliabilityScore: 84,
    status: 'at-risk',
    materialsSupplied: ['HDPE 500 Virgin', 'PP Granules'],
    contactEmail: 'logistics@paradippolymers.in',
    paymentTerms: 'Net 30'
  },
  {
    id: 'sup_z',
    name: 'Supplier Z (Apex Polymers)',
    location: 'Bhubaneswar Logistics Corridor, Odisha',
    leadTimeDays: 4,
    reliabilityScore: 98,
    status: 'active',
    materialsSupplied: ['HDPE 500 Virgin', 'LDPE Granules'],
    contactEmail: 'dispatch@apexpolymers.co',
    paymentTerms: 'Net 30'
  },
  {
    id: 'sup_a',
    name: 'Kalinga Resins & Additives',
    location: 'Cuttack Industrial Estate',
    leadTimeDays: 3,
    reliabilityScore: 95,
    status: 'active',
    materialsSupplied: ['Masterbatch Black & Blue', 'Plasticizer Grade B'],
    contactEmail: 'orders@kalingaresins.com',
    paymentTerms: 'Net 15'
  },
  {
    id: 'sup_b',
    name: 'Reliance Eastern Terminal',
    location: 'Haldia Port Terminal, WB',
    leadTimeDays: 7,
    reliabilityScore: 91,
    status: 'active',
    materialsSupplied: ['PP Copolymer Grade 200', 'HDPE Blow-Moulding'],
    contactEmail: 'sales.eastern@ril.com',
    paymentTerms: 'Net 45'
  }
];

export const initialMaterials: MaterialInventoryItem[] = [
  {
    id: 'mat_hdpe_500',
    code: 'RM-HDPE-500',
    name: 'HDPE 500 Virgin Polymer',
    category: 'Thermoplastics',
    usableStock: 4.3,
    reservedStock: 0.5,
    blockedStock: 0.2,
    safetyStock: 1.0,
    dailyBurnRate: 0.47,
    daysOfCover: 9,
    unit: 'Tonnes',
    statusType: 'critical',
    primarySupplierId: 'sup_y',
    lineAssigned: 'Extrusion Line 2',
    lastAudited: 'Today, 06:00 AM'
  },
  {
    id: 'mat_pp_copolymer',
    code: 'RM-PP-200',
    name: 'PP Copolymer High Flow',
    category: 'Polypropylene',
    usableStock: 24.0,
    reservedStock: 2.5,
    blockedStock: 0.0,
    safetyStock: 4.0,
    dailyBurnRate: 0.85,
    daysOfCover: 28,
    unit: 'Tonnes',
    statusType: 'healthy',
    primarySupplierId: 'sup_b',
    lineAssigned: 'Injection Line 1',
    lastAudited: 'Yesterday, 18:00 PM'
  },
  {
    id: 'mat_ldpe_granules',
    code: 'RM-LDPE-04',
    name: 'LDPE Extrusion Granules',
    category: 'Low-Density Polyethylene',
    usableStock: 5.0,
    reservedStock: 1.2,
    blockedStock: 0.4,
    safetyStock: 2.0,
    dailyBurnRate: 0.35,
    daysOfCover: 14,
    unit: 'Tonnes',
    statusType: 'warning',
    primarySupplierId: 'sup_z',
    lineAssigned: 'Blown Film Line 3',
    lastAudited: 'Today, 07:30 AM'
  },
  {
    id: 'mat_masterbatch',
    code: 'RM-MB-BLK',
    name: 'Black Masterbatch Concentrates',
    category: 'Color Additives',
    usableStock: 16.5,
    reservedStock: 1.0,
    blockedStock: 0.0,
    safetyStock: 2.5,
    dailyBurnRate: 0.51,
    daysOfCover: 32,
    unit: 'Tonnes',
    statusType: 'healthy',
    primarySupplierId: 'sup_a',
    lineAssigned: 'Extrusion Line 2 & 3',
    lastAudited: '2 days ago'
  },
  {
    id: 'mat_plasticizer',
    code: 'RM-PL-DOP',
    name: 'Specialty Stabilizer Additive',
    category: 'Chemical Additives',
    usableStock: 1.8,
    reservedStock: 0.3,
    blockedStock: 0.1,
    safetyStock: 0.5,
    dailyBurnRate: 0.08,
    daysOfCover: 22,
    unit: 'Tonnes',
    statusType: 'healthy',
    primarySupplierId: 'sup_a',
    lineAssigned: 'Extrusion Line 2',
    lastAudited: '3 days ago'
  }
];

export const initialProductionLines: ProductionLineItem[] = [
  {
    id: 'line_2',
    name: 'Extrusion Line 2 (Industrial Tubing)',
    product: 'HDPE Corrugated Conduit Pipes',
    plannedOutput: '1,410 kg/day',
    status: 'Risk of Stoppage',
    bufferDays: 9,
    criticalMaterial: 'HDPE 500 Virgin Polymer',
    capacityUtilization: '92%'
  },
  {
    id: 'line_1',
    name: 'Injection Moulding Line 1',
    product: 'Heavy Industrial Tote Bins',
    plannedOutput: '2,550 kg/day',
    status: 'Running',
    bufferDays: 28,
    criticalMaterial: 'PP Copolymer High Flow',
    capacityUtilization: '85%'
  },
  {
    id: 'line_3',
    name: 'Blown Film Line 3',
    product: 'Multi-layer Agricultural Film',
    plannedOutput: '1,050 kg/day',
    status: 'Running',
    bufferDays: 14,
    criticalMaterial: 'LDPE Extrusion Granules',
    capacityUtilization: '78%'
  }
];

export const initialCustomerOrders: CustomerOrderItem[] = [
  {
    orderId: 'PO#4401',
    customer: 'Tata Consumer Packaging Ltd',
    product: 'HDPE Corrugated Conduit 110mm',
    quantity: '18,500 m',
    value: '₹14,20,000',
    dueDate: '14 days (Nov 24)',
    status: 'At Risk',
    lineId: 'line_2'
  },
  {
    orderId: 'PO#4409',
    customer: 'Marico Agro-Industrial Supply',
    product: 'HDPE Conduit 90mm',
    quantity: '12,000 m',
    value: '₹8,90,000',
    dueDate: '18 days (Nov 28)',
    status: 'At Risk',
    lineId: 'line_2'
  },
  {
    orderId: 'PO#4412',
    customer: 'Haldiram Snacks Logistics',
    product: 'Rigid HDPE Containers',
    quantity: '8,000 units',
    value: '₹5,40,000',
    dueDate: '22 days (Dec 02)',
    status: 'At Risk',
    lineId: 'line_2'
  },
  {
    orderId: 'PO#4398',
    customer: 'JSW Steel Plant Maintenance',
    product: 'Heavy Industrial Tote Bins',
    quantity: '500 units',
    value: '₹11,50,000',
    dueDate: '25 days (Dec 05)',
    status: 'On Schedule',
    lineId: 'line_1'
  }
];

export const initialIntelligenceEvents: IntelligenceEvent[] = [
  {
    id: 'evt_014',
    headline: 'Supplier Y announces planned turnaround & maintenance at Paradip refinery unit',
    source: 'PetroChem India Market Bulletin #014',
    sourceType: 'Industry Circular',
    date: '2026-11-08',
    category: 'supplier_disruption',
    verificationStatus: 'verified',
    relevanceScore: 96,
    summary: 'Supplier Y scheduled overhaul will curtail outbound dispatches by 85% starting within 9 days. Allocation quotas enforced across regional accounts.',
    impactPreview: 'Direct impact on your private twin: Supplier Y supplies 82% of HDPE 500 for Extrusion Line 2.',
    affectedEntities: ['Supplier Y', 'RM-HDPE-500', 'Extrusion Line 2', 'Tata Consumer PO#4401', 'Marico PO#4409'],
    operationalAssessment: 'High vulnerability: Current stock runway is 9 days. Requires immediate alternate order placement.'
  },
  {
    id: 'evt_019',
    headline: 'Depression in central Bay of Bengal likely to intensify into cyclonic storm off Odisha coast',
    source: 'IMD Coastal Warning Bulletin',
    sourceType: 'Meteorological Authority',
    date: '2026-11-10',
    category: 'weather',
    verificationStatus: 'verified',
    relevanceScore: 84,
    summary: 'Heavy rainfall and highway transit disruption expected along NH-16 freight corridor between Bhubaneswar and Paradip.',
    impactPreview: 'Inbound road freight from Paradip hub may face 36-48 hr transit delays.',
    affectedEntities: ['Highway NH-16 Route', 'Inbound PO #8892', 'Bhubaneswar Plant'],
    operationalAssessment: 'Secondary supplier Apex Polymers is located on inland route unaffected by coastal gale warnings.'
  },
  {
    id: 'evt_022',
    headline: 'Domestic polymer virgin granule spot prices rise ₹3,200/tonne following crude surge',
    source: 'FCAInfoweb Commodity Index',
    sourceType: 'Market Benchmark Feed',
    date: '2026-11-09',
    category: 'raw_material',
    verificationStatus: 'verified',
    relevanceScore: 88,
    summary: 'Benchmark HDPE and PP polymer grades increased 2.8% week-on-week due to international naphtha feedstock cost adjustments.',
    impactPreview: 'Estimated +₹25,200 total cost variance if emergency spot order of 4.2 tonnes is placed with alternative vendors.',
    affectedEntities: ['RM-HDPE-500', 'RM-PP-200', 'Procurement Budget'],
    operationalAssessment: 'Variance acceptable as ₹28.5L in committed customer revenue is protected.'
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
    affectedEntities: ['RM-PL-DOP', 'Compliance Registry'],
    operationalAssessment: 'No immediate procurement disruption on additives.'
  },
  {
    id: 'evt_028',
    headline: 'Social media claim of sudden nationwide freight truck strike across eastern states',
    source: 'Logistics Forum Social Wire',
    sourceType: 'Social Media Claim',
    date: '2026-11-11',
    category: 'logistics',
    verificationStatus: 'contradicted',
    relevanceScore: 18,
    summary: 'Claim refuted by All India Motor Transport Congress (AIMTC); state corridor operations proceed normally.',
    impactPreview: 'Contradiction flagged. System down-weighted impact score to prevent unnecessary panic purchasing.',
    affectedEntities: ['Freight Logistics Network'],
    operationalAssessment: 'Ignored in calculations due to contradicted status.'
  }
];

export const primaryRecommendation: Recommendation = {
  id: 'rec_hdpe_2026_01',
  title: 'Procure 4.2 Tonnes of HDPE 500 from Pre-Qualified Supplier Z (Apex Polymers)',
  decisionQuestion: 'Should ClearView prepare an emergency purchase order with Supplier Z (Apex Polymers) for 4.2 tonnes at ₹142/kg to avert Line 2 stoppage in 9 days?',
  priority: 'High Priority · Action required within 48 hours',
  urgencyDays: 2,
  whyItMatters: 'Supplier Y turnaround in 9 days will exhaust current usable stock (4.3 tonnes) plus confirmed inbound (0.8 tonnes). Without intervention, Extrusion Line 2 halts on Day 9, jeopardizing 3 customer commitments worth ₹28.5 Lakhs.',
  evidence: {
    external: [
      {
        source: 'PetroChem India Market Bulletin #014',
        date: '2026-11-08',
        detail: 'Planned maintenance confirmed; Paradip refinery dispatch curtailment starts within 9 days.'
      },
      {
        source: 'FCAInfoweb Commodity Index',
        date: '2026-11-09',
        detail: 'Virgin polymer index trending upward (+₹3.20/kg expected by end of month).'
      }
    ],
    internal: [
      'Physical stock audit: 5,000 kg on-hand (500 kg reserved for PO#4380, 200 kg blocked/lab testing).',
      'Net usable inventory = 4,300 kg.',
      'Confirmed inbound shipment PO#8892: 800 kg scheduled delivery in 3 days.',
      'Extrusion Line 2 planned consumption: 470 kg/day.',
      'Total 30-day demand requirement: 14,100 kg.'
    ]
  },
  calculationTrace: [
    { step: '1. Usable Stock', formula: '5,000 kg - 500 kg (reserved) - 200 kg (blocked)', result: '4,300 kg' },
    { step: '2. Effective Inbound', formula: 'Confirmed shipment PO#8892 arriving in 3 days', result: '+800 kg' },
    { step: '3. Total Available', formula: '4,300 kg + 800 kg', result: '5,100 kg' },
    { step: '4. Daily Burn Rate', formula: 'Line 2 planned production schedule', result: '470 kg/day' },
    { step: '5. Days of Coverage', formula: '5,100 kg / 470 kg/day', result: '10.8 days (Breaches 1.0t Safety Stock on Day 9)' },
    { step: '6. Net Material Shortfall', formula: '30-day schedule requirement (14,100 kg) - total available (5,100 kg) - Supplier Y quota (4,800 kg)', result: '4,200 kg (4.2 tonnes)' }
  ],
  impact: {
    stockoutDate: 'Day 9 from today',
    ordersAtRisk: [
      { orderId: 'PO#4401', customer: 'Tata Consumer Packaging Ltd', value: '₹14,20,000', dueDate: '14 days' },
      { orderId: 'PO#4409', customer: 'Marico Agro-Industrial Supply', value: '₹8,90,000', dueDate: '18 days' },
      { orderId: 'PO#4412', customer: 'Haldiram Snacks Logistics', value: '₹5,40,000', dueDate: '22 days' }
    ],
    totalRevenueExposed: '₹28,50,000',
    idleLaborCostPerDay: '₹38,000/day on Line 2'
  },
  options: [
    {
      id: 'opt_1',
      title: 'Option 1: Purchase 4.2t from Supplier Z (Apex Polymers) [Recommended]',
      cost: '₹5,96,400 (Landed: ₹142/kg)',
      costVariance: '+₹25,200 total variance vs baseline',
      deliveryTime: '4 days (arrives Day 4)',
      operationalImpact: 'Zero production downtime. Protects all 3 customer orders and preserves 1.0t safety stock.',
      riskLevel: 'Low',
      isRecommended: true,
      pros: 'Fastest delivery (4 days), certified Grade HD-500, existing credit terms (Net 30), unaffected by coastal storm.',
      cons: '₹6/kg price premium over Supplier Y (+₹25,200 total cost variance).'
    },
    {
      id: 'opt_2',
      title: 'Option 2: Expedite advance replenishment order with existing Supplier Y',
      cost: '₹5,71,200 (Landed: ₹136/kg)',
      costVariance: '₹0 baseline variance',
      deliveryTime: '8 days (arrives Day 8)',
      operationalImpact: 'Extremely tight buffer (0.8 days remaining). High risk if highway transport suffers storm delays.',
      riskLevel: 'Medium',
      isRecommended: false,
      pros: 'Lower unit cost, standard supplier profile.',
      cons: 'High vulnerability to port congestion and NH-16 weather alert. Cut-off margin is razor thin.'
    },
    {
      id: 'opt_3',
      title: 'Option 3: Reschedule Line 2 to alternative SKU (Polypropylene Liner)',
      cost: '₹1,20,000 tooling & changeover cost',
      costVariance: '+₹1,20,000 unbudgeted changeover',
      deliveryTime: 'Immediate (uses existing PP stock)',
      operationalImpact: 'Delays Tata Consumer order by 16 days. Forfeits ₹45,000 late delivery penalty.',
      riskLevel: 'High',
      isRecommended: false,
      pros: 'Utilizes surplus PP inventory without placing new spot purchase.',
      cons: 'Incurs changeover waste, breaches customer SLA, risks relationship with primary client.'
    }
  ]
};

export const initialDecisions: DecisionRecord[] = [
  {
    id: 'DEC-2026-104',
    recommendationId: 'rec_hdpe_2026_01',
    title: 'Alternate Sourcing: 4.2t HDPE 500 via Supplier Z',
    action: 'approved',
    timestamp: '2026-11-25 14:32',
    decidedBy: 'Operations Director',
    rationale: 'Cost variance (+₹25,200) justified to safeguard ₹28.5L in committed customer orders.',
    financialSafeguard: 'Safeguarded ₹28,50,000 committed revenue against ₹5,96,400 PO outlay',
    learnedPreference: 'Rule: Prioritize 4-day delivery over lowest price during active logistics or weather alerts.',
    status: 'Executed'
  },
  {
    id: 'DEC-2026-098',
    recommendationId: 'rec_pp_2026_03',
    title: 'Hedging Q1 PP Copolymer Bulk Procurement',
    action: 'modified',
    timestamp: '2026-11-18 10:15',
    decidedBy: 'Managing Director',
    rationale: 'Volume adjusted from 50 tonnes to 35 tonnes to maintain cash reserve above ₹15L floor.',
    financialSafeguard: 'Preserved cash reserve at ₹16.8L (above ₹15.0L constraint)',
    learnedPreference: 'Rule: Never approve single purchase order exceeding ₹10L if liquid cash drops under ₹15L.',
    status: 'Executed'
  },
  {
    id: 'DEC-2026-089',
    recommendationId: 'rec_mb_2026_02',
    title: 'Spot Sourcing Black Masterbatch Additive',
    action: 'rejected',
    timestamp: '2026-11-12 16:45',
    decidedBy: 'Plant Manager',
    rationale: 'Supplier failed internal quality audit threshold (scored 88% vs 95% minimum requirement).',
    financialSafeguard: 'Prevented defect risk on high-gloss conduit line',
    learnedPreference: 'Rule: Reject any spot vendor lacking ISO 9001 / BIS cert even if lead time is under 48 hours.',
    status: 'Archived'
  }
];

export const initialUploadedFiles: UploadedDataFile[] = [
  {
    id: 'file_01',
    filename: 'materials_inventory_q4.xlsx',
    category: 'Materials',
    rowCount: 5,
    fileSize: '1.4 MB',
    uploadedAt: 'Today, 08:30 AM',
    status: 'Verified & Committed',
    rawData: [
      { 'Material Code': 'RM-HDPE-500', 'Material Name': 'HDPE 500 Virgin Polymer', 'Category': 'Thermoplastics', 'Usable Qty': 4.3, 'Safety Stock': 1.0, 'Daily Burn Rate': 0.47, 'Assigned Line': 'Extrusion Line 2' },
      { 'Material Code': 'RM-PP-200', 'Material Name': 'PP Copolymer High Flow', 'Category': 'Polypropylene', 'Usable Qty': 24.0, 'Safety Stock': 4.0, 'Daily Burn Rate': 0.85, 'Assigned Line': 'Injection Line 1' },
      { 'Material Code': 'RM-LDPE-04', 'Material Name': 'LDPE Extrusion Granules', 'Category': 'Low-Density Polyethylene', 'Usable Qty': 5.0, 'Safety Stock': 2.0, 'Daily Burn Rate': 0.35, 'Assigned Line': 'Blown Film Line 3' },
      { 'Material Code': 'RM-MB-BLK', 'Material Name': 'Black Masterbatch Concentrates', 'Category': 'Color Additives', 'Usable Qty': 16.5, 'Safety Stock': 2.5, 'Daily Burn Rate': 0.51, 'Assigned Line': 'Extrusion Line 2 & 3' },
      { 'Material Code': 'RM-PL-DOP', 'Material Name': 'Specialty Stabilizer Additive', 'Category': 'Chemical Additives', 'Usable Qty': 1.8, 'Safety Stock': 0.5, 'Daily Burn Rate': 0.08, 'Assigned Line': 'Extrusion Line 2' }
    ]
  },
  {
    id: 'file_02',
    filename: 'supplier_master_eastern_corridor.csv',
    category: 'Suppliers',
    rowCount: 4,
    fileSize: '320 KB',
    uploadedAt: 'Yesterday, 14:15 PM',
    status: 'Verified & Committed',
    rawData: [
      { 'Supplier Name': 'Supplier Y (Paradip Polymers)', 'Location': 'Paradip Hub, Odisha', 'Lead Time': 8, 'Reliability (%)': 84, 'Payment Terms': 'Net 30' },
      { 'Supplier Name': 'Supplier Z (Apex Polymers)', 'Location': 'Bhubaneswar Logistics Corridor', 'Lead Time': 4, 'Reliability (%)': 98, 'Payment Terms': 'Net 30' },
      { 'Supplier Name': 'Kalinga Resins & Additives', 'Location': 'Cuttack Industrial Estate', 'Lead Time': 3, 'Reliability (%)': 95, 'Payment Terms': 'Net 15' },
      { 'Supplier Name': 'Reliance Eastern Terminal', 'Location': 'Haldia Port Terminal, WB', 'Lead Time': 7, 'Reliability (%)': 91, 'Payment Terms': 'Net 45' }
    ]
  },
  {
    id: 'file_03',
    filename: 'active_customer_orders_q4.xlsx',
    category: 'Customer Orders',
    rowCount: 4,
    fileSize: '890 KB',
    uploadedAt: 'Yesterday, 11:00 AM',
    status: 'Verified & Committed',
    rawData: [
      { 'Order ID': 'PO#4401', 'Customer': 'Tata Consumer Packaging Ltd', 'Product': 'HDPE Corrugated Conduit 110mm', 'Quantity': '18,500 m', 'Value': '₹14,20,000', 'Due Date': '14 days' },
      { 'Order ID': 'PO#4409', 'Customer': 'Marico Agro-Industrial Supply', 'Product': 'HDPE Conduit 90mm', 'Quantity': '12,000 m', 'Value': '₹8,90,000', 'Due Date': '18 days' },
      { 'Order ID': 'PO#4412', 'Customer': 'Haldiram Snacks Logistics', 'Product': 'Rigid HDPE Containers', 'Quantity': '8,000 units', 'Value': '₹5,40,000', 'Due Date': '22 days' },
      { 'Order ID': 'PO#4398', 'Customer': 'JSW Steel Plant Maintenance', 'Product': 'Heavy Industrial Tote Bins', 'Quantity': '500 units', 'Value': '₹11,50,000', 'Due Date': '25 days' }
    ]
  },
  {
    id: 'file_04',
    filename: 'warehouse_storage_distribution.xlsx',
    category: 'Warehouse',
    rowCount: 4,
    fileSize: '410 KB',
    uploadedAt: '2 days ago',
    status: 'Verified & Committed',
    rawData: [
      { 'Silo / Bay': 'Silo 1 - North Polymer Tank', 'Zone': 'Zone A', 'Capacity (Tonnes)': 50, 'Utilized (Tonnes)': 38.5, 'Status': 'Optimal' },
      { 'Silo / Bay': 'Silo 2 - Extrusion Bulk Silo', 'Zone': 'Zone A', 'Capacity (Tonnes)': 40, 'Utilized (Tonnes)': 36.8, 'Status': 'Near-Capacity' },
      { 'Silo / Bay': 'Warehouse Bay 3 - Bagged Virgin Resins', 'Zone': 'Zone B', 'Capacity (Tonnes)': 65, 'Utilized (Tonnes)': 42.0, 'Status': 'Optimal' },
      { 'Silo / Bay': 'Warehouse Bay 4 - Additives & Masterbatches', 'Zone': 'Zone C', 'Capacity (Tonnes)': 25, 'Utilized (Tonnes)': 18.3, 'Status': 'Optimal' }
    ]
  }
];

export const initialWarehouses: WarehouseLocationItem[] = [
  {
    id: 'wh_1',
    name: 'Silo 1 - North Polymer Tank',
    zone: 'Zone A',
    address: 'Central Chemical Yard, Bay 1',
    capacityTonnes: 50,
    utilizedTonnes: 38.5,
    totalReceivedTonnes: 45.0,
    utilizationPercent: 77,
    temperatureControlled: false,
    activeBatches: 4,
    status: 'high-stock'
  },
  {
    id: 'wh_2',
    name: 'Silo 2 - Extrusion Bulk Silo',
    zone: 'Zone A',
    address: 'Extrusion Feeder Gantry, Bay 2',
    capacityTonnes: 40,
    utilizedTonnes: 36.8,
    totalReceivedTonnes: 39.0,
    utilizationPercent: 92,
    temperatureControlled: false,
    activeBatches: 2,
    status: 'high-stock'
  },
  {
    id: 'wh_3',
    name: 'Warehouse Bay 3 - Bagged Virgin Resins',
    zone: 'Zone B',
    address: 'Finished Materials Depot, Building 2',
    capacityTonnes: 65,
    utilizedTonnes: 42.0,
    totalReceivedTonnes: 55.0,
    utilizationPercent: 65,
    temperatureControlled: true,
    activeBatches: 8,
    status: 'medium-stock'
  },
  {
    id: 'wh_4',
    name: 'Warehouse Bay 4 - Additives & Masterbatches',
    zone: 'Zone C',
    address: 'Specialty Additives Climate Bay',
    capacityTonnes: 25,
    utilizedTonnes: 6.5,
    totalReceivedTonnes: 20.0,
    utilizationPercent: 26,
    temperatureControlled: true,
    activeBatches: 3,
    status: 'low-stock'
  }
];

export const initialPurchaseOrders: PurchaseOrderItem[] = [
  {
    id: 'po_1',
    poNumber: 'PO-2026-901',
    supplierName: 'Supplier Z (Apex Polymers)',
    materialCode: 'RM-HDPE-500',
    quantity: '4.2 Tonnes',
    orderDate: 'Today',
    expectedDelivery: 'In 4 days (Nov 29)',
    status: 'In Transit',
    amount: '₹5,96,400'
  },
  {
    id: 'po_2',
    poNumber: 'PO-2026-892',
    supplierName: 'Supplier Y (Paradip Polymers)',
    materialCode: 'RM-HDPE-500',
    quantity: '0.8 Tonnes',
    orderDate: '3 days ago',
    expectedDelivery: 'In 3 days (Nov 28)',
    status: 'In Transit',
    amount: '₹1,08,800'
  },
  {
    id: 'po_3',
    poNumber: 'PO-2026-884',
    supplierName: 'Kalinga Resins & Additives',
    materialCode: 'RM-MB-BLK',
    quantity: '5.0 Tonnes',
    orderDate: '5 days ago',
    expectedDelivery: 'Delivered',
    status: 'Delivered',
    amount: '₹3,25,000'
  },
  {
    id: 'po_4',
    poNumber: 'PO-2026-879',
    supplierName: 'Reliance Eastern Terminal',
    materialCode: 'RM-PP-200',
    quantity: '15.0 Tonnes',
    orderDate: '8 days ago',
    expectedDelivery: 'Delivered',
    status: 'Delivered',
    amount: '₹18,45,000'
  }
];

export const initialFinancialSummary: FinancialMetric = {
  totalMonthlyProcurement: '₹48.2 Lakhs',
  totalInventoryValuation: '₹96.5 Lakhs',
  cashReserveFloor: '₹15.0 Lakhs',
  currentLiquidReserve: '₹18.2 Lakhs',
  projectedShortfallRisk: '₹28.5 Lakhs',
  spotPriceVarianceCost: '+₹25,200'
};

export const defaultConstraints: OperationalConstraints = {
  minCashReserveFloor: 15.0, // ₹15.0 Lakhs
  maxProcurementLeadTimeDays: 7, // 7 Days
  safetyStockCoverDays: 10, // 10 Days
  minSupplierReliability: 90, // 90%
  autoEscalateDaysThreshold: 3 // 3 Days
};

export const initialStorageLocations: WarehouseStorageLocation[] = [
  // Zone A: Receiving
  {
    id: 'A-01-01',
    zoneId: 'Zone A',
    zoneName: 'Receiving Dock & Inspection',
    materialId: 'mat_hdpe_500',
    materialName: 'HDPE 500 Virgin Inbound Inspection',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 18.0,
    currentStockTonnes: 14.5,
    stockConsumedTonnes: 3.5,
    dailyConsumptionTonnes: 1.2,
    safetyStockTonnes: 3.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 72.5
  },
  {
    id: 'A-01-02',
    zoneId: 'Zone A',
    zoneName: 'Receiving Dock & Inspection',
    materialId: 'mat_ldpe_granules',
    materialName: 'LDPE Stage Quarantined Lot #992',
    capacityTonnes: 15.0,
    totalReceivedTonnes: 8.0,
    currentStockTonnes: 7.2,
    stockConsumedTonnes: 0.8,
    dailyConsumptionTonnes: 0.5,
    safetyStockTonnes: 2.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 48.0
  },
  {
    id: 'A-01-03',
    zoneId: 'Zone A',
    zoneName: 'Receiving Dock & Inspection',
    materialName: 'Unassigned Dock Bay 3',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },
  {
    id: 'A-01-04',
    zoneId: 'Zone A',
    zoneName: 'Receiving Dock & Inspection',
    materialName: 'Unassigned Dock Bay 4',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone B: Raw Materials (Contains the 4 Core Silos: wh_1, wh_2, wh_3, wh_4)
  {
    id: 'B-01-01',
    warehouseId: 'wh_1',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialId: 'mat_hdpe_500',
    materialName: 'HDPE 500 Virgin Polymer (Silo 1)',
    capacityTonnes: 50.0,
    totalReceivedTonnes: 45.0,
    currentStockTonnes: 38.5,
    stockConsumedTonnes: 6.5,
    dailyConsumptionTonnes: 1.45,
    safetyStockTonnes: 8.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 77.0
  },
  {
    id: 'B-01-02',
    warehouseId: 'wh_2',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialId: 'mat_hdpe_blow',
    materialName: 'HDPE Blow-Moulding Resin (Silo 2)',
    capacityTonnes: 40.0,
    totalReceivedTonnes: 40.0,
    currentStockTonnes: 36.8,
    stockConsumedTonnes: 3.2,
    dailyConsumptionTonnes: 1.1,
    safetyStockTonnes: 6.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 92.0
  },
  {
    id: 'B-01-03',
    warehouseId: 'wh_3',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialId: 'mat_pp_copolymer',
    materialName: 'PP Copolymer High Flow (Bay 3)',
    capacityTonnes: 30.0,
    totalReceivedTonnes: 26.0,
    currentStockTonnes: 19.5,
    stockConsumedTonnes: 6.5,
    dailyConsumptionTonnes: 0.85,
    safetyStockTonnes: 5.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 65.0
  },
  {
    id: 'B-01-04',
    warehouseId: 'wh_4',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialId: 'mat_masterbatch',
    materialName: 'Masterbatch Black & Additives (Bay 4)',
    capacityTonnes: 25.0,
    totalReceivedTonnes: 22.0,
    currentStockTonnes: 6.5,
    stockConsumedTonnes: 15.5,
    dailyConsumptionTonnes: 0.52,
    safetyStockTonnes: 4.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'low-stock',
    utilizationPercent: 26.0
  },
  {
    id: 'B-02-01',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialId: 'mat_ldpe_granules',
    materialName: 'LDPE Extrusion Granules',
    capacityTonnes: 35.0,
    totalReceivedTonnes: 30.0,
    currentStockTonnes: 18.2,
    stockConsumedTonnes: 11.8,
    dailyConsumptionTonnes: 0.7,
    safetyStockTonnes: 5.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 52.0
  },
  {
    id: 'B-02-02',
    zoneId: 'Zone B',
    zoneName: 'Raw Materials & Bulk Silos',
    materialName: 'Empty Bulk Bay B-02',
    capacityTonnes: 30.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone C: Components
  {
    id: 'C-01-01',
    zoneId: 'Zone C',
    zoneName: 'Moulding Components & Inserts',
    materialId: 'comp_brass_inserts',
    materialName: 'M4/M6 Threaded Brass Inserts',
    capacityTonnes: 10.0,
    totalReceivedTonnes: 9.5,
    currentStockTonnes: 8.2,
    stockConsumedTonnes: 1.3,
    dailyConsumptionTonnes: 0.25,
    safetyStockTonnes: 1.5,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 82.0
  },
  {
    id: 'C-01-02',
    zoneId: 'Zone C',
    zoneName: 'Moulding Components & Inserts',
    materialId: 'comp_gaskets',
    materialName: 'NBR High-Pressure O-Ring Gaskets',
    capacityTonnes: 8.0,
    totalReceivedTonnes: 6.0,
    currentStockTonnes: 3.4,
    stockConsumedTonnes: 2.6,
    dailyConsumptionTonnes: 0.18,
    safetyStockTonnes: 1.2,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 42.5
  },
  {
    id: 'C-01-03',
    zoneId: 'Zone C',
    zoneName: 'Moulding Components & Inserts',
    materialId: 'comp_fasteners',
    materialName: 'SS304 Quick-Release Fasteners',
    capacityTonnes: 6.0,
    totalReceivedTonnes: 5.5,
    currentStockTonnes: 1.2,
    stockConsumedTonnes: 4.3,
    dailyConsumptionTonnes: 0.2,
    safetyStockTonnes: 1.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'low-stock',
    utilizationPercent: 20.0
  },
  {
    id: 'C-01-04',
    zoneId: 'Zone C',
    zoneName: 'Moulding Components & Inserts',
    materialName: 'Empty Component Rack C-04',
    capacityTonnes: 8.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone D: Assembly
  {
    id: 'D-01-01',
    zoneId: 'Zone D',
    zoneName: 'WIP Assembly & Sub-Units',
    materialId: 'wip_conduit_sub',
    materialName: 'Corrugated 90mm Extruded Sub-Assembly',
    capacityTonnes: 12.0,
    totalReceivedTonnes: 11.0,
    currentStockTonnes: 9.6,
    stockConsumedTonnes: 1.4,
    dailyConsumptionTonnes: 0.6,
    safetyStockTonnes: 2.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 80.0
  },
  {
    id: 'D-01-02',
    zoneId: 'Zone D',
    zoneName: 'WIP Assembly & Sub-Units',
    materialId: 'wip_tote_bases',
    materialName: 'Heavy Industrial Tote Molded Bases',
    capacityTonnes: 14.0,
    totalReceivedTonnes: 12.0,
    currentStockTonnes: 7.0,
    stockConsumedTonnes: 5.0,
    dailyConsumptionTonnes: 0.45,
    safetyStockTonnes: 2.5,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 50.0
  },
  {
    id: 'D-01-03',
    zoneId: 'Zone D',
    zoneName: 'WIP Assembly & Sub-Units',
    materialName: 'Staging Assembly Floor D-03',
    capacityTonnes: 12.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone E: Packaging
  {
    id: 'E-01-01',
    zoneId: 'Zone E',
    zoneName: 'Packaging & Cartons',
    materialId: 'pkg_pallet_stretch',
    materialName: 'Industrial 23μm Stretch Wrap Film',
    capacityTonnes: 10.0,
    totalReceivedTonnes: 9.0,
    currentStockTonnes: 7.8,
    stockConsumedTonnes: 1.2,
    dailyConsumptionTonnes: 0.3,
    safetyStockTonnes: 1.5,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 78.0
  },
  {
    id: 'E-01-02',
    zoneId: 'Zone E',
    zoneName: 'Packaging & Cartons',
    materialId: 'pkg_cartons_corrugated',
    materialName: '5-Ply Heavy Export Corrugated Boxes',
    capacityTonnes: 15.0,
    totalReceivedTonnes: 14.0,
    currentStockTonnes: 3.8,
    stockConsumedTonnes: 10.2,
    dailyConsumptionTonnes: 0.65,
    safetyStockTonnes: 2.5,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'low-stock',
    utilizationPercent: 25.3
  },
  {
    id: 'E-01-03',
    zoneId: 'Zone E',
    zoneName: 'Packaging & Cartons',
    materialName: 'Packaging Bay E-03',
    capacityTonnes: 12.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone F: Finished Goods
  {
    id: 'F-01-01',
    zoneId: 'Zone F',
    zoneName: 'Finished Goods Inventory',
    materialId: 'fg_tata_conduit',
    materialName: 'Tata Consumer 50mm Conduit Spools (PO#4401)',
    capacityTonnes: 25.0,
    totalReceivedTonnes: 22.0,
    currentStockTonnes: 18.5,
    stockConsumedTonnes: 3.5,
    dailyConsumptionTonnes: 1.1,
    safetyStockTonnes: 4.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 74.0
  },
  {
    id: 'F-01-02',
    zoneId: 'Zone F',
    zoneName: 'Finished Goods Inventory',
    materialId: 'fg_marico_tubing',
    materialName: 'Marico 90mm Agricultural Tubing (PO#4409)',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 16.0,
    currentStockTonnes: 11.2,
    stockConsumedTonnes: 4.8,
    dailyConsumptionTonnes: 0.8,
    safetyStockTonnes: 3.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 56.0
  },
  {
    id: 'F-01-03',
    zoneId: 'Zone F',
    zoneName: 'Finished Goods Inventory',
    materialId: 'fg_jsw_bins',
    materialName: 'JSW Steel Heavy Tote Bins (PO#4398)',
    capacityTonnes: 18.0,
    totalReceivedTonnes: 15.0,
    currentStockTonnes: 14.2,
    stockConsumedTonnes: 0.8,
    dailyConsumptionTonnes: 0.4,
    safetyStockTonnes: 2.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'high-stock',
    utilizationPercent: 78.9
  },
  {
    id: 'F-01-04',
    zoneId: 'Zone F',
    zoneName: 'Finished Goods Inventory',
    materialName: 'Open Staging Rack F-04',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  },

  // Zone G: Shipping
  {
    id: 'G-01-01',
    zoneId: 'Zone G',
    zoneName: 'Outbound Dispatch & Shipping',
    materialId: 'ship_dispatch_batch1',
    materialName: 'Outbound Haldiram Dispatch Batch #4412',
    capacityTonnes: 20.0,
    totalReceivedTonnes: 18.0,
    currentStockTonnes: 5.5,
    stockConsumedTonnes: 12.5,
    dailyConsumptionTonnes: 1.5,
    safetyStockTonnes: 2.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'low-stock',
    utilizationPercent: 27.5
  },
  {
    id: 'G-01-02',
    zoneId: 'Zone G',
    zoneName: 'Outbound Dispatch & Shipping',
    materialId: 'ship_dispatch_batch2',
    materialName: 'West Bengal Logistics Freight Carrier 02',
    capacityTonnes: 25.0,
    totalReceivedTonnes: 20.0,
    currentStockTonnes: 12.0,
    stockConsumedTonnes: 8.0,
    dailyConsumptionTonnes: 1.0,
    safetyStockTonnes: 3.0,
    unit: 'Tonnes',
    isOccupied: true,
    status: 'medium-stock',
    utilizationPercent: 48.0
  },
  {
    id: 'G-01-03',
    zoneId: 'Zone G',
    zoneName: 'Outbound Dispatch & Shipping',
    materialName: 'Empty Dispatch Bay G-03',
    capacityTonnes: 25.0,
    totalReceivedTonnes: 0.0,
    currentStockTonnes: 0.0,
    stockConsumedTonnes: 0.0,
    dailyConsumptionTonnes: 0.0,
    safetyStockTonnes: 0.0,
    unit: 'Tonnes',
    isOccupied: false,
    status: 'empty',
    utilizationPercent: 0.0
  }
];
