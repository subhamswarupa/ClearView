/** Workspace API calls and local workspace-id handling. */

import { api } from './apiClient';
import type { BusinessProfileDto, Envelope, WorkspaceDetailDto, WorkspaceDto } from './types';

export const WORKSPACE_STORAGE_KEY = 'clearview_workspace_id';

/** The active workspace id for this browser session. PostgreSQL is the source of truth. */
export function getActiveWorkspaceId(): string | null {
  try {
    return localStorage.getItem(WORKSPACE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setActiveWorkspaceId(workspaceId: string): void {
  try {
    localStorage.setItem(WORKSPACE_STORAGE_KEY, workspaceId);
  } catch {
    /* storage unavailable — the API still holds the data */
  }
}

export function clearActiveWorkspaceId(): void {
  try {
    localStorage.removeItem(WORKSPACE_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export const workspaceApi = {
  create: (name: string, industry: string) =>
    api.post<Envelope<WorkspaceDto>>('/api/v1/workspaces', { name, industry }),

  get: (workspaceId: string) =>
    api.get<Envelope<WorkspaceDetailDto>>(`/api/v1/workspaces/${workspaceId}`),

  getProfile: (workspaceId: string) =>
    api.get<Envelope<BusinessProfileDto>>(
      `/api/v1/workspaces/${workspaceId}/business-profile`,
    ),

  createProfile: (workspaceId: string, payload: Record<string, unknown>) =>
    api.post<Envelope<BusinessProfileDto>>(
      `/api/v1/workspaces/${workspaceId}/business-profile`,
      payload,
    ),

  updateProfile: (workspaceId: string, payload: Record<string, unknown>) =>
    api.put<Envelope<BusinessProfileDto>>(
      `/api/v1/workspaces/${workspaceId}/business-profile`,
      payload,
    ),

  deleteProfile: (workspaceId: string) =>
    api.delete<void>(`/api/v1/workspaces/${workspaceId}/business-profile`),
};
