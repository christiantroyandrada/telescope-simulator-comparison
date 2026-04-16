import type { Telescope, CelestialObject, SeeingCondition, OpticsResult, OpticalDesign } from '../types'
import { isDSOVisible } from '../composables/useOptics'
import { drawStars } from './stars'
import { getTexture } from './textures'
import {
  applySeeing, clearSeeing, birdJonesBlur,
  drawDiffractionSpikes, drawBirdJonesArtifacts,
  drawBirdJonesContrastLoss, drawBirdJonesGhost,
  drawChromaticAberration, drawVignette, drawEyepieceBorder
} from './effects'
/**
 * Image orientation per telescope optical design.
 *
 * Real telescopes flip/rotate the image depending on their optical path:
 *  - Newtonian reflectors (2 mirrors, no diagonal): 180° rotation (upside-down)
 *  - Bird-Jones: same optical path as Newtonian — upside-down
 *  - Refractors with star diagonal: right-side up but mirror-reversed left-to-right
 *  - Cassegrain/Mak/SCT with star diagonal: right-side up but mirror-reversed left-to-right
 */
function applyOrientationTransform(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, design: OpticalDesign
) {
  switch (design) {
    case 'newtonian-parabolic':
    case 'newtonian-spherical':
    case 'bird-jones':
      // Upside-down: rotate 180° around center
      ctx.translate(cx, cy)
      ctx.rotate(Math.PI)
      ctx.translate(-cx, -cy)
      break
    case 'achromatic-refractor':
    case 'ed-refractor':
    case 'mak-cas':
    case 'sct':
      // Star diagonal: mirror left-to-right (correct vertical, flipped horizontal)
      ctx.translate(cx, cy)
      ctx.scale(-1, 1)
      ctx.translate(-cx, -cy)
      break
  }
}


export function renderEyepiece(
  canvas: HTMLCanvasElement,
  scope: Telescope,
  obj: CelestialObject,
  optics: OpticsResult,
  seeing: SeeingCondition
) {
  const ctx = canvas.getContext('2d')!
  const SZ = canvas.width
  const CX = SZ / 2
  const CY = SZ / 2
  const R = CX - 1

  ctx.clearRect(0, 0, SZ, SZ)
  ctx.save()
  ctx.beginPath()
  ctx.arc(CX, CY, R, 0, Math.PI * 2)
  ctx.clip()

  // Sky background
  if (scope.isBirdJones) {
    const skyLift = Math.min(12, 3 + optics.magnification * 0.04)
    ctx.fillStyle = `rgb(${Math.round(skyLift * 0.3)}, ${Math.round(skyLift * 0.25)}, ${Math.round(10 + skyLift * 0.5)})`
  } else {
    ctx.fillStyle = '#00000a'
  }
  ctx.fillRect(0, 0, SZ, SZ)

  // Stars
  drawStars(ctx, SZ, CX, CY, R, scope.isBirdJones)

  // Bird-Jones contrast loss
  if (scope.isBirdJones) {
    drawBirdJonesContrastLoss(ctx, CX, CY, R, optics.magnification)
  }

  // Object radius on canvas
  const objectR = calcObjectRadius(obj, optics.magnification, SZ)

  // Apply seeing blur
  applySeeing(ctx, seeing)

  // Bird-Jones blur (scales with magnification)
  if (scope.isBirdJones) {
    const bjBlur = birdJonesBlur(optics.magnification)
    const currentFilter = ctx.filter === 'none' ? '' : ctx.filter
    ctx.filter = currentFilter ? `${currentFilter} blur(${bjBlur}px)` : `blur(${bjBlur}px)`
  }

  // Render the object
  renderObject(ctx, CX, CY, objectR, optics, obj, scope, seeing)

  clearSeeing(ctx)

  // Post-effects
  if (scope.design === 'newtonian-parabolic' || scope.design === 'newtonian-spherical') {
    drawDiffractionSpikes(ctx, CX, CY, objectR, optics.magnification, scope)
  }

  if (scope.isBirdJones) {
    drawBirdJonesGhost(ctx, CX, CY, objectR, optics.magnification)
    drawBirdJonesArtifacts(ctx, CX, CY, objectR, scope, optics.magnification)
  }

  if (optics.caFactor > 3 && (obj.category === 'planet' || obj.category === 'moon')) {
    drawChromaticAberration(ctx, CX, CY, objectR, optics.caFactor)
  }

  // Labels
  drawLabel(ctx, CX, CY, R, objectR, optics, seeing, obj, scope)

  // Vignette
  drawVignette(ctx, CX, CY, R)
  ctx.restore()

  // Border
  const color = scope.isBirdJones ? 'rgba(224,96,96,0.5)' :
    scope.design === 'ed-refractor' ? 'rgba(85,200,120,0.5)' :
    scope.design.includes('refractor') ? 'rgba(80,180,160,0.5)' :
    scope.design === 'mak-cas' ? 'rgba(220,160,50,0.5)' :
    scope.design === 'sct' ? 'rgba(180,130,230,0.5)' :
    'rgba(200,165,60,0.5)'
  drawEyepieceBorder(ctx, CX, CY, R, color)
}

function calcObjectRadius(
  obj: CelestialObject, mag: number, canvasSize: number
): number {
  const refMag = 167
  const refArcmin = 0.70
  const refPx = 26
  const refCanvas = 220
  const scaleFactor = (canvasSize / refCanvas) * refPx / (refMag * refArcmin)
  let r = obj.apparentSizeArcmin * mag * scaleFactor
  r = Math.max(3, Math.min(canvasSize * 0.45, r))
  return r
}

function renderObject(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, optics: OpticsResult, obj: CelestialObject,
  scope: Telescope, seeing: SeeingCondition
) {
  const tex = getTexture(obj.id)

  if (obj.category === 'dso') {
    // DSO: render texture with honest brightness reduction
    const { brightness, visible } = isDSOVisible(
      obj.surfaceBrightness, obj.magnitude,
      scope.aperture, optics.exitPupil
    )

    if (tex) {
      renderDSOTexture(ctx, cx, cy, r, tex, brightness, visible, scope.aperture, obj, scope.design)
    } else {
      // Fallback: dim ellipse
      renderDSOFallback(ctx, cx, cy, r, brightness, visible, obj)
    }
    return
  }

  // Solar system objects
  if (tex) {
    renderSolarSystemTexture(ctx, cx, cy, r, tex, obj, optics, seeing, scope)
  } else {
    // Fallback: colored disk
    renderFallbackDisk(ctx, cx, cy, r, obj)
  }
}

/**
 * Render a solar system object from its NASA texture.
 * The texture is drawn centered, scaled to fill the object radius,
 * then optical effects are applied on top.
 */
function renderSolarSystemTexture(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  tex: HTMLImageElement, obj: CelestialObject,
  optics: OpticsResult, _seeing: SeeingCondition, scope: Telescope
) {
  ctx.save()

  // Clip to circular disk for the object
  ctx.beginPath()
  if (obj.id === 'saturn') {
    // Saturn: use an elliptical clip that includes the rings
    ctx.ellipse(cx, cy, r * 1.1, r * 0.7, 0, 0, Math.PI * 2)
  } else {
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
  }
  ctx.clip()

  // Apply realistic image orientation for this telescope type
  applyOrientationTransform(ctx, cx, cy, scope.design)

  // Draw the texture centered and scaled
  const aspect = tex.width / tex.height
  let drawW: number, drawH: number

  if (obj.id === 'saturn') {
    // Saturn: wider aspect due to rings
    drawW = r * 2.2
    drawH = drawW / aspect
  } else if (obj.id === 'venus') {
    // Venus: show phase by offsetting slightly
    drawW = r * 2.2
    drawH = drawW / aspect
  } else {
    // Fill the disk
    drawW = r * 2
    drawH = r * 2
    if (aspect > 1) {
      drawH = drawW / aspect
    } else {
      drawW = drawH * aspect
    }
    // Ensure we fill the circle
    const scale = Math.max(r * 2 / drawW, r * 2 / drawH)
    drawW *= scale
    drawH *= scale
  }

  ctx.drawImage(tex, cx - drawW / 2, cy - drawH / 2, drawW, drawH)

  // For sun: add orange solar filter tint overlay
  if (obj.id === 'sun') {
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = 'rgba(255, 160, 50, 0.3)'
    ctx.fillRect(cx - drawW / 2, cy - drawH / 2, drawW, drawH)
    ctx.globalCompositeOperation = 'source-over'
  }

  // Moon: brighten slightly (it's overwhelmingly bright through a telescope)
  if (obj.id === 'moon' && optics.magnification < 50) {
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = 'rgba(255, 255, 240, 0.15)'
    ctx.fillRect(cx - drawW / 2, cy - drawH / 2, drawW, drawH)
    ctx.globalCompositeOperation = 'source-over'
  }

  ctx.restore()
}

/**
 * Render a DSO from its texture with HONEST brightness reduction.
 * Through small telescopes, DSOs are faint gray smudges, not colorful photos.
 * Larger apertures reveal more structure and faint color hints.
 */
function renderDSOTexture(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  tex: HTMLImageElement, brightness: number, visible: boolean,
  aperture: number, obj: CelestialObject, design: OpticalDesign
) {
  if (!visible) {
    // Not visible: just show a very faint hint
    ctx.save()
    ctx.globalAlpha = 0.04
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(80,80,90,1)'
    ctx.fill()
    ctx.restore()
    return
  }

  ctx.save()

  // Apply realistic image orientation for this telescope type
  applyOrientationTransform(ctx, cx, cy, design)

  // Draw texture
  const aspect = tex.width / tex.height
  let drawW = r * 2
  let drawH = r * 2

  // Handle non-square objects (M31 is very elongated)
  if (obj.apparentSizeMinor && obj.apparentSizeArcmin > 0) {
    const ratio = obj.apparentSizeMinor / obj.apparentSizeArcmin
    if (ratio < 0.7) {
      drawH = drawW * ratio
    }
  }

  // Adjust for texture aspect ratio
  const texAspect = aspect
  if (texAspect > 1.3) {
    drawH = drawW / texAspect
  } else if (texAspect < 0.7) {
    drawW = drawH * texAspect
  }

  // Brightness: 0-1 scale, determines opacity and desaturation
  // Small scopes: very dim, very gray
  // Large scopes: brighter, hints of color
  const opacity = Math.min(0.85, brightness * 0.9 + 0.05)

  // Desaturation: small apertures see gray, large see faint color
  // 60mm: fully gray, 200mm+: some color
  const saturation = Math.max(0, Math.min(0.6, (aperture - 80) / 250))

  // Apply desaturation via filter
  ctx.filter = `saturate(${saturation}) brightness(${0.4 + brightness * 0.5})`
  ctx.globalAlpha = opacity

  ctx.drawImage(tex, cx - drawW / 2, cy - drawH / 2, drawW, drawH)

  // Reset filter
  ctx.filter = 'none'
  ctx.globalAlpha = 1.0

  // Add a soft fade at the edges (DSOs don't have sharp boundaries)
  const fadeG = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.1)
  fadeG.addColorStop(0, 'transparent')
  fadeG.addColorStop(0.6, 'transparent')
  fadeG.addColorStop(1, 'rgba(0,0,10,0.95)')
  ctx.fillStyle = fadeG
  ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4)

  ctx.restore()
}

/** Fallback DSO rendering when texture hasn't loaded yet */
function renderDSOFallback(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  brightness: number, visible: boolean, _obj: CelestialObject
) {
  if (!visible) return
  ctx.save()
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  const a = Math.min(0.4, brightness * 0.35)
  g.addColorStop(0, `rgba(150,150,160,${a})`)
  g.addColorStop(0.5, `rgba(120,120,130,${a * 0.4})`)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Fallback colored disk when texture hasn't loaded */
function renderFallbackDisk(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  obj: CelestialObject
) {
  const colors: Record<string, string> = {
    jupiter: '#c4a46a',
    saturn: '#d4b87a',
    mars: '#c06030',
    venus: '#f0e8d0',
    moon: '#d8d4c8',
    sun: '#f0a030',
  }
  ctx.save()
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  g.addColorStop(0, colors[obj.id] || '#888')
  g.addColorStop(0.85, colors[obj.id] || '#888')
  g.addColorStop(1, 'rgba(0,0,0,0.5)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawLabel(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number,
  objectR: number, optics: OpticsResult, seeing: SeeingCondition,
  obj: CelestialObject, scope: Telescope
) {
  ctx.textAlign = 'center'
  const yPos = Math.min(cy + objectR + 24, cy + radius * 0.85)
  ctx.font = '500 9px "Be Vietnam Pro", system-ui, sans-serif'

  if (scope.isBirdJones) {
    ctx.fillStyle = 'rgba(224,96,96,0.8)'
    const msg = optics.magnification > 80
      ? 'Bird-Jones \u2014 very soft, washed out'
      : 'Bird-Jones \u2014 soft optics'
    ctx.fillText(msg, cx, yPos)
  } else if (optics.isOverMagnified) {
    ctx.fillStyle = 'rgba(210,90,90,0.75)'
    ctx.fillText('Over-magnified \u2014 dim & blurry', cx, yPos)
  } else if (seeing === 'poor' && optics.magnification > 100) {
    ctx.fillStyle = 'rgba(210,90,90,0.75)'
    ctx.fillText('Poor seeing \u2014 blurry', cx, yPos)
  } else if (obj.id === 'saturn' && optics.magnification >= 100 && seeing !== 'poor') {
    ctx.fillStyle = 'rgba(220,175,60,0.8)'
    ctx.fillText('Cassini Division visible', cx, yPos)
  } else if (obj.category === 'dso') {
    const fovArcmin = optics.trueFOV * 60
    if (obj.apparentSizeArcmin > fovArcmin * 0.8) {
      ctx.fillStyle = 'rgba(100,170,220,0.7)'
      ctx.fillText('Object exceeds FOV', cx, yPos)
    }
  }

  // Orientation indicator
  drawOrientationLabel(ctx, cx, cy, radius, scope.design)
}

/** Draw a subtle orientation indicator at the top of the eyepiece */
function drawOrientationLabel(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number,
  design: OpticalDesign
) {
  let label = ''
  switch (design) {
    case 'newtonian-parabolic':
    case 'newtonian-spherical':
    case 'bird-jones':
      label = '↑ Inverted (180°)'
      break
    case 'achromatic-refractor':
    case 'ed-refractor':
    case 'mak-cas':
    case 'sct':
      label = '↔ Mirror-reversed'
      break
  }
  if (!label) return

  ctx.save()
  ctx.textAlign = 'center'
  ctx.font = '400 7.5px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160,155,140,0.45)'
  ctx.fillText(label, cx, cy - radius + 13)
  ctx.restore()
}

