import { useState } from 'react'
import { getAdminStatistics, getAuditLogs, type AuditAction } from '../../api/admin.ts'
import { useApi } from '../../api/useApi.ts'
import { ROLE_LABELS } from '../../auth/roles.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import Pagination from '../materials/Pagination.tsx'
import StickyNote from '../notebook/StickyNote.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import Email from './Email.tsx'
import PanelHeader from './PanelHeader.tsx'

const GOOD = 'border-status-approved-border bg-status-approved-bg text-status-approved'
const BAD = 'border-status-rejected-border bg-status-rejected-bg text-status-rejected'
const WAITING = 'border-status-pending-border bg-status-pending-bg text-status-pending'
const NEUTRAL = 'border-pen/30 bg-pen/5 text-pen'

/** Colour and fallback name of each action; the backend's own actionLabel is shown when it sends one */
const ACTIONS: Record<AuditAction, { label: string; className: string }> = {
  UPLOAD_MATERIAL: { label: 'ატვირთვა', className: WAITING },
  APPROVE_MATERIAL: { label: 'დადასტურება', className: GOOD },
  REJECT_MATERIAL: { label: 'უარყოფა', className: BAD },
  DELETE_MATERIAL: { label: 'მასალის წაშლა', className: BAD },
  REPORT_MATERIAL: { label: 'გასაჩივრება', className: WAITING },
  APPROVE_REPORT: { label: 'საჩივრის დადასტურება', className: BAD },
  REJECT_REPORT: { label: 'საჩივრის დახურვა', className: GOOD },
  CHANGE_ROLE: { label: 'როლის შეცვლა', className: NEUTRAL },
  DISABLE_USER: { label: 'დაბლოკვა', className: BAD },
  ENABLE_USER: { label: 'განბლოკვა', className: GOOD },
  DELETE_USER: { label: 'მომხმარებლის წაშლა', className: BAD },
  CREATE_FACULTY: { label: 'ფაკულტეტის დამატება', className: NEUTRAL },
  UPDATE_FACULTY: { label: 'ფაკულტეტის შეცვლა', className: NEUTRAL },
  DELETE_FACULTY: { label: 'ფაკულტეტის წაშლა', className: BAD },
  CREATE_SUBJECT: { label: 'კურსის დამატება', className: NEUTRAL },
  UPDATE_SUBJECT: { label: 'კურსის შეცვლა', className: NEUTRAL },
  DELETE_SUBJECT: { label: 'კურსის წაშლა', className: BAD },
  CREATE_TAG: { label: 'თეგის დამატება', className: NEUTRAL },
  UPDATE_TAG: { label: 'თეგის შეცვლა', className: NEUTRAL },
  DELETE_TAG: { label: 'თეგის წაშლა', className: BAD },
}

const numberFormat = new Intl.NumberFormat('en-US')

export default function StatisticsTab() {
  const [page, setPage] = useState(0)
  const totals = useApi((signal) => getAdminStatistics({ signal }), [])
  const log = useApi((signal) => getAuditLogs({ page }, { signal }), [page])
  const entries = log.data?.content ?? []

  const stats = [
    { label: 'ატვირთული ფაილი', value: totals.data?.uploadsCount, tilt: '-rotate-1' },
    { label: 'მომხმარებელი', value: totals.data?.usersCount, tilt: 'rotate-1' },
    { label: 'მოლოდინში მყოფი მასალა', value: totals.data?.pendingMaterialsCount, tilt: '-rotate-[0.5deg]' },
  ]

  return (
    <>
      <PanelHeader title="სტატისტიკა" />
      {totals.status === 'error' && <ErrorNote className="mt-space-md">სტატისტიკა ვერ ჩაიტვირთა. სცადე ცოტა ხანში.</ErrorNote>}
      <div className="my-9 grid gap-5 sm:grid-cols-3 lg:gap-7">
        {stats.map((stat) => (
          <StickyNote key={stat.label} className={`max-sm:rotate-0 ${stat.tilt}`}>
            <div className="flex items-center justify-between gap-space-md sm:block">
              <p className="font-headline text-[32px] leading-10 font-bold text-ink lg:text-[40px] lg:leading-12">
                {stat.value === undefined ? '–' : numberFormat.format(stat.value)}
              </p>
              <p className="text-right font-semibold sm:text-left">{stat.label}</p>
            </div>
          </StickyNote>
        ))}
      </div>

      <PanelHeader title="სისტემური ჟურნალი" />

      {log.status === 'error' && <ErrorNote className="mt-space-md">ჟურნალი ვერ ჩაიტვირთა. სცადე ცოტა ხანში.</ErrorNote>}
      {log.status === 'loading' && !log.data && (
        <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
      )}
      {log.status === 'ready' && entries.length === 0 && (
        <p className="py-20 text-center font-hand text-[22px] text-secondary">ჟურნალში ჯერ არაფერია</p>
      )}

      {log.status !== 'error' && entries.length > 0 && (
        <table className={`stack-table transition-opacity ${log.status === 'loading' ? 'opacity-50' : ''}`}>
          <thead>
            <tr>
              <th scope="col">დრო</th>
              <th scope="col">ვინ</th>
              <th scope="col">მოქმედება</th>
              <th scope="col">დეტალები</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const at = new Date(entry.createdAt)
              const action = ACTIONS[entry.action] ?? { label: entry.action, className: NEUTRAL }
              return (
                <tr key={entry.id}>
                  <td data-label="დრო" className="whitespace-nowrap">
                    <time dateTime={entry.createdAt}>
                      {dateFormat.format(at)}
                      <span className="block text-body-sm text-secondary xl:ml-2 xl:inline">{timeFormat.format(at)}</span>
                    </time>
                  </td>
                  <td className="max-md:order-1">
                    {entry.actor ? (
                      <>
                        <span className="wrap-anywhere text-ink">
                          <Email value={entry.actor.email} />
                        </span>
                        <span className="block text-body-sm text-secondary">{ROLE_LABELS[entry.actor.role] ?? entry.actor.role}</span>
                      </>
                    ) : (
                      <span className="text-secondary">სისტემა</span>
                    )}
                  </td>
                  <td data-label="მოქმედება">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${action.className}`}>
                      {entry.actionLabel || action.label}
                    </span>
                  </td>
                  <td className="max-md:-order-1">
                    {entry.target && <span className="font-semibold break-words text-ink">{entry.target}</span>}
                    {entry.details && <span className="block text-body-sm break-words text-secondary">{entry.details}</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {log.data && log.data.totalPages > 1 && <Pagination page={page} totalPages={log.data.totalPages} onChange={setPage} />}
    </>
  )
}
