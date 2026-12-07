import { useState } from 'react'
import { useNavigate } from 'react-router'
import { uploaderName, type MaterialResponse } from '../../api/materials.ts'
import { useActor } from '../../auth/useActor.ts'
import { ROUTES } from '../../config/routes.ts'
import { deleteMaterial } from '../../mocks/admin.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'

type MaterialAdminActionsProps = {
  material: MaterialResponse
}

export default function MaterialAdminActions({ material }: MaterialAdminActionsProps) {
  const navigate = useNavigate()
  const actor = useActor()
  const [modal, setModal] = useState(false)
  const close = () => setModal(false)

  return (
    <div className="flex gap-1">
      <Button variant="danger" icon="delete" onClick={() => setModal(true)}>
        წაშლა
      </Button>

      {modal && (
        <ConfirmDeleteModal
          title="მასალის წაშლა"
          name={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          warning="მასალა სამუდამოდ წაიშლება და სტუდენტები ვეღარ ნახავენ."
          onClose={close}
          onConfirm={() => {
            deleteMaterial(material, actor)
            navigate(ROUTES.home)
          }}
        />
      )}
    </div>
  )
}
