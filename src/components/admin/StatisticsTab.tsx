import { ROLE_LABELS } from '../../auth/roles.ts'
import { useAdminData, type LogAction } from '../../mocks/admin.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import StickyNote from '../notebook/StickyNote.tsx'
import Email from './Email.tsx'
import PanelHeader from './PanelHeader.tsx'

const ACTIONS: Record<LogAction, { label: string; className: string }> = {
  UPLOAD: { label: 'ატვირთვა', className: 'border-status-pending-border bg-status-pending-bg text-status-pending' },
  APPROVE: { label: 'დადასტურება', className: 'border-status-approved-border bg-status-approved-bg text-status-approved' },
  REJECT: { label: 'უარყოფა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  ROLE_CHANGE: { label: 'როლის შეცვლა', className: 'border-pen/30 bg-pen/5 text-pen' },
  DELETE: { label: 'წაშლა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  REPORT_DISMISS: { label: 'საჩივრის დახურვა', className: 'border-status-approved-border bg-status-approved-bg text-status-approved' },
  BAN: { label: 'დაბლოკვა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  UNBAN: { label: 'განბლოკვა', className: 'border-pen/30 bg-pen/5 text-pen' },
}

const numberFormat = new Intl.NumberFormat('en-US')

export default function StatisticsTab() {
  const { totals, log } = useAdminData()

  const stats = [
    { label: 'ატვირთული ფაილი', value: totals.materials, tilt: '-rotate-1' },
    { label: 'მომხმარებელი', value: totals.users, tilt: 'rotate-1' },
    { label: 'მოლოდინში მყოფი მასალა', value: totals.pending, tilt: '-rotate-[0.5deg]' },
  ]

  return (
    <>
      <PanelHeader title="სტატისტიკა" />
      <div className="my-9 grid gap-5 sm:grid-cols-3 lg:gap-7">
        {stats.map((stat) => (
          <StickyNote key={stat.label} className={`max-sm:rotate-0 ${stat.tilt}`}>
            <div className="flex items-center justify-between gap-space-md sm:block">
              <p className="font-headline text-[32px] leading-10 font-bold text-ink lg:text-[40px] lg:leading-12">{numberFormat.format(stat.value)}</p>
              <p className="text-right font-semibold sm:text-left">{stat.label}</p>
            </div>
          </StickyNote>
        ))}
      </div>

      <PanelHeader title="სისტემური ჟურნალი" />
      <table className="stack-table">
        <thead>
          <tr>
            <th scope="col">დრო</th>
            <th scope="col">ვინ</th>
            <th scope="col">მოქმედება</th>
            <th scope="col">დეტალები</th>
          </tr>
        </thead>
        <tbody>
          {log.map((entry) => {
            const at = new Date(entry.at)
            const action = ACTIONS[entry.action]
            return (
              <tr key={entry.id}>
                <td data-label="დრო" className="whitespace-nowrap">
                  <time dateTime={entry.at}>
                    {dateFormat.format(at)}
                    <span className="block text-body-sm text-secondary xl:ml-2 xl:inline">{timeFormat.format(at)}</span>
                  </time>
                </td>
                <td className="max-md:order-1">
                  <span className="wrap-anywhere text-ink">
                    <Email value={entry.actor} />
                  </span>
                  <span className="block text-body-sm text-secondary">{ROLE_LABELS[entry.actorRole]}</span>
                </td>
                <td data-label="მოქმედება">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${action.className}`}>
                    {action.label}
                  </span>
                </td>
                <td className="max-md:-order-1">
                  <span className="font-semibold break-words text-ink">{entry.target}</span>
                  {entry.detail && <span className="block text-body-sm break-words text-secondary">{entry.detail}</span>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
