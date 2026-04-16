export function drawMoon(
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
      ctx.strokeStyle = `rgba(50,45,35,${craterOp})`
      ctx.lineWidth = Math.max(0.8, c.r * r * 0.15)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx + c.x * r - c.r * r * 0.1, cy + c.y * r - c.r * r * 0.1, c.r * r * 0.9, -0.5, 1.8)
      ctx.strokeStyle = `rgba(220,215,200,${craterOp * 0.5})`
      ctx.lineWidth = Math.max(0.5, c.r * r * 0.1)
      ctx.stroke()
    })
    if (mag >= 20) {
      const rayOp = Math.min(0.25, (mag - 20) / 80)
      ctx.strokeStyle = `rgba(220,215,205,${rayOp})`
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
