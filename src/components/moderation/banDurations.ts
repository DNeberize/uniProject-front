import type { BanDuration } from '../../api/moderation.ts'

export type BanDurationOption = { code: BanDuration; label: string; days?: number }

export const BAN_DURATIONS: readonly BanDurationOption[] = [
  { code: 'ONE_DAY', label: '1 დღით', days: 1 },
  { code: 'SEVEN_DAYS', label: '7 დღით', days: 7 },
  { code: 'THIRTY_DAYS', label: '30 დღით', days: 30 },
  { code: 'PERMANENT', label: 'სამუდამოდ' },
]
