import { useEffect, useState } from 'react'
import { decodeSaved, savedKey } from './saved'
import type { Clip } from '../search/types'

function readSaved() {
  try { return decodeSaved(localStorage.getItem(savedKey)) } catch { return [] }
}

export function useSaved() {
  const [saved, setSaved] = useState<Clip[]>(readSaved)
  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.key === savedKey || event.key === null) setSaved(readSaved())
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  function toggle(clip: Clip) {
    try {
      const current = decodeSaved(localStorage.getItem(savedKey))
      const removing = current.some(x => x.id === clip.id)
      const next = removing ? current.filter(x => x.id !== clip.id) : [clip, ...current]
      localStorage.setItem(savedKey, JSON.stringify(next))
      setSaved(next)
      return removing ? 'Removed from saved loops' : 'Added to saved loops'
    } catch { return 'Couldn’t save this change in your browser.' }
  }
  return { saved, toggle }
}
