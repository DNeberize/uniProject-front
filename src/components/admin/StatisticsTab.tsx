import { ROLE_LABELS } from '../../auth/roles.ts'
import { useAdminData, type LogAction } from '../../mocks/admin.ts'
import { dateFormat, timeFormat } from '../../utils/format.ts'
import StickyNote from '../notebook/StickyNote.tsx'
import PanelHeader from './PanelHeader.tsx'

const ACTIONS: Record<LogAction, { label: string; className: string }> = {
  UPLOAD: { label: 'ატვირთვა', className: 'border-status-pending-border bg-status-pending-bg text-status-pending' },
  APPROVE: { label: 'დამტკიცება', className: 'border-status-approved-border bg-status-approved-bg text-status-approved' },
  REJECT: { label: 'უარყოფა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  ROLE_CHANGE: { label: 'როლის შეცვლა', className: 'border-pen/30 bg-pen/5 text-pen' },
  DELETE: { label: 'წაშლა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  REPORT_DISMISS: { label: 'საჩივრის დახურვა', className: 'border-status-approved-border bg-status-approved-bg text-status-approved' },
  BAN: { label: 'დაბლოკვა', className: 'border-status-rejected-border bg-status-rejected-bg text-status-rejected' },
  UNBAN: { label: 'განბლოკვა', className: 'border-pen/30 bg-pen/5 text-pen' },
}

const numberFormat = new Intl.NumberFormat('en-US')

/** Short totals and the audit log: uploads, moderation decisions with their reason, role changes. */
export default function StatisticsTab() {
  const { totals, pending, log } = useAdminData()

  const stats = [
    { label: 'ატვირთული ფაილი', value: totals.materials, tilt: '-rotate-1' },
    { label: 'მომხმარებელი', value: totals.users, tilt: 'rotate-1' },
    { label: 'მოლოდინში მყოფი მასალა', value: pending.length, tilt: '-rotate-[0.5deg]' },
  ]

  return (
    <>
      <PanelHeader title="სტატისტიკა" />
      <div className="my-9 grid gap-7 md:grid-cols-3">
        {stats.map((stat) => (
          <StickyNote key={stat.label} className={stat.tilt}>
            <p className="font-headline text-[40px] leading-12 font-bold text-ink">{numberFormat.format(stat.value)}</p>
            <p className="font-semibold">{stat.label}</p>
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
                <td className="whitespace-nowrap">
                  <time dateTime={entry.at}>
                    {dateFormat.format(at)}, {timeFormat.format(at)}
                  </time>
                </td>
                <td>
                  <span className="break-words text-ink">{entry.actor}</span>
                  <span className="block text-body-sm text-secondary">{ROLE_LABELS[entry.actorRole]}</span>
                </td>
                <td>
                  <span className={`inline-flex rounded-full border px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${action.className}`}>
                    {action.label}
                  </span>
                </td>
                <td>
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
