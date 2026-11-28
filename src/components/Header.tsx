import { Bookmark, Compass, Pause, Play } from 'lucide-react'

export function Wordmark() {
  return <span className="wordmark"><img src="./mark.svg" alt="" width="39" height="39" />Loop Atlas</span>
}

interface Props {
  saved: boolean; count: number; motion: boolean
  onDiscover: () => void; onSaved: () => void; onMotion: () => void
}
export function Header({ saved, count, motion, onDiscover, onSaved, onMotion }: Props) {
  return <header className="masthead"><div className="page-width header-inner">
    <a className="brand" href="?" onClick={e => { e.preventDefault(); onDiscover() }} aria-label="Loop Atlas home"><Wordmark /></a>
    <nav aria-label="Main navigation">
      <a className={'nav-item ' + (!saved ? 'current' : '')} aria-current={!saved ? 'page' : undefined} href="?" onClick={e => { e.preventDefault(); onDiscover() }}><Compass size={17} />Discover</a>
      <a className={'nav-item ' + (saved ? 'current' : '')} aria-current={saved ? 'page' : undefined} href="?view=saved" onClick={e => { e.preventDefault(); onSaved() }}><Bookmark size={16} />Saved <span className="count">{count}</span></a>
    </nav>
    <button className="motion-control" onClick={onMotion} aria-label={motion ? 'Pause motion' : 'Enable motion'} title={motion ? 'Pause motion' : 'Enable motion'}>{motion ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}<span>Motion {motion ? 'on' : 'off'}</span></button>
  </div></header>
}
