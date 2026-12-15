import { useEffect, useId, useRef, useState } from 'react'
import { banUser, getBanStatus, unbanUser, type BanDuration } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import { dateFormat } from '../../utils/format.ts'
import Button from '../ui/Button.tsx'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'

type Duration = { code: BanDuration; label: string; days?: number }

const DURATIONS: Duration[] = [
  { code: 'ONE_DAY', label: '1 დღით', days: 1 },
  { code: 'SEVEN_DAYS', label: '7 დღით', days: 7 },
  { code: 'THIRTY_DAYS', label: '30 დღით', days: 30 },
  { code: 'PERMANENT', label: 'სამუდამოდ' },
]

type Ban = { until?: number } | null

type BanUserMenuProps = {
  user: { id: string; email: string; name: string }
  align?: 'left' | 'right'
}

export default function BanUserMenu({ user, align = 'left' }: BanUserMenuProps) {
  const { busy, error, run, clearError } = useAction()
  const status = useApi((signal) => getBanStatus(user.id, { signal }), [user.id])
  const [changed, setChanged] = useState<Ban>()
  const loadedBan: Ban | undefined =
    status.status !== 'ready' ? undefined : status.data && { until: status.data.permanent ? undefined : Date.parse(status.data.blockedUntil ?? '') }
  const ban = changed !== undefined ? changed : loadedBan
  const unknown = changed === undefined && status.status === 'error'
  const [open, setOpen] = useState(false)
  const [modal, setModal] = useState<({ kind: 'ban' } & Duration) | { kind: 'unban' }>()
  const [reason, setReason] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    box.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => {
    setModal(undefined)
    setReason('')
    clearError()
  }

  const remember = (next: Ban) => {
    setChanged(next)
    close()
  }

  return (
    <div ref={box} className="relative inline-flex flex-wrap items-center gap-space-sm">
      {ban ? (
        <>
          <span className="inline-flex rounded-full border border-status-rejected-border bg-status-rejected-bg px-2.5 py-1 font-label text-label-sm whitespace-nowrap text-status-rejected">
            {ban.until ? `დაბლოკილია ${dateFormat.format(new Date(ban.until))}-მდე` : 'დაბლოკილია სამუდამოდ'}
          </span>
          <Button size="sm" variant="success" icon="lock_open" onClick={() => setModal({ kind: 'unban' })}>
            განბლოკვა
          </Button>
        </>
      ) : (
        <Button
          ref={toggle}
          size="sm"
          variant="danger"
          icon="block"
          disabled={ban === undefined && status.status === 'loading'}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((value) => !value)}
        >
          დაბლოკვა
          <span aria-hidden="true" className={`material-symbols-outlined -ml-1 text-[18px] transition-transform ${open ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </Button>
      )}

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="დაბლოკვის ვადა"
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
            event.preventDefault()
            const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]')]
            const index = items.indexOf(document.activeElement as HTMLElement)
            items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
          }}
          className={`absolute top-full z-20 mt-1 w-52 rounded-lg border border-outline bg-sheet py-1 shadow-[0_12px_28px_-12px_rgb(19_26_43/0.35)] ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          <p className="px-3.5 pt-1.5 pb-1 font-label text-label-sm text-secondary">დაბლოკვის ვადა</p>
          {DURATIONS.map((option) => (
            <button
              key={option.code}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                setModal({ kind: 'ban', ...option })
              }}
              className="flex min-h-10 w-full cursor-pointer items-center gap-space-sm px-3.5 text-left font-label text-label-md text-ink hover:bg-error-container focus:bg-error-container focus:outline-none"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-error">
                {option.days ? 'schedule' : 'block'}
              </span>
              {option.label}
            </button>
          ))}
          {unknown && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              setModal({ kind: 'unban' })
            }}
            className="mt-1 flex min-h-10 w-full cursor-pointer items-center gap-space-sm border-t border-outline-variant px-3.5 text-left font-label text-label-md text-tertiary hover:bg-tertiary-container focus:bg-tertiary-container focus:outline-none"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">lock_open</span>
            განბლოკვა
          </button>
          )}
        </div>
      )}

      {modal?.kind === 'ban' && (
        <Modal
          title="მომხმარებლის დაბლოკვა"
          icon="block"
          action={`დაბლოკვა ${modal.label}`}
          actionIcon="block"
          onClose={close}
          busy={busy}
          error={error}
          onSubmit={() =>
            void run(
              () => banUser(user.id, modal.code, reason.trim() || undefined),
              () => remember({ until: modal.days && Date.now() + modal.days * 86_400_000 }),
            )
          }
        >
          <ModalTarget title={user.name} detail={user.email} />
          <p className="text-on-surface-variant">
            {modal.days
              ? `მომხმარებელი ${modal.days} დღის განმავლობაში ვერ შევა სისტემაში.`
              : 'მომხმარებელი სისტემაში ვეღარ შევა, სანამ არ განბლოკავ.'}
          </p>
          <Field id="ban-reason" label="მიზეზი" optional>
            <textarea
              id="ban-reason"
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={textareaClass}
            />
          </Field>
        </Modal>
      )}

      {modal?.kind === 'unban' && (
        <Modal
          title="მომხმარებლის განბლოკვა"
          icon="lock_open"
          action="განბლოკვა"
          onClose={close}
          busy={busy}
          error={error}
          onSubmit={() => void run(() => unbanUser(user.id), () => remember(null))}
        >
          <ModalTarget title={user.name} detail={user.email} />
          <p className="text-on-surface-variant">მომხმარებელი ისევ შეძლებს სისტემაში შესვლას.</p>
        </Modal>
      )}
    </div>
  )
}
