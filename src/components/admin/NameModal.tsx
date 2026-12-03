import { useState } from 'react'
import type { TaxonomyItem } from '../../mocks/admin.ts'
import Field from '../ui/Field.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import { nameError } from './nameError.ts'

type NameModalProps = {
  title: string
  icon: string
  label: string
  placeholder: string
  /** The item being edited; leave out to add a new one */
  item?: TaxonomyItem
  /** Names already taken */
  existing: readonly TaxonomyItem[]
  onSave: (name: string) => void
  onClose: () => void
}

/** Adds or renames something that only has a name: a faculty or a tag. */
export default function NameModal({ title, icon, label, placeholder, item, existing, onSave, onClose }: NameModalProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [error, setError] = useState<string>()

  const submit = () => {
    const problem = nameError(name, existing, item?.id)
    if (problem) setError(problem)
    else onSave(name.trim())
  }

  return (
    <Modal title={title} icon={icon} action={item ? 'შენახვა' : 'დამატება'} onSubmit={submit} onClose={onClose}>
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
