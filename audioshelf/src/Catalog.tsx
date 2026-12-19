'use client'

import { useLibrary } from '@/contexts/LibraryContext'
import type { EntityType } from '@/types/api'
import { CatalogHeader } from './Navigation'

export default function Catalog({ entityType, children }: { entityType: EntityType; children: React.ReactNode }) {
  const { library } = useLibrary()
  const showHeader = library.mediaType === 'book' && entityType === 'items'
  return (
    <div className="flex h-full w-full flex-col">
      {showHeader && <CatalogHeader />}
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}
