import type { ReactNode } from 'react'
import Tape from './Tape.tsx'

type SheetProps = {
  children: ReactNode
  taped?: boolean
  className?: string
}

export default function Sheet({ children, taped = false, className = '' }: SheetProps) {
  return (
    <div className={`sheet rise ${className}`}>
      {taped && (
        <>
          <Tape className="-top-3 left-6 -rotate-6" />
          <Tape variant="striped" className="-top-2.5 right-6 w-20 rotate-6" />
        </>
      )}
      {children}
    </div>
  )
}
