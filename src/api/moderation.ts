import { ApiError, apiFetch, apiSend } from './client.ts'
import type { UserSummary } from './materials.ts'

/** A choice the backend offers, e.g. a rejection reason: `code` is what it expects back, `label` is in Georgian */
export interface ReasonOption {
  code: string
  label: string
}

/** One row of the moderation queue */
export interface PendingMaterial {
  id: number
  title: string
  uploader: UserSummary
  subjectName: string
  createdAt: string
  fileMeta?: { sizeBytes?: number; format?: string }
}

/** A pending upload opened for review */
export interface PendingMaterialDetail {
  id: number
  title: string
  description?: string
  uploader: UserSummary
  subjectName: string
  faculty: string
  tags: string[]
  createdAt: string
  /** Presigned S3 link, valid for 20 minutes */
  downloadUrl: string
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const getPendingMaterials = (init?: RequestInit) =>
  apiFetch<PendingMaterial[]>('/moderation/materials/pending', init)

/** null when there is no such material or it is no longer pending */
export async function getPendingMaterial(id: number, init?: RequestInit) {
  try {
    return await apiFetch<PendingMaterialDetail>(`/moderation/materials/${id}`, init)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export const getRejectionReasons = (init?: RequestInit) =>
  apiFetch<ReasonOption[]>('/moderation/materials/rejection-reasons', init)

export const approveMaterial = (id: number) => apiSend(`/moderation/materials/${id}/approve`, { method: 'PATCH' })

export const rejectMaterial = (id: number, reason: string, comment?: string) =>
  apiSend(`/moderation/materials/${id}/reject`, json('PATCH', { reason, comment }))

/** Moderators and admins can remove any material, everyone else only their own */
export const removeMaterial = (id: number) => apiSend(`/moderation/materials/${id}/remove`, { method: 'DELETE' })

export const getReportReasons = (init?: RequestInit) => apiFetch<ReasonOption[]>('/materials/report-reasons', init)

export const reportMaterial = (id: number, reportReason: string, details?: string) =>
  apiSend(`/materials/${id}/report`, json('POST', { reportReason, details }))

export type BanDuration = 'ONE_DAY' | 'SEVEN_DAYS' | 'THIRTY_DAYS' | 'PERMANENT'

const banPath = (userId: string) => `/admin/users/${encodeURIComponent(userId)}/ban`

export const banUser = (userId: string, duration: BanDuration, reason?: string) =>
  apiSend(banPath(userId), json('POST', { duration, reason }))

export const unbanUser = (userId: string) => apiSend(banPath(userId), { method: 'DELETE' })
