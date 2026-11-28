import { fetchJson, httpsUrl, record } from './types.ts'
import type { Clip, Provider } from './types.ts'

const pageSize = 18
let recent: { query: string; clips: Clip[] } | null = null

export function readGifCities(payload: unknown): Clip[] {
  if (!Array.isArray(payload)) throw new Error('Unrecognized GifCities response')
  const clips: Clip[] = []
  for (const row of payload) {
    if (!record(row) || typeof row.checksum !== 'string' || !/^[A-Z2-7]{32}$/.test(row.checksum)) continue
    const sourceUrl = httpsUrl(row.page) ?? 'https://gifcities.org/detail/' + row.checksum
    const filename = typeof row.gif === 'string' ? row.gif.split('/').pop()?.split('?')[0] : undefined
    const title = filename?.replace(/\.gif$/i, '').replace(/[_+-]/g, ' ').trim() || 'Archived GIF'
    clips.push({
      id: 'cities:' + row.checksum, title, source: 'GifCities', sourceUrl,
      url: 'https://blob.gifcities.org/gifcities/' + row.checksum + '.gif',
      width: Number(row.width) || 0, height: Number(row.height) || 0,
      credit: 'Internet Archive · GeoCities collection',
    })
  }
  return clips
}

export const gifCities: Provider = {
  id: 'cities', name: 'GifCities', start: 0,
  async search(query, cursor, signal) {
    // The archive accepts a result limit but ignores offsets. Page one bounded
    // ranked response locally, keeping only the most recent successful search.
    let clips = recent?.query === query ? recent.clips : undefined
    if (!clips) {
      const url = new URL('https://gifcities.archive.org/api/v1/gifsearch')
      url.search = new URLSearchParams({ q: query, limit: '120' }).toString()
      clips = readGifCities(await fetchJson(url, signal))
      if (!signal.aborted) recent = { query, clips }
    }
    const end = cursor + pageSize
    return { clips: clips.slice(cursor, end), next: clips.length > end ? end : null }
  },
}
