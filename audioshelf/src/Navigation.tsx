'use client'

import { useLibrary } from '@/contexts/LibraryContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { filterEncode } from '@/lib/filterUtils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Brand name is invariant across locales.
const brand = 'AudioShelf'

export function Wordmark() {
  return (
    <span className="as-mark" aria-hidden>
      <svg viewBox="0 0 36 36" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round">
        <path d="M4 13v12m7-19v23m7-18v21m7-26v23m7-16v12" />
      </svg>
      <span>
        {brand.slice(0, 5)}
        <b>{brand.slice(5)}</b>
      </span>
    </span>
  )
}

export function BottomNav() {
  const { library } = useLibrary()
  const pathname = usePathname()
  const t = useTypeSafeTranslations()
  const pages = [
    ['', 'home', t('ButtonHome')],
    ['/items', 'local_library', t('ButtonLibrary')],
    ['/series', 'auto_stories', t('ButtonSeries')],
    ['/collections', 'collections_bookmark', t('ButtonCollections')]
  ]
  return (
    <nav className="as-bottom md:hidden" aria-label={t('ButtonLibrary')}>
      {pages.map(([path, icon, label]) => {
        const href = `/library/${library.id}${path}`
        return (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
            <span aria-hidden className="material-symbols">
              {icon}
            </span>
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

export function CatalogHeader() {
  const { filterBy, updateSetting } = useLibrary()
  const t = useTypeSafeTranslations()
  const options = [
    ['all', t('LabelAll')],
    ['not-started', t('LabelNotStarted')],
    ['in-progress', t('LabelInProgress')],
    ['finished', t('LabelFinished')]
  ]
  return (
    <div className="as-catalog">
      <h1>{t('ButtonLibrary')}</h1>
      <div role="group" aria-label={t('LabelProgress')}>
        {options.map(([value, label]) => {
          const filter = value === 'all' ? value : `progress.${filterEncode(value)}`
          return (
            <button type="button" key={value} aria-pressed={filterBy === filter} onClick={() => updateSetting('filterBy', filter)}>
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function HomeLinks() {
  const { library } = useLibrary()
  const t = useTypeSafeTranslations()
  const items = `/library/${library.id}/items`
  return (
    <nav className="as-shortcuts">
      <Link href={items}>
        {t('ButtonLibrary')}
        <span aria-hidden className="material-symbols">
          arrow_forward
        </span>
      </Link>
      <Link href={`${items}?filter=progress.${filterEncode('not-started')}`}>{t('LabelNotStarted')}</Link>
      <Link href={`/library/${library.id}/collections`}>{t('ButtonCollections')}</Link>
    </nav>
  )
}
