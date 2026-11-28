import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeSaved } from '../src/library/saved.ts'

const clip = { id: 'studio:knot', title: 'Knot Theory', source: 'Loop Atlas', url: './art/knot.gif',
  poster: './art/knot.webp', sourceUrl: 'https://github.com/abu166/loop-atlas', width: 640, height: 360 }

test('recovers usable saved entries from a partly damaged collection', () => {
  assert.deepEqual(decodeSaved(JSON.stringify([null, clip, { ...clip, url: 'javascript:bad' }, { ...clip, credit: {} }])), [clip])
})
test('rejects media paths outside the collection and unsafe source links', () => {
  assert.deepEqual(decodeSaved(JSON.stringify([{ ...clip, url: './../file' }, { ...clip, sourceUrl: 'data:text/plain,link' }])), [])
})
test('opens an empty collection for missing or malformed storage', () => {
  for (const raw of [null, '', '{bad', '{}']) assert.deepEqual(decodeSaved(raw), [])
})
