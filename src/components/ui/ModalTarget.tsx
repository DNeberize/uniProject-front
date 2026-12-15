export default function ModalTarget({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-low px-space-md py-3">
      <p className="font-semibold break-words text-ink">{title}</p>
      {detail && <p className="text-body-sm break-words text-secondary">{detail}</p>}
    </div>
  )
}
