import { useState } from 'react'
import ChoiceChips from '../ui/ChoiceChips.tsx'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'

const REPORT_REASONS = [
  'საავტორო უფლებების დარღვევა',
  'შეუსაბამო შინაარსი',
  'სპამი ან რეკლამა',
  'არასწორი საგანი',
  'ფაილი არ იხსნება ან დაზიანებულია',
  'სხვა',
]

const OTHER = 'სხვა'

type ReportModalProps = {
  title: string
  detail?: string
  onReport: (reason: string, comment?: string) => void
  onClose: () => void
}

export default function ReportModal({ title, detail, onReport, onClose }: ReportModalProps) {
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string>()

  const submit = () => {
    const text = comment.trim()
    if (!reason) setError('აირჩიე მიზეზი.')
    else if (reason === OTHER && !text) setError('დაწერე, რა არის პრობლემა.')
    else onReport(reason, text || undefined)
  }

  return (
    <Modal title="მასალის დარეპორტება" icon="flag" action="გაგზავნა" actionIcon="send" onSubmit={submit} onClose={onClose}>
      <ModalTarget title={title} detail={detail} />

      <div role="group" aria-labelledby="report-reasons">
        <p id="report-reasons" className="mb-space-sm font-label text-label-md font-semibold text-ink">
          რა არის პრობლემა?
        </p>
        <ChoiceChips
          options={REPORT_REASONS}
          selected={[reason]}
          onToggle={(option) => {
            setReason(option === reason ? '' : option)
            setError(undefined)
          }}
        />
      </div>

      <Field id="report-comment" label="დეტალები" optional={reason !== OTHER} error={error}>
        <textarea
          id="report-comment"
          rows={4}
          maxLength={500}
          value={comment}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'report-comment-error' : 'report-comment-hint'}
          onChange={(event) => {
            setComment(event.target.value)
            setError(undefined)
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
