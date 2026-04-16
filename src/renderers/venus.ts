export function drawVenus(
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
