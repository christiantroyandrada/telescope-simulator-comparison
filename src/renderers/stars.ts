const STARS = [
  [0.12,0.17,0.9],[0.83,0.13,1.1],[0.71,0.79,0.8],[0.17,0.83,1.0],
  [0.92,0.41,0.7],[0.06,0.59,0.9],[0.57,0.06,0.8],[0.32,0.92,0.7],
  [0.88,0.88,1.2],[0.07,0.37,0.6],[0.43,0.11,0.8],[0.77,0.51,0.6],
  [0.24,0.54,0.5],[0.64,0.31,0.7],[0.49,0.86,0.8],[0.38,0.44,0.6],
  [0.95,0.22,0.7],[0.14,0.66,0.8],[0.60,0.68,0.5],[0.80,0.34,0.7],
]

export function drawStars(
  ctx: CanvasRenderingContext2D, sz: number, cx: number, cy: number, r: number,
  isBirdJones = false
) {
  STARS.forEach(([fx, fy, starSz]) => {
    const x = fx * sz, y = fy * sz
    const dx = x - cx, dy = y - cy
    const distSq = dx * dx + dy * dy
    if (distSq > (r - 8) * (r - 8)) return

    if (isBirdJones) {
      // Bird-Jones: stars are bloated blobs with asymmetric halos
      const distFromCenter = Math.sqrt(distSq) / r
      const bloat = starSz * (2.2 + distFromCenter * 1.8)

      // Asymmetric elongation: worse off-axis, tilted outward from center
      const angle = Math.atan2(dy, dx)
      const elongation = 1.0 + distFromCenter * 0.7

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(elongation, 1)

      // Outer hazy glow (the unfocused halo)
      const haloG = ctx.createRadialGradient(0, 0, 0, 0, 0, bloat * 2.5)
      haloG.addColorStop(0, 'rgba(200,200,220,0.15)')
      haloG.addColorStop(0.4, 'rgba(180,180,210,0.06)')
      haloG.addColorStop(1, 'transparent')
      ctx.fillStyle = haloG
      ctx.beginPath()
      ctx.arc(0, 0, bloat * 2.5, 0, Math.PI * 2)
      ctx.fill()

      // Core blob (fat, never sharp)
      const coreG = ctx.createRadialGradient(0, 0, 0, 0, 0, bloat)
      coreG.addColorStop(0, 'rgba(255,255,255,0.55)')
      coreG.addColorStop(0.3, 'rgba(240,240,250,0.3)')
      coreG.addColorStop(0.7, 'rgba(200,200,220,0.08)')
      coreG.addColorStop(1, 'transparent')
      ctx.fillStyle = coreG
      ctx.beginPath()
      ctx.arc(0, 0, bloat, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    } else {
      // Normal sharp stars
      ctx.beginPath()
      ctx.arc(x, y, starSz, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.fill()
    }
  })
}
