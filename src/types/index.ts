export type OpticalDesign =
  | 'achromatic-refractor'
  | 'ed-refractor'
  | 'newtonian-parabolic'
  | 'newtonian-spherical'
  | 'mak-cas'
  | 'sct'
  | 'bird-jones'

export type TelescopeSource = 'Cutting Edge' | 'AstroPH' | 'SvBony'
export type TelescopeTier = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Telescope {
  id: string
  name: string
  brand: string
  source: TelescopeSource
  tier: TelescopeTier
  aperture: number
  focalLength: number
  focalRatio: number
  design: OpticalDesign
  obstruction: number
  isBirdJones: boolean
  pricePHP: number | null
  quality: number
  notes: string
}

export type ObjectCategory = 'planet' | 'moon' | 'sun' | 'dso'
export type DSOType = 'emission-nebula' | 'planetary-nebula' | 'spiral-galaxy' | 'globular-cluster' | 'open-cluster' | 'supernova-remnant'

export interface CelestialObject {
  id: string
  name: string
  shortName: string
  category: ObjectCategory
  dsoType?: DSOType
  apparentSizeArcmin: number
  apparentSizeMinor?: number
  magnitude: number
  surfaceBrightness?: number
  description: string
}

export interface Eyepiece {
  id: string
  label: string
  focalLength: number
  afov: number
}

export type SeeingCondition = 'poor' | 'average' | 'good'

export interface OpticsResult {
  magnification: number
  trueFOV: number
  exitPupil: number
  dawesLimit: number
  limitingMag: number
  minUsefulMag: number
  maxUsefulMag: number
  isOverMagnified: boolean
  contrastFactor: number
  caFactor: number
}
