import { useState } from 'react'
import { Link } from 'react-router'
import { getMyUploads, getMyUploadsStats, type MaterialResponse } from '../api/materials.ts'
import { useApi } from '../api/useApi.ts'
import { useFavorites } from '../api/useFavorites.ts'
import { ROUTES } from '../config/routes.ts'
import PageContainer from '../components/layout/PageContainer.tsx'
import MaterialCard from '../components/materials/MaterialCard.tsx'
import MaterialGridSkeleton from '../components/materials/MaterialGridSkeleton.tsx'
import Pagination from '../components/materials/Pagination.tsx'
import StickyNote from '../components/notebook/StickyNote.tsx'
import Tape from '../components/notebook/Tape.tsx'
import MyMaterialRow from '../components/profile/MyMaterialRow.tsx'
import ProfileCard from '../components/profile/ProfileCard.tsx'
import ProfileStats from '../components/profile/ProfileStats.tsx'
import ProfileTabs, { type ProfileTabId } from '../components/profile/ProfileTabs.tsx'
import StatusFilter, { type StatusFilterValue } from '../components/profile/StatusFilter.tsx'
import { MOCK_PROFILE_DETAILS } from '../mocks/profile.ts'

export default function ProfilePage() {
  const [tab, setTab] = useState<ProfileTabId>('uploads')
  const [filter, setFilter] = useState<StatusFilterValue>('ALL')
  const [page, setPage] = useState(0)

  const stats = useApi((signal) => getMyUploadsStats({ signal }), [])
  const counts: Record<StatusFilterValue, number> | undefined = stats.data && {
    ALL: stats.data.total,
    APPROVED: stats.data.approved,
    PENDING: stats.data.pending,
    REJECTED: stats.data.rejected,
  }

  // The backend filters by status and pages; a new filter starts again from the first page
  const uploads = useApi(
    (signal) => getMyUploads({ status: filter === 'ALL' ? undefined : filter, page }, { signal }),
    [filter, page],
  )
  const materials = uploads.data?.content ?? []
  const chooseFilter = (value: StatusFilterValue) => {
    setFilter(value)
    setPage(0)
  }

  const favorites = useFavorites()
  const saved = favorites.data ?? []

  return (
    <PageContainer title="ჩემი პროფილი">
      <div className="max-w-6xl">
        <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md">
          <p className="flex flex-wrap items-center gap-x-2 text-body-md text-on-surface-variant">
            სტუდენტის პირადი კაბინეტი და ატვირთული მასალების მართვა
            <span className="font-hand text-[20px] font-bold text-pen">~ {MOCK_PROFILE_DETAILS.semester} სემესტრი</span>
          </p>
          <span className="hidden -rotate-1 items-center gap-1.5 rounded border border-status-pending-border bg-status-pending-bg px-3 py-1 shadow-sm sm:inline-flex">
            <span aria-hidden="true">💡</span>
            <span className="font-hand text-[19px] font-bold text-ink">აქტიური კონტრიბუტორი</span>
          </span>
        </div>

        <div className="mt-space-xl grid items-start gap-space-lg lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProfileCard />
          </div>
          <div className="lg:col-span-5">
            <ProfileStats
              total={stats.data?.total}
              approved={stats.data?.approved}
              pending={stats.data?.pending}
              rejected={stats.data?.rejected}
            />
          </div>
        </div>

        <div className="mt-space-xl">
          <ProfileTabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'uploads', label: 'ჩემი ატვირთვები', shortLabel: 'ატვირთვები', icon: 'upload', count: stats.data?.total },
              { id: 'saved', label: 'შენახული მასალები', shortLabel: 'შენახული', icon: 'bookmark', count: favorites.data?.length },
            ]}
          />

          <div
            role="tabpanel"
            className="relative rounded-tr-xl rounded-b-xl border-2 border-outline bg-white p-space-md shadow-[0_1px_2px_rgb(19_26_43/0.05),0_22px_44px_-28px_rgb(19_26_43/0.35)] sm:p-7"
          >
            <Tape className="-top-3 right-12 hidden w-24 rotate-2 sm:block" />

            {tab === 'uploads' && (
              <>
                <div className="mb-space-md flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-space-md">
                  <StatusFilter value={filter} counts={counts} onChange={chooseFilter} />
                  <Link to={ROUTES.upload} className="pen-link font-label text-label-md text-primary">
                    + ახალი მასალის ატვირთვა
                  </Link>
                </div>

                {uploads.status === 'error' && (
                  <p className="py-space-xl text-center font-hand text-[22px] text-secondary">ატვირთვები ვერ ჩაიტვირთა</p>
                )}
                {uploads.status === 'loading' && !uploads.data && (
                  <p className="py-space-xl text-center font-hand text-[22px] text-secondary">იტვირთება...</p>
                )}
                {uploads.status === 'ready' && materials.length === 0 && (
                  <p className="py-space-xl text-center font-hand text-[22px] text-secondary">
                    {filter === 'ALL' ? 'ჯერ არაფერი აგიტვირთავს' : 'ამ ფილტრით მასალა არ მოიძებნა'}
                  </p>
                )}
                {materials.length > 0 && uploads.status !== 'error' && (
                  <ul className={`divide-y divide-outline-variant transition-opacity ${uploads.status === 'loading' ? 'opacity-50' : ''}`}>
                    {materials.map((material) => (
                      <MyMaterialRow key={material.id} material={material} />
                    ))}
                  </ul>
                )}
                {uploads.data && uploads.data.totalPages > 1 && (
                  <Pagination page={page} totalPages={uploads.data.totalPages} onChange={setPage} />
                )}

                <StickyNote className="mx-auto mt-space-xl max-w-2xl -rotate-1">
                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className="text-[20px]">📌</span>
                    <div>
                      <p className="font-hand text-[22px] font-bold leading-snug">
                        „უარყოფილი მასალის გასწორება და ხელახლა ატვირთვა შეგიძლია ატვირთვის გვერდიდან.“
                      </p>
                      <p className="mt-1 text-body-sm">
                        ~ SANGU Moderation Team • გთხოვთ ყურადღებით გაეცნოთ მოდერატორის მიერ მითითებულ მიზეზს.
                      </p>
                    </div>
                  </div>
                </StickyNote>
              </>
            )}

            {tab === 'saved' && (
              <>
                {favorites.failed && (
                  <p className="py-space-xl text-center font-hand text-[22px] text-secondary">შენახული მასალები ვერ ჩაიტვირთა</p>
                )}
                {!favorites.failed && favorites.status === 'loading' && <MaterialGridSkeleton count={2} />}
                {favorites.status === 'ready' && saved.length === 0 && (
                  <div className="py-space-xl text-center">
                    <p className="font-hand text-[22px] text-secondary">შენახული მასალა ჯერ არ გაქვს</p>
                    <Link to={ROUTES.home} className="mt-1 inline-block font-hand text-[20px] font-bold text-pen hover:underline">
                      მასალების ნახვა →
                    </Link>
                  </div>
                )}
                {saved.length > 0 && <SavedGrid materials={saved} onRemove={favorites.remove} />}
              </>
            )}
          </div>
        </div>

        {saved.length > 0 && (
          <section className="mt-space-xl pt-space-md">
            <div className="mb-space-md flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex flex-wrap items-baseline gap-2 font-headline text-headline-md text-ink">
                შენახული მასალები
                <span className="font-hand text-[19px] font-bold text-pen">~ სწრაფი წვდომა</span>
              </h2>
              <Link to={ROUTES.favorites} className="font-hand text-[19px] font-bold text-pen hover:underline">
                ყველას ნახვა ({saved.length}) →
              </Link>
            </div>

            <SavedGrid materials={saved.slice(0, 3)} onRemove={favorites.remove} />
          </section>
        )}
      </div>
    </PageContainer>
  )
}

/** Bookmarked materials, as the same cards the home page uses. Un-bookmarking one takes it off the list. */
function SavedGrid({ materials, onRemove }: { materials: MaterialResponse[]; onRemove: (id: number) => void }) {
  return (
    <div className="grid gap-x-space-lg gap-y-space-xl pt-space-sm sm:grid-cols-2 xl:grid-cols-3">
      {materials.map((material, index) => (
        <MaterialCard
          key={material.id}
          material={material}
          index={index}
          saved
          onSavedChange={(saved) => !saved && onRemove(material.id)}
        />
      ))}
    </div>
  )
}
