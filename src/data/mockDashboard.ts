export const mockDashboardData = {
  overviewStats: {
    totalMaterials: 48,
    activeSuppliers: 12,
    productionOrders: 18,
    pendingPurchaseOrders: 7,
    openRecommendations: 2,
    inventoryHealthPct: 87.5,
    monthlyProcurement: '₹48.2 Lakhs',
    totalInventoryValue: '₹86.5 Lakhs',
    projectedShortfallExposure: '₹18.6 Lakhs'
  },
  
  criticalAlert: {
    title: 'What needs attention',
    severity: 'High Risk',
    category: 'Supplier Disruption',
    headline: 'Supplier Y shutdown may stop Line 2 in 9 days.',
    impactSummary: 'Disruption at Paradip refinery will halt Raw Material A supply. Current inventory cannot satisfy scheduled orders.',
    daysOfCover: 9,
    ordersAtRisk: 3,
    materialShortfall: '4.2 t',
    financialExposure: '₹28.5L'
  },

  materialsInventory: [
    {
      id: 'mat_01',
      code: 'RMA-500',
      name: 'Raw Material A (HDPE Grade 5)',
      availableStock: '8.3 tonnes',
      requiredStock: '12.5 tonnes',
      shortfall: '4.2 tonnes',
      status: 'Shortage',
      statusType: 'danger',
      daysOfCover: 9,
      safetyStock: '1.0 tonne',
      primarySupplier: 'Supplier Y (Paradip)',
      lineAssigned: 'Line 2 (Extrusion)'
    },
    {
      id: 'mat_02',
      code: 'RMB-200',
      name: 'Raw Material B (PP Copolymer)',
      availableStock: '24.0 tonnes',
      requiredStock: '18.0 tonnes',
      shortfall: '0.0 tonnes',
      status: 'Healthy',
      statusType: 'healthy',
      daysOfCover: 28,
      safetyStock: '3.5 tonnes',
      primarySupplier: 'PolyTech India Ltd',
      lineAssigned: 'Line 1 (Blow Molding)'
    },
    {
      id: 'mat_03',
      code: 'RMC-105',
      name: 'Raw Material C (LDPE Granules)',
      availableStock: '5.0 tonnes',
      requiredStock: '9.0 tonnes',
      shortfall: '4.0 tonnes',
      status: 'Low Stock',
      statusType: 'warning',
      daysOfCover: 14,
      safetyStock: '2.0 tonnes',
      primarySupplier: 'Oriental Resins Corp',
      lineAssigned: 'Line 3 (Injection)'
    },
    {
      id: 'mat_04',
      code: 'RMD-080',
      name: 'Raw Material D (White Masterbatch)',
      availableStock: '16.5 tonnes',
      requiredStock: '14.0 tonnes',
      shortfall: '0.0 tonnes',
      status: 'Healthy',
      statusType: 'healthy',
      daysOfCover: 32,
      safetyStock: '2.0 tonnes',
      primarySupplier: 'Apex Polymers Ltd',
      lineAssigned: 'All Lines'
    },
    {
      id: 'mat_05',
      code: 'RME-310',
      name: 'Raw Material E (Plasticizer Additive)',
      availableStock: '3.2 tonnes',
      requiredStock: '7.5 tonnes',
      shortfall: '4.3 tonnes',
      status: 'Shortage',
      statusType: 'danger',
      daysOfCover: 8,
      safetyStock: '1.5 tonnes',
      primarySupplier: 'Coastal Chemicals',
      lineAssigned: 'Line 2 (Extrusion)'
    }
  ],

  productionLines: [
    {
      name: 'Line 1 — Heavy Blow Molding',
      utilization: 92,
      status: 'Operational',
      statusColor: 'success',
      activeProduct: '5L Agro-chem Canister',
      bottleneck: 'None'
    },
    {
      name: 'Line 2 — Extrusion Film & Liners',
      utilization: 64,
      status: 'At Risk in 9 Days',
      statusColor: 'danger',
      activeProduct: 'Heavy-Duty Industrial Liner',
      bottleneck: 'Raw Material A (4.2t Shortfall)'
    },
    {
      name: 'Line 3 — Injection Cap Molding',
      utilization: 85,
      status: 'Operational (Monitored)',
      statusColor: 'warning',
      activeProduct: 'Tamper-Evident Caps 38mm',
      bottleneck: 'Material C buffer low'
    }
  ]
};
