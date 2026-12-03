import { useState } from 'react'
import { getSubjects, getTags } from '../../api/catalog.ts'
import type { MaterialResponse } from '../../api/materials.ts'
import { useApi } from '../../api/useApi.ts'
import ChoiceChips from '../ui/ChoiceChips.tsx'
import Field from '../ui/Field.tsx'
import { fieldClass, textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'

export type MaterialEdit = Pick<MaterialResponse, 'title' | 'description' | 'subjectName' | 'tags'>

type EditMaterialModalProps = {
  material: MaterialResponse
  onSave: (edit: MaterialEdit) => void
  onClose: () => void
}

/** The upload form's fields for a published material. The file itself can't be changed. */
export default function EditMaterialModal({ material, onSave, onClose }: EditMaterialModalProps) {
  const lists = useApi(() => Promise.all([getSubjects(), getTags()]), [])
  const [subjects = [], tagOptions = []] = lists.data ?? []

  const [title, setTitle] = useState(material.title)
  const [description, setDescription] = useState(material.description ?? '')
  const [subjectName, setSubjectName] = useState(material.subjectName)
  const [tags, setTags] = useState(material.tags)
  // The material only carries its subject, so until another faculty is chosen it comes from the subject list
  const [chosenFaculty, setChosenFaculty] = useState<string>()
  const faculty = chosenFaculty ?? subjects.find((subject) => subject.name === material.subjectName)?.facultyName ?? ''
  const [submitted, setSubmitted] = useState(false)

  const faculties = [...new Set(subjects.map((subject) => subject.facultyName))]
  const facultySubjects = subjects.filter((subject) => subject.facultyName === faculty)
  const ready = lists.status === 'ready'

  const errors: { title?: string; subject?: string; tags?: string } = {
    title: title.trim() ? undefined : 'ჩაწერე სათაური.',
    subject: subjectName ? undefined : 'აირჩიე საგანი.',
    tags: tags.length > 0 ? undefined : 'აირჩიე მინიმუმ ერთი თაგი.',
  }
  const shown: typeof errors = submitted ? errors : {}

  const submit = () => {
    setSubmitted(true)
    if (errors.title || errors.subject || errors.tags) return
    onSave({ title: title.trim(), description: description.trim() || undefined, subjectName, tags })
  }

  return (
    <Modal title="მასალის რედაქტირება" icon="edit" action="შენახვა" onSubmit={submit} onClose={onClose}>
      {lists.status === 'error' && (
        <p role="alert" className="rounded border border-status-rejected-border bg-status-rejected-bg px-space-md py-2.5 text-status-rejected">
          საგნების და თაგების ჩატვირთვა ვერ მოხერხდა.
        </p>
      )}

      <Field id="material-title" label="სათაური" error={shown.title}>
        <input
          id="material-title"
          type="text"
          value={title}
          aria-invalid={Boolean(shown.title)}
          aria-describedby={shown.title ? 'material-title-error' : undefined}
          onChange={(event) => setTitle(event.target.value)}
          className={fieldClass}
        />
      </Field>

      <Field id="material-faculty" label="ფაკულტეტი">
        <select
          id="material-faculty"
          disabled={!ready}
          value={faculty}
          onChange={(event) => {
            setChosenFaculty(event.target.value)
            setSubjectName('')
          }}
          className={fieldClass}
        >
          {!faculty && <option value="">{ready ? 'აირჩიე ფაკულტეტი' : 'იტვირთება…'}</option>}
          {faculties.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </Field>

      <Field id="material-subject" label="საგანი" error={shown.subject}>
        <select
          id="material-subject"
          disabled={!ready || !faculty}
          value={subjectName}
          aria-invalid={Boolean(shown.subject)}
          aria-describedby={shown.subject ? 'material-subject-error' : undefined}
          onChange={(event) => setSubjectName(event.target.value)}
          className={fieldClass}
        >
          <option value="">აირჩიე საგანი</option>
          {/* Shows the current subject while the list is loading, or if it is no longer in it */}
          {subjectName && !facultySubjects.some((subject) => subject.name === subjectName) && <option>{subjectName}</option>}
          {facultySubjects.map((subject) => (
            <option key={subject.id}>{subject.name}</option>
          ))}
        </select>
      </Field>

      <div role="group" aria-labelledby="material-tags">
        <p id="material-tags" className="mb-space-sm font-label text-label-md font-semibold text-ink">
          თაგები
        </p>
        <ChoiceChips
          options={[...new Set([...tagOptions.map((tag) => tag.name), ...material.tags])]}
          selected={tags}
          onToggle={(tag) => setTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]))}
        />
        {shown.tags && (
          <p role="alert" className="mt-1.5 text-body-sm text-error">
            {shown.tags}
          </p>
        )}
      </div>

      <Field id="material-description" label="აღწერა" optional>
        <textarea
          id="material-description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={textareaClass}
        />
      </Field>
    </Modal>
  )
}
