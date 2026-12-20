import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { approveMaterial, getPendingMaterials, getReports, type PendingMaterial, type ReportListItem } from '../api/moderation.ts'
import { useAction } from '../api/useAction.ts'
import { useApi, type ApiState } from '../api/useApi.ts'
import { useReportReasonLabel } from '../api/useReportReasons.ts'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import PendingRow from '../components/moderation/PendingRow.tsx'
import RejectModal from '../components/moderation/RejectModal.tsx'
import ReportRow from '../components/moderation/ReportRow.tsx'
import Tape from '../components/notebook/Tape.tsx'
import ProfileTabs from '../components/profile/ProfileTabs.tsx'
import ErrorNote from '../components/ui/ErrorNote.tsx'

type ModerationTab = 'pending' | 'reports'

export default function ModerationPage() {
  return (
    <RequireRole roles={MODERATOR_ROLES}>
      <Moderation />
    </RequireRole>
  )
}

function Moderation() {
  const loaded = useApi((signal) => getPendingMaterials({ signal }), [])
  const [decided, setDecided] = useState<ReadonlySet<number>>(new Set())
  const pending = loaded.data?.filter((material) => !decided.has(material.id))
  const [params, setParams] = useSearchParams()
  const tab: ModerationTab = params.get('tab') === 'reports' ? 'reports' : 'pending'
  const reports = useApi((signal) => getReports({ signal }), [])
  const reportedCount = reports.data && groupByMaterial(reports.data).length

  const tabs = [
    { id: 'pending' as const, label: 'მოლოდინში მყოფი ატვირთვები', shortLabel: 'ატვირთვები', icon: 'pending_actions', count: pending?.length },
    { id: 'reports' as const, label: 'საჩივრები', shortLabel: 'საჩივრები', icon: 'flag', count: reportedCount },
  ]

  return (
    <PageContainer title="მოდერაციის პანელი">
      <div className="mt-space-xl">
        <ProfileTabs tabs={tabs} active={tab} onChange={(id) => setParams({ tab: id }, { replace: true })} />
        <div
          role="tabpanel"
          className="relative rounded-xl border-2 border-outline bg-white px-space-md py-space-sm md:px-space-lg shadow-[0_1px_2px_rgb(19_26_43/0.05),0_22px_44px_-28px_rgb(19_26_43/0.35)] xl:px-3 xl:pt-3.5"
        >
          <Tape variant="striped" className="-top-3 right-8 hidden rotate-6 lg:block" />
          {tab === 'reports' ? (
            <Reports loaded={reports} />
          ) : pending ? (
            <PendingUploads pending={pending} onDecided={(id) => setDecided((current) => new Set(current).add(id))} />
          ) : loaded.status === 'error' ? (
            <Empty icon="warning" title="სია ვერ ჩაიტვირთა" text="განაახლე გვერდი ან სცადე ცოტა ხანში." />
          ) : (
            <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
          )}
        </div>
      </div>
    </PageContainer>
  )
}

function PendingUploads({ pending, onDecided }: { pending: PendingMaterial[]; onDecided: (id: number) => void }) {
  const { busy, error, run } = useAction()
  const [rejecting, setRejecting] = useState<PendingMaterial>()

  if (pending.length === 0) {
    return <Empty icon="check" title="ყველა მასალა განხილულია" text="ახალი ატვირთვა აქ გამოჩნდება." />
  }

  return (
    <>
      {error && <ErrorNote className="my-space-sm">{error}</ErrorNote>}
      <table className="stack-table">
        <thead>
          <tr>
            <th scope="col">სათაური</th>
            <th scope="col" className="md:max-xl:hidden">ამტვირთავი</th>
            <th scope="col" className="md:max-xl:hidden">კურსი</th>
            <th scope="col">ატვირთვის თარიღი</th>
            <th scope="col" className="md:max-xl:hidden">სტატუსი</th>
            <th scope="col" className="text-right">მოქმედებები</th>
          </tr>
        </thead>
        <tbody>
          {pending.map((material) => (
            <PendingRow
              key={material.id}
              material={material}
              busy={busy}
              onApprove={() => void run(() => approveMaterial(material.id), () => onDecided(material.id))}
              onReject={() => setRejecting(material)}
            />
          ))}
        </tbody>
      </table>

      {rejecting && (
        <RejectModal
          material={rejecting}
          onClose={() => setRejecting(undefined)}
          onRejected={() => {
            onDecided(rejecting.id)
            setRejecting(undefined)
          }}
        />
      )}
    </>
  )
}

function Reports({ loaded }: { loaded: ApiState<ReportListItem[]> }) {
  const reasonLabel = useReportReasonLabel()

  if (!loaded.data) {
    return loaded.status === 'error' ? (
      <Empty icon="warning" title="საჩივრები ვერ ჩაიტვირთა" text="განაახლე გვერდი ან სცადე ცოტა ხანში." />
    ) : (
      <p aria-busy="true" className="py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
    )
  }

  const groups = groupByMaterial(loaded.data)
  if (groups.length === 0) {
    return <Empty icon="verified" title="საჩივრები არ არის" text="სტუდენტების საჩივრები აქ გამოჩნდება." />
  }

  return (
    <table className="stack-table">
      <thead>
        <tr>
          <th scope="col">მასალა</th>
          <th scope="col" className="md:max-xl:hidden">გამომგზავნი</th>
          <th scope="col">მიზეზი</th>
          <th scope="col">საჩივრები</th>
          <th scope="col">ბოლო საჩივარი</th>
          <th scope="col" className="text-right">მოქმედებები</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((reports) => (
          <ReportRow key={reports[0].id} reports={reports} reasonLabel={reasonLabel} />
        ))}
      </tbody>
    </table>
  )
}

function groupByMaterial(reports: ReportListItem[]) {
  const newestFirst = [...reports].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const groups = new Map<string, ReportListItem[]>()
  for (const report of newestFirst) {
    const key = report.materialId === undefined ? `report-${report.id}` : `material-${report.materialId}`
    groups.set(key, [...(groups.get(key) ?? []), report])
  }
  return [...groups.values()]
}

function Empty({ icon, title, text }: { icon: string; title: string; text: ReactNode }) {
  return (
    <div className="px-space-lg py-20 text-center">
      <span aria-hidden="true" className="material-symbols-outlined text-[56px] text-tertiary">
        {icon}
      </span>
      <h2 className="mt-3 font-headline text-headline-md text-ink">{title}</h2>
      <p className="mt-space-sm text-on-surface-variant">{text}</p>
    </div>
  )
}
