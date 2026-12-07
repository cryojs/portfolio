import GlassShard from './GlassShard'

const OUTLINES = [
  '8,0 100,22 78,100 0,64',
  '20,0 100,40 64,100 0,78 6,30',
  '0,10 100,0 46,100',
  '0,0 100,30 30,100',
  '0,40 70,0 100,100',
  '30,0 100,70 0,100',
  '0,18 62,0 100,58 40,100',
]

// Broken glass hanging in the space around the scene. x/y: % of the scene;
// size: % of its shorter side; depth: px of parallax at full pointer reach;
// blur: px of defocus. The nearest pieces crowd the corners and edges, big,
// out of focus and sliding furthest; small sharp ones float in the middle.
// m: [x, y, size] for the tall phone layout; pieces without it stay hidden.
const FIELD = [
  { x: 1, y: 7, size: 26, turn: -24, depth: 220, blur: 6, near: true, m: [-4, 4, 20] },
  { x: 5, y: 97, size: 32, turn: 18, depth: 260, blur: 9, near: true, m: [4, 97, 26] },
  { x: 98, y: 5, size: 21, turn: 36, depth: 190, blur: 4.5, near: true, m: [104, 21, 17] },
  { x: 97, y: 93, size: 36, turn: -14, depth: 280, blur: 10, near: true, m: [103, 74, 24] },
  { x: 100.5, y: 54, size: 14, turn: 50, depth: 160, blur: 3, near: true },
  { x: -1, y: 62, size: 12, turn: -40, depth: 150, blur: 2.5, near: true, m: [-4, 47, 15] },
  { x: 36, y: 102, size: 15, turn: 8, depth: 200, blur: 5, near: true },
  { x: 72, y: -3, size: 12, turn: -30, depth: 170, blur: 3, near: true },
  { x: 17, y: 13, size: 4, turn: 30, depth: 60, m: [14, 26, 5] },
  { x: 40, y: 9, size: 3, turn: -18, depth: 55, m: [50, 89, 4] },
  { x: 61, y: 13, size: 3.6, turn: 28, depth: 80, m: [79, 7, 5] },
  { x: 84, y: 22, size: 3.5, turn: 12, depth: 70 },
  { x: 9, y: 55, size: 3.2, turn: -50, depth: 50 },
  { x: 92, y: 66, size: 4, turn: -8, depth: 75 },
  { x: 62, y: 84, size: 4.5, turn: -36, depth: 85, m: [50, 60, 4] },
]

export default function GlassField() {
  return (
    <div className="glass-field" aria-hidden="true">
      {FIELD.map((shard, index) => (
        <GlassShard
          key={index}
          points={OUTLINES[index % OUTLINES.length]}
          turn={shard.turn}
          className={`glass-shard field-shard${shard.near ? ' is-near' : ''}${shard.m ? ' on-phone' : ''}`}
          style={{
            '--x': shard.x,
            '--y': shard.y,
            '--size': shard.size,
            '--depth': shard.depth,
            '--blur': `${shard.blur ?? 0}px`,
            ...(shard.m && { '--xm': shard.m[0], '--ym': shard.m[1], '--sizem': shard.m[2] }),
          }}
        />
      ))}
    </div>
  )
}
