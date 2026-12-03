import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { getMaterial, uploaderName, type MaterialResponse } from '../api/materials.ts'
import { useApi } from '../api/useApi.ts'
import { ADMIN_ROLES, hasRole } from '../auth/roles.ts'
import { useCurrentUser } from '../auth/useCurrentUser.ts'
import CommentSection from '../components/comments/CommentSection.tsx'
import BookmarkButton from '../components/materials/BookmarkButton.tsx'
import DownloadButton from '../components/materials/DownloadButton.tsx'
import type { MaterialEdit } from '../components/materials/EditMaterialModal.tsx'
import FilePreview from '../components/materials/FilePreview.tsx'
import LikeButton from '../components/materials/LikeButton.tsx'
import MaterialAdminActions from '../components/materials/MaterialAdminActions.tsx'
import UserAvatar from '../components/UserAvatar.tsx'
import { dateFormat } from '../utils/format.ts'
import { Arrow, Check, Underline } from '../components/notebook/Doodles.tsx'
import Sheet from '../components/notebook/Sheet.tsx'
import StickyNote from '../components/notebook/StickyNote.tsx'
import Tape from '../components/notebook/Tape.tsx'
import { ROUTES } from '../config/routes.ts'
import { SHOW_DETAILS_MOCKS } from '../mocks/comments.ts'
import NotFoundPage from './NotFoundPage.tsx'

// Tag chips cycle through soft marker colours, like in the Stitch design
const TAG_COLORS = [
  'border-status-pending-border bg-status-pending-bg text-status-pending',
  'border-pen/30 bg-pen/5 text-pen',
  'border-status-approved-border bg-status-approved-bg text-status-approved',
  'border-primary/30 bg-primary-container text-on-primary-container',
]

type FileLink = { state: 'ok'; url: string } | { state: 'broken' } | { state: 'expired' }

function checkFileLink(fileUrl: string | undefined): FileLink {
  let url: URL
  try {
    url = new URL(fileUrl ?? '')
  } catch {
    return { state: 'broken' }
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin === window.location.origin) return { state: 'broken' }

  const signedAt = url.searchParams.get('X-Amz-Date')?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/)
  const lifetime = Number(url.searchParams.get('X-Amz-Expires'))
  if (signedAt && lifetime) {
    const [, y, mo, d, h, mi, s] = signedAt.map(Number)
    if (Date.UTC(y, mo - 1, d, h, mi, s) + lifetime * 1000 < Date.now()) return { state: 'expired' }
  }
  return { state: 'ok', url: url.href }
}

export default function MaterialDetailsPage() {
  const { id } = useParams()
  const passed = (useLocation().state as { material?: MaterialResponse } | null)?.material
  const materialId = Number(id)
  const { user } = useCurrentUser()
  const canManage = SHOW_DETAILS_MOCKS && hasRole(user, ADMIN_ROLES)
  const [edited, setEdited] = useState<{ id: number; edit: MaterialEdit }>()

  const loaded = useApi((signal) => getMaterial(materialId, { signal }), [materialId])

  if (!Number.isInteger(materialId) || (loaded.status === 'ready' && !loaded.data)) return <NotFoundPage />

  const fetched = loaded.data?.id === materialId ? loaded.data : undefined
  const saved = fetched ?? (passed?.id === materialId ? passed : undefined)
  const material = saved && edited?.id === materialId ? { ...saved, ...edited.edit } : saved
  const fileLink = fetched && checkFileLink(fetched.fileUrl)
  const fileUrl = fileLink?.state === 'ok' ? fileLink.url : undefined

  return (
    <section className="py-space-xl">
      <Link
        to={ROUTES.home}
        className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant transition-colors hover:text-primary"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        მთავარი
      </Link>

      {loaded.status === 'error' && (
        <StickyNote title="მასალა ვერ ჩაიტვირთა" className="mt-space-xl w-72 -rotate-1">
          <p>სერვერთან კავშირი ვერ მოხერხდა. სცადე გვერდის განახლება.</p>
        </StickyNote>
      )}

      {!material && loaded.status === 'loading' && <DetailsSkeleton />}

      {material && (
        <div className="mt-space-lg grid min-w-0 grid-cols-[minmax(0,1fr)] gap-space-xl">
          <Sheet className="relative px-space-lg pb-space-lg pt-space-xl sm:px-space-xl">
            <Tape className="-top-3 left-1/2 w-24 -translate-x-1/2 -rotate-1" />
            <BookmarkButton materialId={material.id} initialSaved={material.isMyFavorite} />

            {/* Right padding keeps the like button clear of the bookmark ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-space-sm pr-8 sm:pr-4">
              <span className="rounded border border-outline bg-surface-container-low px-2.5 py-1 font-label text-label-md text-ink">
                {material.subjectName}
              </span>
              <LikeButton
                materialId={material.id}
                initialLiked={material.isLikedByCurrentUser}
                initialCount={material.likesCount}
              />
            </div>

            <h1 className="mt-space-md font-headline text-headline-lg-mobile text-ink md:text-headline-lg">
              <span className="relative inline">
                {material.title}
              </span>
            </h1>
            <Underline className="mt-1 h-3 w-48 text-primary sm:w-80" />

            {material.description && (
              <p className="mt-space-lg border-l-4 border-sticky bg-surface-container-low px-space-md py-space-md text-body-lg text-on-surface-variant">
                {material.description}
              </p>
            )}

            <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant pt-space-md">
              <div className="flex min-w-0 items-center gap-space-sm">
                <UserAvatar user={material.uploader} />
                <span className="truncate font-label text-label-md text-ink">{uploaderName(material.uploader)}</span>
                <span className="hidden truncate font-code text-code-sm text-secondary sm:inline">({material.uploader.email})</span>
              </div>
              <span className="flex items-center gap-1 text-body-md text-secondary">
                <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                <time dateTime={material.createdAt}>{dateFormat.format(new Date(material.createdAt))}</time>
              </span>
            </div>

            {material.tags.length > 0 && (
              <ul className="mt-space-md flex flex-wrap gap-space-xs">
                {material.tags.map((tag, index) => (
                  <li key={tag} className={`rounded-full border px-2.5 py-0.5 font-label text-label-sm ${TAG_COLORS[index % TAG_COLORS.length]}`}>
                    #{tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md">
              {fileUrl ? (
                <DownloadButton fileUrl={fileUrl} title={material.title} />
              ) : (
                <span
                  aria-disabled="true"
                  className={`inline-flex h-12 ${fileLink ? 'cursor-not-allowed' : 'cursor-wait'} items-center gap-space-sm rounded bg-primary/50 px-space-lg font-label text-[15px] font-semibold text-on-primary`}
                >
                  <span className="material-symbols-outlined text-[20px]">download</span>
                  გადმოწერა
                </span>
              )}
              {canManage && <MaterialAdminActions material={material} onEdit={(edit) => setEdited({ id: materialId, edit })} />}
            </div>
          </Sheet>

          {fileUrl ? (
            <Preview material={material} fileUrl={fileUrl} />
          ) : fileLink ? (
            <BrokenFile expired={fileLink.state === 'expired'} />
          ) : loaded.status === 'loading' && (
            <div aria-busy="true" aria-label="იტვირთება…" className="sheet h-[50vh] animate-pulse bg-surface-container" />
          )}

          {SHOW_DETAILS_MOCKS && <CommentSection key={material.id} />}
        </div>
      )}
    </section>
  )
}

function Preview({ material, fileUrl }: { material: MaterialResponse; fileUrl: string }) {
  return (
    <div className="sheet rise relative border-t-4 border-t-primary px-space-md pb-space-lg pt-space-lg sm:px-space-xl">
      <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-outline-variant pb-space-md">
        <h2 className="flex items-center gap-space-sm font-headline text-headline-sm font-semibold text-ink">
          <span className="material-symbols-outlined text-[22px] text-primary">menu_book</span>
          მასალის გადაფურცვლა
        </h2>
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-label text-label-md text-pen hover:underline"
        >
          ახალ ფანჯარაში გახსნა
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
        </a>
      </div>

      <div className="mt-space-lg">
        <FilePreview key={fileUrl} title={material.title} fileUrl={fileUrl} />
      </div>

      <StickyNote title="📌 მინიშნება:" className="absolute -right-3 -top-6 hidden w-48 rotate-3 lg:block">
        <p>თუ პრევიუ არ ჩანს, გამოიყენე „გადმოწერა“.</p>
      </StickyNote>
    </div>
  )
}

function BrokenFile({ expired }: { expired: boolean }) {
  return (
    <div className="flex flex-col items-start gap-space-xl md:flex-row md:items-center">
      <Sheet taped className="w-full max-w-md px-space-lg pb-space-lg pt-space-xl sm:px-space-xl">
        <p className="font-hand text-[88px] font-bold leading-none text-primary -rotate-3">{expired ? '⌛' : '404'}</p>
        <p className="mt-space-md text-body-lg text-on-surface-variant">
          {expired
            ? 'ფაილის ბმულს ვადა გაუვიდა. განაახლე გვერდი და ახალი ბმული ჩაიტვირთება.'
            : 'ამ მასალის ფაილი ვერ მოიძებნა. შეიძლება ბმული არასწორია ან ფაილი წაიშალა.'}
        </p>
        {expired ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-press mt-space-lg inline-flex h-11 items-center rounded bg-primary px-space-lg font-label text-[15px] font-semibold text-on-primary hover:bg-[#c91f1f]"
          >
            გვერდის განახლება
          </button>
        ) : (
          <Link
            to={ROUTES.home}
            className="btn-press mt-space-lg inline-flex h-11 items-center rounded bg-primary px-space-lg font-label text-[15px] font-semibold text-on-primary hover:bg-[#c91f1f]"
          >
            მთავარ გვერდზე დაბრუნება
          </Link>
        )}
      </Sheet>

      <div className="flex items-center gap-space-md">
        <Arrow className="hidden h-16 w-28 -scale-x-100 text-pen md:block" delay={0.4} />
        <StickyNote title={expired ? 'ბმული მოძველდა' : 'ფაილი ვერ ჩაიტვირთა'} className="w-60 rotate-2">
          <ul className="grid gap-2">
            <li className="flex items-start gap-2">
              <Check checked className="mt-0.5 h-[18px] w-[18px] shrink-0" delay={0.6} />
              {expired ? 'განაახლე გვერდი' : 'სცადე მოგვიანებით'}
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-[18px] w-[18px] shrink-0" />
              მოძებნე სხვა მასალა მთავარ გვერდზე
            </li>
          </ul>
        </StickyNote>
      </div>
    </div>
  )
}

function DetailsSkeleton() {
  return (
    // The loaded page (details + file preview) is always taller than the screen, so the skeleton reserves
    // a screenful too: otherwise the footer sits in view while loading and then jumps down (layout shift).
    <div className="min-h-dvh">
      <div aria-busy="true" aria-label="იტვირთება…" className="sheet mt-space-lg grid animate-pulse gap-space-md px-space-lg pb-space-lg pt-space-xl sm:px-space-xl">
        <div className="h-6 w-40 rounded bg-surface-container-high" />
        <div className="h-9 w-3/4 rounded bg-surface-container-high" />
        <div className="h-16 w-full rounded bg-surface-container" />
        <div className="h-4 w-56 rounded bg-surface-container-high" />
        <div className="h-12 w-40 rounded bg-surface-container-high" />
      </div>
    </div>
  )
}
