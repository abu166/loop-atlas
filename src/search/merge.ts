import type { Clip } from './types.ts'

export function mergeClips(existing: Clip[], incoming: Clip[]) {
  const ids = new Set(existing.map(clip => clip.id))
  const urls = new Set(existing.map(clip => clip.url))
  const merged = [...existing]
  for (const clip of incoming) {
    if (ids.has(clip.id) || urls.has(clip.url)) continue
    ids.add(clip.id)
    urls.add(clip.url)
    merged.push(clip)
  }
  return merged
}
