import { useSearchParams } from 'react-router'
import { ADMIN_ROLES } from '../auth/roles.ts'
import StatisticsTab from '../components/admin/StatisticsTab.tsx'
import TaxonomyTab from '../components/admin/TaxonomyTab.tsx'
import UsersTab from '../components/admin/UsersTab.tsx'
import PageContainer from '../components/layout/PageContainer.tsx'
import RequireRole from '../components/layout/RequireRole.tsx'
import Tape from '../components/notebook/Tape.tsx'
import ProfileTabs from '../components/profile/ProfileTabs.tsx'

type TabId = 'users' | 'taxonomy' | 'statistics'

const TABS: { id: TabId; label: string; shortLabel: string; icon: string }[] = [
  { id: 'users', label: 'მომხმარებლები', shortLabel: 'მომხმარებლები', icon: 'group' },
  { id: 'taxonomy', label: 'ფაკულტეტები, საგნები, თაგები', shortLabel: 'საგნები', icon: 'account_tree' },
  { id: 'statistics', label: 'სტატისტიკა', shortLabel: 'სტატისტიკა', icon: 'bar_chart' },
]

export default function AdminPage() {
  // The tab lives in the URL (?tab=), so it survives a reload and can be linked to
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((item) => item.id === params.get('tab'))?.id ?? 'users'

  return (
    <RequireRole roles={ADMIN_ROLES}>
      <PageContainer title="ადმინისტრატორის პანელი">
        <div className="mt-space-xl max-w-[1240px]">
          <ProfileTabs tabs={TABS} active={tab} onChange={(id) => setParams({ tab: id }, { replace: true })} />

          <div
            role="tabpanel"
            className="relative rounded-xl border-2 border-outline bg-white p-space-md pt-space-lg shadow-[0_1px_2px_rgb(19_26_43/0.05),0_22px_44px_-28px_rgb(19_26_43/0.35)] sm:p-7"
          >
            <Tape variant="striped" className="-top-3 right-8 hidden rotate-6 lg:block" />
            {tab === 'users' && <UsersTab />}
            {tab === 'taxonomy' && <TaxonomyTab />}
            {tab === 'statistics' && <StatisticsTab />}
          </div>
        </div>
      </PageContainer>
    </RequireRole>
  )
}
