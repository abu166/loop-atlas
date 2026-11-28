import { httpsUrl, record } from '../search/types.ts'
import type { Clip } from '../search/types.ts'

export const savedKey = 'loop-atlas:saved:v1'
function safeMedia(value: unknown) {
  return typeof value === 'string' && (Boolean(httpsUrl(value)) || /^\.\/(art|archive)\/[a-z0-9-]+\.(gif|webp)$/.test(value))
}
export function decodeSaved(raw: string | null): Clip[] {
  try {
    const data: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter((v): v is Clip => record(v) && typeof v.id === 'string' && typeof v.title === 'string'
      && safeMedia(v.url) && Boolean(httpsUrl(v.sourceUrl)) && ['GifSnap', 'Loop Atlas', 'Wikimedia Commons', 'GifCities'].includes(String(v.source))
      && typeof v.width === 'number' && typeof v.height === 'number'
      && [v.poster, v.preview].every(u => u === undefined || safeMedia(u))
      && [v.credit, v.note, v.license].every(x => x === undefined || typeof x === 'string')
      && (v.originalUrl === undefined || Boolean(httpsUrl(v.originalUrl)))
      && (v.licenseUrl === undefined || Boolean(httpsUrl(v.licenseUrl)))
      && (v.tags === undefined || (Array.isArray(v.tags) && v.tags.every(x => typeof x === 'string'))))
  } catch { return [] }
}
