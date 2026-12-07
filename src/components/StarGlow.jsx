import { useEffect, useRef } from 'react'
import { DEPTH } from './depth'

const TAU = Math.PI * 2
// The home page's single blue; every tint here is this colour at some alpha.
const VOLT = '35, 35, 255'

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const random = seeded(11)
const DUST = Array.from({ length: 70 }, () => ({
  x: random(), y: random(), size: 0.5 + random() * 0.9, alpha: 0.15 + random() * 0.45,
}))

// A spiral arm of dry-brush light: bristles follow a logarithmic spiral out
// from the star, widening and fading as they go, with a fibrous wobble.
function spiralArm(g, ox, oy, phase, turns, r0, r1, ink, seed, squash = 0.82) {
  const bristle = seeded(seed)
  const steps = 260
  const chunk = 13
  for (let b = 0; b < 22; b++) {
    const offset = (b / 21 - 0.5) * 2
    const white = b % 5 === 2
    const strength = 0.25 + bristle() * 0.75
    const wave = bristle() * 9
    const end = 0.75 + bristle() * 0.25
    g.lineWidth = white ? 0.8 : 0.7 + bristle() * 1.6
    for (let c = 0; c < steps * end; c += chunk) {
      const t0 = c / steps
      // Full strength right into the star, then thinning as it winds out.
      const fade = (1 - t0) ** 1.1
      const alpha = (white ? 0.16 : 0.28) * strength * fade
      if (alpha < 0.01) continue
      g.strokeStyle = `rgba(${white ? ink : VOLT}, ${alpha})`
      g.beginPath()
      for (let i = c; i <= Math.min(c + chunk, steps * end); i++) {
        const t = i / steps
        const theta = phase + t * turns * TAU
        const r = r0 * (r1 / r0) ** t
        const width = 3 + t * 120
        const spread = (offset + Math.sin(t * 40 + wave) * 0.12) * width
        const x = ox + Math.cos(theta) * (r + spread)
        const y = oy + Math.sin(theta) * (r + spread) * squash
        if (i === c) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.stroke()
    }
  }
}

// Gas lit by the star: soft clouds of the blue strung along each spiral arm,
// swelling as they wind out, with hot white knots near the core.
function nebula(g, ox, oy, arms, { turns, r0, r1 }, light, squash = 0.82) {
  const rand = seeded(31)
  const at = (phase, t, drift) => {
    const theta = phase + t * turns * TAU + drift
    const r = r0 * (r1 / r0) ** t
    return [ox + Math.cos(theta) * r, oy + Math.sin(theta) * r * squash, r]
  }
  const blob = (x, y, radius, rgb, alpha) => {
    const cloud = g.createRadialGradient(x, y, 0, x, y, radius)
    cloud.addColorStop(0, `rgba(${rgb}, ${alpha})`)
    cloud.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.45})`)
    cloud.addColorStop(1, `rgba(${rgb}, 0)`)
    g.fillStyle = cloud
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  g.globalCompositeOperation = light ? 'multiply' : 'lighter'
  const k = light ? 0.5 : 1
  for (let a = 0; a < arms; a++) {
    const phase = 0.4 + (a / arms) * TAU
    for (let i = 0; i < 46; i++) {
      const t = 0.04 + rand() * 0.9
      const [x, y, r] = at(phase, t, (rand() - 0.5) * 0.35)
      const radius = r * (0.12 + rand() * 0.28)
      const fall = (1 - t) ** 0.7
      const rgb = light ? '170, 170, 255' : VOLT
      blob(x, y, radius, rgb, (0.014 + rand() * 0.03) * fall * k)
      if (!light && t < 0.45 && rand() < 0.35) blob(x, y, radius * 0.3, '200, 205, 255', 0.02 * fall)
    }
  }
  g.globalCompositeOperation = 'source-over'
}

// The field of light around the star above the name. It is painted once per
// size or theme into three layers: the far wash with the outer spiral, the
// vortex around the star (which turns), and the flare that rides with the
// star. The pointer and the turning only move those layers on the GPU.
export default function StarGlow({ motionRef }) {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const [far, spiral, near] = root.querySelectorAll('canvas')
    if (!far.getContext('2d')) return undefined
    const site = root.closest('.site')
    const scene = root.parentElement
    const pad = 40
    let width = 0
    let height = 0
    let cx = 0
    let cy = 0
    let starR = 60
    let light = site.classList.contains('theme-paper')
    let frame = 0

    function paint() {
      const layer = far
      layer.width = Math.ceil(width + pad * 2)
      layer.height = Math.ceil(height + pad * 2)
      const g = layer.getContext('2d')
      const ox = cx + pad
      const oy = cy + pad
      const W = width
      const H = height
      const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + pad
      const ink = light ? '8, 9, 13' : '255, 255, 255'
      const mobile = W <= 900

      g.fillStyle = light ? '#f1f1f4' : '#010103'
      g.fillRect(0, 0, layer.width, layer.height)
      const base = g.createRadialGradient(ox, oy, 0, ox, oy, reach)
      const k = light ? 0.45 : 1
      // Abyssal: light pools tight around the star and the rest falls away.
      base.addColorStop(0, `rgba(${VOLT}, ${0.7 * k})`)
      base.addColorStop(0.05, `rgba(${VOLT}, ${0.2 * k})`)
      base.addColorStop(0.15, `rgba(${VOLT}, ${0.06 * k})`)
      base.addColorStop(0.35, `rgba(${VOLT}, ${0.02 * k})`)
      base.addColorStop(0.7, `rgba(${VOLT}, ${0.006 * k})`)
      base.addColorStop(1, `rgba(${VOLT}, 0)`)
      g.fillStyle = base
      g.fillRect(0, 0, layer.width, layer.height)

      // The spiral and nebula. Only the vortex right around the star turns:
      // it is drawn round on its own small canvas (CSS flattens it to the
      // same ellipse and rotates it), and it fades into the outer arms,
      // which stay still on the far layer. Turning a small layer keeps the
      // animation cheap; the outer arms holding still reads as the inner
      // galaxy turning faster than its rim.
      const arms = mobile ? 3 : 4
      const SPIRAL = { turns: 1.15, r0: starR * 0.2, r1: reach * 1.45 }
      const vortex = Math.round(Math.min(Math.max(starR * 4, 240), 440))
      const paintSpiral = (ctx, x, y, squash) => {
        nebula(ctx, x, y, arms, SPIRAL, light, squash)
        for (let a = 0; a < arms; a++) {
          spiralArm(ctx, x, y, 0.4 + (a / arms) * TAU, SPIRAL.turns, SPIRAL.r0, SPIRAL.r1, ink, 3 + a * 7, squash)
        }
      }
      // Solid inside 60% of the vortex, gone at its edge. The inner layer
      // keeps this much of the spiral and the outer layer the rest, so the
      // two always add back up to one spiral.
      const fadeMask = (ctx, x, y, squash, operation) => {
        ctx.save()
        ctx.globalCompositeOperation = operation
        ctx.translate(x, y)
        ctx.scale(1, squash)
        const mask = ctx.createRadialGradient(0, 0, 0, 0, 0, vortex)
        mask.addColorStop(0, '#000')
        mask.addColorStop(0.6, '#000')
        mask.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = mask
        if (operation === 'destination-out') ctx.fillRect(-vortex, -vortex, vortex * 2, vortex * 2)
        else ctx.fillRect(-reach * 2, -reach * 2, reach * 4, reach * 4)
        ctx.restore()
      }

      const outer = document.createElement('canvas')
      outer.width = layer.width
      outer.height = layer.height
      const o = outer.getContext('2d')
      paintSpiral(o, ox, oy, 0.82)
      fadeMask(o, ox, oy, 0.82, 'destination-out')
      g.globalCompositeOperation = light ? 'multiply' : 'lighter'
      g.drawImage(outer, 0, 0)
      g.globalCompositeOperation = 'source-over'

      const sharp = Math.min(window.devicePixelRatio || 1, 1.5)
      spiral.width = spiral.height = Math.round(vortex * 2 * sharp)
      const holder = spiral.parentElement.parentElement
      holder.style.width = holder.style.height = `${vortex * 2}px`
      holder.style.left = `${cx - vortex}px`
      holder.style.top = `${cy - vortex}px`
      const s = spiral.getContext('2d')
      s.setTransform(sharp, 0, 0, sharp, 0, 0)
      paintSpiral(s, vortex, vortex, 1)
      fadeMask(s, vortex, vortex, 1, 'destination-in')

      // The flare rides with the star, nearer than the wash, and sharp at
      // the screen's density.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      near.width = Math.round(layer.width * dpr)
      near.height = Math.round(layer.height * dpr)
      const n = near.getContext('2d')
      n.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Fine grain so the gradients read as a painted surface.
      const grain = g.getImageData(0, 0, layer.width, layer.height)
      const noise = seeded(5)
      for (let i = 0; i < grain.data.length; i += 4) {
        const n = (noise() - 0.5) * (light ? 5 : 4)
        grain.data[i] += n
        grain.data[i + 1] += n
        grain.data[i + 2] += n
      }
      g.putImageData(grain, 0, 0)

      g.fillStyle = `rgb(${ink})`
      for (const d of DUST) {
        g.globalAlpha = d.alpha * (light ? 0.4 : 1)
        g.fillRect(pad + d.x * W, pad + d.y * H, d.size, d.size)
      }
      g.globalAlpha = 1
      paintFlare()
    }

    // A lens sees a bright point as a small hot bloom that falls off fast,
    // plus a short, thin anamorphic streak; nothing wider.
    function paintFlare() {
      const context = near.getContext('2d')
      context.globalCompositeOperation = light ? 'source-over' : 'lighter'
      const sx = cx + pad
      const sy = cy + pad
      const W = width + pad * 2
      const halo = context.createRadialGradient(sx, sy, 0, sx, sy, 230)
      halo.addColorStop(0, light ? 'rgba(255, 255, 255, .85)' : `rgba(${VOLT}, .34)`)
      halo.addColorStop(0.12, light ? 'rgba(255, 255, 255, .45)' : `rgba(${VOLT}, .16)`)
      halo.addColorStop(0.4, light ? 'rgba(255, 255, 255, .12)' : `rgba(${VOLT}, .045)`)
      halo.addColorStop(1, `rgba(${VOLT}, 0)`)
      context.fillStyle = halo
      context.fillRect(sx - 230, sy - 230, 460, 460)

      context.save()
      context.translate(sx, sy)
      context.scale(1, 0.016)
      const reach = Math.min(W * 0.16, starR * 3.2)
      const streak = context.createRadialGradient(0, 0, 0, 0, 0, reach)
      streak.addColorStop(0, light ? `rgba(${VOLT}, .4)` : 'rgba(255, 255, 255, .34)')
      streak.addColorStop(0.05, light ? `rgba(${VOLT}, .2)` : 'rgba(210, 215, 255, .16)')
      streak.addColorStop(0.3, `rgba(${VOLT}, .06)`)
      streak.addColorStop(1, `rgba(${VOLT}, 0)`)
      context.fillStyle = streak
      context.fillRect(-reach, -reach, reach * 2, reach * 2)
      context.restore()

      context.globalCompositeOperation = 'source-over'
    }

    function measure() {
      const star = scene.querySelector('.home-star')
      const box = root.getBoundingClientRect()
      const s = star?.getBoundingClientRect()
      if (s?.width) {
        // Measure the star at rest: undo the name's current parallax shift.
        const { x, y } = motionRef.current
        cx = s.left + s.width / 2 - box.left + x * DEPTH.title
        cy = s.top + s.height / 2 - box.top + y * DEPTH.title * 0.6
        // Layout width: the entrance and breathing scale would skew the rect.
        starR = star.offsetWidth / 2
      } else {
        cx = width / 2
        cy = height * 0.3
      }
    }
    function repaint() {
      frame = 0
      width = root.clientWidth
      height = root.clientHeight
      if (!width || !height) return
      measure()
      paint()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(repaint)
    }
    const sizeObserver = new ResizeObserver(schedule)
    sizeObserver.observe(root)
    // Web fonts change the title's height, which moves the star.
    document.fonts?.ready.then(() => {
      if (root.isConnected) schedule()
    })
    const themeObserver = new MutationObserver(() => {
      const next = site.classList.contains('theme-paper')
      if (next !== light) {
        light = next
        schedule()
      }
    })
    themeObserver.observe(site, { attributes: true, attributeFilter: ['class'] })
    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      themeObserver.disconnect()
    }
  }, [motionRef])

  return (
    <div ref={rootRef} className="star-glow" aria-hidden="true">
      <canvas data-depth="far" />
      <div className="star-spiral" data-depth="far">
        <div className="star-spiral-flat">
          <canvas className="star-spiral-turn" />
        </div>
      </div>
      <canvas data-depth="title" />
    </div>
  )
}
