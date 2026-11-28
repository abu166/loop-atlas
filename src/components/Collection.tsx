import { useState } from 'react'
import { AudioWaveform, Bookmark, ChevronDown, Grid2X2, LoaderCircle, SearchX, Shuffle } from 'lucide-react'
import { ClipCard } from './ClipCard'
import type { Clip, SourceFilter } from '../search/types'

export const topics = [
  { label: 'Reactions', term: 'happy reaction' }, { label: 'Animals', term: 'animals' },
  { label: 'Space', term: 'space' }, { label: 'Retro', term: 'retro' }, { label: 'Abstract', term: 'abstract' },
]
interface Props {
  mode: 'home' | 'search' | 'saved'; query: string; source: SourceFilter; items: Clip[]; saved: Clip[]; motion: boolean
  loading: boolean; more: boolean; failed: string[]
  onSearch: (query: string) => void; onSource: (source: SourceFilter) => void; onRetry: () => void; onMore: () => void
  onOpen: (clip: Clip) => void; onSave: (clip: Clip) => void; onHome: () => void
}

export function Collection(p: Props) {
  const [order, setOrder] = useState<string[] | null>(null)
  const curated = p.mode === 'home'
  const searching = p.mode === 'search'
  const items = curated && order ? [...p.items].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) : p.items
  function shuffle() {
    const deck = items.map(c => c.id)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    setOrder(deck)
  }
  const empty = !items.length && !p.loading
  return <section className={'collection ' + (curated ? 'curated' : '')} aria-label={curated ? 'On rotation' : searching ? 'Search results' : 'Saved loops'}>
    <div className="section-heading">
      <div className="heading-pair">{curated && <span className="section-icon"><AudioWaveform size={24} strokeWidth={2.4} /></span>}
        {p.mode === 'saved' ? <h1>Saved loops</h1> : <h2>{curated ? 'On rotation' : 'Search results'}</h2>}
        {items.length > 0 && <span className="result-count">{items.length} {items.length === 1 ? 'loop' : 'loops'}</span>}
      </div>
      {curated && <button className="shuffle" onClick={shuffle}><Shuffle size={16} />Shuffle<span className="wide-only"> picks</span></button>}
      {searching && <label className="source-select"><select aria-label="Filter by source" value={p.source} onChange={e => p.onSource(e.target.value as SourceFilter)}>
        <option value="all">All sources</option><option value="snap">GifSnap</option><option value="commons">Wikimedia Commons</option><option value="cities">GifCities</option>
      </select><ChevronDown size={15} /></label>}
    </div>
    {p.mode !== 'saved' && <div className="topic-list" aria-label="Browse topics">
      <button className={curated ? 'active' : ''} onClick={p.onHome}><Grid2X2 size={14} />Studio picks</button>
      {topics.map(topic => <button className={p.query === topic.term ? 'active' : ''} key={topic.term} onClick={() => p.onSearch(topic.term)}>{topic.label}</button>)}
    </div>}
    {p.mode === 'saved' && <p className="saved-explainer">Your bookmarked loops, stored in this browser.</p>}
    {p.failed.length > 0 && <p className="provider-status" role="status">Couldn’t reach {p.failed.join(' and ')}. <button onClick={p.onRetry}>Retry</button></p>}
    {items.length > 0 && <div className="clip-grid">{items.map(clip => <ClipCard key={clip.id} clip={clip} saved={p.saved.some(c => c.id === clip.id)} motion={p.motion} onOpen={() => p.onOpen(clip)} onSave={() => p.onSave(clip)} />)}</div>}
    {empty && <div className="empty-state">{p.mode === 'saved' ? <Bookmark size={32} /> : <SearchX size={32} />}
      <h3>{p.mode === 'saved' ? 'Your collection starts here.' : p.failed.length ? 'No loops available yet.' : 'No loops found.'}</h3>
      <p>{p.mode === 'saved' ? 'Bookmark a GIF and you’ll find it here.' : p.failed.length ? 'Retry the unavailable sources or try another search.' : 'Try a shorter phrase, a different spelling, or another source.'}</p>
      {p.mode === 'saved' && <button className="action primary" onClick={p.onHome}>Discover loops</button>}
    </div>}
    {searching && <div className="search-end">
      {p.loading && <span role="status" className="loading"><LoaderCircle size={16} />Searching catalogs…</span>}
      {p.more && !p.loading && <button className="action" onClick={p.onMore}>Load more loops</button>}
    </div>}
  </section>
}
