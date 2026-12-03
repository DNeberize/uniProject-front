import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { UserRole } from '../../api/user.ts'
import { hasRole } from '../../auth/roles.ts'
import { useCurrentUser } from '../../auth/useCurrentUser.ts'
import { ROUTES } from '../../config/routes.ts'
import Sheet from '../notebook/Sheet.tsx'
import PageContainer from './PageContainer.tsx'

/** Shows the page only to the given roles; everyone else gets a "no access" sheet. */
export default function RequireRole({ roles, children }: { roles: readonly UserRole[]; children: ReactNode }) {
  const { status, user } = useCurrentUser()

  if (hasRole(user, roles)) return children
  if (status === 'loading') return <div aria-busy="true" aria-label="იტვირთება…" className="min-h-dvh" />

  return (
    <PageContainer title="წვდომა შეზღუდულია">
      <Sheet taped className="mt-space-xl max-w-md px-space-lg pb-space-lg pt-space-xl sm:px-space-xl">
        <p className="text-body-lg text-on-surface-variant">ამ გვერდის ნახვის უფლება არ გაქვს.</p>
        <Link
          to={ROUTES.home}
          className="btn-press mt-space-lg inline-flex h-11 items-center rounded bg-primary px-space-lg font-label text-[15px] font-semibold text-on-primary hover:bg-[#c91f1f]"
        >
          მთავარ გვერდზე დაბრუნება
        </Link>
      </Sheet>
    </PageContainer>
  )
}
