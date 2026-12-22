import { useState } from 'react'
import {
  deleteFaculty,
  deleteSubject,
  deleteTag,
  getAdminFaculties,
  saveFaculty,
  saveSubject,
  saveTag,
  type AdminFaculty,
  type TaxonomyItem,
} from '../../api/admin.ts'
import { getFaculties, getTags, type Subject } from '../../api/catalog.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import IconButton from '../ui/IconButton.tsx'
import FacultyCard from './FacultyCard.tsx'
import NameModal from './NameModal.tsx'
import PanelHeader from './PanelHeader.tsx'
import ShowMore from './ShowMore.tsx'
import SubjectModal from './SubjectModal.tsx'
import { TAXONOMY_STEP } from './taxonomyStep.ts'

type OpenModal =
  | { kind: 'save-faculty' | 'save-tag'; item?: TaxonomyItem }
  | { kind: 'save-subject'; item?: Subject }
  | { kind: 'delete-faculty'; item: AdminFaculty }
  | { kind: 'delete-tag'; item: TaxonomyItem }
  | { kind: 'delete-subject'; item: Subject }

export default function TaxonomyTab() {
  const [version, setVersion] = useState(0)
  const { busy, error, run, clearError } = useAction()
  const [modal, setModal] = useState<OpenModal>()
  const [facultyLimit, setFacultyLimit] = useState(TAXONOMY_STEP)
  const [openFaculties, setOpenFaculties] = useState<Readonly<Record<number, number>>>({})
  const loaded = useApi((signal) => getAdminFaculties(facultyLimit, { signal }), [facultyLimit, version])
  const loadedTags = useApi((signal) => getTags({ signal }), [version])
  const namingFaculty = modal?.kind === 'save-faculty'
  const allFaculties = useApi((signal) => (namingFaculty ? getFaculties({ signal }) : Promise.resolve([])), [namingFaculty, version])

  if (!loaded.data) {
    return loaded.status === 'error' ? (
      <ErrorNote>სია ვერ ჩაიტვირთა. განაახლე გვერდი ან სცადე ცოტა ხანში.</ErrorNote>
    ) : (
      <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
    )
  }

  const { content: faculties, totalElements } = loaded.data
  const tags = loadedTags.data ?? []
  const showAllFaculties = () => setFacultyLimit(Math.ceil((totalElements + 1) / TAXONOMY_STEP) * TAXONOMY_STEP)
  const close = () => {
    setModal(undefined)
    clearError()
  }
  const done = (change: () => Promise<void>, onSaved?: () => void) =>
    void run(change, () => {
      close()
      onSaved?.()
      setVersion((current) => current + 1)
    })
  const setSubjectLimit = (facultyId: number, limit: number) =>
    setOpenFaculties((current) => ({ ...current, [facultyId]: limit }))

  return (
    <>
      {loaded.status === 'error' && <ErrorNote className="mb-space-md">სია ვერ განახლდა. განაახლე გვერდი.</ErrorNote>}
      <PanelHeader title="ფაკულტეტები და კურსები">
        <div className="flex w-full flex-wrap gap-space-sm *:flex-auto sm:w-auto">
          <Button icon="add" onClick={() => setModal({ kind: 'save-faculty' })}>
            ფაკულტეტის დამატება
          </Button>
          <Button variant="primary" icon="add" disabled={faculties.length === 0} onClick={() => setModal({ kind: 'save-subject' })}>
            კურსის დამატება
          </Button>
        </div>
      </PanelHeader>

      {faculties.length === 0 && <p className="py-space-xl text-center text-on-surface-variant">ფაკულტეტი ჯერ არ არის დამატებული.</p>}

      <ul className="mt-space-md grid gap-space-md">
        {faculties.map((faculty) => {
          const limit = openFaculties[faculty.id] ?? 0
          return (
            <FacultyCard
              key={faculty.id}
              faculty={faculty}
              limit={limit}
              version={version}
              onToggle={() => setSubjectLimit(faculty.id, limit > 0 ? 0 : TAXONOMY_STEP)}
              onMore={() => setSubjectLimit(faculty.id, limit + TAXONOMY_STEP)}
              onEdit={() => setModal({ kind: 'save-faculty', item: faculty })}
              onDelete={() => setModal({ kind: 'delete-faculty', item: faculty })}
              onEditSubject={(subject) => setModal({ kind: 'save-subject', item: subject })}
              onDeleteSubject={(subject) => setModal({ kind: 'delete-subject', item: subject })}
            />
          )
        })}
      </ul>
      <div className="mt-space-md flex justify-center empty:hidden">
        <ShowMore shown={faculties.length} total={totalElements} onMore={() => setFacultyLimit(facultyLimit + TAXONOMY_STEP)} />
      </div>

      <div className="mt-space-xl">
        <PanelHeader title="თეგები">
          <Button variant="primary" icon="add" className="w-full sm:w-auto" onClick={() => setModal({ kind: 'save-tag' })}>
            თეგის დამატება
          </Button>
        </PanelHeader>

        {loadedTags.status === 'error' && <ErrorNote className="mt-space-md">თეგები ვერ ჩაიტვირთა. განაახლე გვერდი.</ErrorNote>}
        {loadedTags.status === 'ready' && tags.length === 0 && <p className="py-space-xl text-center text-on-surface-variant">თეგი ჯერ არ არის დამატებული.</p>}

        <ul className="mt-5 flex flex-wrap gap-space-sm">
          {tags.map((tag) => (
            <li
              key={tag.id}
              className="flex max-w-full items-center rounded-full border border-outline bg-surface-container-lowest pr-1 pl-space-md"
            >
              <span className="min-w-0 truncate font-label text-label-md text-ink">#{tag.name}</span>
              <IconButton icon="edit" label={`თეგის რედაქტირება: ${tag.name}`} onClick={() => setModal({ kind: 'save-tag', item: tag })} />
              <IconButton icon="delete" danger label={`თეგის წაშლა: ${tag.name}`} onClick={() => setModal({ kind: 'delete-tag', item: tag })} />
            </li>
          ))}
        </ul>
      </div>

      {modal?.kind === 'save-faculty' && (
        <NameModal
          title={modal.item ? 'ფაკულტეტის რედაქტირება' : 'ფაკულტეტის დამატება'}
          icon="folder"
          label="ფაკულტეტის სახელი"
          placeholder="მაგ: მედიცინა"
          item={modal.item}
          existing={allFaculties.data ?? []}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(name) =>
            done(
              () => saveFaculty(name, modal.item?.id),
              () => !modal.item && showAllFaculties(),
            )
          }
        />
      )}
      {modal?.kind === 'save-tag' && (
        <NameModal
          title={modal.item ? 'თეგის რედაქტირება' : 'თეგის დამატება'}
          icon="sell"
          label="თეგის სახელი"
          placeholder="მაგ: ლაბორატორიული"
          item={modal.item}
          existing={tags}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(name) => done(() => saveTag(name, modal.item?.id))}
        />
      )}
      {modal?.kind === 'save-subject' && (
        <SubjectModal
          subject={modal.item}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(subject) =>
            done(
              () => saveSubject(subject, modal.item?.id),
              () => {
                showAllFaculties()
                setSubjectLimit(subject.facultyId, Infinity)
              },
            )
          }
        />
      )}

      {modal?.kind === 'delete-faculty' && (
        <ConfirmDeleteModal
          title="ფაკულტეტის წაშლა"
          name={modal.item.name}
          detail={`${modal.item.subjectsCount} კურსი`}
          warning="ფაკულტეტი სამუდამოდ წაიშლება."
          busy={busy}
          error={error}
          onClose={close}
          onConfirm={() => done(() => deleteFaculty(modal.item.id))}
        />
      )}
      {modal?.kind === 'delete-subject' && (
        <ConfirmDeleteModal
          title="კურსის წაშლა"
          name={modal.item.name}
          detail={modal.item.facultyName}
          warning="კურსი სამუდამოდ წაიშლება."
          busy={busy}
          error={error}
          onClose={close}
          onConfirm={() => done(() => deleteSubject(modal.item.id))}
        />
      )}
      {modal?.kind === 'delete-tag' && (
        <ConfirmDeleteModal
          title="თეგის წაშლა"
          name={`#${modal.item.name}`}
          warning="თეგი სამუდამოდ წაიშლება."
          busy={busy}
          error={error}
          onClose={close}
          onConfirm={() => done(() => deleteTag(modal.item.id))}
        />
      )}
    </>
  )
}
