import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './index.css'
import { prefetchGet } from './api/client.ts'
import { homeSearch, searchMaterialsPath } from './api/materials.ts'
import { loadCurrentUser } from './auth/useCurrentUser.ts'
import { LOGO } from './config/logo.ts'
import { ROUTES } from './config/routes.ts'
import { prefetchPages, router } from './router.tsx'

const FONTS: [font: string, sample: string][] = [
  ['400 16px "Noto Sans Georgian"', 'აბ'],
  ['600 16px "Noto Sans Georgian"', 'აბ'],
  ['400 16px "Noto Sans Georgian"', 'Aa'],
  ['600 16px "Noto Sans Georgian"', 'Aa'],
  ['600 16px "Noto Serif Georgian"', 'აბ'],
  ['700 16px "Noto Serif Georgian"', 'აბ'],
  ['700 16px "Noto Serif Georgian"', 'Aa'],
  ['500 16px Caveat', 'Aa'],
]

const SYMBOL_FONTS: [font: string, sample: string][] = [['400 16px "Noto Sans Georgian"', '✓→']]
const PAGES_WITH_SYMBOLS: string[] = [ROUTES.profile]

const ICON_FONT = '24px "Material Symbols Outlined"'

function prefetchLandingData() {
  const { pathname, search } = window.location
  if (pathname === ROUTES.home) {
    prefetchGet('/tags')
    prefetchGet(searchMaterialsPath(homeSearch(new URLSearchParams(search))))
  }
  const material = /^\/materials\/(\d+)\/?$/.exec(pathname)
  if (material) prefetchGet(`/materials/${material[1]}`)
}
prefetchLandingData()

const USER_WAIT_MS = 1500
const PAGES_NEEDING_USER: string[] = [ROUTES.profile]
const user = loadCurrentUser().catch(() => {})
const userReady = PAGES_NEEDING_USER.includes(window.location.pathname)
  ? Promise.race([user, new Promise((resolve) => setTimeout(resolve, USER_WAIT_MS))])
  : undefined

document.fonts.load(ICON_FONT, 'search').then(
  () => document.documentElement.classList.add('icons-ready'),
  () => {},
)

const loadImage = ({ src, srcSet, sizes }: { src: string; srcSet?: string; sizes?: string }) =>
  new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    if (sizes) img.sizes = sizes
    if (srcSet) img.srcset = srcSet
    img.src = src
  })

async function assetsReady(timeoutMs = 3000) {
  const fonts = PAGES_WITH_SYMBOLS.includes(window.location.pathname) ? [...FONTS, ...SYMBOL_FONTS] : FONTS
  const assets = Promise.allSettled([
    ...fonts.map(([font, sample]) => document.fonts.load(font, sample)),
    document.fonts.load(ICON_FONT, 'search'),
    loadImage(LOGO),
    userReady,
  ])
  await Promise.race([assets, new Promise((resolve) => setTimeout(resolve, timeoutMs))])
}

assetsReady().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
  prefetchPages()
})
