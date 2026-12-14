import { useState } from 'react'
import { uploaderName, type UserSummary } from '../../api/materials.ts'
import { getRejectionReasons, rejectMaterial } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'
import ReasonPicker from '../ui/ReasonPicker.tsx'

type RejectModalProps = {
  material: { id: number; title: string; subjectName: string; uploader: UserSummary }
  onRejected: () => void
  onClose: () => void
}

/** Rejects the upload with one of the backend's reasons and, optionally, the moderator's own words. */
export default function RejectModal({ material, onRejected, onClose }: RejectModalProps) {
  const reasons = useApi((signal) => getRejectionReasons({ signal }), [])
  const { busy, error, run } = useAction()
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')
  const [invalid, setInvalid] = useState<string>()

  const submit = () => {
    const text = comment.trim()
    if (!reason) setInvalid('აირჩიე მიზეზი.')
    else if (reason === 'OTHER' && !text) setInvalid('დაწერე, რატომ უარყოფ მასალას.')
    else void run(() => rejectMaterial(material.id, reason, text || undefined), onRejected)
  }

  return (
    <Modal title="უარყოფის მიზეზი" icon="warning" action="უარყოფა" actionIcon="close" busy={busy} error={error} onSubmit={submit} onClose={onClose}>
      <ModalTarget title={material.title} detail={`${uploaderName(material.uploader)}, ${material.subjectName}`} />

      <ReasonPicker
        label="აირჩიე მიზეზი"
        reasons={reasons}
        value={reason}
        onChange={(code) => {
          setReason(code)
          setInvalid(undefined)
        }}
      />

      <Field id="reject-note" label="განმარტება" optional={reason !== 'OTHER'} error={invalid}>
        <textarea
          id="reject-note"
          rows={4}
          maxLength={1000}
          value={comment}
          aria-invalid={Boolean(invalid)}
          aria-describedby={invalid ? 'reject-note-error' : 'reject-note-hint'}
          onChange={(event) => {
            setComment(event.target.value)
            setInvalid(undefined)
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
