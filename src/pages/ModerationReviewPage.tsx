import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import { useActor } from '../auth/useActor.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import DownloadButton from '../components/materials/DownloadButton.tsx'
import FilePreview from '../components/materials/FilePreview.tsx'
import StatusBadge from '../components/materials/StatusBadge.tsx'
import RejectModal from '../components/moderation/RejectModal.tsx'
import Sheet from '../components/notebook/Sheet.tsx'
import Tape from '../components/notebook/Tape.tsx'
import Button from '../components/ui/Button.tsx'
import { ROUTES } from '../config/routes.ts'
import { approveMaterial, rejectMaterial, useAdminData } from '../mocks/admin.ts'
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
  const { pending } = useAdminData()
  const actor = useActor()
  const navigate = useNavigate()
  const [rejecting, setRejecting] = useState(false)

  const material = pending.find((item) => item.id === Number(id))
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
              <FilePreview key={material.fileUrl} title={material.title} fileUrl={material.fileUrl} />
            </Sheet>

            <Sheet className="p-space-lg pt-space-xl sm:p-7">
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
              <StatusBadge status="PENDING" />
              <h2 className="mt-3.5 font-headline text-headline-md leading-8 text-ink">{material.title}</h2>
              {material.description && <p className="mt-2.5 text-on-surface-variant">{material.description}</p>}

              <dl className="mt-5 divide-y divide-outline-variant border-t border-outline-variant">
                <Detail label="ამტვირთავი">
                  {material.uploader.name}
                  <span className="block text-body-sm font-normal break-words text-secondary">{material.uploader.email}</span>
                </Detail>
                <Detail label="ატვირთვის თარიღი">
                  <time dateTime={material.createdAt}>
                    {dateFormat.format(uploadedAt)}, {timeFormat.format(uploadedAt)}
                  </time>
                </Detail>
                <Detail label="ფაკულტეტი">{material.facultyName}</Detail>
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
                fileUrl={material.fileUrl}
                title={material.title}
                className="mt-space-sm min-h-11 w-full rounded-lg border border-outline bg-surface-container-lowest px-space-md text-body-md text-ink hover:border-ink"
              />

              <div className="mt-space-lg grid gap-3.5 border-t-2 border-dashed border-outline pt-space-lg">
                <Button
                  variant="approve"
                  icon="check"
                  onClick={() => {
                    approveMaterial(material.id, actor)
                    backToList()
                  }}
                >
                  დამტკიცება
                </Button>
                <Button variant="primary" icon="close" onClick={() => setRejecting(true)}>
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
          onReject={(reason) => {
            rejectMaterial(material.id, reason, actor)
            backToList()
          }}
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
