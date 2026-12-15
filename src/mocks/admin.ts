import { useSyncExternalStore } from 'react'
import type { UserRole } from '../api/user.ts'
import { ROLE_LABELS } from '../auth/roles.ts'

export type ManagedUser = {
  id: string
  firstName: string
  lastName: string
  email: string
  role: UserRole
  blocked: boolean
  createdAt: string
}

export type TaxonomySubject = { id: number; name: string; facultyId: number }
export type TaxonomyItem = { id: number; name: string }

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

export type Actor = { email: string; role: UserRole }

type AdminState = {
  users: ManagedUser[]
  faculties: TaxonomyItem[]
  subjects: TaxonomySubject[]
  tags: TaxonomyItem[]
  log: LogEntry[]
  totals: { materials: number; users: number; pending: number }
}

const IT = 'ინფორმატიკა და IT'
const BUSINESS = 'ბიზნესი და მართვა'

const user = (email: string, firstName: string, lastName: string, role: UserRole, createdAt: string, blocked = false): ManagedUser => ({
  id: `${email}-${createdAt}`,
  firstName,
  lastName,
  email: `${email}@sangu.edu.ge`,
  role,
  blocked,
  createdAt,
})

let state: AdminState = {
  users: [
    user('d.kvaratskhelia', 'დავით', 'კვარაცხელია', 'USER', '2025-10-12'),
    user('l.beridze', 'ლუკა', 'ბერიძე', 'MODERATOR', '2025-09-05'),
    user('a.lomidze', 'ანა', 'ლომიძე', 'ADMIN', '2025-09-01'),
    user('n.gabunia', 'ნინო', 'გაბუნია', 'USER', '2025-11-18', true),
    user('m.gelovani', 'მარიამ', 'გელოვანი', 'USER', '2026-01-20'),
    user('t.maisuradze', 'თორნიკე', 'მაისურაძე', 'USER', '2026-02-02'),
  ],
  faculties: [
    { id: 1, name: IT },
    { id: 2, name: BUSINESS },
    { id: 3, name: 'ჰუმანიტარული და სოციალური' },
    { id: 4, name: 'სამართლის სკოლა' },
  ],
  subjects: [
    { id: 1, name: 'მონაცემთა სტრუქტურები', facultyId: 1 },
    { id: 2, name: 'მონაცემთა ბაზები', facultyId: 1 },
    { id: 3, name: 'ოპერაციული სისტემები', facultyId: 1 },
    { id: 4, name: 'მიკროეკონომიკა', facultyId: 2 },
    { id: 5, name: 'მენეჯმენტის საფუძვლები', facultyId: 2 },
    { id: 6, name: 'საქართველოს ისტორია', facultyId: 3 },
    { id: 7, name: 'აკადემიური წერა', facultyId: 3 },
    { id: 8, name: 'კონსტიტუციური სამართალი', facultyId: 4 },
    { id: 9, name: 'სამოქალაქო სამართალი', facultyId: 4 },
  ],
  tags: ['შუალედური', 'ფინალური', 'სილაბუსი', 'კონსპექტი', 'წიგნი', 'პრეზენტაცია', 'სხვა'].map((name, index) => ({ id: index + 1, name })),
  log: [
    { id: 1, at: '2026-02-24T12:40:00+04:00', actor: 'g.beridze@sangu.edu.ge', actorRole: 'USER', action: 'UPLOAD', target: 'ალგორითმები II - შუალედური გამოცდის ამოხსნები' },
    { id: 2, at: '2026-02-24T12:05:00+04:00', actor: 'l.beridze@sangu.edu.ge', actorRole: 'MODERATOR', action: 'APPROVE', target: 'მიკროეკონომიკა - ლექციების კონსპექტი' },
    { id: 3, at: '2026-02-24T11:50:00+04:00', actor: 'l.beridze@sangu.edu.ge', actorRole: 'MODERATOR', action: 'REJECT', target: 'აკადემიური წერა - სემინარის ჩანაწერები', detail: 'მიზეზი: არასწორი საგანი' },
    { id: 4, at: '2026-02-24T11:15:00+04:00', actor: 'm.nadiradze@sangu.edu.ge', actorRole: 'USER', action: 'UPLOAD', target: 'კალკულუსი I - ფორმულების კრებული' },
    { id: 5, at: '2026-02-23T17:20:00+04:00', actor: 'a.lomidze@sangu.edu.ge', actorRole: 'ADMIN', action: 'ROLE_CHANGE', target: 'l.beridze@sangu.edu.ge', detail: 'სტუდენტი → მოდერატორი' },
  ],
  totals: { materials: 1248, users: 850, pending: 6 },
}

const listeners = new Set<() => void>()

function update(change: Partial<AdminState>) {
  state = { ...state, ...change }
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const useAdminData = () => useSyncExternalStore(subscribe, () => state)

let lastId = 1000
const nextId = () => ++lastId

const withLog = (actor: Actor, action: LogAction, target: string, detail?: string) => [
  { id: nextId(), at: new Date().toISOString(), actor: actor.email, actorRole: actor.role, action, target, detail },
  ...state.log,
]

export function setUserRole(target: ManagedUser, role: UserRole, actor: Actor) {
  if (role === target.role) return
  update({
    users: state.users.map((item) => (item.id === target.id ? { ...item, role } : item)),
    log: withLog(actor, 'ROLE_CHANGE', target.email, `${ROLE_LABELS[target.role]} → ${ROLE_LABELS[role]}`),
  })
}

export const setUserBlocked = (id: string, blocked: boolean) =>
  update({ users: state.users.map((item) => (item.id === id ? { ...item, blocked } : item)) })

export const deleteUser = (id: string) =>
  update({
    users: state.users.filter((item) => item.id !== id),
    totals: { ...state.totals, users: state.totals.users - 1 },
  })

const saveItem = <T extends { id: number }>(list: T[], item: Omit<T, 'id'>, id?: number) =>
  id === undefined ? [...list, { ...item, id: nextId() } as T] : list.map((old) => (old.id === id ? { ...old, ...item } : old))

export const saveFaculty = (name: string, id?: number) => update({ faculties: saveItem(state.faculties, { name }, id) })
export const saveTag = (name: string, id?: number) => update({ tags: saveItem(state.tags, { name }, id) })
export const saveSubject = (subject: Omit<TaxonomySubject, 'id'>, id?: number) =>
  update({ subjects: saveItem(state.subjects, subject, id) })

export const deleteFaculty = (id: number) =>
  update({
    faculties: state.faculties.filter((item) => item.id !== id),
    subjects: state.subjects.filter((item) => item.facultyId !== id),
  })
export const deleteSubject = (id: number) => update({ subjects: state.subjects.filter((item) => item.id !== id) })
export const deleteTag = (id: number) => update({ tags: state.tags.filter((item) => item.id !== id) })
