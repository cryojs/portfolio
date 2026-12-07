import GlassShard from './GlassShard'

// The same quiet backdrop on every page, in the home page's language: a soft
// pool of the one blue behind the page's emblem, a few faint spiral arms
// winding out of it, and some floating glass near the edges.
const CENTER = [1090, 290]

function spiralArm(phase, turns, r0, r1) {
  const points = []
  for (let i = 0; i <= 90; i++) {
    const t = i / 90
    const theta = phase + t * turns * Math.PI * 2
    const r = r0 * (r1 / r0) ** t
    points.push(`${(CENTER[0] + Math.cos(theta) * r).toFixed(1)} ${(CENTER[1] + Math.sin(theta) * r * 0.82).toFixed(1)}`)
  }
  return `M${points.join('L')}`
}

const ARMS = [0, 1, 2].map((arm) => spiralArm(0.6 + (arm / 3) * Math.PI * 2, 0.9, 60, 900))

const OUTLINES = ['8,0 100,22 78,100 0,64', '20,0 100,40 64,100 0,78 6,30', '0,10 100,0 46,100', '0,0 100,30 30,100']

// x: % of the page width; y: px from the top; size: px.
const SHARDS = [
  { x: 4, y: 470, size: 72, turn: -18 },
  { x: 95, y: 600, size: 56, turn: 28 },
  { x: 9, y: 120, size: 30, turn: 40 },
  { x: 61, y: 64, size: 26, turn: -30 },
]

export default function CyberBackdrop({ page = 'home' }) {
  return (
    <div className={`cyber-backdrop cyber-backdrop--${page}`} aria-hidden="true">
      <div className="backdrop-glow" />
      <svg className="backdrop-arcs" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMin slice">
        {ARMS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </svg>
      {SHARDS.map((shard, index) => (
        <GlassShard
          key={index}
          points={OUTLINES[index % OUTLINES.length]}
          turn={shard.turn}
          className="glass-shard backdrop-shard"
          style={{ '--x': shard.x, '--y': shard.y, '--size': shard.size }}
        />
      ))}
    </div>
  )
}
