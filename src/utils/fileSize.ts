/** 131187 → "128 KB", 20893946 → "19.9 MB" */
export function formatFileSize(bytes: number) {
  const kb = bytes / 1024
  return kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`
}
