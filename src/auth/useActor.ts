import type { Actor } from '../mocks/admin.ts'
import { useCurrentUser } from './useCurrentUser.ts'

export function useActor(): Actor {
  const { user } = useCurrentUser()
  return { email: user?.email ?? '', role: user?.role ?? 'USER' }
}
