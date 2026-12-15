import { apiFetch, putToStorage } from './client.ts'
import type { PresignedUrl } from './materials.ts'

export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN'

export interface AuthUser {
  keycloakId: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  isDeleted: boolean
  avatar?: string
  createdAt: string
}

export const getAuthUser = () => apiFetch<AuthUser>('/auth')

export function customAvatar(user: Pick<AuthUser, 'avatar'> | undefined) {
  if (!user?.avatar) return undefined
  try {
    return new URL(user.avatar).pathname.startsWith('/defaults/') ? undefined : user.avatar
  } catch {
    return undefined
  }
}

export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const AVATAR_MAX_BYTES = 15 * 1024 * 1024

const DEFAULT_AVATAR_KEY = 'defaults/user-profile.png'

const getAvatarUploadUrl = (file: File) =>
  apiFetch<PresignedUrl>(
    `/upload-url?${new URLSearchParams({ avatarName: file.name, contentType: file.type, fileSize: String(file.size) })}`,
  )

const updateAvatar = (fileKey: string) =>
  apiFetch<AuthUser>('/update/avatar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileKey }),
  })

export const resetAvatar = () => updateAvatar(DEFAULT_AVATAR_KEY)

export async function uploadAvatar(file: File) {
  const { uploadUrl, fileKey } = await getAvatarUploadUrl(file)
  await putToStorage(uploadUrl, file, file.type)
  return updateAvatar(fileKey)
}
