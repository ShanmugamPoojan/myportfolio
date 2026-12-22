// Which icon a genre gets. First match wins; anything else gets the open book.
// The names are the drawings in components/GenreIcon.jsx.
const RULES = [
  [/program|code|coding|software|tech|computer/i, 'code'],
  [/financ|money|business|invest|econom/i, 'coin'],
  [/life stor|biograph|memoir/i, 'person'],
  [/self|habit|product|growth|motivat|health/i, 'sprout'],
  [/psycholog|philosoph|mind|spirit/i, 'bulb'],
  [/manga|comic|graphic/i, 'speech'],
  [/myster|crime|thriller|detective/i, 'search'],
  [/horror|ghost/i, 'ghost'],
  [/romance|love|poet/i, 'heart'],
  [/scien|space|physics/i, 'rocket'],
  [/histor|classic/i, 'hourglass'],
  [/travel|adventure/i, 'compass'],
  [/fantas|magic/i, 'wand'],
  [/fiction|novel|stories/i, 'feather'],
]

export const iconFor = (genre) => RULES.find(([test]) => test.test(genre))?.[1] ?? 'book'
