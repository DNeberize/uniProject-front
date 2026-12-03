import { useState } from 'react'
import {
  deleteFaculty,
  deleteSubject,
  deleteTag,
  saveFaculty,
  saveSubject,
  saveTag,
  useAdminData,
  type TaxonomyItem,
  type TaxonomySubject,
} from '../../mocks/admin.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import IconButton from '../ui/IconButton.tsx'
import NameModal from './NameModal.tsx'
import PanelHeader from './PanelHeader.tsx'
import SubjectModal from './SubjectModal.tsx'

// Without an item the "save" modals add a new one
type OpenModal =
  | { kind: 'save-faculty' | 'save-tag'; item?: TaxonomyItem }
  | { kind: 'save-subject'; item?: TaxonomySubject }
  | { kind: 'delete-faculty' | 'delete-tag'; item: TaxonomyItem }
  | { kind: 'delete-subject'; item: TaxonomySubject }

/** Category management: the faculty → subject tree and the tags, each with add, edit and delete. */
export default function TaxonomyTab() {
  const { faculties, subjects, tags } = useAdminData()
  const [modal, setModal] = useState<OpenModal>()

  const close = () => setModal(undefined)
  /** Runs the change and closes the modal */
  const done = (change: () => void) => {
    change()
    close()
  }
  const subjectsOf = (facultyId: number) => subjects.filter((subject) => subject.facultyId === facultyId)

  return (
    <>
      <PanelHeader title="ფაკულტეტები და საგნები">
        <div className="flex w-full flex-wrap gap-space-sm *:flex-auto sm:w-auto">
          <Button icon="add" onClick={() => setModal({ kind: 'save-faculty' })}>
            ფაკულტეტის დამატება
          </Button>
          <Button variant="primary" icon="add" disabled={faculties.length === 0} onClick={() => setModal({ kind: 'save-subject' })}>
            საგნის დამატება
          </Button>
        </div>
      </PanelHeader>

      {faculties.length === 0 && <p className="py-space-xl text-center text-on-surface-variant">ფაკულტეტი ჯერ არ არის დამატებული.</p>}

      <ul className="mt-space-md grid gap-space-md">
        {faculties.map((faculty) => {
          const own = subjectsOf(faculty.id)
          return (
            <li key={faculty.id} className="rounded-lg border border-outline-variant bg-sheet">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-3 pl-3 sm:pl-5">
                <span aria-hidden="true" className="material-symbols-outlined text-[24px] text-primary">
                  folder
                </span>
                <h3 className="min-w-0 flex-1 font-headline text-headline-sm font-semibold text-ink">
                  {faculty.name}
                  <span className="ml-3 inline-block font-body text-body-sm font-normal text-secondary">{own.length} საგანი</span>
                </h3>
                <div className="flex w-full gap-1 *:flex-1 sm:w-auto sm:*:flex-none">
                  <Button size="sm" icon="edit" onClick={() => setModal({ kind: 'save-faculty', item: faculty })}>
                    რედაქტირება
                  </Button>
                  <Button size="sm" variant="danger" icon="delete" onClick={() => setModal({ kind: 'delete-faculty', item: faculty })}>
                    წაშლა
                  </Button>
                </div>
              </div>

              {own.length > 0 && (
                <ul className="mr-3 mb-3 ml-[23px] sm:ml-[31px]">
                  {own.map((subject) => (
                    // Branch lines: the vertical one stops at the last subject
                    <li
                      key={subject.id}
                      className="relative flex min-h-11 items-center justify-between gap-space-sm pl-7 before:absolute before:top-1/2 before:left-0 before:w-[18px] before:border-t-2 before:border-outline after:absolute after:inset-y-0 after:left-0 after:border-l-2 after:border-outline last:after:bottom-1/2"
                    >
                      <span className="min-w-0 py-1.5 text-ink">{subject.name}</span>
                      <span className="flex shrink-0">
                        <IconButton
                          icon="edit"
                          label={`საგნის რედაქტირება: ${subject.name}`}
                          onClick={() => setModal({ kind: 'save-subject', item: subject })}
                        />
                        <IconButton
                          icon="delete"
                          danger
                          label={`საგნის წაშლა: ${subject.name}`}
                          onClick={() => setModal({ kind: 'delete-subject', item: subject })}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-space-xl">
        <PanelHeader title="თაგები">
          <Button variant="primary" icon="add" className="w-full sm:w-auto" onClick={() => setModal({ kind: 'save-tag' })}>
            თაგის დამატება
          </Button>
        </PanelHeader>

        {tags.length === 0 && <p className="py-space-xl text-center text-on-surface-variant">თაგი ჯერ არ არის დამატებული.</p>}

        <ul className="mt-5 flex flex-wrap gap-space-sm">
          {tags.map((tag) => (
            <li
              key={tag.id}
              className="flex max-w-full items-center rounded-full border border-outline bg-surface-container-lowest pr-1 pl-space-md"
            >
              <span className="min-w-0 truncate font-label text-label-md text-ink">#{tag.name}</span>
              <IconButton icon="edit" label={`თაგის რედაქტირება: ${tag.name}`} onClick={() => setModal({ kind: 'save-tag', item: tag })} />
              <IconButton icon="delete" danger label={`თაგის წაშლა: ${tag.name}`} onClick={() => setModal({ kind: 'delete-tag', item: tag })} />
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
          onClose={close}
          onSave={(name) => done(() => saveFaculty(name, modal.item?.id))}
        />
      )}
      {modal?.kind === 'save-tag' && (
        <NameModal
          title={modal.item ? 'თაგის რედაქტირება' : 'თაგის დამატება'}
          icon="sell"
          label="თაგის სახელი"
          placeholder="მაგ: ლაბორატორიული"
          item={modal.item}
          existing={tags}
          onClose={close}
          onSave={(name) => done(() => saveTag(name, modal.item?.id))}
        />
      )}
      {modal?.kind === 'save-subject' && (
        <SubjectModal
          subject={modal.item}
          faculties={faculties}
          subjects={subjects}
          onClose={close}
          onSave={(subject) => done(() => saveSubject(subject, modal.item?.id))}
        />
      )}

      {modal?.kind === 'delete-faculty' && (
        <ConfirmDeleteModal
          title="ფაკულტეტის წაშლა"
          name={modal.item.name}
          detail={`${subjectsOf(modal.item.id).length} საგანი`}
          warning="ფაკულტეტი სამუდამოდ წაიშლება."
          onClose={close}
          onConfirm={() => done(() => deleteFaculty(modal.item.id))}
        />
      )}
      {modal?.kind === 'delete-subject' && (
        <ConfirmDeleteModal
          title="საგნის წაშლა"
          name={modal.item.name}
          detail={faculties.find((faculty) => faculty.id === modal.item.facultyId)?.name}
          warning="საგანი სამუდამოდ წაიშლება."
          onClose={close}
          onConfirm={() => done(() => deleteSubject(modal.item.id))}
        />
      )}
      {modal?.kind === 'delete-tag' && (
        <ConfirmDeleteModal
          title="თაგის წაშლა"
          name={`#${modal.item.name}`}
          warning="თაგი სამუდამოდ წაიშლება."
          onClose={close}
          onConfirm={() => done(() => deleteTag(modal.item.id))}
        />
      )}
    </>
  )
}
