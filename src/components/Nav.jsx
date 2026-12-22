import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

// Links come from `navigation` in the JSON. On small screens they fold into a menu button.
export default function Nav({ brand, links }) {
  const [active, setActive] = useState(links[0]?.target)
  const [hover, setHover] = useState(null)
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const refs = useRef({})
  const navRef = useRef(null)
  const burgerRef = useRef(null)

  const measure = useCallback(() => {
    const el = refs.current[hover ?? active]
    if (el && el.offsetWidth) setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
  }, [hover, active])

  useLayoutEffect(measure, [measure])

  useEffect(() => {
    addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => removeEventListener('resize', measure)
  }, [measure])

  // Scroll spy: the last section whose top has passed 40% of the viewport is "active".
  useEffect(() => {
    let raf = 0
    const spy = () => {
      raf = 0
      const line = innerHeight * 0.4
      let cur = links[0]?.target
      links.forEach(({ target }) => {
        const el = document.getElementById(target)
        if (el && el.getBoundingClientRect().top <= line) cur = target
      })
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy)
    }
    spy()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [links])

  // The open menu closes with Escape or a tap outside it.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burgerRef.current?.focus()
    }
    const onDown = (e) => !navRef.current?.contains(e.target) && setOpen(false)
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <nav ref={navRef} className={`nav${open ? ' is-open' : ''}`} aria-label="Primary" onMouseLeave={() => setHover(null)}>
      <a className="nav__brand" href={`#${links[0]?.target}`} onClick={() => setOpen(false)}>
        {brand}
      </a>
      <button ref={burgerRef} type="button" className="nav__burger" aria-expanded={open} aria-controls="nav-links" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
        <i />
        <i />
        <i />
      </button>
      <div className="nav__links" id="nav-links">
        <span className="nav__ind" aria-hidden="true" style={{ width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }} />
        {links.map(({ label, target }) => (
          <a
            key={target}
            href={`#${target}`}
            ref={(el) => {
              refs.current[target] = el
            }}
            className={`nav__link${(hover ?? active) === target ? ' is-on' : ''}`}
            aria-current={active === target ? 'true' : undefined}
            onMouseEnter={() => setHover(target)}
            onFocus={() => setHover(target)}
            onBlur={() => setHover(null)}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  )
}
