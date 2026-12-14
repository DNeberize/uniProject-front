import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import BanUserMenu from '../moderation/BanUserMenu.tsx'
import UserAvatar from '../UserAvatar.tsx'

export type PopoverUser = {
  keycloakId: string
  firstName?: string
  lastName?: string
  email: string
  avatar?: string
}

type UserPopoverProps = {
  user: PopoverUser
  canBan: boolean
  className?: string
}

const GAP = 8
const EDGE = 12

const fullName = (user: Pick<PopoverUser, 'firstName' | 'lastName' | 'email'>) =>
  `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email

export default function UserPopover({ user, canBan, className = '' }: UserPopoverProps) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const cardId = useId()
  const name = fullName(user)

  useLayoutEffect(() => {
    const element = card.current
    if (!open || !element) return
    element.showPopover()

    const place = () => {
      const anchor = trigger.current?.getBoundingClientRect()
      if (!anchor) return
      const { offsetWidth: width, offsetHeight: height } = element
      const below = anchor.bottom + GAP
      const top = below + height > window.innerHeight - EDGE && anchor.top - GAP - height > EDGE ? anchor.top - GAP - height : below
      const left = Math.max(EDGE, Math.min(anchor.left, window.innerWidth - width - EDGE))
      element.style.top = `${top}px`
      element.style.left = `${left}px`
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      if (element.matches(':popover-open')) element.hidePopover()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const busy = () => Boolean(card.current?.querySelector('dialog[open], [role=menu]'))
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!card.current?.contains(target) && !trigger.current?.contains(target)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || busy()) return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={`-mx-1.5 flex min-w-0 cursor-pointer items-center gap-space-sm rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-surface-container-low aria-expanded:bg-surface-container-low ${className}`}
      >
        <UserAvatar user={user} />
        <span className="truncate font-label text-label-md text-ink underline decoration-outline decoration-dotted underline-offset-4">{name}</span>
      </button>

      {open && (
        <div
          ref={card}
          id={cardId}
          popover="manual"
          role="dialog"
          aria-label={name}
          className="fixed inset-auto m-0 w-80 max-w-[calc(100vw-24px)] overflow-visible rounded-xl border border-outline bg-sheet p-space-md text-ink shadow-[0_16px_36px_-14px_rgb(19_26_43/0.4)]"
        >
          <div className="flex items-center gap-3">
            <UserAvatar user={user} className="h-14 w-14 text-[20px]" />
            <div className="min-w-0">
              <p className="font-headline text-body-lg font-semibold break-words">{name}</p>
              <a
                href={`mailto:${user.email}`}
                className="mt-0.5 inline-flex max-w-full items-start gap-1 font-code text-code-sm text-pen hover:underline"
              >
                <span aria-hidden="true" className="material-symbols-outlined mt-px shrink-0 text-[16px]">mail</span>
                <span className="break-all">{user.email}</span>
              </a>
            </div>
          </div>

          {canBan && (
            <div className="mt-space-md border-t border-dashed border-outline pt-3">
              <BanUserMenu user={{ id: user.keycloakId, email: user.email, name }} />
            </div>
          )}
        </div>
      )}
    </>
  )
}
