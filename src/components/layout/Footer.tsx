import { Link } from 'react-router'
import { LOGO } from '../../config/logo.ts'
import { LEGAL_NAV, ROUTES } from '../../config/routes.ts'
import { Star } from '../notebook/Doodles.tsx'

const SITE_NAV = [
  { to: ROUTES.home, label: 'სასწავლო მასალები' },
  { to: ROUTES.upload, label: 'მასალის ატვირთვა' },
  { to: ROUTES.favorites, label: 'შენახული მასალები' },
  { to: ROUTES.profile, label: 'ჩემი პროფილი' },
]

export default function Footer() {
  return (
    <footer className="w-full border-t border-outline-variant bg-paper px-gutter lg:margin-line lg:pr-gutter-desktop lg:pl-14 lg:[--margin-x:20px]">
      <div className="grid gap-x-space-xl gap-y-space-lg py-space-xl sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:gap-x-24">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to={ROUTES.home} className="inline-flex items-center gap-3">
            <img
              src={LOGO.src}
              srcSet={LOGO.srcSet}
              sizes={LOGO.sizes}
              alt=""
              width={144}
              height={144}
              className="h-9 w-auto shrink-0 object-contain"
            />
            <span className="font-headline text-headline-sm font-semibold text-ink">SANGU NoteBase</span>
          </Link>
          <p className="mt-3 max-w-sm text-body-md text-on-surface-variant">
            აკადემიური პლატფორმა, სადაც სტუდენტები ერთმანეთს კონსპექტებსა და სასწავლო მასალებს უზიარებენ.
          </p>
        </div>
        <FooterNav title="პლატფორმა" links={SITE_NAV} />
        <FooterNav title="წესები" links={LEGAL_NAV} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-space-lg gap-y-space-sm border-t border-outline-variant py-space-md">
        <p className="text-body-sm text-secondary">
          © {new Date().getFullYear()} წმ. ანდრიას ქართული უნივერსიტეტი. ყველა უფლება დაცულია.
        </p>
        <p className="flex items-center gap-2 font-hand text-[20px] text-pen" lang="la">
          Nosce te ipsum
          <Star className="h-4 w-4 rotate-12 text-primary" />
        </p>
      </div>
    </footer>
  )
}

function FooterNav({ title, links }: { title: string; links: readonly { to: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="font-label text-label-md font-semibold text-ink">{title}</p>
      <ul className="mt-space-sm">
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link to={to} className="inline-block py-1 text-body-md text-on-surface-variant transition-colors hover:text-primary">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
