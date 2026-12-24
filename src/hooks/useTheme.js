import { useCallback, useEffect, useState } from 'react'
import raw from '../data/portfolio.json'

const KEY = 'pf-look'
const SETTLE = 160 // ms a section has to stay on screen before the colours change
const JUMP_END = 180 // ms without scrolling that ends a jump from a menu link

// The colours change to the next theme in this list, then start again: whenever you scroll
// into another section of the nav menu, and when you press the round button.
// The colours of each theme are in styles/themes.css; `page` and `spot` here only paint the button.
export const THEMES = [
  { id: 'red', name: 'red', page: '#ffffff', spot: '#d90429' },
  { id: 'black', name: 'black', page: '#0c0c0e', spot: '#ff4058' },
  { id: 'blue', name: 'blue', page: '#2450f5', spot: '#ffe14d' },
  { id: 'yellow', name: 'yellow', page: '#ffd60a', spot: '#5b17d6' },
  { id: 'pink', name: 'pink', page: '#ff6fae', spot: '#1b1bb3' },
]

const read = () => {
  try {
    return Math.max(0, THEMES.findIndex((t) => t.id === localStorage.getItem(KEY)))
  } catch {
    return 0
  }
}

// The nav section on screen: the last one whose top has passed 40% of the window (same rule as Nav).
const sectionOnScreen = () => {
  const links = raw.navigation?.links || []
  let current = links[0]?.target
  links.forEach(({ target }) => {
    const el = document.getElementById(target)
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) current = target
  })
  return current
}

// Calls `onChange` each time the visitor arrives in another nav section.
function useSectionChange(onChange) {
  useEffect(() => {
    let last = null // unknown until the page has settled, so loading never changes the colours
    let next = null // the section waiting to be counted
    let raf = 0
    let settle = 0
    let jump = 0

    const check = () => {
      raf = 0
      if (last === null || jump) return
      const now = sectionOnScreen()
      if (now === next) return // still waiting for the same section, or nothing new
      next = now
      clearTimeout(settle)
      if (now === last) return
      settle = setTimeout(() => {
        last = now
        onChange()
      }, SETTLE)
    }
    // A menu link can fly past several sections: only the one it lands on counts.
    const endJump = () => {
      jump = 0
      check()
    }
    const onScroll = () => {
      if (jump) {
        clearTimeout(jump)
        jump = setTimeout(endJump, JUMP_END)
      } else if (!raf) raf = requestAnimationFrame(check)
    }
    const onClick = (e) => {
      if (!e.target.closest?.('a[href^="#"]')) return
      clearTimeout(settle)
      next = last
      clearTimeout(jump)
      jump = setTimeout(endJump, 400)
    }

    const ready = setTimeout(() => {
      last = sectionOnScreen()
      next = last
    }, 500)
    addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('click', onClick)
    return () => {
      clearTimeout(ready)
      clearTimeout(settle)
      clearTimeout(jump)
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      document.removeEventListener('click', onClick)
    }
  }, [onChange])
}

export default function useTheme() {
  const [index, setIndex] = useState(read)
  const theme = THEMES[index]

  useEffect(() => {
    document.documentElement.dataset.theme = theme.id
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.page)
    try {
      localStorage.setItem(KEY, theme.id)
    } catch {
      /* storage unavailable, ignore */
    }
  }, [theme])

  const cycle = useCallback(() => setIndex((i) => (i + 1) % THEMES.length), [])
  useSectionChange(cycle)
  return { theme, next: THEMES[(index + 1) % THEMES.length], cycle }
}