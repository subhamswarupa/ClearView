/** Data-transfer types mirroring the ClearView backend response schemas. */

export interface WorkspaceDto {
  id: string;
  name: string;
  industry: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessProfileDto {
  id: string;
  workspace_id: string | null;
  contact_person_name: string | null;
  business_name: string;
  business_type: string | null;
  manufacturing_sector: string | null;
  manufacturing_category: string | null;
  manufacturing_subtype: string | null;
  company_size: string | null;
  business_location: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  website: string | null;
  annual_revenue: number | null;
  products_manufactured: string | null;
  manufacturing_facilities: number | null;
  production_lines: number | null;
  number_of_suppliers: number | null;
  major_raw_materials: string | null;
  manufacturing_process: string | null;
  biggest_operational_challenge: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceDetailDto extends WorkspaceDto {
  business_profile: BusinessProfileDto | null;
  supplier_count: number;
  material_count: number;
}

export interface OnboardingDataDto {
  workspace: WorkspaceDto;
  business_profile: BusinessProfileDto;
}

export interface OnboardingReviewDto extends OnboardingDataDto {
  supplier_count: number;
  material_count: number;
}

export interface PaginationMetaDto {
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface Envelope<T> {
  data: T;
}

export interface PaginatedEnvelope<T> extends Envelope<T[]> {
  meta: PaginationMetaDto;
}

export type SupplierStatus = 'active' | 'inactive';

export interface SupplierDto {
  id: string;
  workspace_id: string;
  supplier_code: string;
  supplier_name: string;
  supplier_type: string | null;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  website: string | null;
  payment_terms: string | null;
  lead_time_days: number | null;
  status: SupplierStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaterialDto {
  id: string;
  workspace_id: string;
  material_code: string;
  material_name: string;
  category: string;
  unit: string;
  description: string | null;
  specifications: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface SupplierMaterialDto {
  id: string;
  supplier_id: string;
  material_id: string;
  supplier_material_code: string | null;
  purchase_price: number | null;
  minimum_order_quantity: number | null;
  lead_time_days: number | null;
  created_at: string;
  updated_at: string;
}
