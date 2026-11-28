import { Aperture, Maximize2, Plus } from 'lucide-react'
import { SearchBox } from './SearchBox'
import { featured } from '../library/catalog'

export function Hero({ motion, onSearch, onFeature }: { motion: boolean; onSearch: (q: string) => void; onFeature: () => void }) {
  return <section className="hero">
    <div className="hero-copy">
      <div className="overline"><span className="mini-rule" /> The GIF index</div>
      <h1>Find your<br /><em>next loop.</em></h1>
      <p>Reactions, archive finds, and original motion studies.<br className="desktop-break" /> Find a GIF that says it for you.</p>
      <SearchBox onSearch={onSearch} />
      <div className="suggestions"><span>Try</span>{['happy dance', 'cats', 'space'].map(term => <button key={term} onClick={() => onSearch(term)}>{term}</button>)}</div>
    </div>
    <button className="feature" onClick={onFeature} aria-label="View featured loop, Knot Theory">
      <img src={motion ? featured.preview : featured.poster} alt="" width="640" height="360" />
      <span className="feature-grid" />
      <span className="feature-top"><span><Aperture size={14} /> Featured loop</span><Maximize2 size={15} /></span>
      <span className="register reg-left"><Plus size={14} /></span><span className="register reg-right"><Plus size={14} /></span>
      <span className="feature-bottom"><span><b>Knot Theory</b><small>Loop Atlas Studio</small></span><span className="feature-format">GIF</span></span>
    </button>
  </section>
}
