import { useState } from 'react'
import { useCurrentUser } from '../auth/useCurrentUser.ts'
import { getFavorites } from './materials.ts'
import { useApi } from './useApi.ts'


export function useFavorites() {
  const { status: userStatus, user } = useCurrentUser()
  const [removed, setRemoved] = useState<ReadonlySet<number>>(new Set())

  const favorites = useApi(
    (signal) => (user ? getFavorites(user.keycloakId, { signal }) : new Promise<never>(() => {})),
    [user?.keycloakId],
  )

  const data = favorites.data?.filter((material) => !removed.has(material.id))
  const remove = (id: number) => setRemoved((current) => new Set(current).add(id))

  return { ...favorites, data, remove, failed: userStatus === 'error' || favorites.status === 'error' }
}
