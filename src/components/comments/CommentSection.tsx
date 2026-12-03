import { useState, type FormEvent } from 'react'
import { ADMIN_ROLES, hasRole } from '../../auth/roles.ts'
import { useCurrentUser } from '../../auth/useCurrentUser.ts'
import { MOCK_COMMENTS, type Comment } from '../../mocks/comments.ts'
import { dateFormat } from '../../utils/format.ts'
import Sheet from '../notebook/Sheet.tsx'
import Tape from '../notebook/Tape.tsx'
import UserAvatar from '../UserAvatar.tsx'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import Field from '../ui/Field.tsx'
import { textareaClass } from '../ui/fieldClass.ts'
import EditCommentModal from './EditCommentModal.tsx'

/** Comments under a material. Admins can edit or delete any of them. */
export default function CommentSection() {
  const { user } = useCurrentUser()
  const isAdmin = hasRole(user, ADMIN_ROLES)
  const [comments, setComments] = useState(MOCK_COMMENTS)
  const [draft, setDraft] = useState('')
  const [modal, setModal] = useState<{ kind: 'edit' | 'delete'; comment: Comment }>()

  const close = () => setModal(undefined)

  const send = (event: FormEvent) => {
    event.preventDefault()
    const content = draft.trim()
    if (!content || !user) return
    const author = { id: user.keycloakId, firstName: user.firstName, lastName: user.lastName, email: user.email, avatar: user.avatar }
    setComments((current) => [{ id: Date.now(), author, content, createdAt: new Date().toISOString() }, ...current])
    setDraft('')
  }

  return (
    <Sheet className="px-space-md pb-space-lg pt-space-lg sm:px-space-xl">
      <Tape variant="striped" className="-top-3 right-8 rotate-6" />
      <h2 className="font-headline text-headline-md text-ink">კომენტარები</h2>

      <form onSubmit={send} className="mt-5">
        <Field id="new-comment" label="დატოვე კომენტარი">
          <textarea
            id="new-comment"
            rows={3}
            maxLength={1000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className={textareaClass}
          />
        </Field>
        <div className="mt-3.5 flex justify-end">
          <Button type="submit" variant="primary" disabled={!draft.trim() || !user}>
            გაგზავნა
          </Button>
        </div>
      </form>

      {comments.length === 0 && <p className="mt-space-lg text-on-surface-variant">კომენტარი ჯერ არ არის.</p>}

      <ul className="mt-space-lg">
        {comments.map((comment) => (
          <li key={comment.id} className="border-t border-outline-variant py-[18px]">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar user={{ ...comment.author, keycloakId: comment.author.id }} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">
                    {comment.author.firstName} {comment.author.lastName}
                  </p>
                  <time dateTime={comment.createdAt} className="block text-body-sm text-secondary">
                    {dateFormat.format(new Date(comment.createdAt))}
                  </time>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-1">
                  <Button size="sm" icon="edit" onClick={() => setModal({ kind: 'edit', comment })}>
                    რედაქტირება
                  </Button>
                  <Button size="sm" variant="danger" icon="delete" onClick={() => setModal({ kind: 'delete', comment })}>
                    წაშლა
                  </Button>
                </div>
              )}
            </div>
            <p className="mt-2.5 break-words whitespace-pre-line text-ink">{comment.content}</p>
          </li>
        ))}
      </ul>

      {modal?.kind === 'edit' && (
        <EditCommentModal
          comment={modal.comment}
          onClose={close}
          onSave={(content) => {
            setComments((current) => current.map((item) => (item.id === modal.comment.id ? { ...item, content } : item)))
            close()
          }}
        />
      )}
      {modal?.kind === 'delete' && (
        <ConfirmDeleteModal
          title="კომენტარის წაშლა"
          name={`${modal.comment.author.firstName} ${modal.comment.author.lastName}`}
          detail={modal.comment.content}
          warning="კომენტარი სამუდამოდ წაიშლება."
          onClose={close}
          onConfirm={() => {
            setComments((current) => current.filter((item) => item.id !== modal.comment.id))
            close()
          }}
        />
      )}
    </Sheet>
  )
}
