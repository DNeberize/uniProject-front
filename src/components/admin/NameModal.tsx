import { useState } from 'react'
import type { TaxonomyItem } from '../../api/admin.ts'
import Field from '../ui/Field.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import { nameError } from './nameError.ts'

type NameModalProps = {
  title: string
  icon: string
  label: string
  placeholder: string
  item?: TaxonomyItem
  existing: readonly TaxonomyItem[]
  busy: boolean
  error?: string
  onSave: (name: string) => void
  onClose: () => void
}

export default function NameModal({ title, icon, label, placeholder, item, existing, busy, error: failure, onSave, onClose }: NameModalProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [error, setError] = useState<string>()

  const submit = () => {
    const problem = nameError(name, existing, item?.id)
    if (problem) setError(problem)
    else onSave(name.trim())
  }

  return (
    <Modal title={title} icon={icon} action={item ? 'შენახვა' : 'დამატება'} busy={busy} error={failure} onSubmit={submit} onClose={onClose}>
      <Field id="taxonomy-name" label={label} error={error}>
        <input
          id="taxonomy-name"
          type="text"
          autoComplete="off"
          maxLength={100}
          value={name}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'taxonomy-name-error' : undefined}
          onChange={(event) => {
            setName(event.target.value)
            setError(undefined)
          }}
          className={fieldClass}
        />
      </Field>
    </Modal>
  )
}
