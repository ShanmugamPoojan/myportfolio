import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import Mosaic from './Mosaic'
import Reveal from './Reveal'
import SectionHead from './SectionHead'
import { clamp } from '../utils/asset'
import { has } from '../utils/data'

const START_GAP = 90 // px of path above the first chapter
const END_GAP = 120 // px of path below the last chapter
const CURVE = 1 // how far the path bends around each card: 0 is straight, 1 is a full curve
const PHONE = 860 // px; on screens up to this width the path stays straight beside the cards

function Chapter({ chapter, number, innerRef }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const hasMedia = has(chapter.image)
  // `description` is a list of paragraphs (plain text works too).
  // The first one is always visible, the rest open with "View More".
  const [first, ...rest] = [chapter.description].flat().filter(Boolean)
  return (
    <Reveal as="article" className="wcard chapter" innerRef={innerRef}>
      <div className="whead">
        <span className="wn">{String(number).padStart(2, '0')}</span>
        <span className="wt">Chapter</span>
        <span className="wline" />
      </div>
      <div className={`chapter__body${hasMedia ? ' has-media' : ''}`}>
        <div className="chapter__text">
          <h3>{chapter.title}</h3>
          {chapter.subTitle && <p className="chapter__sub">{chapter.subTitle}</p>}
          <time className="pill">{chapter.duration}</time>
          {first && <p>{first}</p>}
        </div>
        {hasMedia && <Mosaic images={chapter.image} label={chapter.title} />}
        {rest.length > 0 && (
          <div className="chapter__more">
            <div id={id} className={`more${open ? ' open' : ''}`} inert={!open}>
              <div>
                {rest.map((text, i) => (
                  <p key={i}>{text}</p>
                ))}
              </div>
            </div>
            <button type="button" className="mbtn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
              {open ? 'View Less <<' : 'View More >>'}
            </button>
          </div>
        )}
      </div>
    </Reveal>
  )
}

export default function Journey({ headings, intro, chapters, achievements, notes }) {
  const routeRef = useRef(null)
  const cardRefs = useRef([])
  const drawRef = useRef(null)
  const arrowRef = useRef(null)
  const lenRef = useRef(0)
  const [geo, setGeo] = useState(null)
  const [startOn, setStartOn] = useState(false)
  const [endOn, setEndOn] = useState(false)

  // Measures the chapter cards and builds the winding path that connects them:
  // it bends around the outside of each card (straight on phones), then swings across the gap to the next one.
  const build = useCallback(() => {
    const route = routeRef.current
    const cards = cardRefs.current.slice(0, chapters.length).filter(Boolean)
    if (!route || !cards.length) return
    const W = route.offsetWidth
    const H = route.offsetHeight
    const cx = W / 2
    const curve = innerWidth <= PHONE ? 0 : CURVE
    const P = cards.map((c) => {
      const onLeft = c.offsetLeft > W * 0.04 // the free space is left of this card
      const edge = onLeft ? c.offsetLeft : c.offsetLeft + c.offsetWidth
      const room = onLeft ? edge : W - edge
      const out = onLeft ? -1 : 1 // direction away from the card
      const t = c.offsetTop
      const h = c.offsetHeight
      const near = room * (0.5 - 0.28 * curve) // distance from the card at its corners
      const far = room * (0.5 + 0.34 * curve) // and halfway down
      // `lean` is the slope at the corners, `pull` how long the path keeps it
      return { t, m: t + h / 2, b: t + h, near: edge + out * near, far: edge + out * far, lean: out * 2 * curve, pull: (far - near) * 0.45 }
    })
    // Down one side of a card: corner, widest point, corner.
    const around = (p) =>
      ` C${p.near + p.lean * p.pull} ${p.t + p.pull} ${p.far} ${p.m - (p.m - p.t) * 0.6} ${p.far} ${p.m}` +
      ` C${p.far} ${p.m + (p.b - p.m) * 0.6} ${p.near + p.lean * p.pull} ${p.b - p.pull} ${p.near} ${p.b}`
    const k0 = START_GAP * 0.55
    let d = `M${cx} ${P[0].t - START_GAP} C${cx} ${P[0].t - START_GAP + k0} ${P[0].near - P[0].lean * k0} ${P[0].t - k0} ${P[0].near} ${P[0].t}${around(P[0])}`
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i]
      const b = P[i + 1]
      const k = (b.t - a.b) * 0.55
      d += ` C${a.near - a.lean * k} ${a.b + k} ${b.near - b.lean * k} ${b.t - k} ${b.near} ${b.t}${around(b)}`
    }
    const last = P[P.length - 1]
    const k1 = END_GAP * 0.55
    d += ` C${last.near - last.lean * k1} ${last.b + k1} ${cx} ${last.b + END_GAP - k1} ${cx} ${last.b + END_GAP}`
    const next = {
      W,
      H,
      d,
      nodes: P.map((p) => ({ x: p.far, y: p.m })),
      fin: { x: cx, y: last.b + END_GAP },
      start: { x: cx, y: P[0].t - START_GAP - 12 },
      end: { x: cx, y: last.b + END_GAP + 26 },
    }
    setGeo((prev) => (prev && prev.d === next.d && prev.W === W && prev.H === H ? prev : next))
  }, [chapters.length])

  // Draws the path as you scroll and turns the arrow to follow its direction.
  const progress = useCallback(() => {
    const route = routeRef.current
    const draw = drawRef.current
    const arrow = arrowRef.current
    const len = lenRef.current
    if (!route || !draw || !arrow || !len) return
    const r = route.getBoundingClientRect()
    const q = clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1)
    const at = len * q
    draw.style.strokeDashoffset = len * (1 - q)
    const a = draw.getPointAtLength(Math.max(0, at - 3))
    const b = draw.getPointAtLength(Math.min(len, at + 3))
    const p = draw.getPointAtLength(at)
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90
    arrow.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`)
    setEndOn(q > 0.95)
    setStartOn(r.top < innerHeight * 0.9)
  }, [])

  useLayoutEffect(() => {
    const draw = drawRef.current
    if (!draw) return
    lenRef.current = draw.getTotalLength()
    draw.style.strokeDasharray = lenRef.current
    progress()
  }, [geo, progress])

  useEffect(() => {
    build()
    const ro = 'ResizeObserver' in window ? new ResizeObserver(build) : null
    ro?.observe(routeRef.current)
    addEventListener('resize', build)
    document.fonts?.ready.then(build)
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        progress()
      })
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro?.disconnect()
      removeEventListener('resize', build)
      removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [build, progress])

  return (
    <section className="sec" id="journey">
      <div className="wrap">
        <SectionHead head={headings.journey} />
        {intro && (
          <Reveal as="p" className="sub sub--wide">
            {intro}
          </Reveal>
        )}

        {has(achievements) && (
          <>
            <Reveal as="h3" className="h3s">
              {headings.achievements?.title}
            </Reveal>
            <ul className="ach">
              {achievements.map((a) => (
                <Reveal as="li" key={a}>
                  {a}
                </Reveal>
              ))}
            </ul>
          </>
        )}

        <div className="route" ref={routeRef}>
          {geo && (
            <svg className="route__svg" width={geo.W} height={geo.H} viewBox={`0 0 ${geo.W} ${geo.H}`} aria-hidden="true" focusable="false">
              <path className="route__base" d={geo.d} />
              <path ref={drawRef} className="route__draw" d={geo.d} />
              {geo.nodes.map((n) => (
                <circle key={`${n.x}-${n.y}`} className="route__node" cx={n.x} cy={n.y} r="7" />
              ))}
              <circle className="route__node route__node--fin" cx={geo.fin.x} cy={geo.fin.y} r="11" />
              <path ref={arrowRef} className="route__arrow" d="M0 -13 L10 11 L0 5 L-10 11 Z" />
            </svg>
          )}
          {chapters.map((c, i) => (
            <Chapter
              key={c.id ?? i}
              chapter={c}
              number={c.id ?? i}
              innerRef={(el) => {
                cardRefs.current[i] = el
              }}
            />
          ))}
          {geo && (
            <>
              <div className={`rnote rnote--start${startOn ? ' on' : ''}`} style={{ left: geo.start.x, top: geo.start.y }}>
                <em>{notes.start}</em>
                <small>{notes.startSub}</small>
              </div>
              <div className={`rnote rnote--end${endOn ? ' on' : ''}`} style={{ left: geo.end.x, top: geo.end.y }}>
                <em>{notes.end}</em>
                <small>{notes.endSub}</small>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}