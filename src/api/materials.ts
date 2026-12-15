import { ApiError, apiFetch, apiSend, putToStorage } from './client.ts'

export interface UserSummary {
  keycloakId: string
  firstName: string
  lastName: string
  email: string
  avatar?: string
}

export interface PresignedUrl {
  uploadUrl: string
  fileKey: string
}

export interface MaterialCreate {
  title: string
  description?: string
  fileKey: string
  subjectId: number
  tagNames: string[]
}

export interface MaterialResponse {
  id: number
  title: string
  description?: string
  fileUrl: string
  status: string
  uploader: UserSummary
  subjectName: string
  likesCount: number
  isLikedByCurrentUser?: boolean
  isMyFavorite?: boolean
  isReportedByMe?: boolean
  tags: string[]
  createdAt: string
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export type MaterialSort = 'NEWEST' | 'LIKES'

export interface MaterialSearchParams {
  q?: string
  tags?: string[]
  sort?: MaterialSort
  page?: number
  size?: number
}

export const HOME_PAGE_SIZE = 12

export function homeSearch(params: URLSearchParams) {
  return {
    q: params.get('q') ?? '',
    tags: params.getAll('tags'),
    sort: (params.get('sort') === 'LIKES' ? 'LIKES' : 'NEWEST') as MaterialSort,
    page: Math.max(0, Number(params.get('page')) || 0),
    size: HOME_PAGE_SIZE,
  }
}

export function searchMaterialsPath({ q, tags = [], sort = 'NEWEST', page = 0, size = HOME_PAGE_SIZE }: MaterialSearchParams) {
  const params = new URLSearchParams({ sort, page: String(page), size: String(size) })
  if (q?.trim()) params.set('q', q.trim())
  for (const tag of tags) params.append('tags', tag)
  return `/materials/search?${params}`
}

export const searchMaterials = (search: MaterialSearchParams, init?: RequestInit) =>
  apiFetch<Page<MaterialResponse>>(searchMaterialsPath(search), init)

export const getMaterials = (init?: RequestInit) => apiFetch<MaterialResponse[]>('/materials', init)

export async function getMaterial(id: number, init?: RequestInit) {
  try {
    return await apiFetch<MaterialResponse>(`/materials/${id}`, init)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export const getFavorites = (userId: string, init?: RequestInit) =>
  apiFetch<MaterialResponse[]>(`/users/${encodeURIComponent(userId)}/favorites`, init)

export type MaterialStatus = 'APPROVED' | 'PENDING' | 'REJECTED'

export interface MyUpload extends Omit<MaterialResponse, 'status'> {
  status: MaterialStatus
  reviewedAt?: string
  rejectionReason?: string
  rejectionComment?: string
}

export interface MyUploadsStats {
  total: number
  approved: number
  pending: number
  rejected: number
}

export const MY_UPLOADS_PAGE_SIZE = 10

export function getMyUploads({ status, page = 0 }: { status?: MaterialStatus; page?: number }, init?: RequestInit) {
  const params = new URLSearchParams({ page: String(page), size: String(MY_UPLOADS_PAGE_SIZE), sort: 'createdAt,desc' })
  if (status) params.set('status', status)
  return apiFetch<Page<MyUpload>>(`/user/my-uploads?${params}`, init)
}

export const getMyUploadsStats = (init?: RequestInit) => apiFetch<MyUploadsStats>('/user/my-uploads/stats', init)

const REJECTION_REASONS: Record<string, string> = {
  WRONG_SUBJECT: 'არასწორი საგანი',
  JUNK_SPAM: 'ნაგავი/სპამი',
  DUPLICATE: 'მასალა უკვე არსებობს',
  LOW_QUALITY: 'დაბალი ხარისხი',
  OTHER: 'სხვა',
}

export const rejectionReasonLabel = (code: string) => REJECTION_REASONS[code] ?? code

export const toggleLike = (materialId: number) => apiSend(`/materials/${materialId}/like`, { method: 'POST' })

export const toggleFavorite = (materialId: number) => apiSend(`/materials/${materialId}/favorite`, { method: 'POST' })

export const uploaderName = (user: UserSummary) => `${user.firstName} ${user.lastName}`.trim() || user.email

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  zip: 'application/zip',
}

export function contentTypeOf(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  return CONTENT_TYPES[extension] ?? (file.type || 'application/octet-stream')
}

export const getUploadUrl = (file: File, contentType: string) =>
  apiFetch<PresignedUrl>(
    `/materials/upload-url?${new URLSearchParams({ fileName: file.name, contentType, fileSize: String(file.size) })}`,
  )

export const confirmUpload = (material: MaterialCreate) =>
  apiFetch<MaterialResponse>('/materials/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(material),
  })

export type UploadStep = 'url' | 'storage' | 'confirm'

export class UploadError extends Error {
  readonly step: UploadStep
  readonly status?: number

  constructor(step: UploadStep, cause: unknown) {
    super(`upload failed at step "${step}": ${cause instanceof Error ? cause.message : String(cause)}`, { cause })
    this.step = step
    this.status = cause instanceof ApiError ? cause.status : undefined
  }
}

async function step<T>(name: UploadStep, run: () => Promise<T>) {
  try {
    return await run()
  } catch (error) {
    throw new UploadError(name, error)
  }
}

export async function uploadMaterial(
  file: File,
  details: Omit<MaterialCreate, 'fileKey'>,
  onStep?: (step: UploadStep) => void,
) {
  const contentType = contentTypeOf(file)

  onStep?.('url')
  const { uploadUrl, fileKey } = await step('url', () => getUploadUrl(file, contentType))

  onStep?.('storage')
  await step('storage', () => putToStorage(uploadUrl, file, contentType))

  onStep?.('confirm')
  return step('confirm', () => confirmUpload({ ...details, fileKey }))
}
