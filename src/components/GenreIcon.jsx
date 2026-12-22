// Icons for the books, drawn in a 64 x 64 box on a round badge.
const INK = '#0b0b0b'
const PAPER = '#ffffff'
const line = (width = 4) => ({ fill: 'none', stroke: INK, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' })
const shape = { fill: PAPER, stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' }

const ICONS = {
  book: <path d="M32 18C25 12 15 11 7 13V49C15 47 25 48 32 54C39 48 49 47 57 49V13C49 11 39 12 32 18ZM32 18V54" {...shape} />,
  feather: (
    <>
      <path d="M16 46C12 26 28 8 56 7C57 30 44 48 22 49Z" {...shape} />
      <path d="M8 57L40 24M27 37H42M34 30V20" {...line()} />
    </>
  ),
  code: <path d="M20 18L6 32L20 46M44 18L58 32L44 46M37 11L27 53" {...line(6)} />,
  coin: (
    <>
      <circle cx="32" cy="32" r="24" {...shape} />
      <path d="M23 19H41M23 27H41M23 19H28C40 19 40 35 28 35H23L36 47" {...line()} />
    </>
  ),
  person: (
    <>
      <path d="M8 57C8 32 56 32 56 57Z" {...shape} />
      <circle cx="32" cy="20" r="13" {...shape} />
    </>
  ),
  sprout: (
    <>
      <path d="M32 40C32 22 42 12 58 12C58 30 48 40 32 40Z" {...shape} />
      <path d="M32 46C32 32 24 24 8 24C8 38 18 46 32 46Z" {...shape} />
      <path d="M32 40V58M18 58H46" {...line()} />
    </>
  ),
  bulb: (
    <>
      <path d="M22 44C22 36 12 34 12 23A20 18 0 0 1 52 23C52 34 42 36 42 44Z" {...shape} />
      <path d="M24 51H40M28 58H36M32 44V30M25 25L32 31L39 25" {...line()} />
    </>
  ),
  speech: (
    <>
      <path d="M32 8C49 8 59 16 59 28S49 48 32 48C29 48 26 48 23 47L9 57L13 42C8 38 5 34 5 28C5 16 15 8 32 8Z" {...shape} />
      <path d="M32 17V29M32 38V38.1" {...line(6)} />
    </>
  ),
  search: (
    <>
      <circle cx="26" cy="26" r="18" {...shape} />
      <path d="M40 40L57 57" {...line(8)} />
      <path d="M17 25A9 9 0 0 1 26 17" {...line()} />
    </>
  ),
  ghost: (
    <>
      <path d="M11 56V29A21 21 0 0 1 53 29V56L43 49L32 56L21 49Z" {...shape} />
      <path d="M25 27V31M39 27V31" {...line(6)} />
    </>
  ),
  heart: <path d="M32 55C4 36 5 11 20 11C27 11 31 16 32 21C33 16 37 11 44 11C59 11 60 36 32 55Z" {...shape} />,
  rocket: (
    <>
      <path d="M22 36L10 44V54L24 48M42 36L54 44V54L40 48" {...shape} />
      <path d="M32 5C44 14 45 32 41 48H23C19 32 20 14 32 5Z" {...shape} />
      <circle cx="32" cy="25" r="5" {...line()} />
      <path d="M32 54V60" {...line()} />
    </>
  ),
  hourglass: (
    <>
      <path d="M16 8H48C48 24 36 26 36 32S48 40 48 56H16C16 40 28 38 28 32S16 24 16 8Z" {...shape} />
      <path d="M11 8H53M11 56H53M26 19H38M32 32V44" {...line()} />
    </>
  ),
  compass: (
    <>
      <circle cx="32" cy="32" r="25" {...shape} />
      <path d="M44 20L36 36L20 44L28 28Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="3" fill={PAPER} />
    </>
  ),
  wand: (
    <>
      <path d="M8 56L32 32" {...line(8)} />
      <path d="M42 6L46 17L58 18L49 26L52 38L42 31L31 37L35 26L26 18L38 17Z" {...shape} />
    </>
  ),
}

export default function GenreIcon({ name }) {
  return (
    <span className="book__icon" aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        {ICONS[name] || ICONS.book}
      </svg>
    </span>
  )
}
