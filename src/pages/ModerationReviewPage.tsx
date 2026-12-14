import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { approveMaterial, getPendingMaterial } from '../api/moderation.ts'
import { useAction } from '../api/useAction.ts'
import { useApi } from '../api/useApi.ts'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import { useCurrentUser } from '../auth/useCurrentUser.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import DownloadButton from '../components/materials/DownloadButton.tsx'
import FilePreview from '../components/materials/FilePreview.tsx'
import StatusBadge from '../components/materials/StatusBadge.tsx'
import RejectModal from '../components/moderation/RejectModal.tsx'
import Sheet from '../components/notebook/Sheet.tsx'
import Tape from '../components/notebook/Tape.tsx'
import Button from '../components/ui/Button.tsx'
import ErrorNote from '../components/ui/ErrorNote.tsx'
import UserPopover from '../components/users/UserPopover.tsx'
import { ROUTES } from '../config/routes.ts'
import { dateFormat, timeFormat } from '../utils/format.ts'

export default function ModerationReviewPage() {
  return (
    <RequireRole roles={MODERATOR_ROLES}>
      <Review />
    </RequireRole>
  )
}

/** A pending upload opened for checking: the file, its details and the decision. */
function Review() {
  const { id } = useParams()
  const materialId = Number(id)
  const { user } = useCurrentUser()
  const loaded = useApi((signal) => getPendingMaterial(materialId, { signal }), [materialId])
  const { busy, error, run } = useAction()
  const navigate = useNavigate()
  const [rejecting, setRejecting] = useState(false)

  const backToList = () => navigate(ROUTES.moderation)

  const backLink = (
    <Link
      to={ROUTES.moderation}
      className="mt-space-xl inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant transition-colors hover:text-primary"
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>
      მოდერაციის პანელი
    </Link>
  )

  if (loaded.status === 'loading') {
    return (
      <>
        {backLink}
        <p aria-busy="true" className="min-h-dvh py-20 text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
      </>
    )
  }

  if (loaded.status === 'error') {
    return (
      <>
        {backLink}
        <PageContainer title="მასალა ვერ ჩაიტვირთა" subtitle="განაახლე გვერდი ან სცადე ცოტა ხანში." />
      </>
    )
  }

  const material = loaded.data
  if (!material) {
    return (
      <>
        {backLink}
        <PageContainer title="მასალა სიაში აღარ არის" subtitle="შეიძლება ის უკვე განიხილეს ან ბმული არასწორია." />
      </>
    )
  }

  const uploadedAt = new Date(material.createdAt)

  return (
    <>
      {backLink}
      <div className="-mt-space-md">
        <PageContainer title="მასალის განხილვა">
          <div className="mt-space-xl grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-start gap-space-xl lg:grid-cols-[minmax(0,1fr)_340px]">
            <Sheet taped className="p-space-md pt-space-lg sm:p-7">
              <h2 className="mb-space-md font-headline text-headline-md text-ink">პრევიუ</h2>
              <FilePreview key={material.downloadUrl} title={material.title} fileUrl={material.downloadUrl} />
            </Sheet>

            <Sheet className="p-space-lg pt-space-xl sm:p-7">
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
              <StatusBadge status="PENDING" />
              <h2 className="mt-3.5 font-headline text-headline-md leading-8 text-ink">{material.title}</h2>
              {material.description && <p className="mt-2.5 text-on-surface-variant">{material.description}</p>}

              <dl className="mt-5 divide-y divide-outline-variant border-t border-outline-variant">
                <Detail label="ამტვირთავი">
                  <span className="mt-1 flex">
                    <UserPopover user={material.uploader} canBan={material.uploader.keycloakId !== user?.keycloakId} />
                  </span>
                </Detail>
                <Detail label="ატვირთვის თარიღი">
                  <time dateTime={material.createdAt}>
                    {dateFormat.format(uploadedAt)}, {timeFormat.format(uploadedAt)}
                  </time>
                </Detail>
                <Detail label="ფაკულტეტი">{material.faculty}</Detail>
                <Detail label="საგანი">{material.subjectName}</Detail>
                <Detail label="თაგები">
                  <span className="mt-1 flex flex-wrap gap-space-sm">
                    {material.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-pen/30 bg-pen/5 px-2.5 py-0.5 font-label text-label-md text-pen">
                        #{tag}
                      </span>
                    ))}
                  </span>
                </Detail>
              </dl>

              <DownloadButton
                fileUrl={material.downloadUrl}
                title={material.title}
                className="mt-space-sm min-h-11 w-full rounded-lg border border-outline bg-surface-container-lowest px-space-md text-body-md text-ink hover:border-ink"
              />

              <div className="mt-space-lg grid gap-3.5 border-t-2 border-dashed border-outline pt-space-lg">
                {error && <ErrorNote>{error}</ErrorNote>}
                <Button
                  variant="approve"
                  icon="check"
                  disabled={busy}
                  onClick={() => void run(() => approveMaterial(material.id), backToList)}
                >
                  დადასტურება
                </Button>
                <Button variant="primary" icon="close" disabled={busy} onClick={() => setRejecting(true)}>
                  უარყოფა
                </Button>
              </div>
            </Sheet>
          </div>
        </PageContainer>
      </div>

      {rejecting && (
        <RejectModal
          material={material}
          onClose={() => setRejecting(false)}
          onRejected={backToList}
        />
      )}
    </>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-3">
      <dt className="text-body-sm text-secondary">{label}</dt>
      <dd className="font-medium text-ink">{children}</dd>
    </div>
  )
}
