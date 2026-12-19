import { featuredBook, listeningPosition } from '@/audioshelf/listening'
import type { LibraryItem, PersonalizedShelf } from '@/types/api'

describe('AudioShelf listening view', () => {
  const book = { id: 'one', mediaType: 'book', media: { numTracks: 1, metadata: { authorName: 'Writer' } } } as LibraryItem
  const recent = { id: 'recently-added', type: 'book', entities: [book] } as PersonalizedShelf

  it('prefers the listening shelf regardless of display order, skipping missing and invalid files', () => {
    const current = { ...book, id: 'two' }
    expect(
      featuredBook([recent, { ...recent, id: 'continue-listening', entities: [{ ...book, isMissing: true }, { ...book, isInvalid: true }, current] }])
    ).to.equal(current)
  })

  it('falls back to playable additions and ignores empty, ebook-only and podcast shelves', () => {
    expect(featuredBook([])).to.equal(undefined)
    expect(featuredBook([{ ...recent, type: 'episode' }])).to.equal(undefined)
    expect(featuredBook([{ ...recent, entities: [{ ...book, media: { ...book.media, numTracks: 0 } }] }])).to.equal(undefined)
    expect(featuredBook([recent])).to.equal(book)
  })

  it('uses the following chapter at the exact boundary', () => {
    const chapters = [
      { id: 1, start: 0, end: 30, title: 'A' },
      { id: 2, start: 30, end: 100, title: 'B' }
    ]
    expect(listeningPosition(30, 100, chapters)).to.deep.equal({ percent: 30, remaining: 70, chapter: 'B' })
  })

  it('clamps stale or missing progress without inventing a chapter', () => {
    expect(listeningPosition(150, 100)).to.deep.equal({ percent: 100, remaining: 0, chapter: undefined })
    expect(listeningPosition(-1, 100).percent).to.equal(0)
    expect(listeningPosition(1, NaN).percent).to.equal(0)
  })
})
