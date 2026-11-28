import { useEffect, useRef, useState } from 'react'
import { gifSnap } from './gifsnap'
import { commons } from './commons'
import { gifCities } from './gifcities'
import { mergeClips } from './merge'
import type { Clip, Provider, SourceFilter } from './types'

interface Feed { provider: Provider; clips: Clip[]; cursor: number | null; loading: boolean; failed: boolean }
const providers = [gifSnap, commons, gifCities]

export function useSearch(query: string, filter: SourceFilter) {
  const key = JSON.stringify([query, filter])
  const [result, setResult] = useState<{ key: string; feeds: Feed[] }>({ key: '', feeds: [] })
  const feeds = result.key === key ? result.feeds : []
  const active = useRef<AbortController | null>(null)
  const pending = useRef(new Set<string>())

  async function request(feed: Feed, signal: AbortSignal) {
    if (feed.cursor === null || signal.aborted || pending.current.has(feed.provider.id)) return
    pending.current.add(feed.provider.id)
    const update = (fn: (current: Feed) => Feed) => {
      if (!signal.aborted) setResult(current => current.key !== key ? current : {
        key, feeds: current.feeds.map(x => x.provider.id === feed.provider.id ? fn(x) : x),
      })
    }
    update(x => ({ ...x, loading: true, failed: false }))
    try {
      const page = await feed.provider.search(query, feed.cursor, signal)
      update(x => ({ ...x, clips: mergeClips(x.clips, page.clips), cursor: page.next, loading: false }))
    } catch {
      update(x => ({ ...x, failed: true, loading: false }))
    } finally {
      if (!signal.aborted) pending.current.delete(feed.provider.id)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    active.current = controller
    pending.current.clear()
    const fresh = query ? providers.filter(p => filter === 'all' || filter === p.id).map(provider => ({
      provider, clips: [], cursor: provider.start, loading: true, failed: false,
    })) : []
    setResult({ key, feeds: fresh })
    for (const feed of fresh) void request(feed, controller.signal)
    return () => controller.abort()
    // Each query/filter owns its requests and cursor sequence.
  }, [query, filter])

  // Interleave providers in a stable order regardless of response timing.
  const clips: Clip[] = []
  for (let i = 0; i < Math.max(0, ...feeds.map(f => f.clips.length)); i++) {
    for (const feed of feeds) if (feed.clips[i]) clips.push(feed.clips[i])
  }
  function fetchNext(retry: boolean) {
    const signal = active.current?.signal
    if (signal) for (const feed of feeds) if (feed.failed === retry && !feed.loading) void request(feed, signal)
  }
  return {
    clips: mergeClips([], clips), loading: Boolean(query && result.key !== key) || feeds.some(f => f.loading),
    failed: feeds.filter(f => f.failed).map(f => f.provider.name),
    more: feeds.some(f => f.cursor !== null && !f.failed),
    loadMore: () => fetchNext(false), retry: () => fetchNext(true),
  }
}
