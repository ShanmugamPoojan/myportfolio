import { useEffect, useRef } from 'react'

const STEP = 12 // distance between dots
const REACH = 150 // how far the pointer swells the dots

// Comic dot shading: two shaded corners, plus a patch of dots that swells around the pointer.
export default function BackgroundFX() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const cv = canvasRef.current
    const cx = cv.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, on: false }
    let W = 0
    let H = 0
    let raf = 0
    let ink = '11, 11, 11'
    let corners = [] // dots of the two shaded corners: x, y, radius

    const dots = (list, alpha) => {
      cx.fillStyle = `rgba(${ink}, ${alpha})`
      cx.beginPath()
      for (const [x, y, r] of list) {
        cx.moveTo(x + r, y)
        cx.arc(x, y, r, 0, 6.284)
      }
      cx.fill()
    }

    const draw = () => {
      cx.clearRect(0, 0, W, H)
      const { x: px, y: py, power } = pointer
      if (power < 0.01) {
        dots(corners, 0.5)
        return
      }
      // Corner dots near the pointer are pushed outwards.
      dots(
        corners.map(([x, y, r]) => {
          const d = Math.hypot(x - px, y - py) || 1
          if (d > REACH) return [x, y, r]
          const push = (1 - d / REACH) * 16 * power
          return [x + ((x - px) / d) * push, y + ((y - py) / d) * push, r]
        }),
        0.5,
      )
      const patch = []
      for (let y = Math.floor((py - REACH) / STEP) * STEP; y < py + REACH; y += STEP) {
        for (let x = Math.floor((px - REACH) / STEP) * STEP; x < px + REACH; x += STEP) {
          const f = 1 - Math.hypot(x - px, y - py) / REACH
          if (f > 0.05) patch.push([x, y, f * 5 * power])
        }
      }
      dots(patch, 0.16)
    }

    // Runs only while something is still changing.
    const frame = () => {
      raf = 0
      const p = pointer
      p.x += (p.tx - p.x) * 0.18
      p.y += (p.ty - p.y) * 0.18
      p.power += ((p.on ? 1 : 0) - p.power) * 0.12
      draw()
      const still = Math.hypot(p.tx - p.x, p.ty - p.y) < 0.3 && Math.abs((p.on ? 1 : 0) - p.power) < 0.01
      if (!still) raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      W = innerWidth
      H = innerHeight
      cv.width = W * dpr
      cv.height = H * dpr
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // The lower-left patch stays small, because the text column runs along that side.
      const upper = Math.min(Math.max(W, H) * 0.35, W * 0.55)
      const lower = Math.min(Math.max(W, H) * 0.22, W * 0.34)
      corners = []
      for (let y = STEP / 2; y < H; y += STEP) {
        for (let x = STEP / 2; x < W; x += STEP) {
          const r = (1 - Math.min(Math.hypot(W - x, y) / upper, Math.hypot(x, H - y) / lower)) * 4.2
          if (r > 0.3) corners.push([x, y, r])
        }
      }
      draw()
    }

    const readTheme = () => {
      ink = getComputedStyle(document.documentElement).getPropertyValue('--dots').trim() || ink
      draw()
    }
    const onMove = (e) => {
      if (reduce || e.pointerType === 'touch') return
      if (!pointer.on && pointer.power < 0.05) Object.assign(pointer, { x: e.clientX, y: e.clientY })
      Object.assign(pointer, { tx: e.clientX, ty: e.clientY, on: true })
      wake()
    }
    const onLeave = () => {
      pointer.on = false
      wake()
    }

    build()
    readTheme()
    const mo = new MutationObserver(readTheme)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('resize', build)
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('resize', build)
    }
  }, [])

  return (
    <div className="bg" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
