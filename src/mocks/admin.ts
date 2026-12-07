// In-memory stand-in for the moderation and admin API, for markup only: every change is lost on reload.
// When the endpoints exist, replace the functions below with calls in src/api.
import { useSyncExternalStore } from 'react'
import type { UserRole } from '../api/user.ts'
import { ROLE_LABELS } from '../auth/roles.ts'
import sampleFile from './sample.pdf?url'

export type PendingMaterial = {
  id: number
  title: string
  description?: string
  fileUrl: string
  fileType: string
  fileSize: string
  uploader: { name: string; email: string }
  facultyName: string
  subjectName: string
  tags: string[]
  createdAt: string
}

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
  description?: string
  fileUrl: string
  subjectName: string
  tags: string[]
  createdAt: string
  uploader: { id: string; name: string; email: string }
}

export type MaterialReport = {
  id: number
  material: ReportedMaterial
  reporter: { name: string; email: string }
  reason: string
  comment?: string
  createdAt: string
}

export type UserBan = {
  email: string
  name: string
  until?: string
  reason?: string
  at: string
  by: string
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
  pending: PendingMaterial[]
  users: ManagedUser[]
  faculties: TaxonomyItem[]
  subjects: TaxonomySubject[]
  tags: TaxonomyItem[]
  log: LogEntry[]
  reports: MaterialReport[]
  bans: UserBan[]
  deletedMaterials: number[]
  totals: { materials: number; users: number }
}

const pendingMaterial = (
  id: number,
  title: string,
  uploader: string,
  email: string,
  facultyName: string,
  subjectName: string,
  tags: string[],
  createdAt: string,
): PendingMaterial => ({
  id,
  title,
  fileUrl: sampleFile,
  fileType: 'PDF',
  fileSize: '77 KB',
  uploader: { name: uploader, email: `${email}@sangu.edu.ge` },
  facultyName,
  subjectName,
  tags,
  createdAt,
})

function report(
  id: number,
  materialId: number,
  title: string,
  uploader: string,
  uploaderEmail: string,
  subjectName: string,
  reason: string,
  comment: string | undefined,
  reporter: string,
  reporterEmail: string,
  createdAt: string,
): MaterialReport {
  return {
    id,
    material: {
      id: materialId,
      title,
      fileUrl: sampleFile,
      subjectName,
      tags: ['კონსპექტი'],
      createdAt: '2026-02-10T10:00:00+04:00',
      uploader: { id: `${uploaderEmail}-20251001`, name: uploader, email: `${uploaderEmail}@sangu.edu.ge` },
    },
    reporter: { name: reporter, email: `${reporterEmail}@sangu.edu.ge` },
    reason,
    comment,
    createdAt,
  }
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
  pending: [
    {
      ...pendingMaterial(201, 'ალგორითმები II - შუალედური გამოცდის ამოხსნები', 'გიორგი ბერიძე', 'g.beridze', IT, 'მონაცემთა სტრუქტურები', ['შუალედური', 'კონსპექტი'], '2026-02-24T12:40:00+04:00'),
      description: 'შუალედური გამოცდის ამოცანების სრული ამოხსნები განმარტებებით.',
    },
    pendingMaterial(202, 'კალკულუსი I - ფორმულების კრებული', 'მარიამ ნადირაძე', 'm.nadiradze', IT, 'კალკულუსი I', ['კონსპექტი'], '2026-02-24T11:15:00+04:00'),
    pendingMaterial(203, 'ბიზნეს სტატისტიკა - ლაბორატორიული 04', 'დავით კვარაცხელია', 'd.kvaratskhelia', BUSINESS, 'გამოყენებითი სტატისტიკა', ['სხვა'], '2026-02-24T10:20:00+04:00'),
    pendingMaterial(204, 'ოპერაციული სისტემები - ლაბორატორია', 'ნინო ახვლედიანი', 'n.akhvlediani', IT, 'ოპერაციული სისტემები', ['სხვა'], '2026-02-24T09:45:00+04:00'),
    pendingMaterial(205, 'მონაცემთა ბაზები - SQL ნორმალიზაცია', 'სანდრო გაბუნია', 's.gabunia', IT, 'მონაცემთა ბაზები', ['კონსპექტი', 'ფინალური'], '2026-02-23T20:10:00+04:00'),
    pendingMaterial(206, 'კომპიუტერული ქსელები - ლაბორატორია', 'თორნიკე მაისურაძე', 't.maisuradze', IT, 'ქსელები', ['სხვა'], '2026-02-23T18:30:00+04:00'),
  ],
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
  reports: [
    report(301, 9001, 'ფიზიკა I - ლაბორატორიული სამუშაოები', 'ლაშა წერეთელი', 'l.tsereteli', 'ფიზიკა I', 'საავტორო უფლებების დარღვევა', 'ეს ჩემი ნამუშევარია, ნებართვის გარეშე ატვირთა.', 'ნინო გაბუნია', 'n.gabunia', '2026-02-24T13:10:00+04:00'),
    report(302, 9001, 'ფიზიკა I - ლაბორატორიული სამუშაოები', 'ლაშა წერეთელი', 'l.tsereteli', 'ფიზიკა I', 'შეუსაბამო შინაარსი', undefined, 'მარიამ გელოვანი', 'm.gelovani', '2026-02-24T14:02:00+04:00'),
    report(303, 9002, 'მაკროეკონომიკა - ფინალურის კითხვები', 'გიორგი ბერიძე', 'g.beridze', 'მაკროეკონომიკა', 'ფაილი არ იხსნება ან დაზიანებულია', 'მეორე გვერდიდან ცარიელია.', 'დავით კვარაცხელია', 'd.kvaratskhelia', '2026-02-23T19:45:00+04:00'),
  ],
  bans: [],
  deletedMaterials: [],
  totals: { materials: 1248, users: 850 },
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

/* ---------- Moderation ---------- */

function decide(id: number, log: (material: PendingMaterial) => LogEntry[]) {
  const material = state.pending.find((item) => item.id === id)
  if (material) update({ pending: state.pending.filter((item) => item !== material), log: log(material) })
}

export const approveMaterial = (id: number, actor: Actor) =>
  decide(id, (material) => withLog(actor, 'APPROVE', material.title))

export const rejectMaterial = (id: number, reason: string, actor: Actor) =>
  decide(id, (material) => withLog(actor, 'REJECT', material.title, `მიზეზი: ${reason}`))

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

export const reportMaterial = (report: Omit<MaterialReport, 'id' | 'createdAt'>) =>
  update({ reports: [{ ...report, id: nextId(), createdAt: new Date().toISOString() }, ...state.reports] })

export const dismissReports = (material: ReportedMaterial, actor: Actor) =>
  update({
    reports: state.reports.filter((item) => item.material.id !== material.id),
    log: withLog(actor, 'REPORT_DISMISS', material.title),
  })

export const deleteMaterial = (material: { id: number; title: string }, actor: Actor, reason?: string) =>
  update({
    reports: state.reports.filter((item) => item.material.id !== material.id),
    deletedMaterials: [...state.deletedMaterials, material.id],
    totals: { ...state.totals, materials: state.totals.materials - 1 },
    log: withLog(actor, 'DELETE', material.title, reason && `მიზეზი: ${reason}`),
  })

export const banFor = (bans: UserBan[], email: string) =>
  bans.find((ban) => ban.email === email && (!ban.until || Date.parse(ban.until) > Date.now()))

export function banUser(target: { email: string; name: string }, days: number | undefined, reason: string | undefined, actor: Actor) {
  const until = days === undefined ? undefined : new Date(Date.now() + days * 86_400_000).toISOString()
  update({
    bans: [...state.bans.filter((ban) => ban.email !== target.email), { ...target, until, reason, at: new Date().toISOString(), by: actor.email }],
    users: state.users.map((item) => (item.email === target.email ? { ...item, blocked: true } : item)),
    log: withLog(actor, 'BAN', target.email, [until ? `ვადა: ${days} დღე` : 'სამუდამოდ', reason && `მიზეზი: ${reason}`].filter(Boolean).join(', ')),
  })
}

export const unbanUser = (email: string, actor: Actor) =>
  update({
    bans: state.bans.filter((ban) => ban.email !== email),
    users: state.users.map((item) => (item.email === email ? { ...item, blocked: false } : item)),
    log: withLog(actor, 'UNBAN', email),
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
