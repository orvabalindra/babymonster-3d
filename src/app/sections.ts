export type SectionId = 'home' | 'members' | 'discography' | 'gallery'

export interface SectionInfo {
  id: SectionId
  label: string
  heading: string
  /** Position of this environment along the camera's Z axis. */
  z: number
}

export const SECTIONS: readonly SectionInfo[] = [
  { id: 'home', label: 'Home', heading: 'Enter the Dimension', z: 0 },
  { id: 'members', label: 'Members', heading: 'Meet the Seven', z: -40 },
  { id: 'discography', label: 'Discography', heading: 'Sound Archive', z: -80 },
  { id: 'gallery', label: 'Gallery', heading: 'Visual Archive', z: -120 },
]

export const getSection = (id: SectionId) => SECTIONS.find((s) => s.id === id)!
