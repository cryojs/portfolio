import { Fragment } from 'react'
import './Code.css'

// Small facts written as the Python they could be. Screen readers get `label`
// and the plain values instead of the punctuation.
export function PyList({ name, label, items }) {
  return (
    <p className="py py-list" style={{ '--hang': `${`${name} = [`.length}ch` }}>
      <span className="sr-only">{`${label}: ${items.join(', ')}`}</span>
      <span aria-hidden="true">
        {name} <i className="py-op">=</i>{' '}
        {items.map((item, index) => (
          <Fragment key={item}>
            <span className="py-item">
              {index === 0 && <i className="py-op">[</i>}
              <i className="py-str">&quot;{item}&quot;</i>
              <i className="py-op">{index === items.length - 1 ? ']' : ','}</i>
            </span>{' '}
          </Fragment>
        ))}
      </span>
    </p>
  )
}

export function PyNumber({ name, value, label, comment }) {
  return (
    <p className="py">
      <span className="sr-only">{`${label}. `}</span>
      <span className="py-line" aria-hidden="true">
        {name} <i className="py-op">=</i> <i className="py-num">{value}</i>
      </span>
      {comment && <span className="py-comment">{comment}</span>}
    </p>
  )
}

export function PyIndex({ name, index }) {
  return (
    <span className="py" aria-hidden="true">
      {name}
      <i className="py-op">[</i>
      <i className="py-num">{index}</i>
      <i className="py-op">]</i>
    </span>
  )
}
