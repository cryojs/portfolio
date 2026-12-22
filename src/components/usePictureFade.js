import { useLayoutEffect, useRef, useState } from 'react'

const DURATION = 480
const COLUMNS = 10
const SOFTNESS = 0.55

const smooth = (t) => t * t * (3 - 2 * t)

// Moves between pictures as a soft fade that crosses in the direction of
// travel, one square of the grid at a time. The old picture stays mounted
// until the new one has loaded and covered it.
export default function usePictureFade() {
  const [{ active, previous }, setView] = useState({ active: 0, previous: null })
  const box = useRef(null)

  const show = (index, animate = true) =>
    setView((view) => (index === view.active ? view : { active: index, previous: animate ? view.active : null }))

  useLayoutEffect(() => {
    if (previous === null) return undefined
    const entering = box.current?.querySelector('[data-picture="in"]')
    const leaving = box.current?.querySelector('[data-picture="out"]')
    const finish = () => setView((view) => ({ ...view, previous: null }))
    if (!entering || !leaving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return undefined
    }

    const { offsetWidth: width, offsetHeight: height } = entering
    const size = Math.ceil(width / COLUMNS)
    const cells = []
    for (let x = 0; x < COLUMNS; x++)
      for (let y = 0; y * size < height; y++) {
        const along = (active > previous ? COLUMNS - 1 - x : x) / (COLUMNS - 1)
        cells.push({ x, y, at: (along * 0.75 + Math.random() * 0.25) * (1 - SOFTNESS) })
      }
    const mask = (element, t, alpha) => {
      element.style.mask = cells
        .map((cell) => {
          const a = alpha(smooth(Math.min(1, Math.max(0, t - cell.at) / SOFTNESS))).toFixed(3)
          return `linear-gradient(rgb(0 0 0 / ${a}) 0 0) ${cell.x * size}px ${cell.y * size}px / ${size}px ${size}px no-repeat`
        })
        .join(',')
    }
    const paint = (t) => {
      mask(entering, t, (a) => a)
      // Pictures of another shape would otherwise stick out from behind.
      mask(leaving, t - 0.12, (a) => 1 - a)
    }

    let frame = 0
    let begun = 0
    let cancelled = false
    const tick = (now) => {
      begun ||= now
      const t = (now - begun) / DURATION
      if (t >= 1) return finish()
      paint(t)
      frame = requestAnimationFrame(tick)
    }
    paint(0)
    const start = () => {
      if (!cancelled && !frame) frame = requestAnimationFrame(tick)
    }
    // Don't fade in a picture that isn't there yet, but don't wait forever.
    const pictures = entering.matches('img') ? [entering] : [...entering.querySelectorAll('img')]
    const poster = entering.querySelector('video')?.poster
    if (poster) pictures.push(Object.assign(new Image(), { src: poster }))
    Promise.allSettled(pictures.map((image) => image.decode())).then(start)
    const wait = setTimeout(start, 1500)
    return () => {
      cancelled = true
      clearTimeout(wait)
      cancelAnimationFrame(frame)
      entering.style.mask = ''
      leaving.style.mask = ''
    }
  }, [active, previous])

  return { box, active, previous, show }
}
