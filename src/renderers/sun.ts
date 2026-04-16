export function drawSun(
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
  ctx.fillStyle = `rgba(80,40,10,${opacity * 0.4})`
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2)
  ctx.fillStyle = `rgba(30,15,5,${opacity * 0.8})`
  ctx.fill()
}
