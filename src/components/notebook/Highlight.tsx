import type { ReactNode } from 'react'

export default function Highlight({ children }: { children: ReactNode }) {
  return <mark className="highlight">{children}</mark>
}
