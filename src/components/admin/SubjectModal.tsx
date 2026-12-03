import { useState } from 'react'
import type { TaxonomyItem, TaxonomySubject } from '../../mocks/admin.ts'
import Field from '../ui/Field.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import { nameError } from './nameError.ts'

type SubjectModalProps = {
  /** The subject being edited; leave out to add a new one */
  subject?: TaxonomySubject
  faculties: readonly TaxonomyItem[]
  subjects: readonly TaxonomySubject[]
  onSave: (subject: Omit<TaxonomySubject, 'id'>) => void
  onClose: () => void
}

/** Adds a subject to a faculty, renames it or moves it to another faculty. */
export default function SubjectModal({ subject, faculties, subjects, onSave, onClose }: SubjectModalProps) {
  const [facultyId, setFacultyId] = useState(subject ? String(subject.facultyId) : '')
  const [name, setName] = useState(subject?.name ?? '')
  const [errors, setErrors] = useState<{ faculty?: string; name?: string }>({})

  const submit = () => {
    const sameFaculty = subjects.filter((item) => item.facultyId === Number(facultyId))
    const found = {
      faculty: facultyId ? undefined : 'აირჩიე ფაკულტეტი.',
      name: nameError(name, sameFaculty, subject?.id),
    }
    setErrors(found)
    if (!found.faculty && !found.name) onSave({ name: name.trim(), facultyId: Number(facultyId) })
  }

  return (
    <Modal
      title={subject ? 'საგნის რედაქტირება' : 'საგნის დამატება'}
      icon="account_tree"
      action={subject ? 'შენახვა' : 'დამატება'}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field id="subject-faculty" label="ფაკულტეტი" error={errors.faculty}>
        <select
          id="subject-faculty"
          value={facultyId}
          aria-invalid={Boolean(errors.faculty)}
          aria-describedby={errors.faculty ? 'subject-faculty-error' : undefined}
          onChange={(event) => {
            setFacultyId(event.target.value)
            setErrors({})
          }}
          className={fieldClass}
        >
          <option value="">აირჩიე ფაკულტეტი</option>
          {faculties.map((faculty) => (
            <option key={faculty.id} value={faculty.id}>
              {faculty.name}
            </option>
          ))}
        </select>
      </Field>

      <Field id="subject-name" label="საგნის სახელი" error={errors.name}>
        <input
          id="subject-name"
          type="text"
          autoComplete="off"
          maxLength={100}
          value={name}
          placeholder="მაგ: ოპერაციული სისტემები"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'subject-name-error' : undefined}
          onChange={(event) => {
            setName(event.target.value)
            setErrors((current) => ({ ...current, name: undefined }))
          }}
          className={fieldClass}
        />
      </Field>
    </Modal>
  )
}
