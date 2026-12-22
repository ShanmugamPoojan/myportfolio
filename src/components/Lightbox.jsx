import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LightboxContext } from '../context/LightboxContext'

export default function LightboxProvider({ children }) {
  const [view, setView] = useState(null) // { list: [{ src, alt }], i }
  const closeRef = useRef(null)
  const open = useCallback((list, i = 0) => setView({ list, i }), [])
  const close = useCallback(() => setView(null), [])
  const step = useCallback((d) => setView((v) => v && { ...v, i: (v.i + d + v.list.length) % v.list.length }), [])
  const isOpen = Boolean(view)
  const item = view?.list[view.i]
  const many = view?.list.length > 1
  const value = useMemo(() => ({ open }), [open])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => removeEventListener('keydown', onKey)
  }, [isOpen, close, step])

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {item && (
        <div className="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={close}>
          <button ref={closeRef} type="button" className="lb__close" onClick={close} aria-label="Close photo">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <img src={item.src} alt={item.alt} onClick={(e) => e.stopPropagation()} />
          {many && (
            <div className="lb__nav" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
                &larr;
              </button>
              <span>
                {view.i + 1} / {view.list.length}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next photo">
                &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </LightboxContext.Provider>
  )
}
