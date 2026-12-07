import { Link } from 'react-router'
import { reportPath } from '../../config/routes.ts'
import type { MaterialReport, ReportedMaterial } from '../../mocks/admin.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'

type ReportRowProps = {
  material: ReportedMaterial
  reports: MaterialReport[]
}

export default function ReportRow({ material, reports }: ReportRowProps) {
  const latest = reports.reduce((a, b) => (Date.parse(a.createdAt) >= Date.parse(b.createdAt) ? a : b))
  const reportedAt = new Date(latest.createdAt)
  const reasons = [...new Set(reports.map((item) => item.reason))]

  return (
    <tr>
      <td className="xl:min-w-[250px]">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-error">
            flag
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{material.title}</p>
            <p className="text-body-sm text-secondary">{material.subjectName}</p>
          </div>
        </div>
      </td>
      <td data-label="ამტვირთავი" className="xl:whitespace-nowrap">
        {material.uploader.name}
      </td>
      <td data-label="მიზეზი">
        <span className="flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <span
              key={reason}
              className="rounded-full border border-status-rejected-border bg-status-rejected-bg px-2.5 py-0.5 font-label text-label-sm text-status-rejected"
            >
              {reason}
            </span>
          ))}
        </span>
      </td>
      <td data-label="საჩივრები">
        <span className="rounded bg-sticky px-2 py-0.5 font-code text-code-sm font-semibold text-on-sticky">{reports.length}</span>
      </td>
      <td data-label="ბოლო საჩივარი" className="whitespace-nowrap">
        <time dateTime={latest.createdAt}>
          {dateFormat.format(reportedAt)}
          <span className="ml-2 text-body-sm text-secondary xl:ml-0 xl:block">{timeFormat.format(reportedAt)}</span>
        </time>
      </td>
      <td>
        <div className="flex pt-1 *:flex-1 sm:*:flex-none xl:justify-end xl:pt-0">
          <Link
            to={reportPath(material.id)}
            aria-label={`განხილვა: ${material.title}`}
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-outline bg-surface-container-lowest px-3 font-label text-label-md font-semibold text-ink transition-colors hover:border-ink xl:min-h-9"
          >
            განხილვა
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
              arrow_forward
            </span>
          </Link>
        </div>
      </td>
    </tr>
  )
}
