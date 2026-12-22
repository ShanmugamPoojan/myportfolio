import { useState } from 'react'
import { groupBy } from '../utils/data'
import ExpandGrid from './ExpandGrid'
import Reveal from './Reveal'

// Skill cards with one filter button per category. The buttons come from the categories in the JSON.
export default function Skills({ items, visible = 4 }) {
  const [active, setActive] = useState(null)
  const groups = groupBy(items, 'category', 'Other')
  const shown = active ? (groups.find(([name]) => name === active)?.[1] ?? items) : items

  return (
    <>
      {groups.length > 1 && (
        <Reveal className="filters" role="group" aria-label="Filter skills">
          {[null, ...groups.map(([name]) => name)].map((name) => (
            <button key={name ?? 'all'} type="button" aria-pressed={active === name} onClick={() => setActive(name)}>
              {name ?? 'All'}
            </button>
          ))}
        </Reveal>
      )}
      <ExpandGrid key={active ?? 'all'} items={shown} visible={active ? shown.length : visible} />
    </>
  )
}
