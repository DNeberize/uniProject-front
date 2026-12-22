import { useState } from 'react'
import type { AdminUser } from '../../api/admin.ts'
import type { UserRole } from '../../api/user.ts'
import { ROLE_LABELS } from '../../auth/roles.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'
import { userName } from './userName.ts'

const ROLES: { role: UserRole; description: string }[] = [
  { role: 'USER', description: 'ძებნა, ატვირთვა, შეფასება და ჩამოტვირთვა' },
  { role: 'MODERATOR', description: 'სტუდენტის უფლებები და ატვირთული მასალების დადასტურება ან უარყოფა' },
  { role: 'ADMIN', description: 'მოდერატორის უფლებები და მომხმარებლების, კატეგორიებისა და მასალების მართვა' },
]

type RoleModalProps = {
  user: AdminUser
  busy: boolean
  error?: string
  onSave: (role: UserRole) => void
  onClose: () => void
}

export default function RoleModal({ user, busy, error, onSave, onClose }: RoleModalProps) {
  const [role, setRole] = useState(user.role)

  return (
    <Modal title="როლის შეცვლა" icon="shield_person" action="შენახვა" busy={busy} error={error} onSubmit={() => onSave(role)} onClose={onClose}>
      <ModalTarget title={userName(user)} detail={`${user.email}, ახლანდელი როლი: ${ROLE_LABELS[user.role]}`} />
      <fieldset className="grid gap-2.5">
        <legend className="sr-only">როლი</legend>
        {ROLES.map((option) => (
          <label
            key={option.role}
            className="flex cursor-pointer items-start gap-3.5 rounded-lg border border-outline px-space-md py-3.5 transition-colors hover:border-ink has-checked:border-primary has-checked:bg-error-container/40 has-checked:ring-1 has-checked:ring-primary"
          >
            <input
              type="radio"
              name="role"
              value={option.role}
              checked={role === option.role}
              onChange={() => setRole(option.role)}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-primary"
            />
            <span>
              <span className="block font-semibold text-ink">{ROLE_LABELS[option.role]}</span>
              <span className="block text-body-sm text-secondary">{option.description}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </Modal>
  )
}
