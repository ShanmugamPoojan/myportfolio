import { useEffect, useRef } from 'react'
import { clamp } from '../utils/asset'

const LAND_AFTER = 500 // ms without cursor movement before the plane starts to sink
const TAP_FLIGHT = 1500 // ms it flies towards a tap on touch screens
const TRAIL = 70
const UP = -Math.PI / 2

const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const ease = (k) => (1 - Math.cos(Math.PI * k)) / 2

// A paper plane that follows the cursor behind the page content.
// When the cursor stops it sinks slowly, swaying from side to side with its trail behind it,
// lands at the bottom of the screen and stays completely still.
export default function PaperPlane() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const cv = canvasRef.current
    const cx = cv.getContext('2d')
    const hero = document.getElementById('top')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const plane = { x: 0, y: 0, a: UP, v: 2, bank: 0, scale: 1 }
    const pointer = { x: -1, y: -1 }
    let mode = 'rest' // 'fly', 'land', 'fade' (landed, trail going out) or 'rest'
    let side = 'left'
    let from = null // pose at the start of a landing
    let trail = []
    let W = 0
    let H = 0
    let accent = '#d90429'
    let ink = '#0b0b0b'
    let paper = { top: '#ff3650', under: '#c40021', fold: '#5e0010' }
    let raf = 0
    let last = 0
    let flyUntil = 0

    const wide = () => W >= 1000

    // Lands in the empty margin beside the content when there is one (on the right it sits on top of the
    // terminal button), otherwise at the bottom centre.
    const pad = () => {
      const margin = (W - (W >= 1600 ? 1180 : 1080)) / 2
      const beside = margin >= 70
      const scale = beside ? 1.6 : 1.25
      const button = beside && side === 'right' && document.querySelector('.tlaunch.on')?.getBoundingClientRect()
      if (button) return { x: (button.left + button.right) / 2, y: button.top - 16 * scale - 4, a: UP, bank: 0, scale, beside, top: true }
      return { top: false, x: beside ? margin / 2 : W / 2, y: H - 16 * scale - 16, a: UP, bank: 0, scale, beside }
    }

    // Without a free margin the landed plane turns faint once there is text to read behind it.
    const quiet = () => {
      cv.classList.toggle('is-faint', mode !== 'fly' && !pad().beside && scrollY > hero.offsetHeight * 0.35)
    }

    const draw = () => {
      cx.clearRect(0, 0, W, H)
      cx.fillStyle = accent
      trail.forEach((p, i) => {
        cx.globalAlpha = (i / trail.length) ** 1.3 * 0.85
        cx.beginPath()
        cx.arc(p.x, p.y, 2.3, 0, 6.284)
        cx.fill()
      })
      cx.globalAlpha = 1
      if ((mode === 'rest' || mode === 'fade') && !plane.top) {
        // the ground under a landed plane
        const s = plane.scale
        cx.strokeStyle = ink
        cx.lineWidth = 3
        cx.lineCap = 'round'
        cx.beginPath()
        cx.moveTo(plane.x - 21 * s, H - 9)
        cx.lineTo(plane.x + 21 * s, H - 9)
        cx.stroke()
      }
      const facet = (color, pts) => {
        cx.fillStyle = color
        cx.beginPath()
        pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y)))
        cx.closePath()
        cx.fill()
      }
      cx.save()
      cx.translate(plane.x, plane.y)
      cx.rotate(plane.a)
      cx.scale(plane.scale, plane.scale * (1 - Math.min(0.45, Math.abs(plane.bank))))
      facet(paper.top, [[24, 0], [-16, -15], [-9, -2.5]])
      facet(paper.under, [[24, 0], [-16, 15], [-9, 2.5]])
      facet(paper.fold, [[24, 0], [-9, -2.5], [-15, 0], [-9, 2.5]])
      cx.restore()
    }

    const mark = () => {
      const tail = trail[trail.length - 1]
      if (!tail || Math.hypot(plane.x - tail.x, plane.y - tail.y) > 14) trail.push({ x: plane.x, y: plane.y })
      if (trail.length > TRAIL) trail.shift()
    }

    const fly = (dt) => {
      const dx = pointer.x - plane.x
      const dy = pointer.y - plane.y
      const err = shortest(Math.atan2(dy, dx) - plane.a)
      const turn = clamp(err * 0.12, -0.09, 0.09) * dt
      plane.a += turn
      plane.bank += (turn * 9 - plane.bank) * 0.12
      plane.v += (Math.min(15, 3.2 + Math.hypot(dx, dy) * 0.022) - plane.v) * 0.08
      plane.scale += ((wide() ? 2.5 : 1.7) - plane.scale) * 0.08
      plane.x += Math.cos(plane.a) * plane.v * dt
      plane.y += Math.sin(plane.a) * plane.v * dt
      const m = 15 * plane.scale
      plane.x = clamp(plane.x, m, W - m)
      plane.y = clamp(plane.y, m, H - m)
      mark()
    }

    const settle = () => {
      mode = 'rest'
      trail = []
      Object.assign(plane, pad(), { v: 2 })
      quiet()
      draw()
    }

    const sink = (t) => {
      mode = 'land'
      side = plane.x > W / 2 ? 'right' : 'left'
      const to = pad()
      const ms = clamp(1500 + Math.hypot(to.x - plane.x, to.y - plane.y) * 4.5, 2400, 5200)
      from = { ...plane, t, ms, waves: Math.max(2, Math.round(ms / 1100)) }
      quiet()
    }

    const land = (t) => {
      const k = Math.min(1, (t - from.t) / from.ms)
      const to = pad()
      const e = ease(k)
      for (const key of ['bank', 'scale']) plane[key] = from[key] + (to[key] - from[key]) * e
      const swing = k * Math.PI * from.waves
      const calm = Math.min(1, k * 4) * (1 - k)
      // What is left of its speed carries it on for a moment before it starts to sink.
      const carry = from.v * (from.ms / 16.7) * k * (1 - k) ** 7
      const m = 15 * plane.scale
      plane.x = clamp(from.x + (to.x - from.x) * e + Math.sin(swing) * Math.min(44, W * 0.1) * calm + Math.cos(from.a) * carry, m, W - m)
      plane.y = Math.min(from.y + (to.y - from.y) * e + Math.sin(from.a) * carry, H - m)
      plane.a = from.a + shortest(UP - from.a) * ease(Math.min(1, k * 2.4)) + Math.cos(swing) * 0.42 * calm
      mark()
      if (k === 1) {
        mode = 'fade'
        Object.assign(plane, to)
      }
    }

    // The loop stops as soon as the plane has landed.
    const frame = (t) => {
      raf = 0
      const dt = Math.min(3, (t - last) / 16.7 || 1)
      last = t
      if (mode === 'fly' && t > flyUntil) {
        sink(t)
      }
      if (mode === 'fly') fly(dt)
      else if (mode === 'land') land(t)
      else if (trail.length) trail.splice(0, 2)
      else settle()
      if (mode === 'rest') return
      draw()
      raf = requestAnimationFrame(frame)
    }

    const go = (x, y, ms) => {
      if (reduce) return
      pointer.x = x
      pointer.y = y
      flyUntil = performance.now() + ms
      if (mode !== 'fly') {
        mode = 'fly'
        quiet()
      }
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    // Scrolling with a still cursor can also fire move events, so only a real change of position counts.
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      if (pointer.x >= 0 && Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) < 2) return
      go(e.clientX, e.clientY, LAND_AFTER)
    }
    // On touch screens it flies to a tap. Swiping to scroll never wakes it.
    const onTap = (e) => {
      if (e.pointerType === 'touch') go(e.clientX, e.clientY, TAP_FLIGHT)
    }

    const readTheme = () => {
      const css = getComputedStyle(document.documentElement)
      accent = css.getPropertyValue('--accent').trim() || accent
      ink = css.getPropertyValue('--ink').trim() || ink
      const [top, under, fold] = css.getPropertyValue('--plane').trim().split(/\s+/)
      if (fold) paper = { top, under, fold }
      draw()
    }

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      W = document.documentElement.clientWidth
      H = innerHeight
      cv.width = W * dpr
      cv.height = H * dpr
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (mode === 'rest') settle()
      else draw()
    }

    size()
    readTheme()
    const mo = new MutationObserver(readTheme)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerup', onTap, { passive: true })
    addEventListener('resize', size)
    addEventListener('scroll', quiet, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onTap)
      removeEventListener('resize', size)
      removeEventListener('scroll', quiet)
    }
  }, [])

  return <canvas ref={canvasRef} className="plane" aria-hidden="true" />
}
