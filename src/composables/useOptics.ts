import type { Telescope, Eyepiece, OpticsResult, SeeingCondition } from '../types'

export function calcOptics(scope: Telescope, ep: Eyepiece, barlow: number = 1): OpticsResult {
  const effectiveEpFL = ep.focalLength / barlow
  const mag = scope.focalLength / effectiveEpFL
  const trueFOV = ep.afov / mag
  const exitPupil = scope.aperture / mag
  const dawesLimit = 116 / scope.aperture
  const limitingMag = 2.7 + 5 * Math.log10(scope.aperture)
  const minUsefulMag = scope.aperture / 7
  const maxUsefulMag = scope.isBirdJones ? scope.aperture * 0.8 : scope.aperture * 2
  const contrastFactor = Math.pow(1 - scope.obstruction * scope.obstruction, 2)
  let caFactor = 0
  if (scope.design === 'achromatic-refractor') {
    caFactor = scope.aperture / (2.5 * scope.focalRatio)
  }
  return {
    magnification: Math.round(mag),
    trueFOV: Math.round(trueFOV * 100) / 100,
    exitPupil: Math.round(exitPupil * 10) / 10,
    dawesLimit: Math.round(dawesLimit * 10) / 10,
    limitingMag: Math.round(limitingMag * 10) / 10,
    minUsefulMag: Math.round(minUsefulMag),
    maxUsefulMag: Math.round(maxUsefulMag),
    isOverMagnified: mag > maxUsefulMag,
    contrastFactor,
    caFactor,
  }
}

export function seeingBlur(seeing: SeeingCondition): number {
  switch (seeing) {
    case 'poor': return 3.0
    case 'average': return 1.2
    case 'good': return 0
  }
}

export function isDSOVisible(
  surfaceBrightness: number | undefined,
  magnitude: number,
  aperture: number,
  exitPupil: number
): { visible: boolean; brightness: number } {
  const limitMag = 2.7 + 5 * Math.log10(aperture)
  if (!surfaceBrightness) {
    return { visible: magnitude < limitMag, brightness: Math.max(0, Math.min(1, (limitMag - magnitude) / 8)) }
  }
  const ep = Math.min(exitPupil, 7)
  const sbLoss = ep < 7 ? 5 * Math.log10(7 / ep) : 0
  const effectiveSB = surfaceBrightness + sbLoss
  const skyBG = 21.5
  const visible = effectiveSB < skyBG + 1.5
  const brightness = Math.max(0, Math.min(1, (skyBG + 2 - effectiveSB) / 4))
  return { visible, brightness }
}
