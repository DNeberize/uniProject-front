import { useEffect, type ReactNode } from 'react'
import PageContainer from '../layout/PageContainer.tsx'
import Sheet from '../notebook/Sheet.tsx'

/** Shown on every legal page; change it whenever any of the texts change. */
const UPDATED_AT = { iso: '2026-12-14', label: '14 დეკემბერი, 2026' }

type LegalPageProps = {
  title: string
  intro: string
  children: ReactNode
}

/** A long text on one sheet of paper. */
export default function LegalPage({ title, intro, children }: LegalPageProps) {
  // Usually opened from the footer, where the scroll position would otherwise stay at the bottom
  // (braces matter: newer Chrome returns a promise from scrollTo, which React would take for a cleanup function)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <PageContainer title={title} subtitle={intro}>
      <Sheet taped className="mt-space-xl max-w-4xl p-space-lg pt-space-xl sm:p-space-xl">
        <p className="text-body-md text-secondary">
          ბოლო განახლება: <time dateTime={UPDATED_AT.iso}>{UPDATED_AT.label}</time>
        </p>
        <div className="mt-space-lg grid gap-space-xl">{children}</div>
      </Sheet>
    </PageContainer>
  )
}
