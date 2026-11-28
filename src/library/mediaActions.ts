import type { Clip } from '../search/types'
import { mediaFormat } from '../search/types'

export const absoluteMediaUrl = (clip: Clip) => new URL(clip.url, document.baseURI).href

export async function downloadMedia(clip: Clip, signal: AbortSignal) {
  const response = await fetch(absoluteMediaUrl(clip), { signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]) })
  if (!response.ok) throw new Error('Download unavailable')
  const blob = await response.blob()
  if (!blob.size || (blob.type && !blob.type.startsWith('image/') && blob.type !== 'application/octet-stream')) throw new Error('Unexpected media file')
  const link = document.createElement('a')
  const localUrl = URL.createObjectURL(blob)
  link.href = localUrl
  const extension = blob.type === 'image/webp' ? 'webp' : mediaFormat(clip.url).toLowerCase()
  link.download = (clip.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').trim().slice(0, 100) || 'loop') + '.' + extension
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(localUrl), 30000)
}
