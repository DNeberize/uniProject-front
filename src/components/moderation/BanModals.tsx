import { useState } from 'react'
import { banUser, unbanUser } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import ChoiceChips from '../ui/ChoiceChips.tsx'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'
import { BAN_DURATIONS, type BanDurationOption } from './banDurations.ts'

export type BanTarget = { id: string; name: string; detail?: string }

type BanModalProps = {
  user: BanTarget
  duration?: BanDurationOption
  onBanned: (duration: BanDurationOption) => void
  onClose: () => void
}

export function BanModal({ user, duration, onBanned, onClose }: BanModalProps) {
  const { busy, error, run } = useAction()
  const [chosen, setChosen] = useState(duration ?? BAN_DURATIONS[0])
  const [reason, setReason] = useState('')

  return (
    <Modal
      title="მომხმარებლის დაბლოკვა"
      icon="block"
      action={`დაბლოკვა ${chosen.label}`}
      actionIcon="block"
      onClose={onClose}
      busy={busy}
      error={error}
      onSubmit={() => void run(() => banUser(user.id, chosen.code, reason.trim() || undefined), () => onBanned(chosen))}
    >
      <ModalTarget title={user.name} detail={user.detail} />
      {!duration && (
        <div role="group" aria-label="დაბლოკვის ვადა">
          <p className="mb-space-sm font-label text-label-md font-semibold text-ink">დაბლოკვის ვადა</p>
          <ChoiceChips
            options={BAN_DURATIONS.map((option) => option.label)}
            selected={[chosen.label]}
            onToggle={(label) => setChosen(BAN_DURATIONS.find((option) => option.label === label) ?? chosen)}
          />
        </div>
      )}
      <p className="text-on-surface-variant">
        {chosen.days
          ? `მომხმარებელი ${chosen.days} დღის განმავლობაში ვერ შევა სისტემაში.`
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
  )
}

type UnbanModalProps = {
  user: BanTarget
  onUnbanned: () => void
  onClose: () => void
}

export function UnbanModal({ user, onUnbanned, onClose }: UnbanModalProps) {
  const { busy, error, run } = useAction()

  return (
    <Modal
      title="მომხმარებლის განბლოკვა"
      icon="lock_open"
      action="განბლოკვა"
      onClose={onClose}
      busy={busy}
      error={error}
      onSubmit={() => void run(() => unbanUser(user.id), onUnbanned)}
    >
      <ModalTarget title={user.name} detail={user.detail} />
      <p className="text-on-surface-variant">მომხმარებელი ისევ შეძლებს სისტემაში შესვლას.</p>
    </Modal>
  )
}
