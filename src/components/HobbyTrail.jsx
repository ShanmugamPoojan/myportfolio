import { useEffect, useMemo, useRef, useState } from 'react'
import { asset, clamp } from '../utils/asset'
import { HOBBY_ICONS } from './hobbyIcons'

const COPIES = 4 // copies of each tile, so one hobby can fill a whole trail
const IDLE_AFTER = 2600
const LIFE = 1900

function HobbyIcon({ icon, variant }) {
  const set = HOBBY_ICONS[icon] || HOBBY_ICONS.star
  return (
    <svg viewBox="0 0 120 120" focusable="false">
      <rect width="120" height="120" rx="26" fill={set.bg} />
      {set.art[variant % set.art.length]}
    </svg>
  )
}

// Moving over this area deals out hobby tiles that fade behind the pointer.
// Pointing at one hobby deals only that hobby's tiles and shows its description.
export default function HobbyTrail({ items }) {
  const [active, setActive] = useState(0)
  const stageRef = useRef(null)
  const tileRefs = useRef([])
  const only = useRef(null) // index of the hobby under the pointer, or null for a mix
  const burst = useRef(() => {})

  const tiles = useMemo(() => {
    const kinds = items.map((item, hobby) => {
      const icon = HOBBY_ICONS[item.icon] ? item.icon : 'star'
      const icons = HOBBY_ICONS[icon].art.map((_, variant) => ({ hobby, icon, variant }))
      const photos = (item.images || []).map((photo) => ({ hobby, photo }))
      return [...icons, ...photos]
    })
    // Interleave the hobbies so the mixed trail never repeats one twice in a row.
    const most = Math.max(...kinds.map((k) => k.length))
    const list = []
    for (let c = 0; c < COPIES; c++) {
      for (let v = 0; v < most; v++) kinds.forEach((k) => k[v] && list.push(k[v]))
    }
    return list
  }, [items])

  useEffect(() => {
    const stage = stageRef.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const free = tiles.map(() => 0) // time at which each tile can be used again
    let next = 0
    let z = 0
    let lastDrop = null
    let touched = -Infinity
    let raf = 0
    let visible = false

    const drop = (x, y, from) => {
      const now = performance.now()
      let pick = -1
      for (let n = 0; n < tiles.length; n++) {
        const i = (next + n) % tiles.length
        if ((only.current === null || tiles[i].hobby === only.current) && free[i] <= now) {
          pick = i
          break
        }
      }
      const el = tileRefs.current[pick]
      if (!el) return
      next = pick + 1
      free[pick] = now + LIFE
      const w = el.offsetWidth
      const h = el.offsetHeight
      const px = clamp(x - w / 2, 4, stage.clientWidth - w - 4)
      const floor = stage.querySelector('.hobby__info').offsetTop // keep tiles off the description
      const py = clamp(y - h / 2, 0, floor - h)
      const dx = (x - from.x) * 0.35
      const dy = (y - from.y) * 0.35
      const tilt = ((z % 3) - 1) * 9
      const at = (ox, oy, s) => `translate(${px + ox}px, ${py + oy}px) rotate(${tilt}deg) scale(${s})`
      el.style.zIndex = ++z
      el.animate(
        reduce
          ? [
              { opacity: 0, transform: at(0, 0, 1) },
              { opacity: 1, transform: at(0, 0, 1), offset: 0.2 },
              { opacity: 1, transform: at(0, 0, 1), offset: 0.7 },
              { opacity: 0, transform: at(0, 0, 1) },
            ]
          : [
              { opacity: 0, transform: at(-dx, -dy, 0.5) },
              { opacity: 1, transform: at(0, 0, 1), offset: 0.2 },
              { opacity: 1, transform: at(dx * 0.2, dy * 0.2, 1), offset: 0.62 },
              { opacity: 0, transform: at(dx * 0.4, dy * 0.4 + 36, 0.85) },
            ],
        { duration: LIFE, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      )
    }

    const trail = (x, y, gap) => {
      if (lastDrop && Math.hypot(x - lastDrop.x, y - lastDrop.y) < gap) return
      drop(x, y, lastDrop || { x, y })
      lastDrop = { x, y }
    }

    const local = (e) => {
      const r = stage.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }

    const onMove = (e) => {
      touched = performance.now()
      const p = local(e)
      trail(p.x, p.y, clamp(stage.clientWidth * 0.075, 58, 100))
    }

    // Clicking or tapping a hobby throws a handful of its tiles.
    burst.current = (e) => {
      if (reduce) return
      touched = performance.now()
      const r = stage.getBoundingClientRect()
      const b = e.currentTarget.getBoundingClientRect()
      const c = { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 }
      const spread = Math.min(230, stage.clientWidth * 0.34)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - 1.2
        drop(c.x + Math.cos(a) * spread, c.y + Math.sin(a) * spread * 0.75, c)
      }
    }

    // With no pointer (or on a phone) a slow trail runs on its own while the section is on screen.
    const idle = (t) => {
      raf = 0
      if (t - touched > IDLE_AFTER) {
        const x = stage.clientWidth * (0.5 + 0.44 * Math.sin(t * 0.00042))
        const y = stage.clientHeight * (0.5 + 0.42 * Math.sin(t * 0.00095 + 1))
        trail(x, y, clamp(stage.clientWidth * 0.13, 90, 170))
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(idle)
    }
    const start = () => {
      if (!reduce && visible && !document.hidden && !raf) raf = requestAnimationFrame(idle)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(stage)
    stage.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', start)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      stage.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', start)
    }
  }, [tiles])

  const point = (i) => {
    only.current = i
    setActive(i)
  }

  return (
    <div className="hobby" ref={stageRef}>
      <div className="hobby__tiles" aria-hidden="true">
        {tiles.map((t, i) => (
          <div
            key={i}
            className={`hobby__tile${t.photo ? ' hobby__tile--photo' : ''}`}
            ref={(el) => {
              tileRefs.current[i] = el
            }}
          >
            {t.photo ? <img src={asset(t.photo)} alt="" draggable="false" /> : <HobbyIcon icon={t.icon} variant={t.variant} />}
          </div>
        ))}
      </div>
      <ul className="hobby__names">
        {items.map((item, i) => (
          <li key={item.name}>
            <button
              type="button"
              className={i === active ? 'is-on' : ''}
              aria-pressed={i === active}
              onPointerEnter={() => point(i)}
              onPointerLeave={() => {
                only.current = null
              }}
              onFocus={() => setActive(i)}
              onClick={(e) => {
                point(i)
                burst.current(e)
              }}
            >
              {item.name}
            </button>
          </li>
        ))}
      </ul>
      {/* All descriptions share one grid cell, so the height never jumps. */}
      <div className="hobby__info">
        {items.map((item, i) => (
          <p key={item.name} className={i === active ? 'is-on' : ''}>
            {item.description}
          </p>
        ))}
      </div>
    </div>
  )
}
