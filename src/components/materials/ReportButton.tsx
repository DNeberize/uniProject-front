import { useState } from 'react'
import { uploaderName, type MaterialResponse } from '../../api/materials.ts'
import Button from '../ui/Button.tsx'
import ReportModal from './ReportModal.tsx'

export default function ReportButton({ material }: { material: MaterialResponse }) {
  const [open, setOpen] = useState(false)
  // The API doesn't say whether the user has already reported a material, so this only lasts until the page is left
  const [sent, setSent] = useState(false)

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
          materialId={material.id}
          title={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          onClose={() => setOpen(false)}
          onReported={() => {
            setOpen(false)
            setSent(true)
          }}
        />
      )}
    </>
  )
}
