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
}

export interface RecommendationOption {
  id: string;
  title: string;
  cost: string;
  deliveryTime: string;
  operationalImpact: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  isRecommended?: boolean;
  pros?: string;
  cons?: string;
}

export interface ScenarioStep {
  stepNumber: number;
  title: string;
  subtitle: string;
  description: string;
}
