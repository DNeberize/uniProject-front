import { ApiError, apiFetch, apiSend } from './client.ts'
import type { UserSummary } from './materials.ts'

export interface ReasonOption {
  code: string
  label: string
}

export interface PendingMaterial {
  id: number
  title: string
  uploader: UserSummary
  subjectName: string
  createdAt: string
  fileMeta?: { sizeBytes?: number; format?: string }
}

export interface PendingMaterialDetail {
  id: number
  title: string
  description?: string
  uploader: UserSummary
  subjectName: string
  faculty: string
  tags: string[]
  createdAt: string
  downloadUrl: string
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const getPendingMaterials = (init?: RequestInit) =>
  apiFetch<PendingMaterial[]>('/moderation/materials/pending', init)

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

export const removeMaterial = (id: number) => apiSend(`/moderation/materials/${id}/remove`, { method: 'DELETE' })

export const getReportReasons = (init?: RequestInit) => apiFetch<ReasonOption[]>('/materials/report-reasons', init)

export const reportMaterial = (id: number, reportReason: string, details?: string) =>
  apiSend(`/materials/${id}/report`, json('POST', { reportReason, details }))

export type BanDuration = 'ONE_DAY' | 'SEVEN_DAYS' | 'THIRTY_DAYS' | 'PERMANENT'

const banPath = (userId: string) => `/admin/users/${encodeURIComponent(userId)}/ban`

export const banUser = (userId: string, duration: BanDuration, reason?: string) =>
  apiSend(banPath(userId), json('POST', { duration, reason }))

export const unbanUser = (userId: string) => apiSend(banPath(userId), { method: 'DELETE' })

export type ReportStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ReportListItem {
  id: number
  reporter: string
  reason: string
  details?: string
  status: ReportStatus
  createdAt: string
  materialId?: number
  materialTitle?: string
}

export interface MaterialReport {
  id: number
  reporter: UserSummary
  reason: string
  details?: string
  status: ReportStatus
  createdAt: string
}

export interface ReportedMaterial {
  id: number
  title: string
  description?: string
  status: string
  uploader: UserSummary
  subjectName: string
  facultyName: string
  tags: string[]
  createdAt: string
  downloadUrl: string
  reportsCount: number
  reports: MaterialReport[]
}

export async function getReports(init?: RequestInit) {
  const rows = await apiFetch<RawReport[]>('/moderation/materials/reports', init)
  return rows.map(toReportListItem)
}

type RawUser = string | { firstName?: string; lastName?: string; email?: string } | null | undefined
type RawReport = Omit<ReportListItem, 'reporter' | 'materialId' | 'materialTitle'> & {
  reporter?: RawUser
  materialId?: number | string
  material_id?: number | string
  materialTitle?: string
  materialName?: string
  title?: string
  material?: { id?: number | string; title?: string; name?: string } | number | null
}

const toNumber = (value: unknown) => (value === null || value === undefined || value === '' ? undefined : Number(value)) || undefined

const personName = (user: RawUser) =>
  typeof user === 'string'
    ? user
    : [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'უცნობი'

function toReportListItem(raw: RawReport): ReportListItem {
  const material = typeof raw.material === 'object' && raw.material !== null ? raw.material : undefined
  return {
    id: raw.id,
    reporter: personName(raw.reporter),
    reason: raw.reason,
    details: raw.details,
    status: raw.status,
    createdAt: raw.createdAt,
    materialId: toNumber(raw.materialId ?? raw.material_id ?? material?.id ?? (typeof raw.material === 'number' ? raw.material : undefined)),
    materialTitle: raw.materialTitle ?? raw.materialName ?? material?.title ?? material?.name ?? raw.title,
  }
}

export async function getReportedMaterial(materialId: number, init?: RequestInit) {
  try {
    return await apiFetch<ReportedMaterial>(`/moderation/materials/reported/${materialId}`, init)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export const approveReport = (reportId: number) => apiSend(`/moderation/materials/report/${reportId}/approve`, { method: 'PATCH' })

export const rejectReport = (reportId: number) => apiSend(`/moderation/materials/report/${reportId}/reject`, { method: 'PATCH' })

export async function acceptReports(reports: MaterialReport[]) {
  const [first, ...rest] = reports
  if (!first) return
  await approveReport(first.id)
  await Promise.allSettled(rest.map((report) => approveReport(report.id)))
}

export async function dismissReports(reports: MaterialReport[]) {
  for (const report of reports) await rejectReport(report.id)
}

export interface UserBan {
  active: boolean
  permanent: boolean
  blockedAt: string
  blockedUntil?: string
  reason?: string
}

export async function getBanStatus(userId: string, init?: RequestInit) {
  try {
    const ban = await apiFetch<UserBan>(`/admin/users/${encodeURIComponent(userId)}/banstatus`, init)
    const expired = !ban.permanent && ban.blockedUntil !== undefined && Date.parse(ban.blockedUntil) <= Date.now()
    return ban.active && !expired ? ban : null
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}
