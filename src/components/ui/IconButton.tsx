type IconButtonProps = {
  icon: string
  /** Read out by screen readers and shown as the tooltip */
  label: string
  danger?: boolean
  onClick: () => void
}

export default function IconButton({ icon, label, danger = false, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-md text-secondary transition-colors xl:h-9 xl:w-9 ${
        danger ? 'hover:bg-error-container hover:text-error' : 'hover:bg-surface-container-high hover:text-ink'
      }`}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
        {icon}
      </span>
    </button>
  )
}
