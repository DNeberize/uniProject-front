import { useState } from 'react'
import { useNavigate } from 'react-router'
import { uploaderName, type MaterialResponse } from '../../api/materials.ts'
import { removeMaterial } from '../../api/moderation.ts'
import { useAction } from '../../api/useAction.ts'
import { ROUTES } from '../../config/routes.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'

/** Deleting a material: for moderators, admins and the material's own uploader. */
export default function MaterialAdminActions({ material }: { material: MaterialResponse }) {
  const navigate = useNavigate()
  const { busy, error, run, clearError } = useAction()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex gap-1">
      <Button variant="danger" icon="delete" onClick={() => setOpen(true)}>
        წაშლა
      </Button>

      {open && (
        <ConfirmDeleteModal
          title="მასალის წაშლა"
          name={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          warning="მასალა სამუდამოდ წაიშლება და სტუდენტები ვეღარ ნახავენ."
          busy={busy}
          error={error}
          onClose={() => {
            setOpen(false)
            clearError()
          }}
          onConfirm={() => void run(() => removeMaterial(material.id), () => navigate(ROUTES.home))}
        />
      )}
    </div>
  )
}
