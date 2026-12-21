import { getFaculties, getSubjects, getTags } from './catalog.ts'
import { apiFetch, apiSend, json } from './client.ts'
import type { Page } from './materials.ts'
import type { UserRole } from './user.ts'

export interface AdminUser {
  keycloakId: string
  email: string
  avatar?: string
  role: UserRole
  createdAt: string
  status: 'ACTIVE' | 'BANNED'
}

export const ADMIN_USERS_PAGE_SIZE = 20

export function getAdminUsers({ email = '', page = 0 }: { email?: string; page?: number }, init?: RequestInit) {
  const params = new URLSearchParams({ page: String(page), size: String(ADMIN_USERS_PAGE_SIZE) })
  if (email) params.set('email', email)
  return apiFetch<Page<AdminUser>>(`/admin/users${email ? '/search' : ''}?${params}`, init)
}

const userPath = (userId: string) => `/admin/users/${encodeURIComponent(userId)}`

export const setUserRole = (userId: string, role: UserRole) => apiSend(`${userPath(userId)}/role`, json('PATCH', { role }))

export const deleteUser = (userId: string) => apiSend(`${userPath(userId)}/delete`, { method: 'DELETE' })

export interface TaxonomyItem {
  id: number
  name: string
}

export interface TaxonomySubject extends TaxonomyItem {
  facultyId?: number
}

export interface SubjectInput {
  name: string
  facultyId: number
}

export async function getTaxonomy(init?: RequestInit) {
  const [faculties, subjects, tags] = await Promise.all([getFaculties(init), getSubjects(init), getTags(init)])
  const facultyIds = new Map(faculties.map((faculty) => [faculty.name, faculty.id]))
  return {
    faculties,
    tags,
    subjects: subjects.map(({ id, name, facultyName }): TaxonomySubject => ({ id, name, facultyId: facultyIds.get(facultyName) })),
  }
}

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

/** GET /admin/audit-logs: the system log, paged */
export const getAuditLogs = ({ page = 0 }: { page?: number }, init?: RequestInit) =>
  apiFetch<Page<AuditLog>>(`/admin/audit-logs?${new URLSearchParams({ page: String(page), size: String(AUDIT_LOG_PAGE_SIZE) })}`, init)
