type Named = { id: number; name: string }

/** Why `name` can't be saved, or undefined if it can. `id` is the item being edited, which may keep its own name. */
export function nameError(name: string, existing: readonly Named[], id?: number) {
  const wanted = name.trim().toLowerCase()
  if (!wanted) return 'ჩაწერე სახელი.'
  if (existing.some((item) => item.id !== id && item.name.toLowerCase() === wanted)) return 'ეს სახელი უკვე არსებობს.'
  return undefined
}
