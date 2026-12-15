import { customAvatar } from '../api/user.ts'
import { avatarColors, userInitials } from '../utils/avatar.ts'
import { useAfterFirstPaint } from '../utils/firstPaint.ts'

type UserAvatarProps = {
  user: { keycloakId?: string; firstName?: string; lastName?: string; email?: string; avatar?: string }
  className?: string
}

export default function UserAvatar({ user, className = 'h-8 w-8 text-[13px]' }: UserAvatarProps) {
  const photo = customAvatar(user)
  const painted = useAfterFirstPaint()

  return (
    <span
      aria-hidden="true"
      style={photo ? undefined : avatarColors(user.keycloakId)}
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full font-label font-semibold leading-none select-none ${
        photo ? 'bg-surface-container-high ring-1 ring-outline-variant' : 'avatar-initials'
      } ${className}`}
    >
      {photo ? painted && <img src={photo} alt="" className="h-full w-full object-cover" /> : userInitials(user)}
    </span>
  )
}
