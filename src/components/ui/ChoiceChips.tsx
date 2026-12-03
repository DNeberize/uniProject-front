type ChoiceChipsProps = {
  options: readonly string[]
  selected: readonly string[]
  onToggle: (option: string) => void
}

/** Pill buttons that can be switched on and off; the chosen ones turn into sticky notes. */
export default function ChoiceChips({ options, selected, onToggle }: ChoiceChipsProps) {
  return (
    <div className="flex flex-wrap gap-space-sm">
      {options.map((option) => {
        const active = selected.includes(option)
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={`min-h-10 cursor-pointer rounded-full border px-space-md font-label text-label-md transition-[background-color,border-color,color,rotate] ${
              active
                ? '-rotate-1 border-primary bg-sticky font-semibold text-on-sticky'
                : 'border-outline bg-surface-container-lowest text-on-surface-variant hover:border-ink hover:text-ink'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
