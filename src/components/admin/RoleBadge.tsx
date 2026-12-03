import type { UserRole } from '../../api/user.ts'
import { ROLE_LABELS } from '../../auth/roles.ts'

const STYLES: Record<UserRole, string> = {
  USER: 'border-outline bg-secondary-container text-on-secondary-container',
  MODERATOR: 'border-pen/30 bg-pen/5 text-pen',
  ADMIN: 'border-primary/30 bg-primary-container text-on-primary-container',
}

export default function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${STYLES[role]}`}>
      {ROLE_LABELS[role]}
    </span>
  )
}
