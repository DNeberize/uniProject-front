import { apiFetch, apiSend, json } from './client.ts'
import type { Page } from './materials.ts'
import type { UserRole } from './user.ts'

export interface AdminUser {
  keycloakId: string
  email: string
  firstName?: string
  lastName?: string
  avatar?: string
  role: UserRole
  createdAt: string
  status: 'ACTIVE' | 'BANNED'
}

export const ADMIN_USERS_PAGE_SIZE = 20

export interface AdminUserSearch {
  name?: string
  email?: string
  role?: UserRole | ''
  status?: AdminUser['status'] | ''
  page?: number
}

const withParams = (path: string, params: Record<string, string | number | undefined>) =>
  `${path}?${new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (value === undefined || value === '' ? [] : [[key, String(value)]])))}`

export const getAdminUsers = ({ page = 0, ...filters }: AdminUserSearch, init?: RequestInit) =>
  apiFetch<Page<AdminUser>>(withParams('/admin/users/search', { ...filters, page, size: ADMIN_USERS_PAGE_SIZE }), init)

const userPath = (userId: string) => `/admin/users/${encodeURIComponent(userId)}`

export const setUserRole = (userId: string, role: UserRole) => apiSend(`${userPath(userId)}/role`, json('PATCH', { role }))

export const deleteUser = (userId: string) => apiSend(`${userPath(userId)}/delete`, { method: 'DELETE' })

export interface TaxonomyItem {
  id: number
  name: string
}

export interface AdminFaculty extends TaxonomyItem {
  subjectsCount: number
}

export interface SubjectInput {
  name: string
  facultyId: number
}

export const getAdminFaculties = (limit: number, init?: RequestInit) =>
  apiFetch<Page<AdminFaculty>>(`/admin/faculties?${new URLSearchParams({ page: '0', size: String(limit) })}`, init)

const save = (path: string, updateMethod: 'PUT' | 'PATCH', body: unknown, id?: number) =>
  id === undefined ? apiSend(path, json('POST', body)) : apiSend(`${path}/${id}`, json(updateMethod, body))

export const saveFaculty = (name: string, id?: number) => save('/admin/faculties', 'PUT', { name }, id)
export const saveTag = (name: string, id?: number) => save('/admin/tags', 'PUT', { name }, id)
export const saveSubject = (subject: SubjectInput, id?: number) => save('/admin/subjects', 'PATCH', subject, id)

export const deleteFaculty = (id: number) => apiSend(`/admin/faculties/${id}`, { method: 'DELETE' })
export const deleteTag = (id: number) => apiSend(`/admin/tags/${id}`, { method: 'DELETE' })
export const deleteSubject = (id: number) => apiSend(`/admin/subjects/${id}`, { method: 'DELETE' })

/** GET /admin/stats/uploads: live totals for the statistics tab (deleted and rejected materials are not counted) */
export interface AdminStatistics {
  uploadsCount: number
  usersCount: number
  pendingMaterialsCount: number
}

export const getAdminStatistics = (init?: RequestInit) => apiFetch<AdminStatistics>('/admin/stats/uploads', init)

export type AuditAction =
  | 'DISABLE_USER' | 'ENABLE_USER' | 'DELETE_USER' | 'CHANGE_ROLE'
  | 'UPLOAD_MATERIAL' | 'APPROVE_MATERIAL' | 'REJECT_MATERIAL' | 'DELETE_MATERIAL' | 'REPORT_MATERIAL'
  | 'APPROVE_REPORT' | 'REJECT_REPORT'
  | 'CREATE_FACULTY' | 'UPDATE_FACULTY' | 'DELETE_FACULTY'
  | 'CREATE_SUBJECT' | 'UPDATE_SUBJECT' | 'DELETE_SUBJECT'
  | 'CREATE_TAG' | 'UPDATE_TAG' | 'DELETE_TAG'

/** One row of the system log, newest first */
export interface AuditLog {
  id: number
  createdAt: string
  actor?: { keycloakId: string; email: string; firstName?: string; lastName?: string; role: UserRole }
  action: AuditAction
  /** The backend's own Georgian name for the action */
  actionLabel?: string
  /** Material title or user email */
  target?: string
  details?: string
}

export const AUDIT_LOG_PAGE_SIZE = 20

export interface AuditLogSearch {
  action?: AuditAction | ''
  actor?: string
  from?: string
  to?: string
  page?: number
}

const toBackendDate = (isoDate = '') => isoDate.split('-').reverse().join('-')

/** GET /admin/audit-logs: the system log, paged. The backend expects dates as dd-MM-yyyy */
export const getAuditLogs = ({ page = 0, from, to, ...filters }: AuditLogSearch, init?: RequestInit) =>
  apiFetch<Page<AuditLog>>(
    withParams('/admin/audit-logs', { ...filters, from: toBackendDate(from), to: toBackendDate(to), page, size: AUDIT_LOG_PAGE_SIZE }),
    init,
  )
