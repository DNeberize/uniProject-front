import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import { useActor } from '../auth/useActor.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import PendingRow from '../components/moderation/PendingRow.tsx'
import RejectModal from '../components/moderation/RejectModal.tsx'
import ReportRow from '../components/moderation/ReportRow.tsx'
import Tape from '../components/notebook/Tape.tsx'
import ProfileTabs from '../components/profile/ProfileTabs.tsx'
import { approveMaterial, groupReports, rejectMaterial, useAdminData, type PendingMaterial } from '../mocks/admin.ts'

type ModerationTab = 'pending' | 'reports'

export default function ModerationPage() {
  return (
    <RequireRole roles={MODERATOR_ROLES}>
      <Moderation />
    </RequireRole>
  )
}

function Moderation() {
  const { pending, reports } = useAdminData()
  const [params, setParams] = useSearchParams()
  const tab: ModerationTab = params.get('tab') === 'reports' ? 'reports' : 'pending'
  const reported = groupReports(reports)

  const tabs = [
    { id: 'pending' as const, label: 'მოლოდინში მყოფი ატვირთვები', shortLabel: 'ატვირთვები', icon: 'pending_actions', count: pending.length },
    { id: 'reports' as const, label: 'საჩივრები', shortLabel: 'საჩივრები', icon: 'flag', count: reported.length },
  ]

  return (
    <PageContainer title="მოდერაციის პანელი">
      <div className="mt-space-xl max-w-[1240px]">
        <ProfileTabs tabs={tabs} active={tab} onChange={(id) => setParams({ tab: id }, { replace: true })} />
        <div
          role="tabpanel"
          className="relative rounded-xl border-2 border-outline bg-white px-space-md py-space-sm shadow-[0_1px_2px_rgb(19_26_43/0.05),0_22px_44px_-28px_rgb(19_26_43/0.35)] xl:px-3 xl:pt-3.5"
        >
          <Tape variant="striped" className="-top-3 right-8 hidden rotate-6 lg:block" />
          {tab === 'pending' ? <PendingUploads pending={pending} /> : <Reports reported={reported} />}
        </div>
      </div>
    </PageContainer>
  )
}

function PendingUploads({ pending }: { pending: PendingMaterial[] }) {
  const actor = useActor()
  const [rejecting, setRejecting] = useState<PendingMaterial>()

  if (pending.length === 0) {
    return <Empty icon="check" title="ყველა მასალა განხილულია" text="ახალი ატვირთვა აქ გამოჩნდება." />
  }

  return (
    <>
      <table className="stack-table">
        <thead>
          <tr>
            <th scope="col">სათაური</th>
            <th scope="col">ამტვირთავი</th>
            <th scope="col">საგანი</th>
            <th scope="col">ატვირთვის თარიღი</th>
            <th scope="col">სტატუსი</th>
            <th scope="col" className="text-right">მოქმედებები</th>
          </tr>
        </thead>
        <tbody>
          {pending.map((material) => (
            <PendingRow
              key={material.id}
              material={material}
              onApprove={() => approveMaterial(material.id, actor)}
              onReject={() => setRejecting(material)}
            />
          ))}
        </tbody>
      </table>

      {rejecting && (
        <RejectModal
          material={rejecting}
          onClose={() => setRejecting(undefined)}
          onReject={(reason) => {
            rejectMaterial(rejecting.id, reason, actor)
            setRejecting(undefined)
          }}
        />
      )}
    </>
  )
}

function Reports({ reported }: { reported: ReturnType<typeof groupReports> }) {
  if (reported.length === 0) {
    return <Empty icon="verified" title="საჩივრები არ არის" text="სტუდენტების საჩივრები აქ გამოჩნდება." />
  }

  return (
    <table className="stack-table">
      <thead>
        <tr>
          <th scope="col">მასალა</th>
          <th scope="col">ამტვირთავი</th>
          <th scope="col">მიზეზი</th>
          <th scope="col">საჩივრები</th>
          <th scope="col">ბოლო საჩივარი</th>
          <th scope="col" className="text-right">მოქმედებები</th>
        </tr>
      </thead>
      <tbody>
        {reported.map((group) => (
          <ReportRow key={group.material.id} material={group.material} reports={group.reports} />
        ))}
      </tbody>
    </table>
  )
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
