import { useEffect, useState } from 'react'
import { Header, Wordmark } from './components/Header'
import { Hero } from './components/Hero'
import { SearchBox } from './components/SearchBox'
import { Collection } from './components/Collection'
import { ClipDialog } from './components/ClipDialog'
import { featured, localMatches, picks } from './library/catalog'
import { home, useRoute } from './library/route'
import { useMotion } from './library/useMotion'
import { useSaved } from './library/useSaved'
import { useSearch } from './search/useSearch'
import { mergeClips } from './search/merge'
import type { Clip } from './search/types'

export function App() {
  const { route, navigate } = useRoute()
  const { motion, toggleMotion } = useMotion()
  const { saved, toggle } = useSaved()
  const [selected, setSelected] = useState<Clip | null>(null)
  const [toast, setToast] = useState({ message: '', sequence: 0 })
  const live = useSearch(route.query, route.source)
  const mode = route.view === 'saved' ? 'saved' : route.query ? 'search' : 'home'
  const local = localMatches(route.query).filter(c => route.source === 'all' || (route.source === 'commons' && c.source === 'Wikimedia Commons'))
  const items = mode === 'saved' ? saved : mode === 'home' ? picks : mergeClips(local, live.clips)
  const search = (q: string) => navigate({ ...home, query: q })
  function save(clip: Clip) {
    const message = toggle(clip)
    setToast(current => ({ message, sequence: current.sequence + 1 }))
  }
  useEffect(() => {
    document.title = (route.query || (route.view === 'saved' ? 'Saved loops' : 'The GIF index')) + ' · Loop Atlas'
    setSelected(null)
  }, [route])
  useEffect(() => {
    if (!toast.message) return
    const id = window.setTimeout(() => setToast(current => ({ ...current, message: '' })), 2400)
    return () => window.clearTimeout(id)
  }, [toast])

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header saved={mode === 'saved'} count={saved.length} motion={motion} onMotion={toggleMotion} onDiscover={() => navigate(home)} onSaved={() => navigate({ ...home, view: 'saved' })} />
    <main id="main" className="page-width">
      {mode === 'home' && <Hero motion={motion && !selected} onSearch={search} onFeature={() => setSelected(featured)} />}
      {mode === 'search' && <div className="search-heading"><div className="overline"><span className="mini-rule" /> The GIF index</div>
        <h1>Find your <em>next loop.</em></h1><SearchBox initial={route.query} onSearch={search} /></div>}
      <Collection mode={mode} query={route.query} source={route.source} items={items} motion={motion && !selected} saved={saved}
        loading={mode === 'search' && live.loading} failed={mode === 'search' ? live.failed : []} more={live.more}
        onSearch={search} onSource={source => navigate({ ...route, source })} onRetry={live.retry} onMore={live.loadMore}
        onOpen={setSelected} onSave={save} onHome={() => navigate(home)} />
    </main>
    <footer className="page-width"><a href="?" className="footer-brand" onClick={e => { e.preventDefault(); navigate(home) }}><Wordmark /></a><a className="repo-link" href="https://github.com/abu166/loop-atlas" target="_blank" rel="noreferrer">GitHub repository</a></footer>
    {selected && <ClipDialog key={selected.id} clip={selected} saved={saved.some(c => c.id === selected.id)} motion={motion} onClose={() => setSelected(null)} onSave={() => save(selected)} />}
    <div role="status" className={'toast' + (toast.message ? ' visible' : '')}>{toast.message}</div>
  </>
}
