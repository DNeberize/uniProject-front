import type { ReactNode } from 'react'

/** Heading of a section in the admin panel, with its buttons or search on the right. */
export default function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-space-md border-b border-outline-variant pb-5">
      <h2 className="font-headline text-headline-md text-ink">{title}</h2>
      {children}
    </div>
  )
}
