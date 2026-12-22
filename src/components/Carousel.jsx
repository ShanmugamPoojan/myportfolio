import { useCallback, useEffect, useRef, useState } from 'react'

const SIDE = 5 // items shown on each side of the front one
const SWIPE = 45 // px of dragging per item

const Arrow = ({ flip }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
    <path d={flip ? 'M16 4L8 12l8 8' : 'M8 4l8 8-8 8'} />
  </svg>
)

// One large item at a time with the others fanned out beside it. It loops, so there is no last item.
// Swipe, drag, trackpad, arrow keys, the two buttons, or a click on an item at the side.
//   render(item)      what an item looks like
//   nameOf(item)      its name, read out by screen readers
//   captionOf(item)   optional text before "3 of 18"
//   canOpen / onOpen  optional: which items react to a click while in front, and what happens
export default function Carousel({ items, label, className = '', render, nameOf, captionOf, canOpen, onOpen }) {
  const stageRef = useRef(null)
  const drag = useRef({ x: null, moved: false })
  const [at, setAt] = useState(0)
  const total = items.length
  const front = items[at]
  const step = useCallback((d) => setAt((i) => (i + d + total) % total), [total])

  // Shortest way round the loop from the front item to item i.
  const offsetOf = (i) => {
    const d = (((i - at) % total) + total) % total
    return d > total / 2 ? d - total : d
  }

  // Sideways scrolling on a trackpad.
  useEffect(() => {
    const el = stageRef.current
    let sum = 0
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      sum += e.deltaX
      if (Math.abs(sum) > 70) {
        step(Math.sign(sum))
        sum = 0
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [step])

  const onDown = (e) => {
    drag.current = { x: e.clientX, moved: false }
  }
  const onMove = (e) => {
    const d = drag.current
    if (d.x === null || Math.abs(e.clientX - d.x) < SWIPE) return
    step(e.clientX < d.x ? 1 : -1)
    drag.current = { x: e.clientX, moved: true }
  }
  const onUp = () => {
    drag.current.x = null
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }

  return (
    <div className={`carousel ${className}`.trim()}>
      <div
        ref={stageRef}
        className="carousel__stage"
        role="group"
        aria-label={`${label}, use the left and right arrow keys`}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onPointerCancel={onUp}
      >
        {items.map((item, i) => {
          const offset = offsetOf(i)
          const far = Math.abs(offset)
          if (far > SIDE + 1) return null
          const opens = offset === 0 && Boolean(canOpen?.(item))
          return (
            <button
              key={i}
              type="button"
              className={`slide${offset ? '' : ' is-front'}${opens ? ' can-open' : ''}`}
              style={{ '--side': Math.sign(offset), '--far': far, zIndex: 20 - far, opacity: far > SIDE ? 0 : 1 }}
              tabIndex={opens ? 0 : -1}
              aria-hidden={offset !== 0}
              aria-label={opens ? `Enlarge ${nameOf(item)}` : undefined}
              onClick={() => {
                if (drag.current.moved) return
                if (offset) setAt(i)
                else if (opens) onOpen(item)
              }}
            >
              {render(item)}
            </button>
          )
        })}
      </div>
      <div className="carousel__controls">
        {total > 1 && (
          <button type="button" onClick={() => step(-1)} aria-label={`${label}: previous`}>
            <Arrow flip />
          </button>
        )}
        <p aria-live="polite">
          <span className="sr-only">{nameOf(front)}, </span>
          {captionOf && `${captionOf(front)}, `}
          {at + 1} of {total}
        </p>
        {total > 1 && (
          <button type="button" onClick={() => step(1)} aria-label={`${label}: next`}>
            <Arrow />
          </button>
        )}
      </div>
    </div>
  )
}