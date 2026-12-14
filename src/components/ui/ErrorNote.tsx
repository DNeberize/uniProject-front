export default function ErrorNote({ children, className = '' }: { children: string; className?: string }) {
  return (
    <p
      role="alert"
      className={`rounded border border-status-rejected-border bg-status-rejected-bg px-space-md py-2.5 text-body-md text-status-rejected ${className}`}
    >
      {children}
    </p>
  )
}
