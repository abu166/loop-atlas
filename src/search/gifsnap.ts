import { fetchJson, httpsUrl, record } from './types.ts'
import type { Clip, Provider, SearchPage } from './types.ts'

export function readGifSnap(payload: unknown): SearchPage {
  if (!record(payload) || !Array.isArray(payload.data) || !record(payload.pagination)) {
    throw new Error('Unrecognized GifSnap response')
  }
  const clips: Clip[] = []
  for (const item of payload.data) {
    if (!record(item) || typeof item.id !== 'string') continue
    const url = httpsUrl(item.url)
    if (!url) continue
    const small = item.animated_preview
    const preview = record(small) && small.animated === true && ['image/gif', 'image/webp'].includes(String(small.mime_type))
      ? httpsUrl(small.url) : undefined
    clips.push({
      id: 'snap:' + (typeof item.content_id === 'string' ? item.content_id : item.id),
      title: typeof item.title === 'string' && item.title.trim() ? item.title : 'Untitled reaction',
      source: 'GifSnap', url, preview, poster: httpsUrl(item.preview_url),
      sourceUrl: 'https://gifsnap.com/gif/' + encodeURIComponent(item.id),
      credit: typeof item.source === 'string' ? item.source : undefined,
      width: Number(item.width) || 0, height: Number(item.height) || 0,
    })
  }
  const next = payload.pagination.next_page
  return { clips, next: payload.pagination.has_next && typeof next === 'number' ? next : null }
}

export const gifSnap: Provider = {
  id: 'snap', name: 'GifSnap', start: 1,
  async search(query, cursor, signal) {
    const url = new URL('https://gifsnap.com/api/v1/gifs/search')
    url.search = new URLSearchParams({ q: query, limit: '18', page: String(cursor) }).toString()
    return readGifSnap(await fetchJson(url, signal))
  },
}
