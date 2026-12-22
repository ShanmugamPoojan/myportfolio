import { useCallback, useEffect, useState } from 'react'

const KEY = 'pf-look'

// The theme button steps through this list and then starts again.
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
  return { theme, next: THEMES[(index + 1) % THEMES.length], cycle }
}
