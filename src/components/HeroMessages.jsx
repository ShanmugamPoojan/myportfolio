import { useEffect, useRef, useState } from 'react'
import { clamp } from '../utils/asset'

const STAY = 3300 // ms a message stays up
const GAP = [1500, 3000] // random pause between two messages
const SPACE = 14 // px kept clear around text, controls and other messages

const BURST = Array.from({ length: 36 }, (_, i) => {
  const a = (i / 36) * Math.PI * 2
  const r = i % 2 ? 41 : 48 + (i % 3) * 2
  return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`
}).join('')
const OVAL = 'M50 1C84 1 100 18 100 50C100 82 84 99 50 99C43 99 37 98.5 31 97C27 108 19 116 9 120C15 111 17 101 15.5 90C5 82 0 68 0 50C0 18 16 1 50 1Z'

const between = (a, b) => a + Math.random() * (b - a)
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1])
const hits = (a, b) => a.l < b.r + SPACE && a.r > b.l - SPACE && a.t < b.b + SPACE && a.b > b.t - SPACE

// Pops messages up one by one at random free spots around the heading. A message never moves once it is up.
export default function HeroMessages({ messages }) {
  const refs = useRef([])
  const [spots, setSpots] = useState({}) // index -> { x, y, fx, fy, tilt, on }

  useEffect(() => {
    if (!messages.length) return undefined
    const hero = refs.current[0].parentElement
    const text = hero.querySelector('.hero__text')
    const live = new Map() // index -> rect of the message currently up
    const timers = new Set()
    let last = -1
    let visible = true

    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id)
        fn()
      }, ms)
      timers.add(id)
    }

    const local = (r) => {
      const h = hero.getBoundingClientRect()
      return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top }
    }

    // Everything a message must not cover: each line of text, the buttons and the fixed controls.
    const obstacles = () => {
      const list = []
      text.querySelectorAll('.tag, h1, p').forEach((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        for (const r of range.getClientRects()) list.push(local(r))
      })
      text.querySelectorAll('.btn').forEach((el) => list.push(local(el.getBoundingClientRect())))
      document.querySelectorAll('.nav, .theme, .tlaunch.on, .term.open').forEach((el) => list.push(local(el.getBoundingClientRect())))
      return list
    }

    const place = (el) => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      const W = hero.clientWidth
      const head = local(text.getBoundingClientRect())
      const lines = document.createRange()
      lines.selectNodeContents(text.querySelector('h1'))
      const right = Math.max(...[...lines.getClientRects()].map((r) => local(r).r))
      const blocked = [...obstacles(), ...live.values()]
      const minX = clamp(head.l - 30, 10, W)
      const maxX = Math.min(W - w - 12, right + 260)
      const minY = Math.max(72, head.t - 280)
      const maxY = Math.min(hero.clientHeight - h - 24, head.b + 20)
      for (let n = 0; n < 90; n++) {
        const x = between(minX, maxX)
        const y = between(minY, maxY)
        const box = { l: x, t: y, r: x + w, b: y + h * 1.2 }
        if (blocked.some((b) => hits(box, b))) continue
        const below = y > (head.t + head.b) / 2
        const isRight = x + w / 2 > (head.l + right) / 2
        return { box, spot: { x, y, fx: isRight ? 1 : -1, fy: below ? -1 : 1, tilt: between(-3, 3), on: true } }
      }
      return null
    }

    const hide = (i) => {
      later(() => live.delete(i), 700) // let it fade out before it may pop up somewhere else
      setSpots((s) => ({ ...s, [i]: { ...s[i], on: false } }))
    }

    const pop = () => {
      const most = hero.clientWidth < 700 ? 2 : 3
      if (visible && !document.hidden && live.size < most) {
        const free = shuffle(messages.map((_, i) => i).filter((i) => !live.has(i) && i !== last))
        for (const i of free) {
          const found = place(refs.current[i])
          if (!found) continue
          last = i
          live.set(i, found.box)
          setSpots((s) => ({ ...s, [i]: found.spot }))
          later(() => hide(i), STAY)
          break
        }
      }
      later(pop, between(...GAP))
    }

    // Spots are worked out for one screen size, so clear them when it changes.
    let width = innerWidth
    const onResize = () => {
      if (innerWidth === width) return
      width = innerWidth
      ;[...live.keys()].forEach(hide)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(hero)
    addEventListener('resize', onResize)
    later(pop, 900)
    return () => {
      timers.forEach(clearTimeout)
      io.disconnect()
      removeEventListener('resize', onResize)
    }
  }, [messages])

  return messages.map((m, i) => {
    const s = spots[i]
    return (
      <div
        key={m.text}
        ref={(el) => {
          refs.current[i] = el
        }}
        className={`balloon balloon--${m.style || 'talk'}${s?.on ? ' on' : ''}`}
        style={{ left: s?.x ?? 0, top: s?.y ?? 0, '--tilt': `${s?.tilt ?? 0}deg` }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ transform: `scale(${s?.fx ?? 1}, ${s?.fy ?? 1})` }}>
          <path d={m.style === 'shout' ? `${BURST}Z` : OVAL} />
        </svg>
        {m.text}
      </div>
    )
  })
}
