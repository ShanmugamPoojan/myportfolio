import { useEffect, useMemo, useRef, useState } from 'react'
import { clamp } from '../utils/asset'
import { HOME, buildTree, complete, run, showPath } from '../utils/terminalFiles'

const KEEP = 120 // printed lines kept before the oldest ones drop off

const hasMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches

const Prompt = ({ path }) => (
  <span className="tprompt">
    <span className="tdir">{showPath(path)}</span> ${' '}
  </span>
)

// Shown at the top, so visitors know what to type.
const Guide = () => (
  <div className="tguide">
    <p>Take a look around my life. Type a command and press Enter.</p>
    <dl>
      <dt>ls</dt>
      <dd>see what is in this folder</dd>
      <dt>
        cd <span className="tdir">projects</span>
      </dt>
      <dd>open a folder</dd>
      <dt>cd ..</dt>
      <dd>go back</dd>
    </dl>
  </div>
)

export default function Terminal({ title, projects, journey, interests }) {
  const tree = useMemo(() => buildTree({ projects, journey, interests }), [projects, journey, interests])
  const [open, setOpen] = useState(false) // starts minimized, visible as a launcher
  const [collapsed, setCollapsed] = useState(false)
  const [cwd, setCwd] = useState(HOME)
  const [rows, setRows] = useState([])
  const [text, setText] = useState('')
  const [pos, setPos] = useState(null)
  const winRef = useRef(null)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const drag = useRef(null)
  const past = useRef({ list: [], at: 0 }) // earlier commands, for the up and down keys
  const count = useRef(0)

  const submit = (line) => {
    const result = run(tree, cwd, line)
    count.current += 1
    setRows((r) => [...r, { id: count.current, path: cwd, line, ...result }].slice(-KEEP))
    setCwd(result.cwd)
    setText('')
    if (line.trim()) past.current.list.push(line)
    past.current.at = past.current.list.length
  }

  const onInputKey = (e) => {
    const { list } = past.current
    if (e.key === 'Tab' && !e.shiftKey && text.trim()) {
      e.preventDefault()
      setText(complete(tree, cwd, text))
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const at = clamp(past.current.at + (e.key === 'ArrowUp' ? -1 : 1), 0, list.length)
      past.current.at = at
      setText(list[at] ?? '')
    }
  }

  const focusInput = () => inputRef.current?.focus({ preventScroll: true })

  // Runs a command from a button, then hands the cursor back to mouse users.
  const tap = (line) => {
    submit(line)
    if (hasMouse()) focusInput()
  }

  // Opens a folder that was clicked in the output.
  const openFolder = (at, name) => tap(at.join('/') === cwd.join('/') ? `cd ${name}` : `cd ${showPath([...at, name])}`)

  // Clicking anywhere in the window is ready to type, unless text is being selected.
  const onBodyClick = (e) => {
    if (!e.target.closest('button') && !String(getSelection())) focusInput()
  }

  // Ready to type as soon as it opens. Not on touch, where the keyboard would cover the guide.
  useEffect(() => {
    if (open && hasMouse()) inputRef.current?.focus({ preventScroll: true })
  }, [open])

  // Keeps the newest line in view.
  useEffect(() => {
    if (rows.length && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [rows])

  // Lifts the window above the on-screen keyboard on phones.
  useEffect(() => {
    const view = window.visualViewport
    if (!open || !view) return undefined
    const lift = () => {
      const hidden = view.scale > 1.05 ? 0 : Math.max(0, innerHeight - view.height - view.offsetTop)
      winRef.current?.style.setProperty('--keyboard', `${Math.round(hidden)}px`)
      if (!hidden) return
      setPos(null) // back to its corner, above the keyboard
      if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
    lift()
    view.addEventListener('resize', lift)
    view.addEventListener('scroll', lift)
    return () => {
      view.removeEventListener('resize', lift)
      view.removeEventListener('scroll', lift)
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  // A dragged position can fall off-screen after a resize, so reset it.
  // Only the width counts: on phones the height changes when the keyboard opens.
  useEffect(() => {
    let width = innerWidth
    const reset = () => {
      if (innerWidth === width) return
      width = innerWidth
      setPos(null)
    }
    addEventListener('resize', reset)
    return () => removeEventListener('resize', reset)
  }, [])

  const onDown = (e) => {
    if (e.target.closest('button') || !winRef.current) return
    const r = winRef.current.getBoundingClientRect()
    drag.current = { ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width }
    e.currentTarget.setPointerCapture(e.pointerId)
    setPos({ x: r.left, y: r.top })
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    setPos({ x: clamp(e.clientX - d.ox, 0, innerWidth - d.w), y: clamp(e.clientY - d.oy, 0, innerHeight - 50) })
  }
  const onUp = () => {
    drag.current = null
  }

  const style = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined

  return (
    <>
      <button type="button" className={`tlaunch${open ? '' : ' on'}`} onClick={() => setOpen(true)} aria-label="Open terminal" aria-expanded={open} tabIndex={open ? -1 : 0}>
        <span className="tlaunch__icon" aria-hidden="true">
          &gt;_
        </span>
        <span className="tlaunch__label">terminal</span>
      </button>

      <div ref={winRef} className={`term${open ? ' open' : ''}${collapsed ? ' min' : ''}`} style={style} role="region" aria-label="Terminal" inert={!open}>
        <div className="bar" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <span className="dots">
            <button type="button" className="dot dot--r" aria-label="Minimize terminal" onClick={() => setOpen(false)} />
            <button type="button" className="dot dot--y" aria-label="Minimize terminal" onClick={() => setOpen(false)} />
            <button type="button" className="dot dot--g" aria-label={collapsed ? 'Expand terminal' : 'Collapse terminal'} onClick={() => setCollapsed((c) => !c)} />
          </span>
          <span className="bar__title">{title}</span>
          <button type="button" className="tmin" aria-label="Minimize terminal" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M2 6h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="body" ref={bodyRef} onClick={onBodyClick}>
          <Guide />
          <div role="log" aria-label="Terminal output">
            {rows.map((row) => (
              <div key={row.id}>
                <div className="line">
                  <Prompt path={row.path} />
                  {row.line}
                </div>
                {row.error && <div className="line terr">{row.error}</div>}
                {row.list && (
                  <div className="line tlist">
                    {row.list.length === 0 && <span>nothing here yet</span>}
                    {row.list.map(({ name, folder }) =>
                      folder ? (
                        <button type="button" key={name} className="tdir" title={`Open ${name}`} onClick={() => openFolder(row.at, name)}>
                          {name}/
                        </button>
                      ) : (
                        <span key={name} className="tfile">
                          {name}
                        </span>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <form
            className="line tinput"
            onSubmit={(e) => {
              e.preventDefault()
              submit(text)
            }}
          >
            <Prompt path={cwd} />
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onInputKey}
              placeholder={rows.length ? '' : 'type ls'}
              aria-label="Type ls or cd"
              maxLength={80}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
            />
          </form>
        </div>
        <div className="tbar">
          <button type="button" onClick={() => tap('ls')}>
            ls
          </button>
          <button type="button" onClick={() => tap('cd ..')}>
            cd ..
          </button>
          <span className="tkey">
            <span className="tdir">folder/</span>
            <span className="tfile">file</span>
          </span>
        </div>
      </div>
    </>
  )
}