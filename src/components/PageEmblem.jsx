import { useId } from 'react'
import Silhouette from './Silhouette'

const kinds = { work: 'bear', projects: 'cube', contact: 'letter' }

// Each page's shape in the same orbit as the star on the front page.
export default function PageEmblem({ kind }) {
  const id = useId()
  const ring = {
    cx: 100,
    cy: 100,
    rx: 92,
    ry: 50,
    transform: 'rotate(-26 100 100)',
    fill: 'none',
    stroke: 'var(--blue)',
    strokeWidth: 6,
  }
  return (
    <svg viewBox="0 0 200 200" className={`page-emblem emblem-${kind}`} aria-hidden="true">
      <clipPath id={id}>
        <rect x="-100" y="100" width="400" height="200" transform="rotate(-26 100 100)" />
      </clipPath>
      <ellipse {...ring} />
      <Silhouette kind={kinds[kind]} x="28" y="28" width="144" height="144" />
      <g clipPath={`url(#${id})`}>
        <ellipse {...ring} />
      </g>
    </svg>
  )
}
