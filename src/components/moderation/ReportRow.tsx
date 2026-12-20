import { Link } from 'react-router'
import type { ReportListItem } from '../../api/moderation.ts'
import { reportPath } from '../../config/routes.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'

type ReportRowProps = {
  reports: ReportListItem[]
  reasonLabel: (code: string) => string
}

export default function ReportRow({ reports, reasonLabel }: ReportRowProps) {
  const [latest] = reports
  const reportedAt = new Date(latest.createdAt)
  const reasons = [...new Set(reports.map((item) => item.reason))]
  const reporters = [...new Set(reports.map((item) => item.reporter))]
  const title = latest.materialTitle ?? (latest.materialId ? `მასალა #${latest.materialId}` : 'უცნობი მასალა')

  return (
    <tr>
      <td>
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-error">
            flag
          </span>
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere text-ink">{title}</p>
            <p className="hidden text-body-sm text-secondary md:max-xl:block">{reporters.join(', ')}</p>
            {latest.details && <p className="line-clamp-2 text-body-sm text-secondary">„{latest.details}“</p>}
          </div>
        </div>
      </td>
      <td data-label="გამომგზავნი" className="md:max-xl:hidden">{reporters.join(', ')}</td>
      <td data-label="მიზეზი">
        <span className="flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <span
              key={reason}
              className="rounded-full border border-status-rejected-border bg-status-rejected-bg px-2.5 py-0.5 font-label text-label-sm text-status-rejected"
            >
              {reasonLabel(reason)}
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
          <span className="block text-body-sm text-secondary">{timeFormat.format(reportedAt)}</span>
        </time>
      </td>
      <td>
        <div className="flex *:flex-1 md:justify-end md:*:flex-none">
          {latest.materialId !== undefined && (
            <Link
              to={reportPath(latest.materialId)}
              aria-label={`განხილვა: ${title}`}
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-outline bg-surface-container-lowest px-3 font-label text-label-md font-semibold text-ink transition-colors hover:border-ink xl:min-h-9"
            >
              განხილვა
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          )}
        </div>
      </td>
    </tr>
  )
}
