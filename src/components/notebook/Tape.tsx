type TapeProps = {
  variant?: 'plain' | 'striped' | 'clear'
  className?: string
}

export default function Tape({ variant = 'plain', className = '' }: TapeProps) {
  const variantClass = variant === 'plain' ? '' : `tape--${variant}`

  return <span aria-hidden="true" className={`tape ${variantClass} ${className}`} />
}
