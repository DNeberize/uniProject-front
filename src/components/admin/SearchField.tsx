import { fieldClass } from '../ui/fieldClass.ts'

type SearchFieldProps = {
  value: string
  label: string
  placeholder: string
  onChange: (value: string) => void
}

export default function SearchField({ value, label, placeholder, onChange }: SearchFieldProps) {
  return (
    <div className="relative min-w-0 flex-1">
      <span aria-hidden="true" className="material-symbols-outlined pointer-events-none absolute top-3 left-3.5 text-[20px] text-secondary">
        search
      </span>
      <input
        type="search"
        value={value}
        maxLength={100}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className={`${fieldClass} pl-11`}
      />
    </div>
  )
}
