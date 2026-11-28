import { useEffect, useState } from 'react'
const key = 'loop-atlas:motion'
function readMotion() {
  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) return stored === 'on'
  } catch { /* Respect the system setting when storage is unavailable. */ }
  return !matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useMotion() {
  const [motion, setMotion] = useState(readMotion)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotion(readMotion())
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  function toggleMotion() {
    setMotion(!motion)
    try { localStorage.setItem(key, motion ? 'off' : 'on') } catch { /* Session preference still applies. */ }
  }
  return { motion, toggleMotion }
}
