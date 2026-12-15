import { getReportReasons } from './moderation.ts'
import { useApi } from './useApi.ts'

export function useReportReasonLabel() {
  const reasons = useApi((signal) => getReportReasons({ signal }), [])
  return (code: string) => reasons.data?.find((reason) => reason.code === code)?.label ?? code
}
