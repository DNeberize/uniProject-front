import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'btn-press bg-primary text-on-primary hover:bg-[#c91f1f]',
  approve: 'btn-press bg-tertiary text-on-tertiary [--color-press:#00482f] hover:bg-[#005f41]',
  outline: 'border border-outline bg-surface-container-lowest text-ink transition-colors hover:border-ink hover:bg-surface-container-low',
  danger: 'text-error transition-colors hover:bg-error-container',
  success: 'text-tertiary transition-colors hover:bg-tertiary-container',
}

const SIZES = {
  // 44px tall on phones and tablets, where it is a touch target
  sm: 'min-h-11 px-3 text-label-md xl:min-h-9',
  md: 'min-h-11 px-[18px] text-body-md',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  icon?: string
}

export default function Button({ variant = 'outline', size = 'md', icon, className = '', children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex cursor-pointer items-center justify-center gap-space-sm rounded-lg font-label font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {icon && (
        <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
          {icon}
        </span>
      )}
      {children}
    </button>
  )
}
