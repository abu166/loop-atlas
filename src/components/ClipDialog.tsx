import { useEffect, useRef, useState } from 'react'
import { Bookmark, Check, Copy, Download, ExternalLink, Link2, Pause, Play, X } from 'lucide-react'
import { absoluteMediaUrl, downloadMedia } from '../library/mediaActions'
import { ClipImage } from './ClipImage'
import { mediaFormat, type Clip } from '../search/types'

interface Props { clip: Clip; saved: boolean; motion: boolean; onSave: () => void; onClose: () => void }
export function ClipDialog({ clip, saved, motion, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const download = useRef<AbortController | null>(null)
  const [playing, setPlaying] = useState(motion)
  const [message, setMessage] = useState('')
  const [copyFallback, setCopyFallback] = useState(false)
  const [downloading, setDownloading] = useState(false)
  useEffect(() => {
    const element = dialog.current!
    const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    element.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { download.current?.abort(); element.close(); document.body.style.overflow = overflow; if (returnFocus?.isConnected) returnFocus.focus() }
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(absoluteMediaUrl(clip))
      setMessage('Media link copied.')
    } catch { setCopyFallback(true); setMessage('Select the link to copy it.') }
  }
  async function saveFile() {
    const controller = new AbortController()
    download.current = controller
    setDownloading(true)
    setMessage('')
    try { await downloadMedia(clip, controller.signal); setMessage('Download started.') }
    catch { if (!controller.signal.aborted) setMessage('Download unavailable here. Open the original to save the file.') }
    finally { if (!controller.signal.aborted) setDownloading(false) }
  }
  return <dialog className="clip-dialog" aria-labelledby="clip-title" ref={dialog}
    onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === dialog.current) {
      const box = dialog.current.getBoundingClientRect()
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) onClose()
    } }}>
    <div className="dialog-head"><span className="overline"><span className="mini-rule" /> Loop viewer</span><button className="icon-button close" autoFocus aria-label="Close viewer" onClick={onClose}><X size={20} /></button></div>
    <div className="dialog-art"><ClipImage clip={clip} play={playing} full />
      <button className="play-control" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause preview' : 'Play preview'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
    </div>
    <div className="dialog-body">
      <div className="detail-meta">{mediaFormat(clip.url)} {clip.width > 0 && clip.height > 0 && <span> / {clip.width} × {clip.height}</span>}</div>
      <h2 id="clip-title">{clip.title}</h2>
      <p className="byline">{clip.source === 'Loop Atlas' ? 'Studio original' : clip.source}{clip.credit && ' · ' + clip.credit}</p>
      <div className="detail-actions">
        <button className="action primary" onClick={copy}><Copy size={16} />Copy link</button>
        <button className="action" onClick={saveFile} disabled={downloading}><Download size={16} />{downloading ? 'Downloading…' : 'Download'}</button>
        <button className="action" onClick={onSave} aria-pressed={saved}>{saved ? <Check size={16} /> : <Bookmark size={16} />}{saved ? 'Saved' : 'Save'}</button>
      </div>
      <p role="status" className="dialog-status">{message}</p>
      {copyFallback && <input className="manual-copy" readOnly aria-label="Media link" value={absoluteMediaUrl(clip)} onFocus={e => e.target.select()} autoFocus />}
      <div className="source-line"><a href={clip.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} />Source &amp; credits</a><a href={clip.originalUrl ?? clip.url} target="_blank" rel="noreferrer"><Link2 size={14} />Open original</a>
        {clip.license && (clip.licenseUrl ? <a href={clip.licenseUrl} target="_blank" rel="noreferrer">{clip.license}</a> : <span>{clip.license}</span>)}</div>
      {clip.note && <p className="credit-note">{clip.note}</p>}
    </div>
  </dialog>
}
