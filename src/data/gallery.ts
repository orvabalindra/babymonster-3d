/**
 * The Visual Archive. Titles are neutral slot names on purpose: add event names, dates,
 * places or photographers only when you have verified them.
 *
 * To use a photo, save it as the `src` file below. To add more, add an entry.
 */
export type CategoryId = 'concept' | 'performance' | 'behind-the-scenes' | 'editorial'

export interface Photo {
  /** Used in the address: #gallery/<id> */
  id: string
  title: string
  category: CategoryId
  /** Path under public/. */
  src: string
  description?: string
  /** Verified source or photographer credit. */
  credit?: { text: string; url?: string }
}

export const CATEGORIES: readonly { id: CategoryId; label: string; accent: string }[] = [
  { id: 'concept', label: 'Concept', accent: '#8b5cf6' },
  { id: 'performance', label: 'Performance', accent: '#c22a45' },
  { id: 'behind-the-scenes', label: 'Behind the Scenes', accent: '#647bff' },
  { id: 'editorial', label: 'Editorial', accent: '#b05ad6' },
]

const slot = (category: CategoryId, n: number): Photo => {
  const id = `${category}-0${n}`
  const label = CATEGORIES.find((c) => c.id === category)!.label
  return { id, title: `${label} 0${n}`, category, src: `images/gallery/${category}/${id}.webp` }
}

/* Mixed so that "All" alternates between categories. */
export const PHOTOS: readonly Photo[] = [1, 2, 3, 4].flatMap((n) => CATEGORIES.map((c) => slot(c.id, n)))

export const findPhoto = (id: string | null) => PHOTOS.find((p) => p.id === id)
export const categoryOf = (photo: Photo) => CATEGORIES.find((c) => c.id === photo.category)!
/** Shape of each placeholder, so the hall is not a row of identical boxes. */
export const placeholderAspect = (photo: Photo) => [3 / 4, 4 / 3, 1, 4 / 5][PHOTOS.indexOf(photo) % 4]
