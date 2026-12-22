import { useLayoutEffect, useRef } from 'react'

const DURATION = 520
const FLASH = 0.16

// Brings a picture in square by square, sweeping in the direction of travel,
// with a blue edge where the squares are landing. Goes on the edge's element;
// `picture` finds the one to reveal beside it.
export default function usePixelReveal(index, picture, columns = 8) {
  const flash = useRef(null)
  const shown = useRef(index)

  useLayoutEffect(() => {
    const from = shown.current
    shown.current = index
    const edge = flash.current
    const image = edge?.parentElement.querySelector(picture)
    if (from === index || !image || !edge) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = image
    const size = width / columns
    const rows = Math.ceil(height / size)
    const cells = []
    for (let x = 0; x < columns; x++)
      for (let y = 0; y < rows; y++) {
        const along = (index > from ? columns - 1 - x : x) / Math.max(1, columns - 1)
        cells.push({ x, y, at: (along * 0.6 + Math.random() * 0.4) * (1 - FLASH) })
      }
    // Squares overlap by a hair so no seams show between them.
    const path = (list) =>
      `path("${list.map(({ x, y }) => `M${x * size} ${y * size}h${size + 0.5}v${size + 0.5}h${-size - 0.5}z`).join('') || 'M0 0'}")`

    Object.assign(edge.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      visibility: 'visible',
    })
    const paint = (t) => {
      image.style.clipPath = path(cells.filter((cell) => cell.at + FLASH <= t))
      edge.style.clipPath = path(cells.filter((cell) => cell.at <= t && cell.at + FLASH > t))
    }
    const clear = () => {
      image.style.clipPath = ''
      edge.style.visibility = 'hidden'
    }
    let frame = 0
    let begun = 0
    const tick = (now) => {
      begun ||= now
      const t = (now - begun) / DURATION
      if (t >= 1) return clear()
      paint(t)
      frame = requestAnimationFrame(tick)
    }
    paint(0)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      clear()
    }
  }, [index, picture, columns])

  return flash
}
