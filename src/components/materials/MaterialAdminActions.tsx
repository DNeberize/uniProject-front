import { useState } from 'react'
import { useNavigate } from 'react-router'
import { uploaderName, type MaterialResponse } from '../../api/materials.ts'
import { ROUTES } from '../../config/routes.ts'
import Button from '../ui/Button.tsx'
import ConfirmDeleteModal from '../ui/ConfirmDeleteModal.tsx'
import EditMaterialModal, { type MaterialEdit } from './EditMaterialModal.tsx'

type MaterialAdminActionsProps = {
  material: MaterialResponse
  onEdit: (edit: MaterialEdit) => void
}

/** Edit and delete buttons an admin gets on any published material. Markup only: nothing is sent to the backend yet. */
export default function MaterialAdminActions({ material, onEdit }: MaterialAdminActionsProps) {
  const navigate = useNavigate()
  const [modal, setModal] = useState<'edit' | 'delete'>()
  const close = () => setModal(undefined)

  return (
    <div className="flex gap-1">
      <Button icon="edit" onClick={() => setModal('edit')}>
        რედაქტირება
      </Button>
      <Button variant="danger" icon="delete" onClick={() => setModal('delete')}>
        წაშლა
      </Button>

      {modal === 'edit' && (
        <EditMaterialModal
          material={material}
          onClose={close}
          onSave={(edit) => {
            onEdit(edit)
            close()
          }}
        />
      )}
      {modal === 'delete' && (
        <ConfirmDeleteModal
          title="მასალის წაშლა"
          name={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          warning="მასალა სამუდამოდ წაიშლება და სტუდენტები ვეღარ ნახავენ."
          onClose={close}
          onConfirm={() => navigate(ROUTES.home)}
        />
      )}
    </div>
  )
}
