import Modal from './Modal.tsx'
import ModalTarget from './ModalTarget.tsx'

type ConfirmDeleteModalProps = {
  title: string
  /** What gets deleted */
  name: string
  detail?: string
  /** First sentence of the warning, e.g. "თაგი სამუდამოდ წაიშლება." */
  warning: string
  busy?: boolean
  error?: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmDeleteModal({ title, name, detail, warning, busy, error, onConfirm, onClose }: ConfirmDeleteModalProps) {
  return (
    <Modal title={title} icon="delete" action="წაშლა" actionIcon="delete" busy={busy} error={error} onSubmit={onConfirm} onClose={onClose}>
      <ModalTarget title={name} detail={detail} />
      <p className="text-on-surface-variant">{warning} ამ მოქმედებას ვეღარ გააუქმებ.</p>
    </Modal>
  )
}
