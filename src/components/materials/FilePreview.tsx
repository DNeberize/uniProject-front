import { useState } from 'react'
import { fileExtension } from '../../utils/file.ts'
import PdfPages from './PdfPages.tsx'

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'svg']
const TEXT_EXTENSIONS = ['txt', 'md', 'csv', 'log', 'json']

type PreviewKind = 'pdf' | 'image' | 'text' | 'none'

function previewKind(fileUrl: string): PreviewKind {
  const extension = fileExtension(fileUrl)
  if (extension === 'pdf') return 'pdf'
  if (IMAGE_EXTENSIONS.includes(extension)) return 'image'
  if (TEXT_EXTENSIONS.includes(extension)) return 'text'
  return 'none'
}

const browserShowsPdf = () =>
  navigator.pdfViewerEnabled !== false && !window.matchMedia('(pointer: coarse)').matches

const FRAME_HEIGHT = 'h-[calc(100dvh-7rem)] min-h-[360px]'

/** Shows the file itself where the browser can (PDF, image, text), otherwise says to download it. */
export default function FilePreview({ title, fileUrl }: { title: string; fileUrl: string }) {
  const [failed, setFailed] = useState(false)
  const kind = previewKind(fileUrl)

  if (kind === 'pdf' && !failed) {
    if (!browserShowsPdf()) return <PdfPages url={fileUrl} className={FRAME_HEIGHT} onError={() => setFailed(true)} />

    return (
      <iframe
        title={`პრევიუ: ${title}`}
        src={`${fileUrl}#view=Fit&zoom=page-fit&navpanes=0`}
        className={`block w-full rounded border border-outline bg-surface-container-low ${FRAME_HEIGHT}`}
      />
    )
  }

  if (kind === 'image' && !failed) {
    return (
      <img
        src={fileUrl}
        alt={title}
        onError={() => setFailed(true)}
        className="mx-auto block h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-full rounded border border-outline bg-surface-container-low object-contain"
      />
    )
  }

  if (kind === 'text') {
    return (
      <iframe
        title={`პრევიუ: ${title}`}
        src={fileUrl}
        className={`block w-full rounded border border-outline bg-white ${FRAME_HEIGHT}`}
      />
    )
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-space-sm rounded border border-dashed border-outline bg-surface-container-low px-space-md py-space-xl text-center">
      <span className="material-symbols-outlined text-[40px] text-secondary">
        {failed ? (kind === 'image' ? 'broken_image' : 'picture_as_pdf') : 'description'}
      </span>
      <p className="text-body-md text-on-surface-variant">
        {failed
          ? `${kind === 'image' ? 'სურათი' : 'ფაილი'} ვერ ჩაიტვირთა. სცადე გადმოწერა ან ახალ ფანჯარაში გახსნა.`
          : 'ამ ფაილის პრევიუ ბრაუზერში არ ჩანს. გადმოწერე და ისე გახსენი.'}
      </p>
    </div>
  )
}
