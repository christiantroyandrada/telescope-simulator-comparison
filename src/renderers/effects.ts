import type { Telescope, SeeingCondition } from '../types'
import { seeingBlur } from '../composables/useOptics'

export function applySeeing(ctx: CanvasRenderingContext2D, seeing: SeeingCondition) {
  const blur = seeingBlur(seeing)
  if (blur > 0) ctx.filter = `blur(${blur}px)`
}

export function clearSeeing(ctx: CanvasRenderingContext2D) {
  ctx.filter = 'none'
}

// --- Bird-Jones specific effects ---

/**
 * Bird-Jones scopes have a corrector lens at the focuser that introduces
 * wavefront error. The blur gets worse at higher magnification because
 * you're magnifying the aberrations. This returns the BJ blur in px.
 */
export function birdJonesBlur(mag: number): number {
  // At 50x: ~2px, at 100x: ~3px, at 200x: ~5px
  // This is ON TOP of any seeing blur
  return 1.5 + mag * 0.02
}

/**
 * Apply contrast reduction / sky fog for Bird-Jones.
 * The corrector lens scatters light, raising the background brightness
 * and washing out faint detail. Worse at higher mag.
 */
export function drawBirdJonesContrastLoss(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  mag: number
) {
  // Scattered light raises the sky background from black to dark gray
  // Worse at higher magnification (more scattered light per pixel)
  const fogOpacity = Math.min(0.18, 0.06 + mag * 0.0006)

  // Uniform fog layer across the field
  ctx.fillStyle = `rgba(40, 35, 50, ${fogOpacity})`
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  // Additional warm-tinted scattered light concentrated toward center
  // (light bouncing off the corrector lens back toward the focal plane)
  const scatter = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.9)
  scatter.addColorStop(0, `rgba(60, 50, 40, ${fogOpacity * 0.7})`)
  scatter.addColorStop(0.4, `rgba(50, 45, 40, ${fogOpacity * 0.4})`)
  scatter.addColorStop(1, 'transparent')
  ctx.fillStyle = scatter
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * Ghost reflections from the corrector lens.
 * Bright objects produce a faint out-of-focus ghost offset from center.
 * This is a real artifact users report with Bird-Jones scopes.
 */
export function drawBirdJonesGhost(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  objectRadius: number, mag: number
) {
  // Ghost is offset slightly from the object, dimmer version
  const ghostOffset = objectRadius * 0.4 + 3
  const ghostR = objectRadius * 0.8
  const ghostOpacity = Math.min(0.08, 0.03 + mag * 0.0003)

  const gx = cx + ghostOffset * 0.7
  const gy = cy - ghostOffset * 0.5

  const ghost = ctx.createRadialGradient(gx, gy, 0, gx, gy, ghostR)
  ghost.addColorStop(0, `rgba(180, 170, 150, ${ghostOpacity})`)
  ghost.addColorStop(0.5, `rgba(160, 150, 130, ${ghostOpacity * 0.4})`)
  ghost.addColorStop(1, 'transparent')
  ctx.fillStyle = ghost
  ctx.beginPath()
  ctx.arc(gx, gy, ghostR, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * Asymmetric haze / coma-like artifact around the main object.
 * Bird-Jones corrector introduces asymmetric aberrations — the image
 * isn't just blurry, it's lopsided. One side bleeds more than the other.
 */
export function drawBirdJonesArtifacts(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  radius: number, _scope: Telescope, mag: number
) {
  // Asymmetric halo — stronger on one side (corrector lens artifact)
  const haloSize = radius * 2.0 + mag * 0.15
  const asymOffset = radius * 0.3

  // Main scattered halo (shifted slightly — the asymmetry)
  const g1 = ctx.createRadialGradient(
    cx + asymOffset, cy - asymOffset * 0.5, radius * 0.3,
    cx, cy, haloSize
  )
  g1.addColorStop(0, 'rgba(200,180,140,0.14)')
  g1.addColorStop(0.3, 'rgba(180,165,130,0.08)')
  g1.addColorStop(0.6, 'rgba(160,150,120,0.03)')
  g1.addColorStop(1, 'transparent')
  ctx.fillStyle = g1
  ctx.beginPath()
  ctx.arc(cx, cy, haloSize, 0, Math.PI * 2)
  ctx.fill()

  // Secondary halo on opposite side (weaker)
  const g2 = ctx.createRadialGradient(
    cx - asymOffset * 0.6, cy + asymOffset * 0.3, radius * 0.2,
    cx, cy, haloSize * 0.7
  )
  g2.addColorStop(0, 'rgba(180,170,150,0.06)')
  g2.addColorStop(0.5, 'rgba(160,155,140,0.02)')
  g2.addColorStop(1, 'transparent')
  ctx.fillStyle = g2
  ctx.beginPath()
  ctx.arc(cx, cy, haloSize * 0.7, 0, Math.PI * 2)
  ctx.fill()

  // Faint light streak (internal reflection in the corrector tube)
  ctx.save()
  ctx.globalAlpha = 0.04
  ctx.strokeStyle = 'rgba(200,190,170,1)'
  ctx.lineWidth = radius * 0.15
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - haloSize * 0.6, cy + haloSize * 0.1)
  ctx.lineTo(cx + haloSize * 0.6, cy - haloSize * 0.1)
  ctx.stroke()
  ctx.globalAlpha = 1.0
  ctx.restore()
}

// --- Standard optical effects ---

export function drawDiffractionSpikes(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  objectRadius: number, mag: number, _scope: Telescope
) {
  const len = Math.max(objectRadius * 3, 30)
  const op = Math.min(0.3, mag / 800 + 0.08)
  const angles = [0, Math.PI / 2, Math.PI, Math.PI * 1.5]
  angles.forEach(angle => {
    const ex = cx + Math.cos(angle) * len
    const ey = cy + Math.sin(angle) * len
    const gr = ctx.createLinearGradient(cx, cy, ex, ey)
    gr.addColorStop(0, `rgba(255,255,200,${op})`)
    gr.addColorStop(0.6, `rgba(255,255,200,${op * 0.4})`)
    gr.addColorStop(1, 'transparent')
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(0, -1.0)
    ctx.lineTo(len, 0)
    ctx.lineTo(0, 1.0)
    ctx.closePath()
    ctx.fillStyle = gr
    ctx.fill()
    ctx.restore()
  })
}

export function drawChromaticAberration(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  radius: number, caFactor: number
) {
  if (caFactor < 3) return
  const offset = Math.min(3, caFactor / 5)
  ctx.globalCompositeOperation = 'screen'
  ctx.beginPath()
  ctx.arc(cx, cy, radius + offset, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(160,100,255,${Math.min(0.25, caFactor / 40)})`
  ctx.lineWidth = Math.max(1, offset)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}

export function drawVignette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const vig = ctx.createRadialGradient(cx, cy, r * 0.52, cx, cy, r)
  vig.addColorStop(0, 'transparent')
  vig.addColorStop(0.65, 'rgba(0,0,5,0.05)')
  vig.addColorStop(1, 'rgba(0,0,5,0.92)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, cx * 2, cy * 2)
}

export function drawEyepieceBorder(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string
) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.stroke()
}
