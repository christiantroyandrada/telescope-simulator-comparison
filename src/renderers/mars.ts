export function drawMars(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  r: number, mag: number
) {
  const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.15, r * 0.05, cx, cy, r)
  g.addColorStop(0, '#f0c8a0')
  g.addColorStop(0.3, '#e0a070')
  g.addColorStop(0.6, '#c87850')
  g.addColorStop(0.85, '#a05535')
  g.addColorStop(1, '#703020')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()

  if (mag >= 80) {
    const op = Math.min(0.8, (mag - 80) / 100)
    ctx.beginPath()
    ctx.ellipse(cx, cy - r * 0.78, r * 0.35, r * 0.15, 0, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(240,245,255,${op})`
    ctx.fill()
  }

  if (mag >= 100) {
    const op = Math.min(0.5, (mag - 100) / 150)
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()
    ctx.beginPath()
    ctx.moveTo(cx - r * 0.1, cy - r * 0.2)
    ctx.quadraticCurveTo(cx + r * 0.2, cy + r * 0.1, cx + r * 0.05, cy + r * 0.4)
    ctx.quadraticCurveTo(cx - r * 0.1, cy + r * 0.2, cx - r * 0.3, cy + r * 0.35)
    ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.05, cx - r * 0.1, cy - r * 0.2)
    ctx.fillStyle = `rgba(80,40,25,${op})`
    ctx.fill()
    ctx.restore()
  }

  const ld = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r)
  ld.addColorStop(0, 'transparent')
  ld.addColorStop(0.75, 'transparent')
  ld.addColorStop(1, 'rgba(40,10,0,0.5)')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = ld
  ctx.fill()
}
