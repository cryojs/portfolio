import { useId } from 'react'
import './GlassShard.css'

// One flat piece of glass: a pane that softens and brightens whatever is
// behind it (unless it is too close to be in focus), and edges that catch
// the light along one stretch and go dim along the rest.
export default function GlassShard({ points, turn = 0, className = 'glass-shard', style }) {
  const id = useId().replace(/:/g, '')
  const clip = `polygon(${points.split(' ').map((pair) => pair.split(',').map((n) => `${n}%`).join(' ')).join(', ')})`
  return (
    <span className={className} style={{ ...style, '--turn': `${turn}deg`, '--clip': clip }}>
      <span className="glass-float">
        <span className="glass-pane" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-edge`} gradientTransform={`rotate(${turn * 3 + 40} .5 .5)`}>
              <stop stopColor="#fff" />
              <stop offset=".45" stopColor="#fff" stopOpacity=".12" />
              <stop offset=".75" stopColor="#fff" stopOpacity=".7" />
              <stop offset="1" stopColor="#fff" stopOpacity=".2" />
            </linearGradient>
          </defs>
          <polygon points={points} className="glass-edge-blue" />
          <polygon points={points} className="glass-edge" stroke={`url(#${id}-edge)`} />
        </svg>
      </span>
    </span>
  )
}
