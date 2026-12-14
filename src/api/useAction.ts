import { useState } from 'react'
import { ApiError } from './client.ts'

function actionError(error: unknown) {
  if (!(error instanceof ApiError)) return 'სერვერთან კავშირი ვერ დამყარდა. შეამოწმე ინტერნეტი.'
  if (error.status === 401) return 'სესიას ვადა გაუვიდა. განაახლე გვერდი და შედი თავიდან.'
  if (error.status === 403) return 'ამ მოქმედების უფლება არ გაქვს.'
  if (error.status === 404) return 'ჩანაწერი ვეღარ მოიძებნა. შეიძლება ის უკვე განიხილეს ან წაშალეს.'
  if (error.status >= 500) return 'სერვერის შეცდომა. სცადე ცოტა ხანში.'
  return 'მოქმედება ვერ შესრულდა. განაახლე გვერდი და სცადე თავიდან.'
}

/** Runs one request that changes something (approve, delete, ban...) and tracks whether it is running or failed. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  const run = async (action: () => Promise<void>, onDone: () => void) => {
    if (busy) return
    setBusy(true)
    setError(undefined)
    try {
      await action()
    } catch (failure) {
      console.error('[action]', failure)
      setError(actionError(failure))
      return
    } finally {
      setBusy(false)
    }
    onDone()
  }

  return { busy, error, run, clearError: () => setError(undefined) }
}
