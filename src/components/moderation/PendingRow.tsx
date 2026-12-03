import { Link } from 'react-router'
import { moderationPath } from '../../config/routes.ts'
import type { PendingMaterial } from '../../mocks/admin.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import StatusBadge from '../materials/StatusBadge.tsx'
import Button from '../ui/Button.tsx'

type PendingRowProps = {
  material: PendingMaterial
  onApprove: () => void
  onReject: () => void
}

/** One pending upload: what it is, who sent it and when, and the three actions (view, approve, reject). */
export default function PendingRow({ material, onApprove, onReject }: PendingRowProps) {
  const uploadedAt = new Date(material.createdAt)

  return (
    <tr>
      <td className="xl:min-w-[250px]">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-secondary">
            description
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{material.title}</p>
            <p className="text-body-sm text-secondary">
              {material.fileType} • {material.fileSize}
            </p>
          </div>
        </div>
      </td>
      <td data-label="ამტვირთავი" className="xl:whitespace-nowrap">
        {material.uploader.name}
      </td>
      <td data-label="საგანი">{material.subjectName}</td>
      <td data-label="თარიღი" className="whitespace-nowrap">
        <time dateTime={material.createdAt}>
          {dateFormat.format(uploadedAt)}
          <span className="ml-2 text-body-sm text-secondary xl:ml-0 xl:block">{timeFormat.format(uploadedAt)}</span>
        </time>
      </td>
      <td data-label="სტატუსი" className="whitespace-nowrap">
        <StatusBadge status="PENDING" />
      </td>
      <td>
        <div className="flex gap-space-sm pt-1 *:flex-1 sm:*:flex-none xl:justify-end xl:pt-0">
          <Link
            to={moderationPath(material.id)}
            aria-label={`ნახვა: ${material.title}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline bg-surface-container-lowest px-3 font-label text-label-md font-semibold text-ink transition-colors hover:border-ink xl:min-h-9"
          >
            ნახვა
          </Link>
          <Button size="sm" variant="approve" aria-label={`დამტკიცება: ${material.title}`} onClick={onApprove}>
            დამტკიცება
          </Button>
          <Button size="sm" variant="primary" aria-label={`უარყოფა: ${material.title}`} onClick={onReject}>
            უარყოფა
          </Button>
        </div>
      </td>
    </tr>
  )
}
