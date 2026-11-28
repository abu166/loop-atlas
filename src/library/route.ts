import { useEffect, useState } from 'react'
import type { SourceFilter } from '../search/types'

export type Route = { view: 'discover' | 'saved'; query: string; source: SourceFilter }
export const home: Route = { view: 'discover', query: '', source: 'all' }

function readRoute(): Route {
  const params = new URLSearchParams(location.search)
  if (params.get('view') === 'saved') return { ...home, view: 'saved' }
  const source = params.get('source')
  return { view: 'discover', query: (params.get('q') ?? '').trim(), source: source === 'snap' || source === 'commons' || source === 'cities' ? source : 'all' }
}

export function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const restore = () => setRoute(readRoute())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function navigate(next: Route) {
    const url = new URL(location.href)
    url.search = ''
    if (next.view === 'saved') url.searchParams.set('view', 'saved')
    else if (next.query) {
      url.searchParams.set('q', next.query.trim())
      if (next.source !== 'all') url.searchParams.set('source', next.source)
    }
    if (url.href !== location.href) history.pushState(null, '', url)
    setRoute(readRoute())
    window.scrollTo(0, 0)
  }
  return { route, navigate }
}
