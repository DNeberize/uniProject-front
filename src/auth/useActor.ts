import type { Actor } from '../mocks/admin.ts'
import { useCurrentUser } from './useCurrentUser.ts'

/** The signed-in user as the audit log records them */
export function useActor(): Actor {
  const { user } = useCurrentUser()
  return { email: user?.email ?? '', role: user?.role ?? 'USER' }
}
