export const fileExtension = (url: string) => new URL(url, window.location.href).pathname.split('.').pop()?.toLowerCase() ?? ''

export type FileLink = { state: 'ok'; url: string } | { state: 'broken' } | { state: 'expired' }

/** Whether a material's file can be opened: old test data has no real file, and presigned S3 links expire. */
export function checkFileLink(fileUrl: string | undefined): FileLink {
  let url: URL
  try {
    url = new URL(fileUrl ?? '')
  } catch {
    return { state: 'broken' }
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin === window.location.origin) return { state: 'broken' }

  const signedAt = url.searchParams.get('X-Amz-Date')?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/)
  const lifetime = Number(url.searchParams.get('X-Amz-Expires'))
  if (signedAt && lifetime) {
    const [, y, mo, d, h, mi, s] = signedAt.map(Number)
    if (Date.UTC(y, mo - 1, d, h, mi, s) + lifetime * 1000 < Date.now()) return { state: 'expired' }
  }
  return { state: 'ok', url: url.href }
}
