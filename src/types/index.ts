export type Language = 'en' | 'hi';

export interface TrustIndicator {
  icon: string;
  label: string;
}

export interface MetricCard {
  label: string;
  value: string | number;
  subtext?: string;
  status?: 'healthy' | 'warning' | 'danger';
}

export interface DependencyNode {
  id: string;
  name: string;
  type: 'supplier' | 'material' | 'product' | 'order' | 'line';
  status: 'healthy' | 'warning' | 'danger';
  details: {
    title: string;
    description: string;
    quantity?: string;
    dependencies: string[];
    records: string[];
    provenance: string;
    leadTime?: string;
    reliability?: string;
  };
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  leadTimeDays: number;
  reliabilityScore: number; // 0-100
  status: 'active' | 'at-risk' | 'disrupted';
  materialsSupplied: string[];
  contactEmail: string;
  paymentTerms: string;
}

export interface MaterialInventoryItem {
  id: string;
  code: string;
  name: string;
  category: string;
  usableStock: number; // in tonnes or kg
  reservedStock: number;
  blockedStock: number;
  safetyStock: number;
  dailyBurnRate: number;
  daysOfCover: number;
  unit: string;
  statusType: 'healthy' | 'warning' | 'critical';
  primarySupplierId: string;
  lineAssigned: string;
  lastAudited: string;
}

export interface WarehouseLocationItem {
  id: string;
  name: string;
  zone: string;
  address: string;
  capacityTonnes: number;
  utilizedTonnes: number; // Current Stock Remaining
  totalReceivedTonnes?: number; // Total Stock Received
  utilizationPercent: number; // Storage Level %
  temperatureControlled: boolean;
  activeBatches: number;
  status?: 'optimal' | 'near-capacity' | 'congested' | 'low-stock' | 'medium-stock' | 'high-stock';
}

export interface WarehouseStorageLocation {
  id: string; // e.g. 'B-01-01'
  warehouseId?: string; // e.g. 'wh_1'
  zoneId: string; // 'Zone A' | 'Zone B' | 'Zone C' | 'Zone D' | 'Zone E' | 'Zone F' | 'Zone G'
  zoneName: string; // 'Receiving' | 'Raw Materials' | 'Components' | 'Assembly' | 'Packaging' | 'Finished Goods' | 'Shipping'
  materialId?: string;
  materialName: string;
  capacityTonnes: number;
  totalReceivedTonnes: number;
  currentStockTonnes: number;
  stockConsumedTonnes: number;
  dailyConsumptionTonnes: number;
  safetyStockTonnes: number;
  unit: string;
  isOccupied: boolean;
  status: 'low-stock' | 'medium-stock' | 'high-stock' | 'empty';
  utilizationPercent: number;
}

export interface ProductionLineItem {
  id: string;
  name: string;
  product: string;
  plannedOutput: string;
  status: 'Running' | 'Risk of Stoppage' | 'Scheduled Maintenance';
  bufferDays: number;
  criticalMaterial: string;
  capacityUtilization: string;
}

export interface CustomerOrderItem {
  orderId: string;
  customer: string;
  product: string;
  quantity: string;
  value: string;
  dueDate: string;
  status: 'On Schedule' | 'At Risk' | 'Delayed';
  lineId: string;
}

export interface PurchaseOrderItem {
  id: string;
  poNumber: string;
  supplierName: string;
  materialCode: string;
  quantity: string;
  orderDate: string;
  expectedDelivery: string;
  status: 'Delivered' | 'In Transit' | 'Delayed' | 'Draft';
  amount: string;
}

export interface FinancialMetric {
  totalMonthlyProcurement: string;
  totalInventoryValuation: string;
  cashReserveFloor: string;
  currentLiquidReserve: string;
  projectedShortfallRisk: string;
  spotPriceVarianceCost: string;
}

export interface IntelligenceEvent {
  id: string;
  headline: string;
  source: string;
  sourceType: string;
  date: string;
  category: 'supplier_disruption' | 'raw_material' | 'weather' | 'logistics' | 'policy';
  verificationStatus: 'verified' | 'unverified' | 'contradicted';
  relevanceScore: number; // 0 - 100
  summary: string;
  impactPreview: string;
  affectedEntities: string[];
  operationalAssessment?: string;
  dismissed?: boolean;
}

export interface RecommendationOption {
  id: string;
  title: string;
  cost: string;
  costVariance?: string;
  deliveryTime: string;
  operationalImpact: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  isRecommended?: boolean;
  pros?: string;
  cons?: string;
}

export interface AuditableEvidence {
  external: {
    source: string;
    date: string;
    detail: string;
  }[];
  internal: string[];
}

export interface CalculationTraceStep {
  step: string;
  formula: string;
  result: string;
}

export interface Recommendation {
  id: string;
  title: string;
  decisionQuestion: string;
  priority: string;
  urgencyDays: number;
  whyItMatters: string;
  evidence: AuditableEvidence;
  calculationTrace: CalculationTraceStep[];
  impact: {
    stockoutDate: string;
    ordersAtRisk: {
      orderId: string;
      customer: string;
      value: string;
      dueDate: string;
    }[];
    totalRevenueExposed: string;
    idleLaborCostPerDay: string;
  };
  options: RecommendationOption[];
}

export interface DecisionRecord {
  id: string;
  recommendationId: string;
  title: string;
  action: 'approved' | 'modified' | 'deferred' | 'rejected';
  timestamp: string;
  decidedBy: string;
  rationale: string;
  financialSafeguard: string;
  learnedPreference?: string;
  status: 'Executed' | 'Pending Verification' | 'Archived';
}

export type BusinessDataCategory = 
  | 'Suppliers'
  | 'Materials'
  | 'Inventory'
  | 'Warehouse'
  | 'Production'
  | 'Purchase Orders'
  | 'Customer Orders'
  | 'Financial Data';

export interface ValidationErrorItem {
  row: number;
  field: string;
  message: string;
  type: 'error' | 'warning' | 'duplicate';
  value?: any;
}

export interface ValidationReport {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  warnings: number;
  issues: ValidationErrorItem[];
}

export interface UploadedDataFile {
  id: string;
  filename: string;
  category: BusinessDataCategory;
  rowCount: number;
  fileSize: string;
  uploadedAt: string;
  status: 'Verified & Committed' | 'Validating' | 'Needs Review' | 'Staged';
  validationReport?: ValidationReport;
  rawData?: Record<string, any>[];
  headers?: string[];
}

export interface ColumnMappingItem {
  excelColumn: string;
  mappedField: string;
  required: boolean;
  confidence: number;
  sampleValue?: any;
}

export interface OperationalConstraints {
  minCashReserveFloor: number; // in INR Lakhs
  maxProcurementLeadTimeDays: number;
  safetyStockCoverDays: number;
  minSupplierReliability: number; // percentage
  autoEscalateDaysThreshold: number;
}
