import { useState } from 'react'
import { getReportReasons, reportMaterial } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import { useApi } from '../../api/useApi.ts'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'
import ReasonPicker from '../ui/ReasonPicker.tsx'

type ReportModalProps = {
  materialId: number
  title: string
  detail?: string
  onReported: () => void
  onClose: () => void
}

export default function ReportModal({ materialId, title, detail, onReported, onClose }: ReportModalProps) {
  const reasons = useApi((signal) => getReportReasons({ signal }), [])
  const { busy, error, run } = useAction()
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [invalid, setInvalid] = useState<string>()

  const submit = () => {
    const text = details.trim()
    if (!reason) setInvalid('აირჩიე მიზეზი.')
    else if (reason === 'OTHER' && !text) setInvalid('დაწერე, რა არის პრობლემა.')
    else void run(() => reportMaterial(materialId, reason, text || undefined), onReported)
  }

  return (
    <Modal title="მასალის დარეპორტება" icon="flag" action="გაგზავნა" actionIcon="send" busy={busy} error={error} onSubmit={submit} onClose={onClose}>
      <ModalTarget title={title} detail={detail} />

      <ReasonPicker
        label="რა არის პრობლემა?"
        reasons={reasons}
        value={reason}
        onChange={(code) => {
          setReason(code)
          setInvalid(undefined)
        }}
      />

      <Field id="report-comment" label="დეტალები" optional={reason !== 'OTHER'} error={invalid}>
        <textarea
          id="report-comment"
          rows={4}
          maxLength={500}
          value={details}
          aria-invalid={Boolean(invalid)}
          aria-describedby={invalid ? 'report-comment-error' : 'report-comment-hint'}
          onChange={(event) => {
            setDetails(event.target.value)
            setInvalid(undefined)
          }}
          className={textareaClass}
        />
        <p id="report-comment-hint" className="mt-space-sm text-body-sm text-secondary">
          საჩივარს მოდერატორი განიხილავს. ამტვირთავი ვერ გაიგებს, ვინ გაგზავნა.
        </p>
      </Field>
    </Modal>
  )
}
