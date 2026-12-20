export type ProfileTabId = 'uploads' | 'saved'

type ProfileTab<Id extends string> = {
  id: Id
  label: string
  shortLabel: string
  icon: string
  count?: number
}

type ProfileTabsProps<Id extends string> = {
  tabs: ProfileTab<Id>[]
  active: Id
  onChange: (id: Id) => void
}

export default function ProfileTabs<Id extends string>({ tabs, active, onChange }: ProfileTabsProps<Id>) {
  const many = tabs.length > 2

  return (
    <div role="tablist" className="flex items-end gap-1.5 px-1 sm:gap-2 sm:pl-3">
      {tabs.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative flex min-w-0 ${many ? 'flex-auto md:flex-none' : 'flex-1 sm:flex-none'} cursor-pointer items-center justify-center gap-1.5 rounded-t-xl font-headline transition-colors sm:gap-2 ${
              isActive
                ? 'z-10 -mb-0.5 border-2 border-b-0 border-outline bg-white px-2.5 py-2.5 text-body-md font-bold text-ink sm:px-6 sm:text-body-lg'
                : 'border border-b-0 border-outline bg-surface-container-high px-2.5 py-2 text-body-sm font-semibold text-on-surface-variant hover:bg-surface-container-highest sm:px-5 sm:text-body-md'
            }`}
          >
            <span aria-hidden="true" className="hidden sm:inline-flex">
              <span className={`material-symbols-outlined text-[18px] ${isActive ? 'icon-filled text-primary' : ''}`}>{tab.icon}</span>
            </span>
            <span className={`truncate ${many ? 'md:hidden' : 'sm:hidden'}`}>{tab.shortLabel}</span>
            <span className={`hidden ${many ? 'md:inline' : 'sm:inline'}`}>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`shrink-0 rounded-full px-2 font-code text-code-sm ${
                  isActive
                    ? 'border border-status-pending-border bg-status-pending-bg text-status-pending'
                    : 'bg-surface-container-highest text-on-surface-variant'
                }`}
              >
                {tab.count}
              </span>
            )}
            {isActive && <span aria-hidden="true" className="absolute inset-x-4 bottom-0 h-1 rounded-full bg-marker" />}
          </button>
        )
      })}
    </div>
  )
}
