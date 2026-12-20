import { useState } from 'react'
import {
  deleteFaculty,
  deleteSubject,
  deleteTag,
  getTaxonomy,
  saveFaculty,
  saveSubject,
  saveTag,
  type TaxonomyItem,
  type TaxonomySubject,
} from '../../api/admin.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import IconButton from '../ui/IconButton.tsx'
import NameModal from './NameModal.tsx'
import PanelHeader from './PanelHeader.tsx'
import ShowMore from './ShowMore.tsx'
import SubjectModal from './SubjectModal.tsx'
import { TAXONOMY_STEP } from './taxonomyStep.ts'

type OpenModal =
  | { kind: 'save-faculty' | 'save-tag'; item?: TaxonomyItem }
  | { kind: 'save-subject'; item?: TaxonomySubject }
  | { kind: 'delete-faculty' | 'delete-tag'; item: TaxonomyItem }
  | { kind: 'delete-subject'; item: TaxonomySubject }

export default function TaxonomyTab() {
  const [version, setVersion] = useState(0)
  const loaded = useApi((signal) => getTaxonomy({ signal }), [version])
  const { busy, error, run, clearError } = useAction()
  const [modal, setModal] = useState<OpenModal>()
  const [facultyLimit, setFacultyLimit] = useState(TAXONOMY_STEP)
  const [openFaculties, setOpenFaculties] = useState<Readonly<Record<number, number>>>({})

  if (!loaded.data) {
    return loaded.status === 'error' ? (
      <ErrorNote>სია ვერ ჩაიტვირთა. განაახლე გვერდი ან სცადე ცოტა ხანში.</ErrorNote>
    ) : (
      <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
    )
  }

  const { faculties, subjects, tags } = loaded.data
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
  const subjectsOf = (facultyId: number) => subjects.filter((subject) => subject.facultyId === facultyId)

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
        {faculties.slice(0, facultyLimit).map((faculty) => {
          const own = subjectsOf(faculty.id)
          const limit = openFaculties[faculty.id] ?? 0
          const open = limit > 0
          const listId = `faculty-${faculty.id}-subjects`
          return (
            <li key={faculty.id} className="rounded-lg border border-outline-variant bg-sheet">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-3 pl-3 sm:pl-5">
                <h3 className="min-w-0 flex-1 font-headline text-headline-sm font-semibold text-ink">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    onClick={() => setSubjectLimit(faculty.id, open ? 0 : TAXONOMY_STEP)}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-3 text-left"
                  >
                    <span aria-hidden="true" className={`material-symbols-outlined -mr-1 text-[22px] text-secondary transition-transform ${open ? '' : '-rotate-90'}`}>
                      expand_more
                    </span>
                    <span aria-hidden="true" className="material-symbols-outlined text-[24px] text-primary">
                      folder
                    </span>
                    <span className="min-w-0">
                      {faculty.name}
                      <span className="ml-3 inline-block font-body text-body-sm font-normal text-secondary">{own.length} კურსი</span>
                    </span>
                  </button>
                </h3>
                <div className="flex w-full flex-wrap gap-1 *:flex-auto sm:w-auto sm:*:flex-none">
                  <Button size="sm" icon="edit" onClick={() => setModal({ kind: 'save-faculty', item: faculty })}>
                    რედაქტირება
                  </Button>
                  <Button size="sm" variant="danger" icon="delete" onClick={() => setModal({ kind: 'delete-faculty', item: faculty })}>
                    წაშლა
                  </Button>
                </div>
              </div>

              {open && (
                <div id={listId} className="mr-3 mb-3 ml-[23px] sm:ml-[31px]">
                  {own.length === 0 && <p className="py-1.5 text-secondary">კურსი ჯერ არ არის დამატებული.</p>}
                  <ul>
                    {own.slice(0, limit).map((subject) => (
                      <li
                        key={subject.id}
                        className="relative flex min-h-11 items-center justify-between gap-space-sm pl-7 before:absolute before:top-1/2 before:left-0 before:w-[18px] before:border-t-2 before:border-outline after:absolute after:inset-y-0 after:left-0 after:border-l-2 after:border-outline last:after:bottom-1/2"
                      >
                        <span className="min-w-0 py-1.5 text-ink">{subject.name}</span>
                        <span className="flex shrink-0">
                          <IconButton
                            icon="edit"
                            label={`კურსის რედაქტირება: ${subject.name}`}
                            onClick={() => setModal({ kind: 'save-subject', item: subject })}
                          />
                          <IconButton
                            icon="delete"
                            danger
                            label={`კურსის წაშლა: ${subject.name}`}
                            onClick={() => setModal({ kind: 'delete-subject', item: subject })}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <ShowMore shown={limit} total={own.length} onMore={() => setSubjectLimit(faculty.id, limit + TAXONOMY_STEP)} className="mt-space-sm" />
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div className="mt-space-md flex justify-center empty:hidden">
        <ShowMore shown={facultyLimit} total={faculties.length} onMore={() => setFacultyLimit(facultyLimit + TAXONOMY_STEP)} />
      </div>

      <div className="mt-space-xl">
        <PanelHeader title="თეგები">
          <Button variant="primary" icon="add" className="w-full sm:w-auto" onClick={() => setModal({ kind: 'save-tag' })}>
            თეგის დამატება
          </Button>
        </PanelHeader>

        {tags.length === 0 && <p className="py-space-xl text-center text-on-surface-variant">თეგი ჯერ არ არის დამატებული.</p>}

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
          existing={faculties}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(name) =>
            done(
              () => saveFaculty(name, modal.item?.id),
              () => !modal.item && setFacultyLimit(Infinity),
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
          faculties={faculties}
          subjects={subjects}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(subject) =>
            done(
              () => saveSubject(subject, modal.item?.id),
              () => {
                setFacultyLimit(Infinity)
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
          detail={`${subjectsOf(modal.item.id).length} კურსი`}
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
          detail={faculties.find((faculty) => faculty.id === modal.item.facultyId)?.name}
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
