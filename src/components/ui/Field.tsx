import type { ReactNode } from 'react'

type FieldProps = {
  id: string
  label: string
  optional?: boolean
  /** Shown under the field; give the control aria-describedby={`${id}-error`} */
  error?: string
  children: ReactNode
}

/** Label, control and error message of one form field in a modal. */
export default function Field({ id, label, optional = false, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-space-sm block font-label text-label-md font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-secondary"> (არასავალდებულო)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
