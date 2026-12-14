import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getMaterial, uploaderName } from '../api/materials.ts'
import { removeMaterial } from '../api/moderation.ts'
import { useAction } from '../api/useAction.ts'
import { useApi } from '../api/useApi.ts'
import { MODERATOR_ROLES } from '../auth/roles.ts'
import { useActor } from '../auth/useActor.ts'
import { useCurrentUser } from '../auth/useCurrentUser.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import DownloadButton from '../components/materials/DownloadButton.tsx'
import FilePreview from '../components/materials/FilePreview.tsx'
import UserPopover from '../components/users/UserPopover.tsx'
import Sheet from '../components/notebook/Sheet.tsx'
import Tape from '../components/notebook/Tape.tsx'
import Button from '../components/ui/Button.tsx'
import ConfirmDeleteModal from '../components/ui/ConfirmDeleteModal.tsx'
import Modal from '../components/ui/Modal.tsx'
import ModalTarget from '../components/ui/ModalTarget.tsx'
import { materialPath, ROUTES } from '../config/routes.ts'
import { dismissReports, materialDeleted, SHOW_REPORT_MOCKS, useAdminData } from '../mocks/admin.ts'
import { checkFileLink } from '../utils/file.ts'
import { dateFormat, timeFormat } from '../utils/format.ts'

const REPORTS_TAB = `${ROUTES.moderation}?tab=reports`

export default function ReportReviewPage() {
  return (
    <RequireRole roles={MODERATOR_ROLES}>
      <ReportReview />
    </RequireRole>
  )
}

const dateTime = (iso: string) => `${dateFormat.format(new Date(iso))}, ${timeFormat.format(new Date(iso))}`

/** A reported material: the material, its file, deleting and banning come from the API, the reports are still samples. */
function ReportReview() {
  const { id } = useParams()
  const materialId = Number(id)
  const { reports } = useAdminData()
  const { user } = useCurrentUser()
  const loaded = useApi((signal) => getMaterial(materialId, { signal }), [materialId])
  const { busy, error, run, clearError } = useAction()
  const actor = useActor()
  const navigate = useNavigate()
  const [modal, setModal] = useState<'delete' | 'dismiss'>()

  const backToList = () => navigate(REPORTS_TAB)

  const backLink = (
    <Link
      to={REPORTS_TAB}
      className="mt-space-xl inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant transition-colors hover:text-primary"
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>
      საჩივრები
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
        <PageContainer title="მასალა ვერ მოიძებნა" subtitle="შეიძლება ის უკვე წაშალეს ან ბმული არასწორია." />
      </>
    )
  }

  const fileLink = checkFileLink(material.fileUrl)
  const complaints = reports
    .filter((item) => item.material.id === material.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const reasons = [...new Set(complaints.map((item) => item.reason))]

  return (
    <>
      {backLink}
      <div className="-mt-space-md">
        <PageContainer title="საჩივრის განხილვა">
          <div className="mt-space-xl grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-start gap-space-xl lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="grid min-w-0 gap-space-xl">
              <Sheet taped className="p-space-md pt-space-lg sm:p-7">
                <h2 className="flex items-center gap-space-sm font-headline text-headline-md text-ink">
                  <span aria-hidden="true" className="material-symbols-outlined text-[24px] text-error">flag</span>
                  საჩივრები
                  <span className="rounded bg-sticky px-2 py-0.5 font-code text-code-sm font-semibold text-on-sticky">{SHOW_REPORT_MOCKS ? complaints.length : '…'}</span>
                </h2>
                {SHOW_REPORT_MOCKS ? (
                  <p className="mt-space-md rounded border border-status-pending-border bg-status-pending-bg px-space-md py-2.5 text-body-md text-status-pending">
                    ეს საჩივრები სანიმუშოა და მხოლოდ ლოკალურად ჩანს. მასალა ნამდვილია: წაშლა და დაბლოკვა რეალურად შესრულდება.
                  </p>
                ) : (
                  <p className="mt-space-md text-on-surface-variant">საჩივრების დეტალები მალე დაემატება.</p>
                )}
                <ul className="mt-space-md grid gap-space-md">
                  {complaints.map((item) => (
                    <li key={item.id} className="rounded-lg border border-outline-variant border-l-4 border-l-error bg-surface-container-low px-space-md py-3">
                      <div className="flex flex-wrap items-center justify-between gap-space-sm">
                        <span className="rounded-full border border-status-rejected-border bg-status-rejected-bg px-2.5 py-0.5 font-label text-label-sm text-status-rejected">
                          {item.reason}
                        </span>
                        <time dateTime={item.createdAt} className="text-body-sm text-secondary">
                          {dateTime(item.createdAt)}
                        </time>
                      </div>
                      {item.comment ? (
                        <p className="mt-2 whitespace-pre-line text-ink">{item.comment}</p>
                      ) : (
                        <p className="mt-2 text-body-sm text-secondary italic">განმარტება არ დაუწერია.</p>
                      )}
                      <p className="mt-2 text-body-sm text-secondary">
                        გამომგზავნი: <span className="font-medium text-on-surface-variant">{item.reporter.name}</span> ({item.reporter.email})
                      </p>
                    </li>
                  ))}
                </ul>
              </Sheet>

              <Sheet className="p-space-md pt-space-lg sm:p-7">
                <div className="mb-space-md flex flex-wrap items-center justify-between gap-space-sm">
                  <h2 className="font-headline text-headline-md text-ink">მასალის პრევიუ</h2>
                  <Link
                    to={materialPath(material.id)}
                    target="_blank"
                    className="inline-flex items-center gap-1 font-label text-label-md text-pen hover:underline"
                  >
                    მასალის გვერდის გახსნა
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </Link>
                </div>
                {fileLink.state === 'ok' ? (
                  <FilePreview key={fileLink.url} title={material.title} fileUrl={fileLink.url} />
                ) : (
                  <p className="rounded border border-dashed border-outline bg-surface-container-low px-space-md py-space-xl text-center text-on-surface-variant">
                    {fileLink.state === 'expired' ? 'ფაილის ბმულს ვადა გაუვიდა. განაახლე გვერდი.' : 'ამ მასალის ფაილი ვერ მოიძებნა.'}
                  </p>
                )}
              </Sheet>
            </div>

            <Sheet className="p-space-lg pt-space-xl sm:p-7 lg:sticky lg:top-space-lg">
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2" />
              <h2 className="font-headline text-headline-md leading-8 text-ink">{material.title}</h2>
              {material.description && <p className="mt-2.5 text-on-surface-variant">{material.description}</p>}

              <dl className="mt-5 divide-y divide-outline-variant border-t border-outline-variant">
                <Detail label="ამტვირთავი">
                  <span className="mt-1 flex">
                    <UserPopover user={material.uploader} canBan={material.uploader.keycloakId !== user?.keycloakId} />
                  </span>
                </Detail>
                <Detail label="ატვირთვის თარიღი">
                  <time dateTime={material.createdAt}>{dateTime(material.createdAt)}</time>
                </Detail>
                <Detail label="საგანი">{material.subjectName}</Detail>
                {material.tags.length > 0 && (
                  <Detail label="თაგები">
                    <span className="mt-1 flex flex-wrap gap-space-sm">
                      {material.tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-pen/30 bg-pen/5 px-2.5 py-0.5 font-label text-label-md text-pen">
                          #{tag}
                        </span>
                      ))}
                    </span>
                  </Detail>
                )}
              </dl>

              {fileLink.state === 'ok' && (
                <DownloadButton
                  fileUrl={fileLink.url}
                  title={material.title}
                  className="mt-space-sm min-h-11 w-full rounded-lg border border-outline bg-surface-container-lowest px-space-md text-body-md text-ink hover:border-ink"
                />
              )}

              <div className="mt-space-lg grid gap-3.5 border-t-2 border-dashed border-outline pt-space-lg">
                <p className="text-body-sm text-secondary">გადაწყვეტილება</p>
                <Button variant="primary" icon="delete" onClick={() => setModal('delete')}>
                  მასალის წაშლა
                </Button>
                {complaints.length > 0 && (
                  <Button variant="approve" icon="check" onClick={() => setModal('dismiss')}>
                    მასალა რჩება, საჩივრის დახურვა
                  </Button>
                )}
              </div>
            </Sheet>
          </div>
        </PageContainer>
      </div>

      {modal === 'delete' && (
        <ConfirmDeleteModal
          title="მასალის წაშლა"
          name={material.title}
          detail={`ამტვირთავი: ${uploaderName(material.uploader)}`}
          warning="მასალა სამუდამოდ წაიშლება და მასზე ყველა საჩივარი დაიხურება."
          busy={busy}
          error={error}
          onClose={() => {
            setModal(undefined)
            clearError()
          }}
          onConfirm={() =>
            void run(
              () => removeMaterial(material.id),
              () => {
                materialDeleted(material, actor, reasons.join(', '))
                backToList()
              },
            )
          }
        />
      )}

      {modal === 'dismiss' && (
        <Modal
          title="საჩივრის დახურვა"
          icon="check"
          action="დახურვა"
          actionIcon="check"
          onClose={() => setModal(undefined)}
          onSubmit={() => {
            dismissReports(material, actor)
            backToList()
          }}
        >
          <ModalTarget title={material.title} detail={`საჩივრები: ${complaints.length}`} />
          <p className="text-on-surface-variant">მასალა საიტზე დარჩება, საჩივრები კი სიიდან გაქრება.</p>
        </Modal>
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
