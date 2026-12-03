import type { AuthUser, UserRole } from '../api/user.ts'

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: 'სტუდენტი',
  MODERATOR: 'მოდერატორი',
  ADMIN: 'ადმინისტრატორი',
}

export const MODERATOR_ROLES: readonly UserRole[] = ['MODERATOR', 'ADMIN']
export const ADMIN_ROLES: readonly UserRole[] = ['ADMIN']

/**
 * Whether the user may open something limited to `roles`. `npm run dev` lets everyone in, so the pages can be
 * worked on with a student account. Only hides UI: the backend has to check the role itself.
 */
export const hasRole = (user: AuthUser | undefined, roles: readonly UserRole[]) =>
  import.meta.env.DEV || (user !== undefined && roles.includes(user.role))
