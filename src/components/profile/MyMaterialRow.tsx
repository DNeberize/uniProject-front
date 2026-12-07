import { Link } from 'react-router'
import { rejectionReasonLabel, type MyUpload } from '../../api/materials.ts'
import { materialPath, ROUTES } from '../../config/routes.ts'
import { dateFormat } from '../../utils/format.ts'
import StatusBadge from '../materials/StatusBadge.tsx'

/** One of the user's uploads: subject, title, status and, if rejected, the moderator's note. */
export default function MyMaterialRow({ material }: { material: MyUpload }) {
  const rejected = material.status === 'REJECTED'
  const reason = [material.rejectionReason && rejectionReasonLabel(material.rejectionReason), material.rejectionComment?.trim()]
    .filter(Boolean)
    .join(': ')

  return (
    <li
      className={`-mx-2 rounded-lg px-2 py-4 transition-colors ${
        rejected ? 'my-1 border border-status-rejected-border/60 bg-status-rejected-bg/50 px-3' : 'hover:bg-surface-container-low'
      }`}
    >
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-body-sm text-secondary">
            <span className="font-semibold">{material.subjectName}</span>
            <span aria-hidden="true">•</span>
            <time dateTime={material.createdAt}>{dateFormat.format(new Date(material.createdAt))}</time>
          </div>

          <h3 className="font-headline text-headline-sm font-bold text-ink">
            <Link to={materialPath(material.id)} className="transition-colors hover:text-primary">
              {material.title}
            </Link>
          </h3>

          {rejected && reason && (
            <div className="mt-2.5 inline-flex items-start gap-2 rounded border-l-4 border-primary bg-white/90 px-3 py-1.5 shadow-sm">
              <span aria-hidden="true" className="text-body-md">⚠️</span>
              <div>
                <p className="font-label text-label-sm uppercase text-primary">მოდერატორის შენიშვნა:</p>
                <p className="text-body-sm font-medium text-on-error-container">მიზეზი: {reason}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5 self-start">
          <StatusBadge status={material.status} />

          {material.status === 'APPROVED' && (
            <p className="flex items-center gap-1 text-body-sm text-secondary" title="მოწონებები">
              <span aria-hidden="true" className="material-symbols-outlined icon-filled text-[15px] text-primary">favorite</span>
              <span className="font-semibold text-ink">{material.likesCount}</span>
            </p>
          )}
          {material.status === 'PENDING' && (
            <p className="font-hand text-[18px] font-bold text-pen">ელოდება მოდერატორს ✎</p>
          )}
          {rejected && (
            <Link to={ROUTES.upload} className="font-label text-label-md text-primary hover:underline">
              ხელახლა ატვირთვა →
            </Link>
          )}
        </div>
      </div>
    </li>
  )
}
