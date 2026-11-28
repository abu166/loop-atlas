export type Source = 'GifSnap' | 'Wikimedia Commons' | 'Loop Atlas' | 'GifCities'
export type ProviderId = 'snap' | 'commons' | 'cities'
export type SourceFilter = 'all' | ProviderId

export interface Clip {
  id: string
  title: string
  source: Source
  url: string
  sourceUrl: string
  originalUrl?: string
  preview?: string
  poster?: string
  width: number
  height: number
  credit?: string
  license?: string
  licenseUrl?: string
  tags?: string[]
  note?: string
}

export interface SearchPage {
  clips: Clip[]
  next: number | null
}

export interface Provider {
  id: ProviderId
  name: Source
  start: number
  search: (query: string, cursor: number, signal: AbortSignal) => Promise<SearchPage>
}

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function httpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  try {
    const url = new URL(value)
    if (url.protocol === 'https:') return url.href
  } catch { /* Skip malformed media URLs. */ }
}

export async function fetchJson(url: URL, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) })
  if (!response.ok) throw new Error('Catalog response ' + response.status)
  return response.json()
}

export function mediaFormat(url: string) {
  return /\.webp(?:$|[?#])/i.test(url) ? 'WebP' : 'GIF'
}
