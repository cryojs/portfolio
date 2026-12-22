import { useEffect, useRef } from 'react'

// The page sits on a flat grid. The star (or the page's emblem) has mass, so
// the lines sink toward it, and the pointer drags a smaller dent around.
const CELL = 48
const HEIGHT = 768
const STEP = 12
const EDGE_HEIGHT = 96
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
  const edgeRef = useRef(null)
  const ruleRef = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const edge = edgeRef.current
    const e = edge.getContext('2d')
    if (!g || !e) return undefined
    const rgb = light ? '23, 44, 232' : '120, 140, 255'
    const paper = light ? '#f1f1f4' : '#08090d'
    // While pages slide past, the grid holds still: redrawing it every frame
    // would make the slide stutter.
    const sliding = () => document.documentElement.classList.contains('is-advancing')
    const arrived = sliding()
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
    let scroll = Math.max(0, window.scrollY)
    // Out of sight the grid isn't redrawn, only once it is back.
    let stale = false
    const inSight = () => scroll < HEIGHT

    const measure = () => {
      const box = canvas.getBoundingClientRect()
      const emblem = document.querySelector('.page-intro .page-emblem')?.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = box.width
      canvas.width = Math.round(width * ratio)
      canvas.height = HEIGHT * ratio
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      edge.width = canvas.width
      edge.height = EDGE_HEIGHT * ratio
      e.setTransform(ratio, 0, 0, ratio, 0, 0)
      const small = width <= 760
      star.x = emblem ? emblem.left + emblem.width / 2 - box.left : width * 0.76
      star.y = emblem ? emblem.top + emblem.height / 2 - box.top : 260
      star.soft = small ? 80 : 150
      star.reach = small ? 380 : 720
      full = emblem ? 0.78 : 0.4
      const span = star.reach * 0.75
      ruleRef.current.style.background = `linear-gradient(90deg, rgba(${rgb}, .22) ${star.x - span}px, rgba(${rgb}, .5) ${star.x}px, rgba(${rgb}, .22) ${star.x + span}px)`
    }

    const point = (x, y) => {
      const a = pull(x, y, star)
      const b = pull(x, y, pointer)
      // The last cells lie flat, where the CSS grid takes over.
      const hold = Math.min(1, (HEIGHT - y) / (CELL * 3))
      return [x + (a[0] + b[0]) * hold, y + (a[1] + b[1]) * hold]
    }

    // The header's border is the grid's top line, filled in above. It is part
    // of the page, so it scrolls away under the header natively, uncovering
    // the flat rule fixed behind it. Nothing redraws on scroll, so nothing lags.
    const drawEdge = () => {
      const line = new Path2D()
      for (let x = -CELL; x <= width + CELL; x += STEP / 2) {
        const [px, py] = point(x, 0)
        if (x === -CELL) line.moveTo(px, py + 0.5)
        else line.lineTo(px, Math.max(0, py) + 0.5)
      }
      const sheet = new Path2D(line)
      sheet.lineTo(width + CELL, -2)
      sheet.lineTo(-CELL, -2)
      sheet.closePath()
      e.clearRect(0, 0, width, EDGE_HEIGHT)
      e.fillStyle = paper
      e.fill(sheet)
      // Both lines share one horizontal fade, so they match where they meet.
      const from = star.x - star.reach * 0.75
      const to = star.x + star.reach * 0.75
      const tint = e.createLinearGradient(from, 0, to, 0)
      tint.addColorStop(0, `rgba(${rgb}, 0.22)`)
      tint.addColorStop(0.5, `rgba(${rgb}, 0.5)`)
      tint.addColorStop(1, `rgba(${rgb}, 0.22)`)
      e.strokeStyle = tint
      e.lineWidth = 1
      e.stroke(line)
    }

    const draw = () => {
      g.clearRect(0, 0, width, HEIGHT)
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
      drawEdge()
    }

    const tick = (now) => {
      begun ||= now
      const dt = last ? Math.min(now - last, 40) : 16
      last = now
      const t = reduced.matches || arrived ? 1 : Math.min(1, (now - begun) / SETTLE_MS)
      star.weight = full * (1 - (1 - t) ** 4)
      const ease = 1 - Math.exp(-dt / 90)
      for (const key of ['x', 'y', 'weight']) pointer[key] += (target[key] - pointer[key]) * ease
      stale = !inSight()
      if (!stale) draw()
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
      if (sliding() || !hover.matches || reduced.matches || event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (pointer.weight < 0.01) Object.assign(pointer, { x, y })
      // Over the header itself there is no grid to press on.
      Object.assign(target, { x, y, weight: event.clientY < box.top + scroll ? 0 : 0.34 })
      wake()
    }
    const leave = () => {
      target.weight = 0
      wake()
    }
    // The pointer stays put on screen, so it moves across the page's grid.
    const onScroll = () => {
      const next = Math.max(0, window.scrollY)
      pointer.y += next - scroll
      target.y += next - scroll
      scroll = next
      if (inSight() && (stale || pointer.weight > 0.002) && !sliding()) wake()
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
    window.addEventListener('scroll', onScroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [page, light])

  return (
    <>
      <div className="cyber-backdrop" aria-hidden="true">
        <canvas ref={ref} className="gravity-grid" />
      </div>
      <div ref={ruleRef} className="header-rule" aria-hidden="true" />
      <canvas ref={edgeRef} className="header-edge" aria-hidden="true" />
    </>
  )
}
