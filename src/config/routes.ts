import type { UserRole } from '../api/user.ts'
import { ADMIN_ROLES, MODERATOR_ROLES } from '../auth/roles.ts'

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  materialDetails: '/materials/:id',
  upload: '/upload',
  favorites: '/favorites',
  moderation: '/moderation',
  moderationReview: '/moderation/:id',
  moderationReport: '/moderation/reports/:id',
  admin: '/admin',
  profile: '/profile',
  terms: '/terms',
  privacy: '/privacy',
  uploadRules: '/upload-rules',
} as const

export const materialPath = (id: string | number) => `/materials/${id}`
export const moderationPath = (id: string | number) => `/moderation/${id}`
export const reportPath = (materialId: string | number) => `/moderation/reports/${materialId}`

/** Legal pages, linked from the footer and from each other. */
export const LEGAL_NAV = [
  { to: ROUTES.terms, label: 'წესები და პირობები' },
  { to: ROUTES.privacy, label: 'კონფიდენციალურობის პოლიტიკა' },
  { to: ROUTES.uploadRules, label: 'მასალის ატვირთვის წესები' },
] as const

/** Links shown in the header navigation. Those with `roles` are only for these roles. */
export const HEADER_NAV: readonly { to: string; label: string; roles?: readonly UserRole[] }[] = [
  { to: ROUTES.home, label: 'მთავარი' },
  { to: ROUTES.upload, label: 'მასალის ატვირთვა' },
  { to: ROUTES.moderation, label: 'მოდერაცია', roles: MODERATOR_ROLES },
  { to: ROUTES.admin, label: 'ადმინისტრაცია', roles: ADMIN_ROLES },
]
