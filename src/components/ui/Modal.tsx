import { useId, useLayoutEffect, useRef, type FormEvent, type ReactNode } from 'react'
import Tape from '../notebook/Tape.tsx'
import Button from './Button.tsx'
import ErrorNote from './ErrorNote.tsx'
import IconButton from './IconButton.tsx'

type ModalProps = {
  title: string
  icon: string
  /** Label of the main button, which submits the form */
  action: string
  actionIcon?: string
  /** The action is running: the dialog stays open and can't be submitted again */
  busy?: boolean
  /** Why the action failed */
  error?: string
  onSubmit: () => void
  onClose: () => void
  children: ReactNode
}

/**
 * Taped sheet over the dimmed page, with "cancel" and one main button. Render it only while it is open.
 * A native <dialog> traps focus, closes on Escape and gives focus back to the button that opened it.
 */
export default function Modal({ title, icon, action, actionIcon, busy = false, error, onSubmit, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Layout effect: its cleanup runs while the dialog is still in the page, which close() needs to return focus
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    // Start in the form rather than on the close button
    element?.querySelector<HTMLElement>('input:checked, input:not([type=radio]), select:enabled, textarea')?.focus()
    return () => element?.close()
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!busy) onSubmit()
  }

  const close = () => {
    if (!busy) onClose()
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      className="modal m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-transparent p-0 text-ink backdrop:bg-ink/50"
    >
      <div
        className="grid min-h-full place-items-center px-space-md py-space-xl"
        onMouseDown={(event) => event.target === event.currentTarget && close()}
      >
        <form onSubmit={submit} noValidate className="sheet rise w-full max-w-[520px] px-5 pb-space-lg pt-space-lg sm:px-8 sm:pb-7 sm:pt-7">
          <Tape className="-top-3 left-6 -rotate-6" />
          <Tape variant="striped" className="-top-2.5 right-6 w-20 rotate-6" />

          <div className="flex items-center justify-between gap-space-md border-b border-outline-variant pb-3">
            <h2 id={titleId} className="flex items-center gap-3 font-headline text-headline-md">
              <span aria-hidden="true" className="material-symbols-outlined text-[24px] text-primary">
                {icon}
              </span>
              {title}
            </h2>
            <IconButton icon="close" label="დახურვა" onClick={close} />
          </div>

          <div className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
            {children}
            {error && <ErrorNote>{error}</ErrorNote>}
          </div>

          <div className="mt-7 flex justify-end gap-3 border-t border-outline-variant pt-5 *:flex-1 sm:*:flex-none">
            <Button disabled={busy} onClick={close}>გაუქმება</Button>
            <Button type="submit" variant="primary" icon={actionIcon} disabled={busy} aria-busy={busy}>
              {action}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
