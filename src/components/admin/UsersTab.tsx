import { useState } from 'react'
import { deleteUser, getAdminUsers, setUserRole, type AdminUser } from '../../api/admin.ts'
import { getBanStatus } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import type { UserRole } from '../../api/user.ts'
import { ROLE_LABELS } from '../../auth/roles.ts'
import { useCurrentUser } from '../../auth/useCurrentUser.ts'
import { dateFormat } from '../../utils/format.ts'
import { useDebounced } from '../../utils/useDebounced.ts'
import Pagination from '../materials/Pagination.tsx'
import { BanModal, UnbanModal } from '../moderation/BanModals.tsx'
import UserAvatar from '../UserAvatar.tsx'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Email from './Email.tsx'
import PanelHeader from './PanelHeader.tsx'
import RoleBadge from './RoleBadge.tsx'
import RoleModal from './RoleModal.tsx'
import SearchField from './SearchField.tsx'
import { userName } from './userName.ts'

type OpenModal = { kind: 'role' | 'ban' | 'unban' | 'delete'; user: AdminUser }

type Filters = { by: 'name' | 'email'; text: string; role: UserRole | ''; status: AdminUser['status'] | '' }

const NO_FILTERS: Filters = { by: 'name', text: '', role: '', status: '' }
const USER_ROLES = Object.keys(ROLE_LABELS) as UserRole[]

const userDetail = (user: AdminUser) =>
  `${user.email}, ${ROLE_LABELS[user.role]}, რეგისტრაცია: ${dateFormat.format(new Date(user.createdAt))}`

const banTarget = (user: AdminUser) => ({ id: user.keycloakId, name: userName(user), detail: userDetail(user) })

export default function UsersTab() {
  const { user: me } = useCurrentUser()
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [page, setPage] = useState(0)
  const text = useDebounced(filters.text.trim())
  const [version, setVersion] = useState(0)
  const loaded = useApi((signal) => getAdminUsers({ [filters.by]: text, role: filters.role, status: filters.status, page }, { signal }), [
    text && filters.by,
    text,
    filters.role,
    filters.status,
    page,
    version,
  ])
  const { busy, error, run, clearError } = useAction()
  const [modal, setModal] = useState<OpenModal>()

  const filtered = Boolean(filters.text.trim() || filters.role || filters.status)
  const change = (next: Partial<Filters>) => {
    setFilters({ ...filters, ...next })
    setPage(0)
  }

  const users = loaded.data?.content ?? []
  const close = () => {
    setModal(undefined)
    clearError()
  }
  const reload = () => {
    close()
    setVersion((current) => current + 1)
  }
  const afterDelete = () => {
    if (users.length === 1 && page > 0) setPage(page - 1)
    reload()
  }

  return (
    <>
      <PanelHeader title="მომხმარებლები">
        {filtered && (
          <Button size="sm" icon="close" onClick={() => change(NO_FILTERS)}>
            ფილტრების გასუფთავება
          </Button>
        )}
      </PanelHeader>

      <div className="mt-space-md grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <div className="flex gap-space-sm sm:max-lg:col-span-2">
          <select
            aria-label="რით მოვძებნო"
            value={filters.by}
            onChange={(event) => change({ by: event.target.value as Filters['by'] })}
            className={`${fieldClass} w-auto! shrink-0`}
          >
            <option value="name">სახელით</option>
            <option value="email">მეილით</option>
          </select>
          <SearchField
            value={filters.text}
            label={filters.by === 'name' ? 'მომხმარებლის ძებნა სახელით' : 'მომხმარებლის ძებნა მეილით'}
            placeholder={filters.by === 'name' ? 'სახელი ან გვარი' : 'მეილი'}
            onChange={(value) => change({ text: value })}
          />
        </div>
        <select
          aria-label="როლი"
          value={filters.role}
          onChange={(event) => change({ role: event.target.value as Filters['role'] })}
          className={fieldClass}
        >
          <option value="">ყველა როლი</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
        <select
          aria-label="სტატუსი"
          value={filters.status}
          onChange={(event) => change({ status: event.target.value as Filters['status'] })}
          className={fieldClass}
        >
          <option value="">ყველა სტატუსი</option>
          <option value="ACTIVE">აქტიური</option>
          <option value="BANNED">დაბლოკილი</option>
        </select>
      </div>

      {loaded.status === 'error' && (
        <ErrorNote className="mt-space-md">მომხმარებლების სია ვერ ჩაიტვირთა. განაახლე გვერდი ან სცადე ცოტა ხანში.</ErrorNote>
      )}

      {loaded.status === 'loading' && !loaded.data && (
        <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
      )}

      {loaded.status !== 'error' && users.length > 0 && (
        <table
          aria-busy={loaded.status === 'loading'}
          className={`stack-table transition-opacity ${loaded.status === 'loading' ? 'opacity-60' : ''}`}
        >
          <thead>
            <tr>
              <th scope="col">მომხმარებელი</th>
              <th scope="col">როლი</th>
              <th scope="col" className="max-lg:hidden">რეგისტრაციის თარიღი</th>
              <th scope="col">სტატუსი</th>
              <th scope="col" className="text-right">მოქმედებები</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const locked = !me || user.keycloakId === me.keycloakId
              const banned = user.status === 'BANNED'
              const registeredAt = dateFormat.format(new Date(user.createdAt))
              return (
                <tr key={user.keycloakId}>
                  <td>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} />
                      <div className="min-w-0">
                        <p className="font-medium wrap-anywhere text-ink">{userName(user)}</p>
                        <p className="text-body-sm wrap-anywhere text-secondary">
                          <Email value={user.email} />
                        </p>
                        <p className="text-body-sm text-secondary lg:hidden">რეგისტრაცია: {registeredAt}</p>
                      </div>
                    </div>
                  </td>
                  <td data-label="როლი">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="whitespace-nowrap max-lg:hidden">
                    <time dateTime={user.createdAt}>{registeredAt}</time>
                  </td>
                  <td data-label="სტატუსი">
                    <AccountStatus banned={banned} />
                    {banned && <BanDetails userId={user.keycloakId} />}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-space-sm *:flex-auto md:flex-nowrap md:justify-end md:gap-1 md:*:flex-none xl:gap-space-sm">
                      <RowAction icon="shield_person" label="როლის შეცვლა" disabled={locked} onClick={() => setModal({ kind: 'role', user })} />
                      <RowAction
                        icon={banned ? 'lock_open' : 'block'}
                        label={banned ? 'განბლოკვა' : 'დაბლოკვა'}
                        variant={banned ? 'success' : 'danger'}
                        disabled={locked}
                        onClick={() => setModal({ kind: banned ? 'unban' : 'ban', user })}
                      />
                      <RowAction icon="delete" label="წაშლა" variant="danger" disabled={locked} onClick={() => setModal({ kind: 'delete', user })} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {loaded.status !== 'error' && loaded.data && users.length === 0 && (
        <p role="status" className="py-space-xl text-center text-on-surface-variant">
          {filtered ? 'ამ ფილტრებით მომხმარებელი ვერ მოიძებნა.' : 'მომხმარებელი ჯერ არ არის.'}
        </p>
      )}

      {loaded.data && loaded.data.totalPages > 1 && (
        <Pagination page={page} totalPages={loaded.data.totalPages} onChange={setPage} />
      )}

      {modal?.kind === 'role' && (
        <RoleModal
          user={modal.user}
          busy={busy}
          error={error}
          onClose={close}
          onSave={(role) => {
            if (role === modal.user.role) close()
            else void run(() => setUserRole(modal.user.keycloakId, role), reload)
          }}
        />
      )}

      {modal?.kind === 'ban' && <BanModal user={banTarget(modal.user)} onClose={close} onBanned={reload} />}
      {modal?.kind === 'unban' && <UnbanModal user={banTarget(modal.user)} onClose={close} onUnbanned={reload} />}

      {modal?.kind === 'delete' && (
        <ConfirmDeleteModal
          title="ანგარიშის წაშლა"
          name={userName(modal.user)}
          detail={userDetail(modal.user)}
          warning="ანგარიში სამუდამოდ წაიშლება."
          busy={busy}
          error={error}
          onClose={close}
          onConfirm={() => void run(() => deleteUser(modal.user.keycloakId), afterDelete)}
        />
      )}
    </>
  )
}

type RowActionProps = {
  icon: string
  label: string
  variant?: 'outline' | 'danger' | 'success'
  disabled: boolean
  onClick: () => void
}

function RowAction({ icon, label, ...props }: RowActionProps) {
  return (
    <Button size="sm" title={label} className="md:max-xl:px-2" {...props}>
      <span aria-hidden="true" className="hidden md:max-xl:contents">
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      </span>
      <span className="md:max-xl:sr-only">{label}</span>
    </Button>
  )
}

function AccountStatus({ banned }: { banned: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${
        banned
          ? 'border-status-rejected-border bg-status-rejected-bg text-status-rejected'
          : 'border-status-approved-border bg-status-approved-bg text-status-approved'
      }`}
    >
      {banned ? 'დაბლოკილი' : 'აქტიური'}
    </span>
  )
}

function BanDetails({ userId }: { userId: string }) {
  const { data: ban } = useApi((signal) => getBanStatus(userId, { signal }), [userId])
  if (!ban) return null

  return (
    <p className="mt-1 max-w-56 text-body-sm break-words text-secondary">
      {ban.permanent || !ban.blockedUntil ? 'სამუდამოდ' : `${dateFormat.format(new Date(ban.blockedUntil))}-მდე`}
      {ban.reason && <span className="block">მიზეზი: {ban.reason}</span>}
    </p>
  )
}
