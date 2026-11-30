import { useState } from 'react'
import { toggleFavorite } from '../../api/materials.ts'

type BookmarkButtonProps = {
  materialId: number
  initialSaved?: boolean
  onChange?: (saved: boolean) => void
  className?: string
}


export default function BookmarkButton({ materialId, initialSaved = false, onChange, className = '' }: BookmarkButtonProps) {
  const [saved, setSaved] = useState(initialSaved)
  const [pending, setPending] = useState(false)

  const [synced, setSynced] = useState({ materialId, initialSaved })
  if (synced.materialId !== materialId || synced.initialSaved !== initialSaved) {
    setSynced({ materialId, initialSaved })
    setSaved(initialSaved)
  }

  const toggle = async () => {
    if (pending) return
    const next = !saved
    setSaved(next)
    setPending(true)
    try {
      await toggleFavorite(materialId)
      onChange?.(next)
    } catch {
      setSaved(!next)
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-busy={pending}
      title={saved ? 'შენახულია' : 'შენახვა'}
      onClick={toggle}
      className={`group/bookmark absolute -top-px right-4 z-10 flex h-12 w-9 cursor-pointer justify-center ${className}`}
    >
      <span className="sr-only">შენახვა</span>
      <span aria-hidden="true" className={`bookmark-ribbon ${saved ? 'is-saved' : ''}`} />
    </button>
  )
}
