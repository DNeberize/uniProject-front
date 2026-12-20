import type { UserRole } from '../api/user.ts'

export type LogAction = 'UPLOAD' | 'APPROVE' | 'REJECT' | 'ROLE_CHANGE' | 'DELETE' | 'REPORT_DISMISS' | 'BAN' | 'UNBAN'

export type LogEntry = {
  id: number
  at: string
  actor: string
  actorRole: UserRole
  action: LogAction
  target: string
  detail?: string
}

type StatisticsMock = {
  log: LogEntry[]
  totals: { materials: number; users: number; pending: number }
}

const STATISTICS: StatisticsMock = {
  log: [
    { id: 1, at: '2026-02-24T12:40:00+04:00', actor: 'g.beridze@sangu.edu.ge', actorRole: 'USER', action: 'UPLOAD', target: 'ალგორითმები II - შუალედური გამოცდის ამოხსნები' },
    { id: 2, at: '2026-02-24T12:05:00+04:00', actor: 'l.beridze@sangu.edu.ge', actorRole: 'MODERATOR', action: 'APPROVE', target: 'მიკროეკონომიკა - ლექციების კონსპექტი' },
    { id: 3, at: '2026-02-24T11:50:00+04:00', actor: 'l.beridze@sangu.edu.ge', actorRole: 'MODERATOR', action: 'REJECT', target: 'აკადემიური წერა - სემინარის ჩანაწერები', detail: 'მიზეზი: არასწორი კურსი' },
    { id: 4, at: '2026-02-24T11:15:00+04:00', actor: 'm.nadiradze@sangu.edu.ge', actorRole: 'USER', action: 'UPLOAD', target: 'კალკულუსი I - ფორმულების კრებული' },
    { id: 5, at: '2026-02-23T17:20:00+04:00', actor: 'a.lomidze@sangu.edu.ge', actorRole: 'ADMIN', action: 'ROLE_CHANGE', target: 'l.beridze@sangu.edu.ge', detail: 'სტუდენტი → მოდერატორი' },
  ],
  totals: { materials: 1248, users: 850, pending: 6 },
}

export const useAdminData = () => STATISTICS
