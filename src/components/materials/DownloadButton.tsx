import { useState } from 'react'
import { fileExtension } from '../../utils/file.ts'

const downloadName = (title: string, fileUrl: string) => {
  const extension = fileExtension(fileUrl)
  const base = title.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'material'
  return extension ? `${base}.${extension}` : base
}

const DEFAULT_CLASS =
  'btn-press h-12 rounded bg-primary px-space-lg text-[15px] text-on-primary hover:bg-[#c91f1f]'

export default function DownloadButton({ fileUrl, title, className = DEFAULT_CLASS }: { fileUrl: string; title: string; className?: string }) {
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const response = await fetch(fileUrl)
      if (!response.ok) throw new Error(`download failed with ${response.status}`)
      const href = URL.createObjectURL(await response.blob())
      const link = Object.assign(document.createElement('a'), { href, download: downloadName(title, fileUrl) })
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(href), 60_000)
    } catch {
      window.open(fileUrl, '_blank', 'noreferrer')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={busy}
      aria-busy={busy}
      className={`inline-flex items-center justify-center gap-space-sm font-label font-semibold disabled:cursor-wait disabled:opacity-70 ${className}`}
    >
      <span className={`material-symbols-outlined text-[20px] ${busy ? 'animate-bounce' : ''}`}>download</span>
      {busy ? 'იტვირთება…' : 'გადმოწერა'}
    </button>
  )
}
