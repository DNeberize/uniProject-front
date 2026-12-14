// In-memory stand-in for the admin panel and the list of reports, for markup only: every change is lost on reload.
// When the endpoints exist, replace the functions below with calls in src/api.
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

export type ReportedMaterial = {
  id: number
  title: string
  subjectName: string
  uploader: { name: string }
}

/**
 * Students can already send reports, but the backend can't list them yet. The made-up ones below are only
 * shown in `npm run dev`, so moderators never see them on the real site.
 */
export const SHOW_REPORT_MOCKS = import.meta.env.DEV

export type MaterialReport = {
  id: number
  material: ReportedMaterial
  reporter: { name: string; email: string }
  reason: string
  comment?: string
  createdAt: string
}

export type LogEntry = {
  id: number
  at: string
  actor: string
  actorRole: UserRole
  action: LogAction
  /** The material's title, or the email of the user whose role changed */
  target: string
  /** Rejection reason, or the old and new role */
  detail?: string
}

/** Who did it, for the audit log */
export type Actor = { email: string; role: UserRole }

type AdminState = {
  users: ManagedUser[]
  faculties: TaxonomyItem[]
  subjects: TaxonomySubject[]
  tags: TaxonomyItem[]
  log: LogEntry[]
  reports: MaterialReport[]
  totals: { materials: number; users: number; pending: number }
}

// Real test materials, so that the review page can load them from the API
const BOOK: ReportedMaterial = {
  id: 13,
  title: 'მენეჯმენტის საფუძვლები, მეორე წიგნი',
  subjectName: 'მენეჯმენტის პრინციპები',
  uploader: { name: 'ტესტური იუზერი' },
}
const DATABASES: ReportedMaterial = {
  id: 2,
  title: 'მონაცემთა ბაზები - შუალედური გამოცდის მასალა',
  subjectName: 'მონაცემთა ბაზები',
  uploader: { name: 'Davit Neberidze' },
}

const IT = 'ინფორმატიკა და IT'
const BUSINESS = 'ბიზნესი და მართვა'

const user = (email: string, firstName: string, lastName: string, role: UserRole, createdAt: string, blocked = false): ManagedUser => ({
  // The avatar colour comes from the digits in the id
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
  reports: !SHOW_REPORT_MOCKS ? [] : [
    {
      id: 301,
      material: BOOK,
      reporter: { name: 'ნინო გაბუნია', email: 'n.gabunia@sangu.edu.ge' },
      reason: 'საავტორო უფლებების დარღვევა',
      comment: 'ეს ჩემი ნამუშევარია, ნებართვის გარეშე ატვირთა.',
      createdAt: '2026-11-24T13:10:00+04:00',
    },
    {
      id: 302,
      material: BOOK,
      reporter: { name: 'მარიამ გელოვანი', email: 'm.gelovani@sangu.edu.ge' },
      reason: 'შეუსაბამო შინაარსი',
      createdAt: '2026-11-24T14:02:00+04:00',
    },
    {
      id: 303,
      material: DATABASES,
      reporter: { name: 'დავით კვარაცხელია', email: 'd.kvaratskhelia@sangu.edu.ge' },
      reason: 'ფაილი არ იხსნება ან დაზიანებულია',
      comment: 'მეორე გვერდიდან ცარიელია.',
      createdAt: '2026-11-23T19:45:00+04:00',
    },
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

/** The whole mock backend; components re-render when anything in it changes */
export const useAdminData = () => useSyncExternalStore(subscribe, () => state)

let lastId = 1000
const nextId = () => ++lastId

const withLog = (actor: Actor, action: LogAction, target: string, detail?: string) => [
  { id: nextId(), at: new Date().toISOString(), actor: actor.email, actorRole: actor.role, action, target, detail },
  ...state.log,
]

/* ---------- Reports ---------- */

export function groupReports(reports: MaterialReport[]) {
  const groups = new Map<number, { material: ReportedMaterial; reports: MaterialReport[] }>()
  for (const item of reports) {
    const group = groups.get(item.material.id) ?? { material: item.material, reports: [] }
    group.reports.push(item)
    groups.set(item.material.id, group)
  }
  const latest = (group: { reports: MaterialReport[] }) => Math.max(...group.reports.map((item) => Date.parse(item.createdAt)))
  return [...groups.values()].sort((a, b) => latest(b) - latest(a))
}

export const dismissReports = (material: { id: number; title: string }, actor: Actor) =>
  update({
    reports: state.reports.filter((item) => item.material.id !== material.id),
    log: withLog(actor, 'REPORT_DISMISS', material.title),
  })

/** Closes the reports of a material that was just deleted through the API */
export const materialDeleted = (material: { id: number; title: string }, actor: Actor, reason?: string) =>
  update({
    reports: state.reports.filter((item) => item.material.id !== material.id),
    totals: { ...state.totals, materials: state.totals.materials - 1 },
    log: withLog(actor, 'DELETE', material.title, reason && `მიზეზი: ${reason}`),
  })

/* ---------- Users ---------- */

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

/* ---------- Faculties, subjects, tags. Saving without an id adds a new one. ---------- */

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
