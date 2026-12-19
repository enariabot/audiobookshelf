'use client'

import { getPlayableLibraryItemAction } from '@/app/actions/mediaActions'
import { useLibraryItemPagePlay } from '@/app/(main)/library/[library]/item/[item]/useLibraryItemPagePlay'
import MediaCardCover from '@/components/widgets/media-card/MediaCardCover'
import { useMediaContext } from '@/contexts/MediaContext'
import { useUser } from '@/contexts/UserContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { formatBookAuthorNames } from '@/lib/book'
import { getLibraryItemCoverSrc, getPlaceholderCoverUrl } from '@/lib/coverUtils'
import { formatDuration } from '@/lib/formatDuration'
import { usePlayerProgress } from '@/lib/player/playerProgressStore'
import { isBookLibraryItem, PlayerState, type BookLibraryItem } from '@/types/api'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { listeningPosition } from './listening'

function Position({ book, live, saved }: { book: BookLibraryItem; live: boolean; saved: number }) {
  const t = useTypeSafeTranslations()
  const { currentTime } = usePlayerProgress()
  const total = book.media.duration ?? 0
  const { chapter, percent, remaining } = listeningPosition(live ? currentTime : saved, total, book.media.chapters)
  if (!total) return null
  return (
    <div className="as-position">
      <div>
        <span dir="auto">{chapter || t('LabelDuration')}</span>
        <span>{live || saved ? t('LabelTimeRemaining', { 0: formatDuration(remaining, t, { showSeconds: remaining < 60 }) }) : formatDuration(total, t)}</span>
      </div>
      {(live || saved > 0) && (
        <div>
          <progress aria-label={t('LabelYourProgress')} value={percent} max={100} />
          <strong>{percent}%</strong>
        </div>
      )}
    </div>
  )
}

/** The home response is minified. Load tracks only for the featured work, and
 * delegate playback (including resumption and queue handling) to the item page. */
export default function Spotlight({ item }: { item: BookLibraryItem }) {
  const t = useTypeSafeTranslations()
  const { userMediaProgress } = useUser()
  const { isStreaming, playerLoadState } = useMediaContext()
  const [detail, setDetail] = useState<BookLibraryItem | null | undefined>(undefined)
  const { handlePlay, isItemPlaying, showPlayButton } = useLibraryItemPagePlay({ libraryItem: detail ?? item })
  const saved = userMediaProgress.getForBook(item)
  const live = isStreaming(item.id, null)
  const resume = live || (!!saved?.currentTime && !saved.isFinished && !saved.hideFromContinueListening)
  const href = `/library/${item.libraryId}/item/${item.id}`
  const title = item.media.metadata.title || t('ButtonDetailsAudioShelf')
  const author = item.media.metadata.authorName || formatBookAuthorNames(item.media)
  const cover = getLibraryItemCoverSrc(item, getPlaceholderCoverUrl())

  useEffect(() => {
    let active = true
    getPlayableLibraryItemAction(item.id)
      .then((result) => {
        if (active) setDetail(isBookLibraryItem(result) ? result : null)
      })
      .catch(() => {
        if (active) setDetail(null)
      })
    return () => {
      active = false
    }
  }, [item.id])

  return (
    <section className="as-spotlight" aria-labelledby="as-feature-title">
      {item.media.coverPath && <div aria-hidden className="as-wash" style={{ backgroundImage: `url("${cover}")` }} />}
      <Link className="as-cover" href={href} aria-label={title} tabIndex={-1}>
        <MediaCardCover
          libraryItem={item}
          coverAspect={1}
          placeholderUrl={getPlaceholderCoverUrl()}
          hasCover={!!item.media.coverPath}
          title={title}
          author={author}
          itemIsFinished={false}
          showProgressBar={false}
          userProgressPercent={0}
        />
      </Link>
      <div className="as-heading">
        <p className="as-kicker">
          <span className="material-symbols" aria-hidden>
            graphic_eq
          </span>
          {t(resume ? 'LabelContinueListening' : 'LabelDiscover')}
        </p>
        <h1 id="as-feature-title" dir="auto">
          <Link href={href}>{title}</Link>
        </h1>
        {author && <p dir="auto">{author}</p>}
      </div>
      <Position book={detail ?? item} live={live} saved={resume ? (saved?.currentTime ?? 0) : 0} />
      <div className="as-actions">
        {(showPlayButton || detail === undefined) && (
          <button type="button" className="as-play" onClick={handlePlay} disabled={!showPlayButton || playerLoadState === PlayerState.LOADING}>
            <span className="material-symbols fill" aria-hidden>
              {isItemPlaying ? 'pause' : 'play_arrow'}
            </span>
            {t(isItemPlaying ? 'ButtonPause' : resume ? 'ButtonResumeAudioShelf' : 'ButtonPlay')}
          </button>
        )}
        <Link href={href}>
          {t('ButtonDetailsAudioShelf')}
          <span className="material-symbols" aria-hidden>
            chevron_right
          </span>
        </Link>
      </div>
    </section>
  )
}
