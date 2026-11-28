import test from 'node:test'
import assert from 'node:assert/strict'
import { readGifSnap } from '../src/search/gifsnap.ts'
import { readCommons } from '../src/search/commons.ts'
import { readGifCities } from '../src/search/gifcities.ts'
import { mergeClips } from '../src/search/merge.ts'

const original = 'https://example.com/full.gif'
const still = 'https://example.com/still.webp'
const small = 'https://example.com/small.gif'
const page = (data: unknown[]) => ({ data, pagination: { has_next: true, next_page: 2 } })

test('keeps the original separate from a still and a playable picker thumbnail', () => {
  const result = readGifSnap(page([{ id: '42', title: 'Wave', url: original, preview_url: still,
    animated_preview: { url: small, animated: true, mime_type: 'image/gif' } }]))
  assert.equal(result.next, 2)
  assert.equal(result.clips[0].url, original)
  assert.equal(result.clips[0].poster, still)
  assert.equal(result.clips[0].preview, small)
  assert.equal(result.clips[0].sourceUrl, 'https://gifsnap.com/gif/42')
})

test('drops unusable media and ignores video previews in an image renderer', () => {
  const { clips } = readGifSnap(page([{ id: 'x', url: 'javascript:void(0)' }, { id: 'y', url: original,
    animated_preview: {url: small, animated: true, mime_type: 'video/mp4'} }]))
  assert.equal(clips.length, 1)
  assert.equal(clips[0].preview, undefined)
})

test('filters stationary Commons files but preserves the upstream pagination cursor', () => {
  const image = { url: original, descriptionurl: 'https://example.com/source', mime: 'image/gif', width: 100, height: 80 }
  const items = [{ pageid: 1, title: 'File:Still.gif', imageinfo: [image] },
    { pageid: 2, title: 'File:Moving_ball.gif', imageinfo: [{ ...image, metadata: [{name:'frameCount', value: 5}],
      extmetadata: { Artist: { value: '<a href="/wiki/Test">A &amp; B</a>' }, LicenseShortName: { value: 'Public domain' } } }] }]
  const result = readCommons({ query: { pages: items }, continue: { gsroffset: 18 } })
  assert.equal(result.next, 18)
  assert.equal(result.clips.length, 1)
  assert.equal(result.clips[0].title, 'Moving ball')
  assert.equal(result.clips[0].license, 'Public domain')
  assert.equal(result.clips[0].credit, 'A & B')
})

test('distinguishes an empty response from an upstream error', () => {
  assert.deepEqual(readCommons({ batchcomplete: true }), { clips: [], next: null })
  assert.throws(() => readCommons({ error: { code: 'ratelimited' } }))
  assert.throws(() => readGifSnap({}))
  assert.throws(() => readGifCities({ detail: 'timeout' }))
})

test('resolves vintage artwork by archive checksum and preserves its original page', () => {
  const checksum = 'CRA4D6ZP4QQYWEUUE2KV4J62YBYANAEN'
  const clips = readGifCities([{checksum, gif:'2009/http://geocities.com/example/Back_rocket.gif', page:'https://web.archive.org/web/2009/example'}])
  assert.equal(clips[0].title, 'Back rocket')
  assert.equal(clips[0].url, 'https://blob.gifcities.org/gifcities/' + checksum + '.gif')
  assert.equal(clips[0].sourceUrl, 'https://web.archive.org/web/2009/example')
})

test('deduplicates repeated IDs and matching URLs across pages', () => {
  const [clip] = readGifSnap(page([{ id: 'one', url: original }])).clips
  assert.deepEqual(mergeClips([clip], [{ ...clip, url: still }, { ...clip, id: 'other' }]), [clip])
})
