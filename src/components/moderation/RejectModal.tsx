import { useState } from 'react'
import type { PendingMaterial } from '../../mocks/admin.ts'
import ChoiceChips from '../ui/ChoiceChips.tsx'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'

const REASONS = ['არასწორი საგანი', 'ნაგავი/სპამი', 'დაბალი ხარისხი']

type RejectModalProps = {
  material: PendingMaterial
  onReject: (reason: string) => void
  onClose: () => void
}

/** Asks for the reason: one of the usual ones, the moderator's own words, or both. */
export default function RejectModal({ material, onReject, onClose }: RejectModalProps) {
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [missing, setMissing] = useState(false)

  const submit = () => {
    const full = [reason, note.trim()].filter(Boolean).join(': ')
    if (full) onReject(full)
    else setMissing(true)
  }

  return (
    <Modal title="უარყოფის მიზეზი" icon="warning" action="უარყოფა" actionIcon="close" onSubmit={submit} onClose={onClose}>
      <ModalTarget title={material.title} detail={`${material.uploader.name}, ${material.subjectName}`} />

      <div role="group" aria-labelledby="reject-reasons">
        <p id="reject-reasons" className="mb-space-sm font-label text-label-md font-semibold text-ink">
          აირჩიე მიზეზი
        </p>
        <ChoiceChips
          options={REASONS}
          selected={[reason]}
          onToggle={(option) => {
            setReason(option === reason ? '' : option)
            setMissing(false)
          }}
        />
      </div>

      <Field id="reject-note" label="განმარტება" error={missing ? 'აირჩიე მიზეზი ან დაწერე განმარტება.' : undefined}>
        <textarea
          id="reject-note"
          rows={4}
          maxLength={500}
          value={note}
          aria-invalid={missing}
          aria-describedby={missing ? 'reject-note-error' : 'reject-note-hint'}
          onChange={(event) => {
            setNote(event.target.value)
            setMissing(false)
          }}
          className={textareaClass}
        />
        <p id="reject-note-hint" className="mt-space-sm text-body-sm text-secondary">
          სტუდენტი ამ მიზეზს საკუთარ პროფილში ნახავს.
        </p>
      </Field>
    </Modal>
  )
}
