/** Onboarding and workspace API calls. */

import { api } from './apiClient';
import type {
  BusinessProfileDto,
  Envelope,
  OnboardingDataDto,
  OnboardingReviewDto,
  WorkspaceDetailDto,
  WorkspaceDto,
} from './types';

export interface OnboardingProfilePayload {
  contact_person_name?: string;
  business_name: string;
  business_type: string;
  manufacturing_sector?: string;
  manufacturing_category?: string;
  manufacturing_subtype?: string;
  company_size?: string;
  business_location?: string;
  country?: string;
  state?: string;
  city?: string;
  website?: string;
  annual_revenue?: number;
  products_manufactured?: string;
  manufacturing_facilities?: number;
  production_lines?: number;
  number_of_suppliers?: number;
  major_raw_materials?: string;
  manufacturing_process?: string;
  biggest_operational_challenge?: string;
}

export interface OnboardingCreatePayload {
  workspace?: { name: string; industry: string };
  business_profile: OnboardingProfilePayload;
}

export const onboardingApi = {
  /** Create the workspace and its business profile in one transaction. */
  create: (payload: OnboardingCreatePayload) =>
    api.post<Envelope<OnboardingDataDto>>('/api/v1/onboarding', payload),

  /** Retrieve previously saved onboarding information for a workspace. */
  get: (workspaceId: string) =>
    api.get<Envelope<OnboardingReviewDto>>(`/api/v1/workspaces/${workspaceId}/onboarding`),

  /** Update saved onboarding information. */
  update: (workspaceId: string, payload: OnboardingCreatePayload) =>
    api.put<Envelope<OnboardingDataDto>>(
      `/api/v1/workspaces/${workspaceId}/onboarding`,
      payload,
    ),

  getWorkspace: (workspaceId: string) =>
    api.get<Envelope<WorkspaceDetailDto>>(`/api/v1/workspaces/${workspaceId}`),

  getProfile: (workspaceId: string) =>
    api.get<Envelope<BusinessProfileDto>>(
      `/api/v1/workspaces/${workspaceId}/business-profile`,
    ),

  createWorkspace: (name: string, industry: string) =>
    api.post<Envelope<WorkspaceDto>>('/api/v1/workspaces', { name, industry }),
};
