import type { AdminFaculty } from '../../api/admin.ts'
import { getFacultySubjects, type Subject } from '../../api/catalog.ts'
import { useApi } from '../../api/useApi.ts'
import Button from '../ui/Button.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import IconButton from '../ui/IconButton.tsx'
import ShowMore from './ShowMore.tsx'

type CourseListProps = {
  facultyId: number
  limit: number
  version: number
  onMore: () => void
  onEditSubject: (subject: Subject) => void
  onDeleteSubject: (subject: Subject) => void
}

type FacultyCardProps = Omit<CourseListProps, 'facultyId'> & {
  faculty: AdminFaculty
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function FacultyCard({ faculty, onToggle, onEdit, onDelete, ...list }: FacultyCardProps) {
  const open = list.limit > 0
  const listId = `faculty-${faculty.id}-subjects`

  return (
    <li className="rounded-lg border border-outline-variant bg-sheet">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-3 pl-3 sm:pl-5">
        <h3 className="min-w-0 flex-1 font-headline text-headline-sm font-semibold text-ink">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onClick={onToggle}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 text-left"
          >
            <span aria-hidden="true" className={`material-symbols-outlined -mr-1 text-[22px] text-secondary transition-transform ${open ? '' : '-rotate-90'}`}>
              expand_more
            </span>
            <span aria-hidden="true" className="material-symbols-outlined text-[24px] text-primary">
              folder
            </span>
            <span className="min-w-0 wrap-anywhere">
              {faculty.name}
              <span className="ml-3 inline-block font-body text-body-sm font-normal text-secondary">{faculty.subjectsCount} კურსი</span>
            </span>
          </button>
        </h3>
        <div className="flex w-full flex-wrap gap-1 *:flex-auto sm:w-auto sm:*:flex-none">
          <Button size="sm" icon="edit" onClick={onEdit}>
            რედაქტირება
          </Button>
          <Button size="sm" variant="danger" icon="delete" onClick={onDelete}>
            წაშლა
          </Button>
        </div>
      </div>

      {open && (
        <div id={listId} className="mr-3 mb-3 ml-[23px] sm:ml-[31px]">
          <CourseList facultyId={faculty.id} {...list} />
        </div>
      )}
    </li>
  )
}

function CourseList({ facultyId, limit, version, onMore, onEditSubject, onDeleteSubject }: CourseListProps) {
  const loaded = useApi((signal) => getFacultySubjects(facultyId, { signal }), [facultyId, version])
  const subjects = loaded.data && [...loaded.data].sort((a, b) => a.id - b.id)

  if (loaded.status === 'error') return <ErrorNote>კურსები ვერ ჩაიტვირთა. დახურე და გახსენი თავიდან.</ErrorNote>
  if (!subjects) return <p aria-busy="true" className="py-1.5 text-secondary">იტვირთება...</p>
  if (subjects.length === 0) return <p className="py-1.5 text-secondary">კურსი ჯერ არ არის დამატებული.</p>

  return (
    <>
      <ul>
        {subjects.slice(0, limit).map((subject) => (
          <li
            key={subject.id}
            className="relative flex min-h-11 items-center justify-between gap-space-sm pl-7 before:absolute before:top-1/2 before:left-0 before:w-[18px] before:border-t-2 before:border-outline after:absolute after:inset-y-0 after:left-0 after:border-l-2 after:border-outline last:after:bottom-1/2"
          >
            <span className="min-w-0 py-1.5 text-ink">{subject.name}</span>
            <span className="flex shrink-0">
              <IconButton icon="edit" label={`კურსის რედაქტირება: ${subject.name}`} onClick={() => onEditSubject(subject)} />
              <IconButton icon="delete" danger label={`კურსის წაშლა: ${subject.name}`} onClick={() => onDeleteSubject(subject)} />
            </span>
          </li>
        ))}
      </ul>
      <ShowMore shown={limit} total={subjects.length} onMore={onMore} className="mt-space-sm" />
    </>
  )
}
