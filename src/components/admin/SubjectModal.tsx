import { useState } from 'react'
import type { SubjectInput } from '../../api/admin.ts'
import { getFaculties, getFacultySubjects, type Subject } from '../../api/catalog.ts'
import { useApi } from '../../api/useApi.ts'
import Field from '../ui/Field.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import { nameError } from './nameError.ts'

type SubjectModalProps = {
  subject?: Subject
  busy: boolean
  error?: string
  onSave: (subject: SubjectInput) => void
  onClose: () => void
}

export default function SubjectModal({ subject, busy, error, onSave, onClose }: SubjectModalProps) {
  const [facultyId, setFacultyId] = useState(String(subject?.facultyId ?? ''))
  const [name, setName] = useState(subject?.name ?? '')
  const [errors, setErrors] = useState<{ faculty?: string; name?: string }>({})

  const faculties = useApi((signal) => getFaculties({ signal }), [])
  const siblings = useApi(
    (signal) => (facultyId ? getFacultySubjects(Number(facultyId), { signal }) : Promise.resolve([])),
    [facultyId],
  )

  const submit = () => {
    const sameFaculty = siblings.status === 'ready' ? siblings.data : []
    const found = {
      faculty: facultyId ? undefined : 'აირჩიე ფაკულტეტი.',
      name: nameError(name, sameFaculty, subject?.id),
    }
    setErrors(found)
    if (!found.faculty && !found.name) onSave({ name: name.trim(), facultyId: Number(facultyId) })
  }

  return (
    <Modal
      title={subject ? 'კურსის რედაქტირება' : 'კურსის დამატება'}
      icon="account_tree"
      action={subject ? 'შენახვა' : 'დამატება'}
      busy={busy}
      error={error ?? (faculties.status === 'error' ? 'ფაკულტეტების სია ვერ ჩაიტვირთა. დახურე ფანჯარა და სცადე თავიდან.' : undefined)}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field id="subject-faculty" label="ფაკულტეტი" error={errors.faculty}>
        <select
          id="subject-faculty"
          value={facultyId}
          disabled={!faculties.data}
          aria-invalid={Boolean(errors.faculty)}
          aria-describedby={errors.faculty ? 'subject-faculty-error' : undefined}
          onChange={(event) => {
            setFacultyId(event.target.value)
            setErrors({})
          }}
          className={fieldClass}
        >
          <option value="">აირჩიე ფაკულტეტი</option>
          {faculties.data?.map((faculty) => (
            <option key={faculty.id} value={faculty.id}>
              {faculty.name}
            </option>
          ))}
        </select>
      </Field>

      <Field id="subject-name" label="კურსის სახელი" error={errors.name}>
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
