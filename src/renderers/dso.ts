import type { CelestialObject } from '../types'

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
  g.addColorStop(0, `rgba(180,195,180,${alpha * 0.7})`)
  g.addColorStop(0.3, `rgba(140,155,145,${alpha * 0.5})`)
  g.addColorStop(0.6, `rgba(100,115,110,${alpha * 0.25})`)
  g.addColorStop(1, 'transparent')
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 0.25)
  core.addColorStop(0, `rgba(210,220,210,${alpha * 0.5})`)
  core.addColorStop(1, 'transparent')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(cx, cy, rx * 0.25, 0, Math.PI * 2)
  ctx.fill()
}

function drawPlanetaryNebula(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(150,180,160,${alpha * 0.6})`
  ctx.lineWidth = Math.max(2, r * 0.35)
  ctx.stroke()
  const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r)
  g.addColorStop(0, `rgba(130,160,140,${alpha * 0.15})`)
  g.addColorStop(0.7, `rgba(130,160,140,${alpha * 0.25})`)
  g.addColorStop(1, `rgba(130,160,140,${alpha * 0.1})`)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
}

function drawSpiralGalaxy(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
  g.addColorStop(0, `rgba(200,195,180,${alpha * 0.6})`)
  g.addColorStop(0.2, `rgba(160,155,145,${alpha * 0.4})`)
  g.addColorStop(0.5, `rgba(120,118,110,${alpha * 0.2})`)
  g.addColorStop(1, 'transparent')
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
}

function drawGlobularCluster(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number, brightness: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  g.addColorStop(0, `rgba(210,205,195,${alpha * 0.5})`)
  g.addColorStop(0.3, `rgba(170,165,155,${alpha * 0.3})`)
  g.addColorStop(0.7, `rgba(130,128,120,${alpha * 0.12})`)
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
      ctx.fillStyle = `rgba(240,235,220,${sAlpha})`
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
    ctx.fillStyle = `rgba(220,225,255,${alpha * 0.8})`
    ctx.fill()
  })
}

function drawSNR(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
  g.addColorStop(0, `rgba(160,155,145,${alpha * 0.35})`)
  g.addColorStop(0.5, `rgba(130,125,120,${alpha * 0.18})`)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}
