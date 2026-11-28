/** Supplier API calls, scoped to a workspace. */

import { api } from './apiClient';
import type { Envelope, PaginatedEnvelope, SupplierDto } from './types';

export interface SupplierPayload {
  supplier_code: string;
  supplier_name: string;
  supplier_type?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  website?: string;
  payment_terms?: string;
  lead_time_days?: number;
  status?: 'active' | 'inactive';
  notes?: string;
}

export interface SupplierListQuery {
  status?: 'active' | 'inactive';
  search?: string;
  page?: number;
  page_size?: number;
}

function queryString(query: SupplierListQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const serialised = params.toString();
  return serialised ? `?${serialised}` : '';
}

export const supplierApi = {
  list: (workspaceId: string, query: SupplierListQuery = {}) =>
    api.get<PaginatedEnvelope<SupplierDto>>(
      `/api/v1/workspaces/${workspaceId}/suppliers${queryString(query)}`,
    ),

  get: (workspaceId: string, supplierId: string) =>
    api.get<Envelope<SupplierDto>>(
      `/api/v1/workspaces/${workspaceId}/suppliers/${supplierId}`,
    ),

  create: (workspaceId: string, payload: SupplierPayload) =>
    api.post<Envelope<SupplierDto>>(
      `/api/v1/workspaces/${workspaceId}/suppliers`,
      payload,
    ),

  update: (workspaceId: string, supplierId: string, payload: Partial<SupplierPayload>) =>
    api.put<Envelope<SupplierDto>>(
      `/api/v1/workspaces/${workspaceId}/suppliers/${supplierId}`,
      payload,
    ),

  remove: (workspaceId: string, supplierId: string) =>
    api.delete<void>(`/api/v1/workspaces/${workspaceId}/suppliers/${supplierId}`),

  /** Materials supplied by one supplier. */
  materials: (workspaceId: string, supplierId: string) =>
    api.get<Envelope<Array<{ id: string; material_code: string; material_name: string; category: string; unit: string }>>>(
      `/api/v1/workspaces/${workspaceId}/suppliers/${supplierId}/materials`,
    ),
};
