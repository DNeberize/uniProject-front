import type { AuthUser, UserRole } from '../api/user.ts'

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: 'სტუდენტი',
  MODERATOR: 'მოდერატორი',
  ADMIN: 'ადმინისტრატორი',
}

export const MODERATOR_ROLES: readonly UserRole[] = ['MODERATOR', 'ADMIN']
export const ADMIN_ROLES: readonly UserRole[] = ['ADMIN']

export const hasRole = (user: AuthUser | undefined, roles: readonly UserRole[]) =>
  import.meta.env.DEV || (user !== undefined && roles.includes(user.role))
