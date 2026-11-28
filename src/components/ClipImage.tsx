import { useEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'
import type { Clip } from '../search/types'

// Some archives only return animated URLs. Draw a still without reading pixels
// so pausing works even when a remote image doesn't grant canvas CORS access.
function FirstFrame({ src, fallback }: { src: string; fallback: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const image = new Image()
    image.onload = () => {
      if (!image.naturalWidth) return fallback()
      const scale = Math.min(1, 740 / Math.max(image.naturalWidth, image.naturalHeight))
      element.width = Math.max(1, Math.round(image.naturalWidth * scale))
      element.height = Math.max(1, Math.round(image.naturalHeight * scale))
      element.getContext('2d')?.drawImage(image, 0, 0, element.width, element.height)
    }
    image.onerror = fallback
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { image.src = src; observer.disconnect() }
    }, { rootMargin: '160px' })
    observer.observe(element)
    return () => { observer.disconnect(); image.onload = null; image.onerror = null }
  }, [src])
  return <canvas ref={canvas} aria-hidden="true" />
}

export function ClipImage({ clip, play, full = false }: { clip: Clip; play: boolean; full?: boolean }) {
  const [broken, setBroken] = useState<string[]>([])
  const candidates = play ? [full ? clip.url : clip.preview, clip.url, clip.poster] : [clip.poster, clip.preview, clip.url]
  const src = candidates.find((u): u is string => typeof u === 'string' && !broken.includes(u))
  if (!src) return <span className="preview-unavailable"><ImageOff size={22} />Preview unavailable</span>
  const fail = () => setBroken(current => current.includes(src) ? current : [...current, src])
  if (!play && (src !== clip.poster || clip.source === 'GifSnap')) {
    return <FirstFrame key={src} src={src} fallback={fail} />
  }
  return <img src={src} alt="" loading={full ? 'eager' : 'lazy'} onError={fail} />
}
