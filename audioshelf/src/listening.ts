import { isPlayableBook } from '@/lib/book'
import { isBookLibraryItem, type BookLibraryItem, type Chapter, type PersonalizedShelf } from '@/types/api'

/** Preserve the server's access checks, hidden items and recency order. */
export function featuredBook(shelves: PersonalizedShelf[]): BookLibraryItem | undefined {
  for (const id of ['continue-listening', 'recently-added', 'discover']) {
    const shelf = shelves.find((row) => row.type === 'book' && row.id === id)
    for (const item of shelf?.entities ?? []) {
      if ('mediaType' in item && isBookLibraryItem(item) && isPlayableBook(item)) return item
    }
  }
}

export function listeningPosition(seconds: number, duration: number, chapters: Chapter[] = []) {
  const total = Number.isFinite(duration) ? Math.max(0, duration) : 0
  const time = Number.isFinite(seconds) ? Math.max(0, Math.min(total, seconds)) : 0
  return {
    percent: total ? Math.round((time / total) * 100) : 0,
    remaining: total - time,
    chapter: chapters.find(({ start, end }) => start <= time && time < end)?.title
  }
}
