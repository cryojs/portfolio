import { useId } from 'react'

// One flat shape per page, on a 240 × 240 box. Details are cut out rather than
// painted, so whatever is behind shows through.
const BEAR =
  'M58 61C35 62 30 42 40 28C51 13 76 19 82 37C102 30 135 30 155 38C163 19 187 18 198 32C210 49 201 68 183 69C197 87 192 111 175 126C161 138 139 143 119 143C94 143 70 134 55 118C40 102 40 78 58 61Z M93 131C78 143 75 166 82 184L156 184C165 164 158 143 145 132Z M66 158C53 146 38 156 39 173C40 188 54 195 69 184Z M172 158C185 145 201 157 200 173C198 189 183 195 169 183Z M80 184C57 178 46 195 51 212C55 228 76 231 90 219L102 203Z M145 185L136 205C148 226 170 231 183 217C196 200 177 177 157 182Z M72 145H167Q172 145 172 151L167 191H72L66 151Q65 145 72 145Z M59 193H180L188 203Q188 208 180 208H58Q50 208 51 203L59 193Z'

function Bear() {
  const id = useId()
  return (
    <>
      <mask id={id} fill="black">
        <rect width="240" height="240" fill="white" />
        <circle cx="60" cy="42" r="9" />
        <circle cx="178" cy="44" r="9" />
        <ellipse cx="87" cy="89" rx="6" ry="8" />
        <ellipse cx="151" cy="89" rx="6" ry="8" />
        <ellipse cx="119" cy="104" rx="6" ry="4" />
        <path
          d="M119 107V112M106 111Q112 119 119 113Q126 120 132 111"
          fill="none"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M73 152H165L161 185H78Z" />
        <path
          d="M119 164C109 153 100 169 119 178C138 169 129 153 119 164Z"
          fill="white"
        />
        <path d="M61 200H177" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
      </mask>
      <g mask={`url(#${id})`}>
        {BEAR.split(' M').map((part, index) => (
          <path key={index} d={index ? `M${part}` : part} />
        ))}
      </g>
    </>
  )
}

// A block seen from its corner, with a window through its front.
function Cube() {
  return (
    <>
      <path d="M120 18L207 68L120 118L33 68Z" />
      <path fillRule="evenodd" d="M27 80L114 130V228L27 178ZM48 116V166L93 192V142Z" />
      <path d="M213 80L126 130V228L213 178Z" />
    </>
  )
}

function Letter() {
  return (
    <g transform="rotate(-9 120 120)">
      <path d="M26 58H214L120 134Z" />
      <path d="M18 66L80 116L18 180Z" />
      <path d="M222 66L160 116L222 180Z" />
      <path d="M89 123L120 148L151 123L214 188H26Z" />
    </g>
  )
}

const shapes = { bear: Bear, cube: Cube, letter: Letter }

export default function Silhouette({ kind, className = '', ...props }) {
  const Shape = shapes[kind]
  return (
    <svg
      className={`silhouette silhouette-${kind} ${className}`}
      viewBox="0 0 240 240"
      aria-hidden="true"
      fill="currentColor"
      {...props}
    >
      <Shape />
    </svg>
  )
}
