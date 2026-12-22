// Groups a list by one of its fields, in the order the values first appear:
// [['Fiction', [...]], ['Finance', [...]]]
export function groupBy(list = [], key, fallback) {
  const groups = new Map()
  list.forEach((item) => {
    const name = (item[key] || fallback).trim()
    // "fiction" and "Fiction" belong together
    const id = name.toLowerCase()
    if (!groups.has(id)) groups.set(id, [name, []])
    groups.get(id)[1].push(item)
  })
  return [...groups.values()]
}

export const has = (list) => Array.isArray(list) && list.length > 0
