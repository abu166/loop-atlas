import { fetchJson, httpsUrl, record } from './types.ts'
import type { Clip, Provider, SearchPage } from './types.ts'

function metadata(value: unknown, key: string) {
  if (!record(value)) return
  const field = value[key]
  if (record(field) && typeof field.value === 'string') return field.value
}

function artistCredit(value: string | undefined) {
  if (!value) return
  const entities: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
  const text = value.replace(/<[^>]*>/g, ' ').replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, (_, token: string) => {
    if (token[0] !== '#') return entities[token.toLowerCase()]
    const code = token[1].toLowerCase() === 'x' ? parseInt(token.slice(2), 16) : Number(token.slice(1))
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
  }).replace(/\s+/g, ' ').trim()
  if (text && text.length <= 300) return text
}

export function readCommons(payload: unknown): SearchPage {
  if (!record(payload) || payload.error || (!payload.query && !('batchcomplete' in payload))) throw new Error('Commons search failed')
  const pages = record(payload.query) ? payload.query.pages : []
  if (!Array.isArray(pages)) throw new Error('Unrecognized Commons response')
  const clips: Clip[] = []
  for (const page of [...pages].sort((a, b) => Number(a?.index) - Number(b?.index))) {
    if (!record(page) || !Array.isArray(page.imageinfo) || typeof page.title !== 'string') continue
    const info = page.imageinfo[0]
    if (!record(info) || info.mime !== 'image/gif') continue
    const frames = Array.isArray(info.metadata) && info.metadata.find(f => f?.name === 'frameCount')
    if (!(Number(info.duration) > 0 || Number(frames?.value) > 1)) continue
    const url = httpsUrl(info.url), sourceUrl = httpsUrl(info.descriptionurl)
    if (!url || !sourceUrl) continue
    clips.push({
      id: 'commons:' + page.pageid, source: 'Wikimedia Commons', url, sourceUrl,
      title: page.title.replace(/^File:/, '').replace(/\.gif$/i, '').replaceAll('_', ' '),
      width: Number(info.width) || 0, height: Number(info.height) || 0,
      preview: httpsUrl(info.thumburl),
      credit: artistCredit(metadata(info.extmetadata, 'Artist')),
      license: metadata(info.extmetadata, 'LicenseShortName'),
      licenseUrl: httpsUrl(metadata(info.extmetadata, 'LicenseUrl')),
    })
  }
  const next = record(payload.continue) ? payload.continue.gsroffset : undefined
  return { clips, next: typeof next === 'number' ? next : null }
}

export const commons: Provider = {
  id: 'commons', name: 'Wikimedia Commons', start: 0,
  async search(query, cursor, signal) {
    const url = new URL('https://commons.wikimedia.org/w/api.php')
    url.search = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', origin: '*',
      generator: 'search', gsrsearch: query + ' filemime:image/gif', gsrnamespace: '6',
      gsrlimit: '18', gsroffset: String(cursor), prop: 'imageinfo', iiurlwidth: '330',
      iiprop: 'url|dimensions|mime|metadata|extmetadata', iimetadataversion: 'common',
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
    }).toString()
    return readCommons(await fetchJson(url, signal))
  },
}
