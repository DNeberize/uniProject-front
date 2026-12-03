import { useState } from 'react'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import { useActor } from '../auth/useActor.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import PendingRow from '../components/moderation/PendingRow.tsx'
import RejectModal from '../components/moderation/RejectModal.tsx'
import Sheet from '../components/notebook/Sheet.tsx'
import { approveMaterial, rejectMaterial, useAdminData, type PendingMaterial } from '../mocks/admin.ts'

export default function ModerationPage() {
  return (
    <RequireRole roles={MODERATOR_ROLES}>
      <PendingUploads />
    </RequireRole>
  )
}

function PendingUploads() {
  const { pending } = useAdminData()
  const actor = useActor()
  const [rejecting, setRejecting] = useState<PendingMaterial>()

  return (
    <PageContainer title="მოდერაციის პანელი">
      <p className="mt-space-lg flex flex-wrap items-center gap-x-3 gap-y-1 text-body-lg text-on-surface-variant">
        მოლოდინში მყოფი ატვირთვები
        <span role="status" className="rounded bg-sticky px-2.5 py-0.5 font-label text-label-md font-semibold text-on-sticky">
          სულ {pending.length}
        </span>
      </p>

      {pending.length > 0 ? (
        <Sheet taped className="mt-space-xl max-w-[1240px] px-space-md py-space-sm xl:px-3 xl:pt-3.5">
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
        </Sheet>
      ) : (
        <Sheet taped className="mt-space-xl max-w-[1240px] px-space-lg py-20 text-center">
          <span aria-hidden="true" className="material-symbols-outlined text-[56px] text-tertiary">
            check
          </span>
          <h2 className="mt-3 font-headline text-headline-md text-ink">ყველა მასალა განხილულია</h2>
          <p className="mt-space-sm text-on-surface-variant">ახალი ატვირთვა აქ გამოჩნდება.</p>
        </Sheet>
      )}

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
    </PageContainer>
  )
}
