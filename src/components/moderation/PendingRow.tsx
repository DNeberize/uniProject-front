import { Link } from 'react-router'
import { uploaderName } from '../../api/materials.ts'
import type { PendingMaterial } from '../../api/moderation.ts'
import { moderationPath } from '../../config/routes.ts'
import { formatFileSize } from '../../utils/fileSize.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import StatusBadge from '../materials/StatusBadge.tsx'
import Button from '../ui/Button.tsx'

type PendingRowProps = {
  material: PendingMaterial
  busy: boolean
  onApprove: () => void
  onReject: () => void
}

export default function PendingRow({ material, busy, onApprove, onReject }: PendingRowProps) {
  const uploadedAt = new Date(material.createdAt)
  const { format, sizeBytes } = material.fileMeta ?? {}
  const file = [format?.toUpperCase(), sizeBytes && formatFileSize(sizeBytes)].filter(Boolean).join(' • ')

  return (
    <tr>
      <td>
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-secondary">
            description
          </span>
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere text-ink">{material.title}</p>
            <p className="hidden text-body-sm text-secondary md:max-xl:block">
              {uploaderName(material.uploader)}, {material.subjectName}
            </p>
            {file && <p className="text-body-sm text-secondary">{file}</p>}
          </div>
        </div>
      </td>
      <td data-label="ამტვირთავი" className="md:max-xl:hidden">
        {uploaderName(material.uploader)}
      </td>
      <td data-label="კურსი" className="md:max-xl:hidden">{material.subjectName}</td>
      <td data-label="თარიღი" className="whitespace-nowrap">
        <time dateTime={material.createdAt}>
          {dateFormat.format(uploadedAt)}
          <span className="block text-body-sm text-secondary">{timeFormat.format(uploadedAt)}</span>
        </time>
      </td>
      <td data-label="სტატუსი" className="whitespace-nowrap md:max-xl:hidden">
        <StatusBadge status="PENDING" />
      </td>
      <td>
        <div className="flex flex-wrap gap-space-sm *:flex-auto md:flex-nowrap md:justify-end md:*:flex-none">
          <Link
            to={moderationPath(material.id)}
            aria-label={`ნახვა: ${material.title}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline bg-surface-container-lowest px-3 font-label text-label-md font-semibold text-ink transition-colors hover:border-ink xl:min-h-9"
          >
            ნახვა
          </Link>
          <Button size="sm" variant="approve" disabled={busy} aria-label={`დადასტურება: ${material.title}`} title="დადასტურება" onClick={onApprove}>
            <span aria-hidden="true" className="hidden md:max-lg:contents">
              <span className="material-symbols-outlined text-[20px]">check</span>
            </span>
            <span className="md:max-lg:hidden">დადასტურება</span>
          </Button>
          <Button size="sm" variant="primary" disabled={busy} aria-label={`უარყოფა: ${material.title}`} title="უარყოფა" onClick={onReject}>
            <span aria-hidden="true" className="hidden md:max-lg:contents">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </span>
            <span className="md:max-lg:hidden">უარყოფა</span>
          </Button>
        </div>
      </td>
    </tr>
  )
}
