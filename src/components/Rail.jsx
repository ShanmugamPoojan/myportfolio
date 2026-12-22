import { useCallback, useEffect, useRef, useState } from 'react'

const Arrow = ({ flip }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={flip ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
)

// A row of cards that scrolls sideways: swipe, trackpad, arrow keys or the two buttons.
// The buttons only show when there is something to scroll to.
export default function Rail({ label, head, className = '', children }) {
  const track = useRef(null)
  const [can, setCan] = useState({ prev: false, next: false })

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    const prev = el.scrollLeft > 4
    const next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    setCan((c) => (c.prev === prev && c.next === next ? c : { prev, next }))
  }, [])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [measure, children])

  const move = (dir) => track.current.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })
  const scrolls = can.prev || can.next

  return (
    <div className={`rail ${className}`.trim()}>
      <div className="rail__head">
        <div className="rail__title">{head}</div>
        {scrolls && (
          <div className="rail__nav">
            <button type="button" onClick={() => move(-1)} disabled={!can.prev} aria-label={`${label}: previous`}>
              <Arrow flip />
            </button>
            <button type="button" onClick={() => move(1)} disabled={!can.next} aria-label={`${label}: next`}>
              <Arrow />
            </button>
          </div>
        )}
      </div>
      <ul className="rail__track" ref={track} onScroll={measure} aria-label={label} tabIndex={scrolls ? 0 : undefined}>
        {children}
      </ul>
    </div>
  )
}
