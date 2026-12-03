import { useState } from 'react'
import { ROLE_LABELS } from '../../auth/roles.ts'
import { useActor } from '../../auth/useActor.ts'
import { deleteUser, setUserBlocked, setUserRole, useAdminData, type ManagedUser } from '../../mocks/admin.ts'
import { dateFormat } from '../../utils/format.ts'
import UserAvatar from '../UserAvatar.tsx'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'
import PanelHeader from './PanelHeader.tsx'
import RoleBadge from './RoleBadge.tsx'
import RoleModal from './RoleModal.tsx'

type OpenModal = { kind: 'role' | 'block' | 'delete'; user: ManagedUser }

const userDetail = (user: ManagedUser) =>
  `${ROLE_LABELS[user.role]}, რეგისტრაცია: ${dateFormat.format(new Date(user.createdAt))}`

/** User management: find a user by email, change their role, block or delete the account. */
export default function UsersTab() {
  const { users } = useAdminData()
  const actor = useActor()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<OpenModal>()

  const found = users.filter((user) => user.email.toLowerCase().includes(query.trim().toLowerCase()))
  const close = () => setModal(undefined)

  return (
    <>
      <PanelHeader title="მომხმარებლები">
        <div className="relative w-full sm:w-80">
          <span aria-hidden="true" className="material-symbols-outlined absolute top-3 left-3.5 text-[20px] text-secondary">
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="მომხმარებლის ძებნა მეილით"
            placeholder="მოძებნე მეილით"
            className={`${fieldClass} pl-11`}
          />
        </div>
      </PanelHeader>

      {found.length > 0 ? (
        <table className="stack-table">
          <thead>
            <tr>
              <th scope="col">მეილი</th>
              <th scope="col">როლი</th>
              <th scope="col">რეგისტრაციის თარიღი</th>
              <th scope="col">სტატუსი</th>
              <th scope="col" className="text-right">მოქმედებები</th>
            </tr>
          </thead>
          <tbody>
            {found.map((user) => {
              // Nobody can lock themselves out
              const isSelf = user.email === actor.email
              return (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={{ ...user, keycloakId: user.id }} />
                      <span className="min-w-0 font-medium break-words text-ink">{user.email}</span>
                    </div>
                  </td>
                  <td data-label="როლი">
                    <RoleBadge role={user.role} />
                  </td>
                  <td data-label="რეგისტრაცია" className="whitespace-nowrap">
                    <time dateTime={user.createdAt}>{dateFormat.format(new Date(user.createdAt))}</time>
                  </td>
                  <td data-label="სტატუსი">
                    <AccountStatus blocked={user.blocked} />
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-space-sm pt-1 xl:flex-nowrap xl:justify-end xl:pt-0">
                      <Button
                        size="sm"
                        disabled={isSelf}
                        onClick={() => setModal({ kind: 'role', user })}
                        className="w-full sm:w-auto"
                      >
                        როლის შეცვლა
                      </Button>
                      <Button
                        size="sm"
                        variant={user.blocked ? 'success' : 'danger'}
                        disabled={isSelf}
                        onClick={() => setModal({ kind: 'block', user })}
                        className="flex-1 sm:flex-none"
                      >
                        {user.blocked ? 'განბლოკვა' : 'დაბლოკვა'}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={isSelf}
                        onClick={() => setModal({ kind: 'delete', user })}
                        className="flex-1 sm:flex-none"
                      >
                        წაშლა
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <p role="status" className="py-space-xl text-center text-on-surface-variant">
          ამ მეილით მომხმარებელი ვერ მოიძებნა.
        </p>
      )}

      {modal?.kind === 'role' && (
        <RoleModal
          user={modal.user}
          onClose={close}
          onSave={(role) => {
            setUserRole(modal.user, role, actor)
            close()
          }}
        />
      )}

      {modal?.kind === 'block' && (
        <Modal
          title={modal.user.blocked ? 'ანგარიშის განბლოკვა' : 'ანგარიშის დაბლოკვა'}
          icon={modal.user.blocked ? 'lock_open' : 'block'}
          action={modal.user.blocked ? 'განბლოკვა' : 'დაბლოკვა'}
          onClose={close}
          onSubmit={() => {
            setUserBlocked(modal.user.id, !modal.user.blocked)
            close()
          }}
        >
          <ModalTarget title={modal.user.email} detail={userDetail(modal.user)} />
          <p className="text-on-surface-variant">
            {modal.user.blocked
              ? 'მომხმარებელი ისევ შეძლებს სისტემაში შესვლას.'
              : 'მომხმარებელი სისტემაში ვეღარ შევა, სანამ ანგარიშს არ განბლოკავ.'}
          </p>
        </Modal>
      )}

      {modal?.kind === 'delete' && (
        <ConfirmDeleteModal
          title="ანგარიშის წაშლა"
          name={modal.user.email}
          detail={userDetail(modal.user)}
          warning="ანგარიში სამუდამოდ წაიშლება."
          onClose={close}
          onConfirm={() => {
            deleteUser(modal.user.id)
            close()
          }}
        />
      )}
    </>
  )
}

function AccountStatus({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${
        blocked
          ? 'border-status-rejected-border bg-status-rejected-bg text-status-rejected'
          : 'border-status-approved-border bg-status-approved-bg text-status-approved'
      }`}
    >
      {blocked ? 'დაბლოკილი' : 'აქტიური'}
    </span>
  )
}
