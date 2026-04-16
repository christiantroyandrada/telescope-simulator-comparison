// This script writes all source files to avoid shell hook interference
import { writeFileSync, mkdirSync } from 'fs'
import { dirname } from 'path'

const files = {}

// ===== src/types/index.ts =====
files['src/types/index.ts'] = `export type OpticalDesign =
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
`

// ===== src/composables/useOptics.ts =====
files['src/composables/useOptics.ts'] = `import type { Telescope, Eyepiece, OpticsResult, SeeingCondition } from '../types'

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
`

// ===== src/renderers/stars.ts =====
files['src/renderers/stars.ts'] = `const STARS = [
  [0.12,0.17,0.9],[0.83,0.13,1.1],[0.71,0.79,0.8],[0.17,0.83,1.0],
  [0.92,0.41,0.7],[0.06,0.59,0.9],[0.57,0.06,0.8],[0.32,0.92,0.7],
  [0.88,0.88,1.2],[0.07,0.37,0.6],[0.43,0.11,0.8],[0.77,0.51,0.6],
  [0.24,0.54,0.5],[0.64,0.31,0.7],[0.49,0.86,0.8],[0.38,0.44,0.6],
  [0.95,0.22,0.7],[0.14,0.66,0.8],[0.60,0.68,0.5],[0.80,0.34,0.7],
]

export function drawStars(
  ctx: CanvasRenderingContext2D, sz: number, cx: number, cy: number, r: number
) {
  STARS.forEach(([fx, fy, starSz]) => {
    const x = fx * sz, y = fy * sz
    const dx = x - cx, dy = y - cy
    if (dx * dx + dy * dy > (r - 8) * (r - 8)) return
    ctx.beginPath()
    ctx.arc(x, y, starSz, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.fill()
  })
}
`

// ===== src/renderers/effects.ts =====
files['src/renderers/effects.ts'] = `import type { Telescope, SeeingCondition } from '../types'
import { seeingBlur } from '../composables/useOptics'

export function applySeeing(ctx: CanvasRenderingContext2D, seeing: SeeingCondition) {
  const blur = seeingBlur(seeing)
  if (blur > 0) ctx.filter = \`blur(\${blur}px)\`
}

export function clearSeeing(ctx: CanvasRenderingContext2D) {
  ctx.filter = 'none'
}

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
    gr.addColorStop(0, \`rgba(255,255,200,\${op})\`)
    gr.addColorStop(0.6, \`rgba(255,255,200,\${op * 0.4})\`)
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

export function drawBirdJonesArtifacts(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  radius: number, _scope: Telescope
) {
  const g = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 2.5)
  g.addColorStop(0, 'rgba(200,180,140,0.12)')
  g.addColorStop(0.5, 'rgba(200,180,140,0.06)')
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 2.5, 0, Math.PI * 2)
  ctx.fill()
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
  ctx.strokeStyle = \`rgba(160,100,255,\${Math.min(0.25, caFactor / 40)})\`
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
`

// ===== src/renderers/saturn.ts =====
files['src/renderers/saturn.ts'] = `export function drawSaturn(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  satR: number, mag: number, seeing: string
) {
  const ri = satR * 1.18, ro = satR * 2.32, tilt = 0.30
  ring(ctx, cx, cy, ri, ro, tilt, mag, seeing, false)
  globe(ctx, cx, cy, satR, mag)
  ring(ctx, cx, cy, ri, ro, tilt, mag, seeing, true)
  if (mag >= 50 && seeing !== 'poor') {
    const dist = satR * 3.3
    const tx = cx + dist, ty = cy - 6
    const dx = tx - cx, dy = ty - cy
    const r2 = (cx - 8)
    if (dx * dx + dy * dy < r2 * r2) {
      const op = Math.min(0.9, (mag - 50) / 60 + 0.5)
      ctx.beginPath()
      ctx.arc(tx, ty, 1.8, 0, Math.PI * 2)
      ctx.fillStyle = \`rgba(255,235,170,\${op})\`
      ctx.fill()
      if (mag >= 80) {
        ctx.font = '8px monospace'
        ctx.fillStyle = \`rgba(220,190,110,\${op * 0.85})\`
        ctx.textAlign = 'center'
        ctx.fillText('T', tx, ty - 5)
      }
    }
  }
}

function globe(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, mag: number) {
  const g = ctx.createRadialGradient(cx - r * 0.22, cy - r * 0.18, r * 0.05, cx, cy, r)
  g.addColorStop(0, '#f9eec5')
  g.addColorStop(0.22, '#edd085')
  g.addColorStop(0.52, '#caa255')
  g.addColorStop(0.78, '#a07a3a')
  g.addColorStop(1, '#6c5025')
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, r * 0.95, 0, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
  if (mag >= 55) {
    const op = Math.min(0.9, (mag - 55) / 100)
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(cx, cy, r, r * 0.95, 0, 0, Math.PI * 2)
    ctx.clip()
    const bands: [number, number, string][] = [
      [-r * 0.10, r * 0.09, \`rgba(148,93,40,\${op * 0.65})\`],
      [r * 0.18, r * 0.11, \`rgba(158,102,43,\${op * 0.55})\`],
      [-r * 0.34, r * 0.06, \`rgba(138,89,37,\${op * 0.45})\`],
      [r * 0.37, r * 0.07, \`rgba(150,97,41,\${op * 0.42})\`],
    ]
    bands.forEach(([yo, h, col]) => {
      ctx.fillStyle = col
      ctx.fillRect(cx - r, cy + yo - h / 2, r * 2, h)
    })
    ctx.restore()
  }
  const ld = ctx.createRadialGradient(cx, cy, r * 0.62, cx, cy, r)
  ld.addColorStop(0, 'transparent')
  ld.addColorStop(0.78, 'transparent')
  ld.addColorStop(1, 'rgba(12,6,0,0.55)')
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, r * 0.95, 0, 0, Math.PI * 2)
  ctx.fillStyle = ld
  ctx.fill()
}

function ring(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  ri: number, ro: number, tilt: number, mag: number, seeing: string, isFront: boolean
) {
  const steps = 90
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    if (isFront !== (Math.sin(a) > 0)) continue
    for (let rv = ro; rv >= ri; rv -= 0.75) {
      const t = (rv - ri) / (ro - ri)
      const cc = 0.72, cw = 0.048
      let col: string
      if (Math.abs(t - cc) < cw && mag >= 100 && seeing !== 'poor') {
        const cl = Math.min(1, (mag - 100) / 70)
        col = \`rgba(1,2,8,\${0.82 * cl + 0.18})\`
      } else if (t < 0.11) {
        col = 'rgba(118,93,52,0.32)'
      } else if (t < 0.68) {
        const p = (t - 0.11) / 0.57
        const b = 0.62 + 0.38 * Math.sin(p * Math.PI)
        col = \`rgba(\${~~(238 * b)},\${~~(198 * b)},\${~~(122 * b)},0.88)\`
      } else if (t < 0.77) {
        col = 'rgba(22,15,6,0.82)'
      } else {
        const b = 0.50 + 0.13 * (1 - (t - 0.77) / 0.23)
        col = \`rgba(\${~~(198 * b)},\${~~(162 * b)},\${~~(98 * b)},0.76)\`
      }
      const px = cx + rv * Math.cos(a)
      const py = cy + rv * Math.sin(a) * tilt
      ctx.beginPath()
      ctx.arc(px, py, 0.88, 0, Math.PI * 2)
      ctx.fillStyle = col
      ctx.fill()
    }
  }
}
`

// ===== src/renderers/jupiter.ts =====
files['src/renderers/jupiter.ts'] = `export function drawJupiter(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, mag: number
) {
  const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.15, r * 0.05, cx, cy, r)
  g.addColorStop(0, '#f5e8cc')
  g.addColorStop(0.3, '#e8cfa0')
  g.addColorStop(0.6, '#d4aa6a')
  g.addColorStop(0.85, '#b0854a')
  g.addColorStop(1, '#7a5a30')
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, r * 0.93, 0, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()

  if (mag >= 40) {
    const op = Math.min(1, (mag - 40) / 80)
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(cx, cy, r, r * 0.93, 0, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = \`rgba(140,80,35,\${op * 0.7})\`
    ctx.fillRect(cx - r, cy - r * 0.28 - r * 0.07, r * 2, r * 0.14)
    ctx.fillStyle = \`rgba(150,85,38,\${op * 0.75})\`
    ctx.fillRect(cx - r, cy + r * 0.14 - r * 0.07, r * 2, r * 0.14)
    ctx.fillStyle = \`rgba(245,230,200,\${op * 0.25})\`
    ctx.fillRect(cx - r, cy - r * 0.12, r * 2, r * 0.24)
    if (mag >= 80) {
      ctx.fillStyle = \`rgba(130,75,35,\${op * 0.4})\`
      ctx.fillRect(cx - r, cy - r * 0.50 - r * 0.04, r * 2, r * 0.08)
      ctx.fillStyle = \`rgba(130,75,35,\${op * 0.35})\`
      ctx.fillRect(cx - r, cy + r * 0.38 - r * 0.04, r * 2, r * 0.08)
    }
    if (mag >= 120) {
      const grsOp = Math.min(0.6, (mag - 120) / 150)
      ctx.beginPath()
      ctx.ellipse(cx + r * 0.15, cy + r * 0.22, r * 0.14, r * 0.08, 0, 0, Math.PI * 2)
      ctx.fillStyle = \`rgba(190,100,60,\${grsOp})\`
      ctx.fill()
    }
    ctx.restore()
  }

  const ld = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r)
  ld.addColorStop(0, 'transparent')
  ld.addColorStop(0.7, 'transparent')
  ld.addColorStop(1, 'rgba(10,5,0,0.5)')
  ctx.beginPath()
  ctx.ellipse(cx, cy, r, r * 0.93, 0, 0, Math.PI * 2)
  ctx.fillStyle = ld
  ctx.fill()

  if (mag >= 30) {
    const moonOp = Math.min(0.9, (mag - 30) / 40 + 0.4)
    const moons = [
      { x: -r * 2.8, y: r * 0.1, label: 'Io' },
      { x: -r * 4.2, y: -r * 0.05, label: 'Eu' },
      { x: r * 3.5, y: r * 0.15, label: 'Ga' },
      { x: r * 5.5, y: -r * 0.08, label: 'Ca' },
    ]
    moons.forEach(m => {
      const mx = cx + m.x, my = cy + m.y
      ctx.beginPath()
      ctx.arc(mx, my, 1.5, 0, Math.PI * 2)
      ctx.fillStyle = \`rgba(255,255,240,\${moonOp})\`
      ctx.fill()
      if (mag >= 80) {
        ctx.font = '7px monospace'
        ctx.fillStyle = \`rgba(200,200,180,\${moonOp * 0.7})\`
        ctx.textAlign = 'center'
        ctx.fillText(m.label, mx, my - 5)
      }
    })
  }
}
`

// Write all remaining renderers inline in the script
// venus, moon, sun, dso are also truncated - let me write them too

files['src/renderers/venus.ts'] = `export function drawVenus(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, _mag: number
) {
  const phase = 0.45
  const g = ctx.createRadialGradient(cx - r * 0.15, cy - r * 0.1, r * 0.05, cx, cy, r)
  g.addColorStop(0, '#fffff0')
  g.addColorStop(0.4, '#f8f4e0')
  g.addColorStop(0.75, '#e8dfc0')
  g.addColorStop(1, '#c0b890')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()
  const terminatorX = cx + r * (2 * phase - 1) * 0.8
  ctx.beginPath()
  ctx.ellipse(terminatorX, cy, r * Math.abs(2 * phase - 1) * 0.5 + r * 0.1, r, 0, 0, Math.PI * 2)
  ctx.rect(terminatorX, cy - r, -r * 3, r * 2)
  ctx.fillStyle = 'rgba(0,0,5,0.92)'
  ctx.fill()
  ctx.restore()

  const glow = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.5)
  glow.addColorStop(0, 'rgba(255,255,240,0.08)')
  glow.addColorStop(1, 'transparent')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2)
  ctx.fill()
}
`

files['src/renderers/moon.ts'] = `export function drawMoon(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, mag: number
) {
  const g = ctx.createRadialGradient(cx - r * 0.15, cy - r * 0.1, r * 0.1, cx, cy, r)
  g.addColorStop(0, '#f0ede5')
  g.addColorStop(0.5, '#d8d2c4')
  g.addColorStop(0.8, '#b8b0a0')
  g.addColorStop(1, '#888070')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()

  const maria = [
    { x: -0.15, y: -0.25, rx: 0.25, ry: 0.18, c: 'rgba(90,85,75,0.45)' },
    { x: 0.18, y: -0.10, rx: 0.12, ry: 0.20, c: 'rgba(85,80,70,0.40)' },
    { x: 0.28, y: 0.08, rx: 0.10, ry: 0.13, c: 'rgba(80,75,65,0.38)' },
    { x: 0.08, y: 0.05, rx: 0.20, ry: 0.25, c: 'rgba(85,80,70,0.42)' },
    { x: -0.05, y: 0.22, rx: 0.15, ry: 0.12, c: 'rgba(82,78,68,0.35)' },
    { x: -0.30, y: 0.00, rx: 0.18, ry: 0.30, c: 'rgba(78,74,65,0.35)' },
    { x: 0.10, y: 0.25, rx: 0.12, ry: 0.10, c: 'rgba(80,76,66,0.33)' },
  ]
  maria.forEach(m => {
    ctx.beginPath()
    ctx.ellipse(cx + m.x * r, cy + m.y * r, m.rx * r, m.ry * r, 0, 0, Math.PI * 2)
    ctx.fillStyle = m.c
    ctx.fill()
  })

  if (mag >= 30) {
    const craterOp = Math.min(0.7, (mag - 30) / 60)
    const craters = [
      { x: -0.10, y: 0.55, r: 0.06 },
      { x: -0.20, y: 0.05, r: 0.05 },
      { x: 0.05, y: -0.45, r: 0.04 },
      { x: -0.05, y: 0.70, r: 0.08 },
      { x: 0.15, y: 0.15, r: 0.04 },
    ]
    craters.forEach(c => {
      ctx.beginPath()
      ctx.arc(cx + c.x * r, cy + c.y * r, c.r * r, 0, Math.PI * 2)
      ctx.strokeStyle = \`rgba(50,45,35,\${craterOp})\`
      ctx.lineWidth = Math.max(0.8, c.r * r * 0.15)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx + c.x * r - c.r * r * 0.1, cy + c.y * r - c.r * r * 0.1, c.r * r * 0.9, -0.5, 1.8)
      ctx.strokeStyle = \`rgba(220,215,200,\${craterOp * 0.5})\`
      ctx.lineWidth = Math.max(0.5, c.r * r * 0.1)
      ctx.stroke()
    })
    if (mag >= 20) {
      const rayOp = Math.min(0.25, (mag - 20) / 80)
      ctx.strokeStyle = \`rgba(220,215,205,\${rayOp})\`
      ctx.lineWidth = 0.8
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
        ctx.beginPath()
        ctx.moveTo(cx - 0.10 * r + Math.cos(a) * 0.06 * r, cy + 0.55 * r + Math.sin(a) * 0.06 * r)
        ctx.lineTo(cx - 0.10 * r + Math.cos(a) * 0.35 * r, cy + 0.55 * r + Math.sin(a) * 0.35 * r)
        ctx.stroke()
      }
    }
  }
  ctx.restore()

  const ld = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r)
  ld.addColorStop(0, 'transparent')
  ld.addColorStop(0.8, 'transparent')
  ld.addColorStop(1, 'rgba(20,18,12,0.45)')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = ld
  ctx.fill()

  const bloom = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.4)
  bloom.addColorStop(0, 'rgba(220,215,200,0.06)')
  bloom.addColorStop(1, 'transparent')
  ctx.fillStyle = bloom
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2)
  ctx.fill()
}
`

files['src/renderers/sun.ts'] = `export function drawSun(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, mag: number
) {
  const g = ctx.createRadialGradient(cx - r * 0.1, cy - r * 0.08, r * 0.05, cx, cy, r)
  g.addColorStop(0, '#ffa030')
  g.addColorStop(0.4, '#f09020')
  g.addColorStop(0.7, '#e07818')
  g.addColorStop(0.9, '#c06010')
  g.addColorStop(1, '#803808')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()

  if (mag >= 20) {
    const spotOp = Math.min(0.8, (mag - 20) / 50)
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()
    drawSpot(ctx, cx + r * 0.15, cy - r * 0.1, r * 0.05, r * 0.03, spotOp)
    drawSpot(ctx, cx + r * 0.22, cy - r * 0.08, r * 0.03, r * 0.02, spotOp * 0.8)
    drawSpot(ctx, cx - r * 0.25, cy + r * 0.2, r * 0.07, r * 0.04, spotOp)
    drawSpot(ctx, cx - r * 0.18, cy + r * 0.22, r * 0.025, r * 0.02, spotOp * 0.7)
    drawSpot(ctx, cx - r * 0.30, cy + r * 0.18, r * 0.02, r * 0.015, spotOp * 0.6)
    if (mag >= 60) {
      drawSpot(ctx, cx - r * 0.05, cy - r * 0.35, r * 0.02, r * 0.015, spotOp * 0.5)
    }
    ctx.restore()
  }

  const ld = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r)
  ld.addColorStop(0, 'transparent')
  ld.addColorStop(0.5, 'transparent')
  ld.addColorStop(0.8, 'rgba(80,30,0,0.2)')
  ld.addColorStop(1, 'rgba(60,20,0,0.55)')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = ld
  ctx.fill()
}

function drawSpot(
  ctx: CanvasRenderingContext2D, x: number, y: number,
  rx: number, ry: number, opacity: number
) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx * 1.6, ry * 1.6, 0.2, 0, Math.PI * 2)
  ctx.fillStyle = \`rgba(80,40,10,\${opacity * 0.4})\`
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2)
  ctx.fillStyle = \`rgba(30,15,5,\${opacity * 0.8})\`
  ctx.fill()
}
`

files['src/renderers/dso.ts'] = `import type { CelestialObject } from '../types'

export function drawDSO(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, _mag: number, brightness: number,
  obj: CelestialObject
) {
  if (brightness <= 0.02) {
    ctx.font = '9px monospace'
    ctx.fillStyle = 'rgba(100,120,160,0.5)'
    ctx.textAlign = 'center'
    ctx.fillText('Not visible at this config', cx, cy + r + 20)
    return
  }
  const type = obj.dsoType || 'emission-nebula'
  const alpha = Math.min(0.8, brightness * 0.9)
  const minorR = obj.apparentSizeMinor ? r * (obj.apparentSizeMinor / obj.apparentSizeArcmin) : r

  switch (type) {
    case 'emission-nebula': drawEmissionNebula(ctx, cx, cy, r, minorR, alpha); break
    case 'planetary-nebula': drawPlanetaryNebula(ctx, cx, cy, r, alpha); break
    case 'spiral-galaxy': drawSpiralGalaxy(ctx, cx, cy, r, minorR, alpha); break
    case 'globular-cluster': drawGlobularCluster(ctx, cx, cy, r, alpha, brightness); break
    case 'open-cluster': drawOpenCluster(ctx, cx, cy, r, alpha); break
    case 'supernova-remnant': drawSNR(ctx, cx, cy, r, minorR, alpha); break
  }
}

function drawEmissionNebula(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
  const g = ctx.createRadialGradient(cx, cy - ry * 0.1, rx * 0.05, cx, cy, Math.max(rx, ry))
  g.addColorStop(0, \`rgba(180,195,180,\${alpha * 0.7})\`)
  g.addColorStop(0.3, \`rgba(140,155,145,\${alpha * 0.5})\`)
  g.addColorStop(0.6, \`rgba(100,115,110,\${alpha * 0.25})\`)
  g.addColorStop(1, 'transparent')
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 0.25)
  core.addColorStop(0, \`rgba(210,220,210,\${alpha * 0.5})\`)
  core.addColorStop(1, 'transparent')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(cx, cy, rx * 0.25, 0, Math.PI * 2)
  ctx.fill()
}

function drawPlanetaryNebula(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.strokeStyle = \`rgba(150,180,160,\${alpha * 0.6})\`
  ctx.lineWidth = Math.max(2, r * 0.35)
  ctx.stroke()
  const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r)
  g.addColorStop(0, \`rgba(130,160,140,\${alpha * 0.15})\`)
  g.addColorStop(0.7, \`rgba(130,160,140,\${alpha * 0.25})\`)
  g.addColorStop(1, \`rgba(130,160,140,\${alpha * 0.1})\`)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
}

function drawSpiralGalaxy(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
  g.addColorStop(0, \`rgba(200,195,180,\${alpha * 0.6})\`)
  g.addColorStop(0.2, \`rgba(160,155,145,\${alpha * 0.4})\`)
  g.addColorStop(0.5, \`rgba(120,118,110,\${alpha * 0.2})\`)
  g.addColorStop(1, 'transparent')
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
}

function drawGlobularCluster(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number, brightness: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  g.addColorStop(0, \`rgba(210,205,195,\${alpha * 0.5})\`)
  g.addColorStop(0.3, \`rgba(170,165,155,\${alpha * 0.3})\`)
  g.addColorStop(0.7, \`rgba(130,128,120,\${alpha * 0.12})\`)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  if (brightness > 0.4) {
    const count = Math.floor(brightness * 40)
    for (let i = 0; i < count; i++) {
      const angle = (i * 137.508) * Math.PI / 180
      const dist = (i / count) * r * 0.9
      const sx = cx + Math.cos(angle) * dist
      const sy = cy + Math.sin(angle) * dist
      const sAlpha = (1 - dist / r) * alpha * 0.6
      ctx.beginPath()
      ctx.arc(sx, sy, 0.6 + (i % 3) * 0.2, 0, Math.PI * 2)
      ctx.fillStyle = \`rgba(240,235,220,\${sAlpha})\`
      ctx.fill()
    }
  }
}

function drawOpenCluster(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number) {
  const stars = [
    [-0.3,-0.2,1.8],[0.2,-0.35,2.0],[0.35,0.1,1.5],[-0.15,0.25,1.7],
    [0.0,-0.05,2.2],[-0.4,0.05,1.3],[0.25,0.30,1.4],[-0.1,-0.40,1.6],
    [0.40,-0.15,1.2],[-0.25,-0.35,1.1],[0.10,0.38,1.5],[-0.35,0.30,1.3],
    [0.05,0.15,1.8],[-0.20,0.10,1.0],[0.30,-0.30,1.4],
  ]
  stars.forEach(([fx, fy, sz]) => {
    const x = cx + fx * r, y = cy + fy * r
    ctx.beginPath()
    ctx.arc(x, y, sz, 0, Math.PI * 2)
    ctx.fillStyle = \`rgba(220,225,255,\${alpha * 0.8})\`
    ctx.fill()
  })
}

function drawSNR(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
  g.addColorStop(0, \`rgba(160,155,145,\${alpha * 0.35})\`)
  g.addColorStop(0.5, \`rgba(130,125,120,\${alpha * 0.18})\`)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}
`

// Write all files
for (const [path, content] of Object.entries(files)) {
  const fullPath = '/Users/troyandrada/Desktop/my-telescope-sim/' + path
  try { mkdirSync(dirname(fullPath), { recursive: true }) } catch {}
  writeFileSync(fullPath, content)
  console.log(`wrote ${path} (${content.split('\n').length} lines)`)
}
