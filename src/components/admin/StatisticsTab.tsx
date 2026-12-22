import { useState } from 'react'
import { getAdminStatistics, getAuditLogs, type AuditAction, type AuditLogSearch } from '../../api/admin.ts'
import { useApi } from '../../api/useApi.ts'
import { ROLE_LABELS } from '../../auth/roles.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import { useDebounced } from '../../utils/useDebounced.ts'
import Pagination from '../materials/Pagination.tsx'
import StickyNote from '../notebook/StickyNote.tsx'
import Button from '../ui/Button.tsx'
import ErrorNote from '../ui/ErrorNote.tsx'
import { fieldClass } from '../ui/fieldClass.ts'
import Email from './Email.tsx'
import PanelHeader from './PanelHeader.tsx'
import SearchField from './SearchField.tsx'
import { userName } from './userName.ts'

const GOOD = 'border-status-approved-border bg-status-approved-bg text-status-approved'
const BAD = 'border-status-rejected-border bg-status-rejected-bg text-status-rejected'
const WAITING = 'border-status-pending-border bg-status-pending-bg text-status-pending'
const NEUTRAL = 'border-pen/30 bg-pen/5 text-pen'

/** Colour and name of each action, also used by the filter; actionLabel is the fallback for actions not listed here */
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

type Filters = Required<Omit<AuditLogSearch, 'page'>>

const NO_FILTERS: Filters = { action: '', actor: '', from: '', to: '' }

const numberFormat = new Intl.NumberFormat('en-US')

export default function StatisticsTab() {
  const [page, setPage] = useState(0)
  const [filters, setFilters] = useState(NO_FILTERS)
  const actor = useDebounced(filters.actor.trim())
  const totals = useApi((signal) => getAdminStatistics({ signal }), [])
  const log = useApi((signal) => getAuditLogs({ ...filters, actor, page }, { signal }), [
    filters.action,
    filters.from,
    filters.to,
    actor,
    page,
  ])
  const entries = log.data?.content ?? []
  const filtered = Object.values(filters).some((value) => value.trim())
  const change = (next: Partial<Filters>) => {
    setFilters({ ...filters, ...next })
    setPage(0)
  }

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

      <PanelHeader title="სისტემური ჟურნალი">
        {filtered && (
          <Button size="sm" icon="close" onClick={() => change(NO_FILTERS)}>
            ფილტრების გასუფთავება
          </Button>
        )}
      </PanelHeader>

      <div className="mt-space-md grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_15rem_13rem_13rem]">
        <SearchField
          value={filters.actor}
          label="ჟურნალში ძებნა მომხმარებლით"
          placeholder="სახელი, გვარი ან მეილი"
          onChange={(value) => change({ actor: value })}
        />
        <select
          aria-label="მოქმედება"
          value={filters.action}
          onChange={(event) => change({ action: event.target.value as Filters['action'] })}
          className={fieldClass}
        >
          <option value="">ყველა მოქმედება</option>
          {Object.entries(ACTIONS).map(([code, { label }]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-space-sm text-body-sm whitespace-nowrap text-secondary">
          <span className="max-xl:w-10">დან</span>
          <input
            type="date"
            aria-label="თარიღიდან"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => change({ from: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="flex items-center gap-space-sm text-body-sm whitespace-nowrap text-secondary">
          <span className="max-xl:w-10">მდე</span>
          <input
            type="date"
            aria-label="თარიღამდე"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => change({ to: event.target.value })}
            className={fieldClass}
          />
        </label>
      </div>

      {log.status === 'error' && <ErrorNote className="mt-space-md">ჟურნალი ვერ ჩაიტვირთა. სცადე ცოტა ხანში.</ErrorNote>}
      {log.status === 'loading' && !log.data && (
        <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
      )}
      {log.status === 'ready' && entries.length === 0 && (
        <p role="status" className="py-20 text-center font-hand text-[22px] text-secondary">
          {filtered ? 'ამ ფილტრებით ჩანაწერი ვერ მოიძებნა' : 'ჟურნალში ჯერ არაფერია'}
        </p>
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
              const action = ACTIONS[entry.action] ?? { label: entry.actionLabel || entry.action, className: NEUTRAL }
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
                        <span className="block wrap-anywhere text-ink">{userName(entry.actor)}</span>
                        <span className="text-body-sm wrap-anywhere text-secondary">
                          <Email value={entry.actor.email} />
                        </span>
                        <span className="block text-body-sm text-secondary">{ROLE_LABELS[entry.actor.role] ?? entry.actor.role}</span>
                      </>
                    ) : (
                      <span className="text-secondary">სისტემა</span>
                    )}
                  </td>
                  <td data-label="მოქმედება">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm md:whitespace-nowrap ${action.className}`}>
                      {action.label}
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
