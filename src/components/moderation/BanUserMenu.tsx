import { useEffect, useId, useRef, useState } from 'react'
import { getBanStatus } from '../../api/moderation.ts'
import { useApi } from '../../api/useApi.ts'
import { dateFormat } from '../../utils/format.ts'
import Button from '../ui/Button.tsx'
import { BAN_DURATIONS, type BanDurationOption } from './banDurations.ts'
import { BanModal, UnbanModal } from './BanModals.tsx'

type Ban = { until?: number } | null

type BanUserMenuProps = {
  user: { id: string; email: string; name: string }
  align?: 'left' | 'right'
}

export default function BanUserMenu({ user, align = 'left' }: BanUserMenuProps) {
  const status = useApi((signal) => getBanStatus(user.id, { signal }), [user.id])
  const [changed, setChanged] = useState<Ban>()
  const loadedBan: Ban | undefined =
    status.status !== 'ready' ? undefined : status.data && { until: status.data.permanent ? undefined : Date.parse(status.data.blockedUntil ?? '') }
  const ban = changed !== undefined ? changed : loadedBan
  const unknown = changed === undefined && status.status === 'error'
  const [open, setOpen] = useState(false)
  const [modal, setModal] = useState<{ kind: 'ban'; duration: BanDurationOption } | { kind: 'unban' }>()
  const target = { id: user.id, name: user.name, detail: user.email }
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

  const close = () => setModal(undefined)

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
          {BAN_DURATIONS.map((option) => (
            <button
              key={option.code}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                setModal({ kind: 'ban', duration: option })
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
        <BanModal
          user={target}
          duration={modal.duration}
          onClose={close}
          onBanned={({ days }) => remember({ until: days && Date.now() + days * 86_400_000 })}
        />
      )}
      {modal?.kind === 'unban' && <UnbanModal user={target} onClose={close} onUnbanned={() => remember(null)} />}
    </div>
  )
}
