import { useEffect, useRef } from 'react'

// The page sits on a flat grid. The star (or the page's emblem) has mass, so
// the lines sink toward it, and the pointer drags a smaller dent around.
const CELL = 48
const HEIGHT = 768
const STEP = 12
const SETTLE_MS = 1100

// How far a point at (x, y) is pulled toward a mass, fading to nothing at its
// reach so the bent grid always meets the flat one.
function pull(x, y, mass) {
  const dx = mass.x - x
  const dy = mass.y - y
  const r2 = dx * dx + dy * dy
  const edge = 1 - r2 / (mass.reach * mass.reach)
  if (edge <= 0) return [0, 0]
  const k = (mass.weight * mass.soft * mass.soft * edge * edge) / (r2 + mass.soft * mass.soft)
  return [dx * k, dy * k]
}

export default function GravityGrid({ page, light }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    if (!g) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hover = window.matchMedia('(hover: hover)')
    const star = { x: 0, y: 0, weight: 0, soft: 150, reach: 720 }
    const pointer = { x: 0, y: 0, weight: 0, soft: 70, reach: 250 }
    const target = { x: 0, y: 0, weight: 0 }
    let width = 0
    let full = 0.78
    let frame = 0
    let begun = 0
    let last = 0

    const measure = () => {
      const box = canvas.getBoundingClientRect()
      const emblem = document.querySelector('.page-intro .page-emblem')?.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = box.width
      canvas.width = Math.round(width * ratio)
      canvas.height = HEIGHT * ratio
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      const small = width <= 760
      star.x = emblem ? emblem.left + emblem.width / 2 - box.left : width * 0.76
      star.y = emblem ? emblem.top + emblem.height / 2 - box.top : 260
      star.soft = small ? 80 : 150
      star.reach = small ? 380 : 720
      full = emblem ? 0.78 : 0.4
    }

    const point = (x, y) => {
      const a = pull(x, y, star)
      const b = pull(x, y, pointer)
      // The last cells lie flat, where the CSS grid takes over.
      const hold = Math.min(1, (HEIGHT - y) / (CELL * 3))
      // Nothing rises past the top edge, where the header would cut it off.
      return [x + (a[0] + b[0]) * hold, Math.max(0.5, y + (a[1] + b[1]) * hold)]
    }

    const draw = () => {
      g.clearRect(0, 0, width, HEIGHT)
      const rgb = light ? '23, 44, 232' : '120, 140, 255'
      const flat = light ? 0.085 : 0.075
      const glow = g.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.reach * 0.75)
      glow.addColorStop(0, `rgba(${rgb}, ${flat + 0.8 * (star.weight / full)})`)
      glow.addColorStop(0.35, `rgba(${rgb}, ${flat + 0.28 * (star.weight / full)})`)
      glow.addColorStop(1, `rgba(${rgb}, ${flat})`)
      g.strokeStyle = glow
      g.lineWidth = 1
      g.beginPath()
      // Matches a centred CSS background tile of the same size.
      const first = ((width / 2 - CELL / 2) % CELL) - CELL
      for (let x = first; x < width + CELL; x += CELL)
        for (let y = 0; y <= HEIGHT; y += STEP) {
          const [px, py] = point(x + 0.5, y)
          if (y) g.lineTo(px, py)
          else g.moveTo(px, py)
        }
      const row = (y) => {
        for (let x = first; x <= width + CELL; x += STEP) {
          const [px, py] = point(x, y + 0.5)
          if (x > first) g.lineTo(px, py)
          else g.moveTo(px, py)
        }
      }
      for (let y = CELL; y < HEIGHT; y += CELL) row(y)
      g.stroke()
      // The top line is the header's border, sagging with everything else.
      g.beginPath()
      row(0)
      g.strokeStyle = light ? 'rgba(8, 9, 13, 0.3)' : 'rgba(185, 192, 220, 0.42)'
      g.stroke()
    }

    const tick = (now) => {
      begun ||= now
      const dt = last ? Math.min(now - last, 40) : 16
      last = now
      const t = reduced.matches ? 1 : Math.min(1, (now - begun) / SETTLE_MS)
      star.weight = full * (1 - (1 - t) ** 4)
      const ease = 1 - Math.exp(-dt / 90)
      for (const key of ['x', 'y', 'weight']) pointer[key] += (target[key] - pointer[key]) * ease
      draw()
      const moving =
        Math.abs(target.x - pointer.x) + Math.abs(target.y - pointer.y) > 0.3 ||
        Math.abs(target.weight - pointer.weight) > 0.002
      if (t < 1 || moving) frame = requestAnimationFrame(tick)
      else frame = last = 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const move = (event) => {
      if (!hover.matches || reduced.matches || event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      if (box.bottom < 0) return
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (pointer.weight < 0.01) Object.assign(pointer, { x, y })
      Object.assign(target, { x, y, weight: 0.34 })
      wake()
    }
    const leave = () => {
      target.weight = 0
      wake()
    }
    const resize = () => {
      measure()
      wake()
    }

    measure()
    wake()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    // The emblem shifts once the display face replaces its fallback.
    document.fonts?.ready.then(resize)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [page, light])

  return (
    <div className="cyber-backdrop" aria-hidden="true">
      <canvas ref={ref} className="gravity-grid" />
    </div>
  )
}
