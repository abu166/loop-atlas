import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'

export function SearchBox({ initial = '', onSearch }: { initial?: string; onSearch: (query: string) => void }) {
  const [value, setValue] = useState(initial)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => setValue(initial), [initial])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) return
      e.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return <form className="search-box" role="search" onSubmit={e => {
    e.preventDefault()
    if (value.trim()) { onSearch(value.trim()); input.current?.blur() } else input.current?.focus()
  }}>
    <Search size={21} aria-hidden="true" />
    <input ref={input} type="search" value={value} onChange={e => setValue(e.target.value)} aria-label="Search GIFs" placeholder="Search for a GIF..." maxLength={250} />
    {value && <button type="button" className="clear-search icon-button" onClick={() => { setValue(''); input.current?.focus() }} aria-label="Clear search"><X size={15} /></button>}
    <button className="submit-search">Search</button>
  </form>
}
