import { useEffect, useState } from 'react'
import { getAuthUser, type AuthUser } from '../api/user.ts'

let request: Promise<AuthUser> | undefined
let known: AuthUser | undefined
const listeners = new Set<(user: AuthUser) => void>()

type CurrentUserState =
  | { status: 'loading'; user?: undefined }
  | { status: 'ready'; user: AuthUser }
  | { status: 'error'; user?: undefined }

export function loadCurrentUser() {
  request ??= getAuthUser().then(
    (user) => (known = user),
    (error: unknown) => {
      request = undefined
      throw error
    },
  )
  return request
}

export function setCurrentUser(user: AuthUser) {
  known = user
  request = Promise.resolve(user)
  for (const listener of listeners) listener(user)
}

export function useCurrentUser(): CurrentUserState {
  const [state, setState] = useState<CurrentUserState>(() =>
    known ? { status: 'ready', user: known } : { status: 'loading' },
  )

  useEffect(() => {
    let active = true
    const onChange = (user: AuthUser) => setState({ status: 'ready', user })
    listeners.add(onChange)
    loadCurrentUser().then(
      (user) => active && setState((current) => (current.user === user ? current : { status: 'ready', user })),
      () => active && setState({ status: 'error' }),
    )
    return () => {
      active = false
      listeners.delete(onChange)
    }
  }, [])

  return state
}
