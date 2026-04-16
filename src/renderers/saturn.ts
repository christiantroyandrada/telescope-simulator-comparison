export function drawSaturn(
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
      ctx.fillStyle = `rgba(255,235,170,${op})`
      ctx.fill()
      if (mag >= 80) {
        ctx.font = '8px monospace'
        ctx.fillStyle = `rgba(220,190,110,${op * 0.85})`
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
      [-r * 0.10, r * 0.09, `rgba(148,93,40,${op * 0.65})`],
      [r * 0.18, r * 0.11, `rgba(158,102,43,${op * 0.55})`],
      [-r * 0.34, r * 0.06, `rgba(138,89,37,${op * 0.45})`],
      [r * 0.37, r * 0.07, `rgba(150,97,41,${op * 0.42})`],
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
        col = `rgba(1,2,8,${0.82 * cl + 0.18})`
      } else if (t < 0.11) {
        col = 'rgba(118,93,52,0.32)'
      } else if (t < 0.68) {
        const p = (t - 0.11) / 0.57
        const b = 0.62 + 0.38 * Math.sin(p * Math.PI)
        col = `rgba(${~~(238 * b)},${~~(198 * b)},${~~(122 * b)},0.88)`
      } else if (t < 0.77) {
        col = 'rgba(22,15,6,0.82)'
      } else {
        const b = 0.50 + 0.13 * (1 - (t - 0.77) / 0.23)
        col = `rgba(${~~(198 * b)},${~~(162 * b)},${~~(98 * b)},0.76)`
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
