/** Raw material API calls, scoped to a workspace. */

import { api } from './apiClient';
import type { Envelope, MaterialDto, PaginatedEnvelope } from './types';

export interface MaterialPayload {
  material_code: string;
  material_name: string;
  category: string;
  unit: string;
  description?: string;
  specifications?: Record<string, unknown>;
}

export interface MaterialListQuery {
  category?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

function queryString(query: MaterialListQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const serialised = params.toString();
  return serialised ? `?${serialised}` : '';
}

export const materialApi = {
  list: (workspaceId: string, query: MaterialListQuery = {}) =>
    api.get<PaginatedEnvelope<MaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/materials${queryString(query)}`,
    ),

  get: (workspaceId: string, materialId: string) =>
    api.get<Envelope<MaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/materials/${materialId}`,
    ),

  create: (workspaceId: string, payload: MaterialPayload) =>
    api.post<Envelope<MaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/materials`,
      payload,
    ),

  update: (workspaceId: string, materialId: string, payload: Partial<MaterialPayload>) =>
    api.put<Envelope<MaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/materials/${materialId}`,
      payload,
    ),

  remove: (workspaceId: string, materialId: string) =>
    api.delete<void>(`/api/v1/workspaces/${workspaceId}/materials/${materialId}`),

  /** Suppliers that supply one material. */
  suppliers: (workspaceId: string, materialId: string) =>
    api.get<Envelope<Array<{ id: string; supplier_code: string; supplier_name: string; status: string }>>>(
      `/api/v1/workspaces/${workspaceId}/materials/${materialId}/suppliers`,
    ),
};

export interface SupplierMaterialPayload {
  supplier_id: string;
  material_id: string;
  supplier_material_code?: string;
  purchase_price?: number;
  minimum_order_quantity?: number;
  lead_time_days?: number;
}

export const supplierMaterialApi = {
  list: (workspaceId: string, query: { supplier_id?: string; material_id?: string } = {}) => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const serialised = params.toString();
    return api.get<PaginatedEnvelope<import('./types').SupplierMaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/supplier-materials${serialised ? `?${serialised}` : ''}`,
    );
  },

  create: (workspaceId: string, payload: SupplierMaterialPayload) =>
    api.post<Envelope<import('./types').SupplierMaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/supplier-materials`,
      payload,
    ),

  update: (
    workspaceId: string,
    associationId: string,
    payload: Partial<Omit<SupplierMaterialPayload, 'supplier_id' | 'material_id'>>,
  ) =>
    api.put<Envelope<import('./types').SupplierMaterialDto>>(
      `/api/v1/workspaces/${workspaceId}/supplier-materials/${associationId}`,
      payload,
    ),

  remove: (workspaceId: string, associationId: string) =>
    api.delete<void>(
      `/api/v1/workspaces/${workspaceId}/supplier-materials/${associationId}`,
    ),
};
