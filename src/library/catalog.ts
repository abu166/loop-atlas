import archive from '../../public/archive/credits.json'
import type { Clip } from '../search/types'

const studioPage = 'https://github.com/abu166/loop-atlas/tree/main/public/art'
const studies = [
  ['knot', 'Knot Theory', 'abstract sculpture lime green kinetic art geometry 3d pattern'],
  ['side-quest', 'Side Quest', 'cat cats animals pixel art cute happy kitten retro'],
  ['okay', 'Okay!', 'reaction reactions okay yes happy orange type typography'],
  ['tidal-signal', 'Tidal Signal', 'abstract waves blue ocean motion pattern'],
  ['after-hours', 'After Hours', 'sunset vaporwave pixel nature retro palm'],
  ['please-hold', 'Please Hold', 'retro computer loading waiting reaction reactions'],
  ['ring-pass', 'Ring Pass', 'saturn solar system space stars planet'],
]
const originals = studies.map(([id, title, tags]): Clip => ({
  id: 'studio:' + id, title, tags: tags.split(' '), source: 'Loop Atlas', sourceUrl: studioPage,
  url: './art/' + id + '.gif', preview: id === 'knot' ? './art/knot-preview.webp' : undefined, poster: './art/' + id + '.webp', credit: 'Loop Atlas Studio',
  width: id === 'knot' ? 640 : 432, height: id === 'knot' ? 360 : 300,
}))
const historical = archive.map((item): Clip => ({
  id: 'archive:' + item.id, title: item.title, tags: item.tags, source: 'Wikimedia Commons', sourceUrl: item.sourceUrl,
  originalUrl: item.originalUrl, credit: item.author, license: item.license, licenseUrl: item.licenseUrl, note: item.transformation,
  url: './archive/' + item.gif, poster: './archive/' + item.poster, width: item.width, height: item.height,
}))

export const featured = originals[0]
export const picks = [
  originals[1], historical[0], originals[2], historical[1], originals[3],
  originals[4], historical[2], originals[5], originals[6], featured,
]

export function localMatches(query: string) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return picks.filter(clip => {
    const text = [clip.title, ...(clip.tags ?? [])].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
}
