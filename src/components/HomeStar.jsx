import { useEffect, useId, useRef } from 'react'

// The central light: a concave four-point star with needle-long points and a
// white-hot core, and veins of blue and deep navy swirling into it.
const BODY =
  'M120 0C122 84 134 106 240 110C134 114 122 136 120 220C118 136 106 114 0 110C106 106 118 84 120 0Z'

const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 220' preserveAspectRatio='none'><path d='${BODY}'/></svg>`,
)}")`

function seeded(seed) {
  let value = seed
  return () => (value = (value * 16807) % 2147483647) / 2147483647
}

// Veins drawn as a whirlpool: each one winds inward along a logarithmic
// spiral with a liquid wobble, thickest at the rim, and runs all the way into
// the core, turning white-hot as it gets there.
function paintVeins(canvas, { count, tight, seed, palette, width }) {
  const size = 640
  canvas.width = size
  canvas.height = size
  const g = canvas.getContext('2d')
  if (!g) return
  const rand = seeded(seed)
  const c = size / 2
  const R = size / 2
  g.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const phase = rand() * Math.PI * 2
    const b = tight[0] + rand() * (tight[1] - tight[0])
    const r0 = R * (0.8 + rand() * 0.2)
    const wobble = 0.004 + rand() * 0.01
    const ripple = 3 + rand() * 6
    const shift = rand() * 10
    const [rgb, alpha] = palette[Math.floor(rand() * palette.length)]
    const [red, green, blue] = rgb.split(',').map(Number)
    const thick = width[0] + rand() * (width[1] - width[0])
    let last = null
    for (let theta = 0; theta < 40; theta += 0.03) {
      const r = r0 * Math.exp(-b * theta) * (1 + Math.sin(theta * ripple + shift) * wobble)
      if (r < R * 0.012) break
      const point = [c + Math.cos(phase - theta) * r, c + Math.sin(phase - theta) * r]
      if (last) {
        // Toward the core the vein heats to white; at the rim it fades in.
        const heat = Math.max(0, Math.min(1, (r - R * 0.03) / (R * 0.3)))
        const tone = (from) => Math.round(255 + (from - 255) * heat)
        const fade = Math.min(1, (R - r) / (R * 0.12)) * (0.45 + 0.55 * heat)
        const flicker = 0.55 + 0.45 * Math.sin(theta * 2.3 + shift * 3)
        g.strokeStyle = `rgba(${tone(red)}, ${tone(green)}, ${tone(blue)}, ${alpha * fade * flicker})`
        g.lineWidth = thick * (0.3 + (r / R) * 0.9)
        g.beginPath()
        g.moveTo(last[0], last[1])
        g.lineTo(point[0], point[1])
        g.stroke()
      }
      last = point
    }
  }
}

export default function HomeStar() {
  const id = useId().replace(/:/g, '')
  const swirlRef = useRef(null)
  useEffect(() => {
    const [deep, fine] = swirlRef.current.querySelectorAll('canvas')
    paintVeins(deep, {
      count: 16,
      tight: [0.1, 0.16],
      seed: 9,
      width: [2, 6],
      palette: [['2, 3, 22', 0.38], ['35, 35, 255', 0.45], ['12, 12, 120', 0.35]],
    })
    paintVeins(fine, {
      count: 14,
      tight: [0.12, 0.18],
      seed: 23,
      width: [0.8, 2],
      palette: [['255, 255, 255', 0.32], ['150, 155, 255', 0.3], ['35, 35, 255', 0.4]],
    })
  }, [])
  return (
    <span className="home-star" aria-hidden="true">
      {/* A soft pulse of light behind the star. */}
      <span className="star-pulse" />
      <span className="star-body">
        <svg className="star-core" viewBox="0 0 240 220">
          <defs>
            <radialGradient id={`${id}-core`} cx=".5" cy=".5" r=".5">
              <stop stopColor="#fff" />
              <stop offset=".3" stopColor="#fff" />
              <stop offset=".7" stopColor="#2323ff" stopOpacity=".9" />
              <stop offset="1" stopColor="#0b0b5a" stopOpacity=".7" />
            </radialGradient>
          </defs>
          <path d={BODY} fill={`url(#${id}-core)`} />
        </svg>
        {/* Two layers of veins turning at different speeds, cut to the star:
            the shear between them reads as liquid drawn into a whirlpool. */}
        <span ref={swirlRef} className="star-swirl" style={{ maskImage: MASK, WebkitMaskImage: MASK }}>
          <canvas className="swirl swirl-deep" />
          <canvas className="swirl swirl-fine" />
        </span>
      </span>
    </span>
  )
}
