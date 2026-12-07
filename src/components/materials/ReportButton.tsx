import { useState } from 'react'
import { uploaderName, type MaterialResponse } from '../../api/materials.ts'
import type { AuthUser } from '../../api/user.ts'
import { reportMaterial, useAdminData } from '../../mocks/admin.ts'
import Button from '../ui/Button.tsx'
import ReportModal from './ReportModal.tsx'

type ReportButtonProps = {
  material: MaterialResponse
  user: AuthUser
}

export default function ReportButton({ material, user }: ReportButtonProps) {
  const { reports } = useAdminData()
  const [open, setOpen] = useState(false)
  const sent = reports.some((item) => item.material.id === material.id && item.reporter.email === user.email)

  if (sent) {
    return (
      <span role="status" className="inline-flex min-h-11 items-center gap-space-sm px-3 font-label text-label-md text-secondary">
        <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-tertiary">
          check_circle
        </span>
        საჩივარი გაგზავნილია
      </span>
    )
  }

  return (
    <>
      <Button variant="danger" icon="flag" onClick={() => setOpen(true)}>
        დარეპორტება
      </Button>
      {open && (
        <ReportModal
          title={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          onClose={() => setOpen(false)}
          onReport={(reason, comment) => {
            reportMaterial({
              material: {
                id: material.id,
                title: material.title,
                description: material.description,
                fileUrl: material.fileUrl,
                subjectName: material.subjectName,
                tags: material.tags,
                createdAt: material.createdAt,
                uploader: { id: material.uploader.keycloakId, name: uploaderName(material.uploader), email: material.uploader.email },
              },
              reporter: { name: `${user.firstName} ${user.lastName}`.trim() || user.email, email: user.email },
              reason,
              comment,
            })
            setOpen(false)
          }}
        />
      )}
    </>
  )
}
