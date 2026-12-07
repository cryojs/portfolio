import { useEffect, useId, useState } from 'react'

// Original, single-colour cutouts. Their inset details use the surrounding theme color.
const shapes = {
  // A soft, round-eared teddy peeking over a laptop, with paws at either side.
  bear: 'M58 61C35 62 30 42 40 28C51 13 76 19 82 37C102 30 135 30 155 38C163 19 187 18 198 32C210 49 201 68 183 69C197 87 192 111 175 126C161 138 139 143 119 143C94 143 70 134 55 118C40 102 40 78 58 61Z M93 131C78 143 75 166 82 184L156 184C165 164 158 143 145 132Z M66 158C53 146 38 156 39 173C40 188 54 195 69 184Z M172 158C185 145 201 157 200 173C198 189 183 195 169 183Z M80 184C57 178 46 195 51 212C55 228 76 231 90 219L102 203Z M145 185L136 205C148 226 170 231 183 217C196 200 177 177 157 182Z M72 145H167Q172 145 172 151L167 191H72L66 151Q65 145 72 145Z M59 193H180L188 203Q188 208 180 208H58Q50 208 51 203L59 193Z',
  // A tapered feather with a fine split shaft, dipping into a faceted ink bottle.
  quill:
    'M204 12C164 19 133 43 120 72L134 67L115 85C108 102 108 121 113 138L100 161L105 164L124 137C147 137 167 128 181 114L164 116C185 101 196 88 203 72L184 81L207 58C211 40 208 23 204 12ZM191 35L126 122L116 137L122 118L191 35ZM76 163C76 156 117 156 117 163L117 172L132 184L136 208C137 219 129 226 117 226H77C65 226 57 219 58 208L62 184L77 172L76 163ZM83 164C83 168 110 168 110 164C110 160 83 160 83 164ZM97 185L108 201L97 216L86 201L97 185Z',
  letter:
    'M21 77L192 41L225 164L54 203L21 77ZM35 81L126 123L183 52L128 110L35 81ZM60 186L107 130L99 126L60 186ZM137 124L211 159L143 116L137 124Z',
}

// Interior details sit on a theme-matched layer instead of opening to a stray color.
const cutouts = {
  quill:
    'M191 35L126 122L116 137L122 118L191 35ZM83 164C83 168 110 168 110 164C110 160 83 160 83 164ZM97 185L108 201L97 216L86 201L97 185Z',
  letter:
    'M35 81L126 123L183 52L128 110L35 81ZM60 186L107 130L99 126L60 186ZM137 124L211 159L143 116L137 124Z',
}

// Where each glass shape was struck (240 × 240 art box), how many cracks run
// out from that point, and the radii of the broken rings between them.
const impacts = {
  bear: { x: 126, y: 112, count: 6, rings: [36, 92], seed: 7 },
  quill: { x: 170, y: 62, count: 6, rings: [30, 84], seed: 3 },
  letter: { x: 112, y: 126, count: 7, rings: [38, 98], seed: 11 },
}

function seeded(seed) {
  let value = seed
  return () => (value = (value * 16807) % 2147483647) / 2147483647
}

// Splits the art box into the pieces of a struck pane: jagged radial cracks
// out from the impact, cut across by broken rings. Each piece knows which
// way it would drift if the pane came apart.
function fracture({ x, y, count, rings, seed }) {
  const rand = seeded(seed)
  const TAU = Math.PI * 2
  const radials = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * TAU + (rand() - 0.5) * (TAU / count) * 0.45
    const points = [[x, y]]
    const marks = []
    let r = 0
    for (const ring of [...rings, 340]) {
      const target = ring === 340 ? 340 : ring * (0.85 + rand() * 0.3)
      while (r < target) {
        r = Math.min(target, r + 14 + rand() * 20)
        const bend = angle + (rand() - 0.5) * 0.18
        points.push([x + Math.cos(bend) * r, y + Math.sin(bend) * r])
      }
      marks.push(points.length - 1)
    }
    return { angle, points, marks }
  })
  // A kinked midpoint on each ring segment, shared by the pieces either side.
  const kinks = radials.map((radial, i) => {
    const next = radials[(i + 1) % count]
    return rings.map((_, k) => {
      const p = radial.points[radial.marks[k]]
      const q = next.points[next.marks[k]]
      return [
        (p[0] + q[0]) / 2 + (rand() - 0.5) * 9,
        (p[1] + q[1]) / 2 + (rand() - 0.5) * 9,
      ]
    })
  })
  const round = (point) => `${point[0].toFixed(1)},${point[1].toFixed(1)}`
  const pieces = []
  radials.forEach((radial, i) => {
    const next = radials[(i + 1) % count]
    const sweep = next.angle + (i + 1 === count ? TAU : 0)
    for (let k = 0; k <= rings.length; k++) {
      const from = k ? radial.marks[k - 1] : 0
      const to = radial.marks[k]
      const outline = [
        ...radial.points.slice(from, to + 1),
        ...(k < rings.length
          ? [kinks[i][k]]
          : Array.from({ length: 5 }, (_, step) => {
              const a = radial.angle + ((sweep - radial.angle) * (step + 1)) / 6
              return [x + Math.cos(a) * 440, y + Math.sin(a) * 440]
            })),
        ...next.points.slice(from, to + 1).reverse(),
        ...(k ? [kinks[i][k - 1]] : []),
      ]
      // Drift outward from the impact, through the piece's middle ring.
      const mid = (radial.angle + sweep) / 2
      const reach =
        k < rings.length ? rings[k] * 0.6 : rings[rings.length - 1] + 30
      const cx = Math.min(236, Math.max(4, x + Math.cos(mid) * reach))
      const cy = Math.min(236, Math.max(4, y + Math.sin(mid) * reach))
      // Pieces near the impact are the loosest and travel furthest.
      const push = (k === 0 ? 9 : k < rings.length ? 7 : 5) + rand() * 5
      pieces.push({
        points: outline.map(round).join(' '),
        dx: +(Math.cos(mid) * push).toFixed(2),
        dy: +(Math.sin(mid) * push).toFixed(2),
        spin: +((rand() - 0.5) * 9).toFixed(2),
        origin: `${cx.toFixed(0)}px ${cy.toFixed(0)}px`,
        // Each piece sits at a slightly different angle, so it catches
        // a little more or less light, and its reflection jumps a little.
        tint: rand() < 0.5 ? '#fff' : '#2323ff',
        lift: +(rand() * 0.12).toFixed(3),
        jog: +((rand() - 0.5) * 14).toFixed(1),
        // The bright run along each break, from one end to the other.
        edge: [rand(), rand(), rand(), rand()].map(
          (n) => +(20 + n * 200).toFixed(0),
        ),
      })
    }
  })
  return pieces
}

const fragments = Object.fromEntries(
  Object.entries(impacts).map(([kind, impact]) => [kind, fracture(impact)]),
)

// A thick pane: a crisp bright lip, then a darker band where the edge bends
// the light away, then a faint blue in the depth. The filter is costly, and
// its result never changes, so it is drawn once per shape into an image that
// every piece reuses; the pieces can then move without redrawing it.
const EDGE_FILTER = `<filter id="e" x="-5%" y="-5%" width="110%" height="110%">
<feMorphology in="SourceAlpha" operator="erode" radius="1.2" result="lip"/>
<feComposite in="SourceAlpha" in2="lip" operator="out" result="lipBand"/>
<feMorphology in="SourceAlpha" operator="erode" radius="5" result="deep"/>
<feComposite in="lip" in2="deep" operator="out" result="darkBand"/>
<feGaussianBlur in="darkBand" stdDeviation="1" result="darkSoft"/>
<feFlood flood-color="#000" flood-opacity=".5"/>
<feComposite in2="darkSoft" operator="in" result="shade"/>
<feMorphology in="SourceAlpha" operator="erode" radius="9" result="core"/>
<feComposite in="deep" in2="core" operator="out" result="blueBand"/>
<feGaussianBlur in="blueBand" stdDeviation="2" result="blueSoft"/>
<feFlood flood-color="#2323ff" flood-opacity=".45"/>
<feComposite in2="blueSoft" operator="in" result="tint"/>
<feFlood flood-color="#fff" flood-opacity=".8"/>
<feComposite in2="lipBand" operator="in" result="bright"/>
<feMerge><feMergeNode in="tint"/><feMergeNode in="shade"/><feMergeNode in="bright"/></feMerge>
</filter>`
const edgeImages = new Map()

// The bear is drawn from overlapping parts; the others are a single path.
const partsOf = (kind) =>
  kind === 'bear'
    ? shapes.bear.split(' M').map((part, index) => (index ? `M${part}` : part))
    : [shapes[kind]]

function useEdgeLight(kind) {
  const [image, setImage] = useState(() => edgeImages.get(kind) ?? null)
  useEffect(() => {
    if (edgeImages.has(kind)) return undefined
    let live = true
    const size = 600
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${size}" height="${size}"><defs>${EDGE_FILTER}</defs><g filter="url(#e)">${partsOf(kind).map((d) => `<path d="${d}" fill-rule="evenodd"/>`).join('')}</g></svg>`
    const source = new Image()
    source.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(source, 0, 0)
      const url = canvas.toDataURL('image/png')
      edgeImages.set(kind, url)
      if (live) setImage(url)
    }
    // Wait until the page is idle, so the entrance is never held up.
    const start = () => {
      source.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
    }
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 1500)
    return () => {
      live = false
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [kind])
  return image
}

// Glass on a dark ground reads mostly by its edges and reflections: a smoked,
// faintly blue body, a thick bright edge, crisp reflections, and breaks that
// catch the light unevenly. Every piece carries its own copy, clipped to its
// outline, so the pane can come apart a little.
function GlassFinish({ kind, parts, faceMask }) {
  const id = useId().replace(/:/g, '')
  const edge = useEdgeLight(kind)
  const body = parts.map((d, index) => (
    <path key={index} d={d} fillRule="evenodd" />
  ))
  const masked = faceMask ? { mask: `url(#${faceMask})` } : {}
  const pieces = fragments[kind]
  return (
    <g className="graphic-body glass-body">
      <defs>
        <linearGradient
          id={`${id}-glass`}
          x1="20"
          y1="10"
          x2="200"
          y2="230"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity=".34" />
          <stop offset=".22" stopColor="#c9cbff" stopOpacity=".16" />
          <stop offset=".5" stopColor="#2323ff" stopOpacity=".1" />
          <stop offset=".82" stopColor="#2323ff" stopOpacity=".34" />
          <stop offset=".94" stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor="#2323ff" stopOpacity=".2" />
        </linearGradient>
        <linearGradient
          id={`${id}-rim`}
          x1="20"
          y1="20"
          x2="220"
          y2="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".8" stopColor="#fff" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff" stopOpacity=".3" />
        </linearGradient>
        <clipPath id={`${id}-body`}>{body}</clipPath>
        {pieces.map((piece, index) => (
          <clipPath key={index} id={`${id}-piece-${index}`}>
            <polygon points={piece.points} />
          </clipPath>
        ))}
        {pieces.map((piece, index) => (
          <linearGradient
            key={index}
            id={`${id}-break-${index}`}
            gradientUnits="userSpaceOnUse"
            x1={piece.edge[0]}
            y1={piece.edge[1]}
            x2={piece.edge[2]}
            y2={piece.edge[3]}
          >
            <stop stopColor="#fff" stopOpacity=".95" />
            <stop offset=".45" stopColor="#fff" stopOpacity=".08" />
            <stop offset=".7" stopColor="#fff" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff" stopOpacity=".15" />
          </linearGradient>
        ))}
      </defs>
      {pieces.map((piece, index) => (
        <g
          key={index}
          className="glass-piece"
          style={{
            '--dx': piece.dx,
            '--dy': piece.dy,
            '--spin': `${piece.spin}deg`,
            '--jog': piece.jog,
            transformOrigin: piece.origin,
          }}
        >
          <g clipPath={`url(#${id}-piece-${index})`}>
            {/* Overlapping parts (the bear) outline only their outer edge:
                rims go under a solid base so the inner seams disappear. */}
            {faceMask && (
              <g className="glass-rim-blue glass-rim-under">{body}</g>
            )}
            {faceMask && (
              <g
                className="glass-rim glass-rim-under"
                stroke={`url(#${id}-rim)`}
              >
                {body}
              </g>
            )}
            <g
              className={
                faceMask ? 'glass-base glass-base-solid' : 'glass-base'
              }
            >
              {body}
            </g>
            {faceMask && (
              <g className="glass-tint" {...masked}>
                {body}
              </g>
            )}
            <g className="glass-fill" fill={`url(#${id}-glass)`} {...masked}>
              {body}
            </g>
            {edge && (
              <image
                className="glass-edge-light"
                href={edge}
                width="240"
                height="240"
                {...masked}
              />
            )}
            {cutouts[kind] && (
              <path d={cutouts[kind]} className="glass-cutout" />
            )}
            <g clipPath={`url(#${id}-body)`}>
              <polygon
                points={piece.points}
                fill={piece.tint}
                opacity={piece.lift}
              />
              <g transform="rotate(24 120 120)">
                <g className="glass-sheen">
                  {/* A darker refraction band beside the glare; it only
                      shows on a light ground, where white alone vanishes. */}
                  <rect className="glass-sheen-shade" x="-46" y="-80" width="12" height="400" />
                  <rect className="glass-sheen-wide" x="-34" y="-80" width="22" height="400" />
                  <rect className="glass-sheen-line" x="-4" y="-80" width="6" height="400" />
                </g>
              </g>
              <polygon points={piece.points} className="glass-break-shadow" />
              <polygon
                points={piece.points}
                className="glass-break"
                stroke={`url(#${id}-break-${index})`}
              />
            </g>
            {!faceMask && <g className="glass-rim-blue">{body}</g>}
            {!faceMask && (
              <g className="glass-rim" stroke={`url(#${id}-rim)`}>
                {body}
              </g>
            )}
          </g>
        </g>
      ))}
    </g>
  )
}

export default function Silhouette({ kind, className = '', finish }) {
  const faceId = useId()
  const gradientId = useId()
  const fill = finish === 'cobalt' ? `url(#${gradientId})` : 'currentColor'
  return (
    <svg
      className={`silhouette silhouette-${kind} ${className}`}
      viewBox="0 0 240 240"
      aria-hidden="true"
      fill={fill}
    >
      {finish === 'cobalt' && (
        <defs>
          <linearGradient
            id={gradientId}
            x1="40"
            y1="20"
            x2="190"
            y2="230"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#7d9aff" />
            <stop offset=".45" stopColor="#3b59f4" />
            <stop offset="1" stopColor="#172ca8" />
          </linearGradient>
        </defs>
      )}
      {kind === 'bear' && (
        <defs>
          <mask id={faceId}>
            <rect width="240" height="240" fill="white" />
            <circle cx="60" cy="42" r="9" fill="black" />
            <circle cx="178" cy="44" r="9" fill="black" />
            <ellipse cx="87" cy="89" rx="6" ry="8" fill="black" />
            <ellipse cx="151" cy="89" rx="6" ry="8" fill="black" />
            <ellipse cx="119" cy="104" rx="6" ry="4" fill="black" />
            <path
              d="M119 107V112M106 111Q112 119 119 113Q126 120 132 111"
              fill="none"
              stroke="black"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d="M73 152H165L161 185H78Z" fill="black" />
            <path
              d="M119 164C109 153 100 169 119 178C138 169 129 153 119 164Z"
              fill="white"
            />
            <path
              d="M61 200H177"
              stroke="black"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </mask>
        </defs>
      )}
      {finish === 'glass' ? (
        <GlassFinish
          kind={kind}
          parts={partsOf(kind)}
          faceMask={kind === 'bear' ? faceId : null}
        />
      ) : kind === 'bear' ? (
        <g className="graphic-body">
          <g fill="var(--graphic-cutout)">
            {shapes.bear.split(' M').map((part, index) => (
              <path key={index} d={index ? `M${part}` : part} />
            ))}
          </g>
          <g mask={`url(#${faceId})`}>
            {shapes.bear.split(' M').map((part, index) => (
              <path key={index} d={index ? `M${part}` : part} />
            ))}
          </g>
        </g>
      ) : (
        <g className="graphic-body">
          <path d={shapes[kind]} fill={fill} fillRule="evenodd" />
          <path d={cutouts[kind]} fill="var(--graphic-cutout)" />
        </g>
      )}
    </svg>
  )
}
