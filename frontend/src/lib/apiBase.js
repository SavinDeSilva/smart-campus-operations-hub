/** Mirrors frontend/src/api/http.js base URL for building file URLs (auth cookies sent). */
export const apiBase =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:8080/api')

/** attachmentPaths look like "tickets/uuid_filename.png" */
export function fileUrl(attachmentPath) {
  if (!attachmentPath) return null
  const slash = attachmentPath.indexOf('/')
  if (slash < 0) return null
  const folder = attachmentPath.slice(0, slash)
  const filename = attachmentPath.slice(slash + 1)
  return `${apiBase}/files/${folder}/${encodeURIComponent(filename)}`
}
