type Named = { id: number; name: string }

export function nameError(name: string, existing: readonly Named[], id?: number) {
  const wanted = name.trim().toLowerCase()
  if (!wanted) return 'ჩაწერე სახელი.'
  if (existing.some((item) => item.id !== id && item.name.toLowerCase() === wanted)) return 'ეს სახელი უკვე არსებობს.'
  return undefined
}
