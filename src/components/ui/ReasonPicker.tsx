import { useId } from 'react'
import type { ReasonOption } from '../../api/moderation.ts'
import type { ApiState } from '../../api/useApi.ts'
import ChoiceChips from './ChoiceChips.tsx'
import ErrorNote from './ErrorNote.tsx'

type ReasonPickerProps = {
  label: string
  reasons: ApiState<ReasonOption[]>
  /** Code of the chosen reason, '' when none is */
  value: string
  onChange: (code: string) => void
}

/** One choice out of the reasons the backend offers. */
export default function ReasonPicker({ label, reasons, value, onChange }: ReasonPickerProps) {
  const labelId = useId()
  const options = reasons.data ?? []

  return (
    <div role="group" aria-labelledby={labelId}>
      <p id={labelId} className="mb-space-sm font-label text-label-md font-semibold text-ink">
        {label}
      </p>
      {reasons.status === 'loading' && <p className="text-body-sm text-secondary">იტვირთება…</p>}
      {reasons.status === 'error' && <ErrorNote>მიზეზების სია ვერ ჩაიტვირთა. დახურე ფანჯარა და სცადე თავიდან.</ErrorNote>}
      <ChoiceChips
        options={options.map((option) => option.label)}
        selected={options.filter((option) => option.code === value).map((option) => option.label)}
        onToggle={(chosen) => {
          const code = options.find((option) => option.label === chosen)?.code ?? ''
          onChange(code === value ? '' : code)
        }}
      />
    </div>
  )
}
