import { createBrowserRouter } from 'react-router'
import { ROUTES } from './config/routes.ts'
import MainLayout from './layouts/MainLayout.tsx'

const PAGES = {
  home: () => import('./pages/HomePage.tsx'),
  login: () => import('./pages/LoginPage.tsx'),
  register: () => import('./pages/RegisterPage.tsx'),
  materialDetails: () => import('./pages/MaterialDetailsPage.tsx'),
  upload: () => import('./pages/UploadPage.tsx'),
  favorites: () => import('./pages/FavoritesPage.tsx'),
  moderation: () => import('./pages/ModerationPage.tsx'),
  moderationReview: () => import('./pages/ModerationReviewPage.tsx'),
  moderationReport: () => import('./pages/ReportReviewPage.tsx'),
  admin: () => import('./pages/AdminPage.tsx'),
  profile: () => import('./pages/ProfilePage.tsx'),
  terms: () => import('./pages/TermsPage.tsx'),
  privacy: () => import('./pages/PrivacyPage.tsx'),
  uploadRules: () => import('./pages/UploadRulesPage.tsx'),
  notFound: () => import('./pages/NotFoundPage.tsx'),
}

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    HydrateFallback: () => null,
    children: [
      { path: ROUTES.home, lazy: page(PAGES.home) },
      { path: ROUTES.login, lazy: page(PAGES.login) },
      { path: ROUTES.register, lazy: page(PAGES.register) },
      { path: ROUTES.materialDetails, lazy: page(PAGES.materialDetails) },
      { path: ROUTES.upload, lazy: page(PAGES.upload) },
      { path: ROUTES.favorites, lazy: page(PAGES.favorites) },
      { path: ROUTES.moderation, lazy: page(PAGES.moderation) },
      { path: ROUTES.moderationReview, lazy: page(PAGES.moderationReview) },
      { path: ROUTES.moderationReport, lazy: page(PAGES.moderationReport) },
      { path: ROUTES.admin, lazy: page(PAGES.admin) },
      { path: ROUTES.profile, lazy: page(PAGES.profile) },
      { path: ROUTES.terms, lazy: page(PAGES.terms) },
      { path: ROUTES.privacy, lazy: page(PAGES.privacy) },
      { path: ROUTES.uploadRules, lazy: page(PAGES.uploadRules) },
      { path: '*', lazy: page(PAGES.notFound) },
    ],
  },
])

export function prefetchPages() {
  const run = () => Object.values(PAGES).forEach((load) => void load().catch(() => {}))
  const whenIdle = () =>
    setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 4000 }) : run()), 1000)
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
