type LegalSectionProps = {
  title: string
  /** Paragraphs shown before the list. */
  text?: string | readonly string[]
  items?: readonly string[]
  /** A closing paragraph after the list. */
  note?: string
}

export default function LegalSection({ title, text = [], items, note }: LegalSectionProps) {
  const paragraphs = typeof text === 'string' ? [text] : text

  return (
    <section className="grid gap-space-sm text-body-lg text-on-surface-variant">
      <h2 className="font-headline text-headline-sm font-semibold text-ink">{title}</h2>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {items && (
        <ul className="grid list-disc gap-space-sm pl-5 marker:text-primary">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {note && <p>{note}</p>}
    </section>
  )
}
