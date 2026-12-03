import { useState } from 'react'
import type { Comment } from '../../mocks/comments.ts'
import { dateFormat } from '../../utils/format.ts'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import Modal from '../ui/Modal.tsx'
import ModalTarget from '../ui/ModalTarget.tsx'

type EditCommentModalProps = {
  comment: Comment
  onSave: (content: string) => void
  onClose: () => void
}

export default function EditCommentModal({ comment, onSave, onClose }: EditCommentModalProps) {
  const [content, setContent] = useState(comment.content)
  const [empty, setEmpty] = useState(false)

  const submit = () => {
    if (content.trim()) onSave(content.trim())
    else setEmpty(true)
  }

  return (
    <Modal title="კომენტარის რედაქტირება" icon="edit" action="შენახვა" onSubmit={submit} onClose={onClose}>
      <ModalTarget
        title={`${comment.author.firstName} ${comment.author.lastName}`}
        detail={dateFormat.format(new Date(comment.createdAt))}
      />
      <Field id="edit-comment" label="კომენტარი" error={empty ? 'კომენტარი ცარიელია.' : undefined}>
        <textarea
          id="edit-comment"
          rows={4}
          maxLength={1000}
          value={content}
          aria-invalid={empty}
          aria-describedby={empty ? 'edit-comment-error' : undefined}
          onChange={(event) => {
            setContent(event.target.value)
            setEmpty(false)
          }}
          className={textareaClass}
        />
      </Field>
    </Modal>
  )
}
