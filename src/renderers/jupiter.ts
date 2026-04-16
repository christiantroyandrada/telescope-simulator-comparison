export function drawJupiter(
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
    ctx.fillStyle = `rgba(140,80,35,${op * 0.7})`
    ctx.fillRect(cx - r, cy - r * 0.28 - r * 0.07, r * 2, r * 0.14)
    ctx.fillStyle = `rgba(150,85,38,${op * 0.75})`
    ctx.fillRect(cx - r, cy + r * 0.14 - r * 0.07, r * 2, r * 0.14)
    ctx.fillStyle = `rgba(245,230,200,${op * 0.25})`
    ctx.fillRect(cx - r, cy - r * 0.12, r * 2, r * 0.24)
    if (mag >= 80) {
      ctx.fillStyle = `rgba(130,75,35,${op * 0.4})`
      ctx.fillRect(cx - r, cy - r * 0.50 - r * 0.04, r * 2, r * 0.08)
      ctx.fillStyle = `rgba(130,75,35,${op * 0.35})`
      ctx.fillRect(cx - r, cy + r * 0.38 - r * 0.04, r * 2, r * 0.08)
    }
    if (mag >= 120) {
      const grsOp = Math.min(0.6, (mag - 120) / 150)
      ctx.beginPath()
      ctx.ellipse(cx + r * 0.15, cy + r * 0.22, r * 0.14, r * 0.08, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(190,100,60,${grsOp})`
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
      ctx.fillStyle = `rgba(255,255,240,${moonOp})`
      ctx.fill()
      if (mag >= 80) {
        ctx.font = '7px monospace'
        ctx.fillStyle = `rgba(200,200,180,${moonOp * 0.7})`
        ctx.textAlign = 'center'
        ctx.fillText(m.label, mx, my - 5)
      }
    })
  }
}
