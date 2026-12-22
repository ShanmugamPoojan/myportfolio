import { useMemo, useState } from 'react'
import { groupBy } from '../utils/data'
import { iconFor } from '../utils/genre'
import Carousel from './Carousel'
import GenreIcon from './GenreIcon'

const TONES = 5 // cover colours per theme, see styles/themes.css

// Biggest title size (px) that still fits the longest word on one line.
const titleSize = (title) => {
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length))
  return Math.max(11, Math.min(title.length > 24 ? 19 : 24, 228 / longest)).toFixed(1)
}

// A flat cover: title, genre icon and author inside a thin frame.
const Book = ({ book }) => (
  <span className={`book book--${book.tone}`}>
    <span className="book__frame">
      <strong style={{ fontSize: `${titleSize(book.title)}px` }}>{book.title}</strong>
      <GenreIcon name={iconFor(book.genre)} />
      {book.genre && <span className="book__genre">{book.genre}</span>}
      {book.author && <span className="book__author">{book.author}</span>}
    </span>
  </span>
)

// Every genre in the JSON gets its own filter button and icon.
export default function Books({ books }) {
  const [genre, setGenre] = useState(null)
  const { genres, all } = useMemo(() => {
    const groups = groupBy(books, 'genre', 'Other')
    return {
      genres: groups.map(([name]) => name),
      all: groups.flatMap(([name, list]) => list.map((b) => ({ ...b, genre: name }))).map((b, i) => ({ ...b, tone: i % TONES })),
    }
  }, [books])

  return (
    <>
      {genres.length > 1 && (
        <div className="filters" role="group" aria-label="Filter books by genre">
          {[null, ...genres].map((name) => (
            <button key={name ?? 'all'} type="button" aria-pressed={genre === name} onClick={() => setGenre(name)}>
              {name ?? 'All'}
            </button>
          ))}
        </div>
      )}
      <Carousel
        key={genre ?? 'all'}
        items={genre ? all.filter((b) => b.genre === genre) : all}
        label="Books"
        render={(b) => <Book book={b} />}
        nameOf={(b) => (b.author ? `${b.title} by ${b.author}` : b.title)}
        captionOf={(b) => b.genre}
      />
    </>
  )
}