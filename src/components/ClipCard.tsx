import { useState } from 'react'
import { Bookmark, Check } from 'lucide-react'
import { ClipImage } from './ClipImage'
import { mediaFormat, type Clip } from '../search/types'

interface Props { clip: Clip; saved: boolean; motion: boolean; onOpen: () => void; onSave: () => void }
export function ClipCard({ clip, saved, motion, onOpen, onSave }: Props) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const source = clip.source === 'Loop Atlas' ? 'Loop Atlas Studio' : clip.source
  return <article className="clip-card" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    <button className="card-open" onClick={onOpen} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} aria-label={'Open ' + clip.title}>
      <span className="card-image"><ClipImage clip={clip} play={motion && (hover || focus)} />
        <span className="format-tag">{mediaFormat(clip.url)}</span>
      </span>
      <span className="card-caption"><b>{clip.title}</b><small>{source}</small></span>
    </button>
    <button className={'save-card' + (saved ? ' is-saved' : '')} aria-pressed={saved} aria-label={(saved ? 'Unsave ' : 'Save ') + clip.title} onClick={onSave}>{saved ? <Check size={16} /> : <Bookmark size={16} />}</button>
  </article>
}
