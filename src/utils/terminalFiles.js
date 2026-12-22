// Turns the data in portfolio.json into the folders and files the terminal shows,
// and runs the two commands it knows: ls and cd.

const slug = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .trim()
    .replace(/[\s-]+/g, '-')

const COLLEGE = /university|college|school|institut|academy/i
const COMPANY = /solutions|company|technolog|consult|services|software|systems|labs|\b(pvt|ltd|inc|llc|corp)\b/i

// Every item can set its own name with a "file" key, e.g. "file": "crochet.knit".
const projectFile = (p) => p.file || `${slug(p.title)}.project`

const interestFile = (i) => i.file || `${slug(i.name)}.${slug(i.tag) || 'interest'}`

const journeyFile = (j) => {
  if (j.file) return j.file
  const place = String(j.subTitle ?? '')
  const first = slug(place.replace(/^the\s+/i, '').split(/\s+/)[0])
  if (COLLEGE.test(place)) return `${first}.college`
  if (COMPANY.test(place)) return `${first}.company`
  return `${slug(j.title)}.story`
}

// Names once each (two jobs at one company are one file), nameless items left out.
const names = (items, toName) => [
  ...new Set((items || []).filter((item) => item && typeof item === 'object').map((item) => String(toName(item))).filter((n) => n && !n.startsWith('.'))),
]

// A folder is an object, a file is null.
export const buildTree = ({ projects, journey, interests }) => {
  const folder = (list) => Object.fromEntries(list.map((n) => [n, null]))
  return {
    life: {
      projects: folder(names(projects, projectFile)),
      journey: folder(names(journey, journeyFile)),
      interests: folder(names(interests, interestFile)),
    },
  }
}

export const HOME = ['life']
export const showPath = (path) => ['~', ...path].join('/')

const nodeAt = (tree, path) => path.reduce((node, name) => node[name], tree)
const entries = (node) => Object.entries(node).map(([name, child]) => ({ name, folder: child !== null }))

// Follows a typed path such as "projects", "../journey" or "~/life".
const find = (tree, cwd, typed) => {
  const absolute = /^[~/]/.test(typed)
  const path = absolute ? [] : [...cwd]
  for (const part of typed.replace(/^~/, '').split('/')) {
    if (!part || part === '.') continue
    if (part === '..') {
      path.pop()
      continue
    }
    const node = nodeAt(tree, path)
    const name = node && Object.keys(node).find((n) => n.toLowerCase() === part.toLowerCase())
    if (!name) return null
    path.push(name)
  }
  return { path, node: nodeAt(tree, path) }
}

// Runs one line. Returns the folder you end up in and what to print.
export const run = (tree, cwd, line) => {
  const [command, ...rest] = line.trim().split(/\s+/)
  const cmd = command.toLowerCase()
  const target = rest.filter((word) => !word.startsWith('-')).join(' ')
  const error = (text) => ({ cwd, error: text })

  if (!cmd) return { cwd }
  if (cmd !== 'ls' && cmd !== 'cd') return error(`${command}: command not found. Use ls or cd.`)

  if (cmd === 'cd' && !target) return { cwd: HOME }
  const found = target ? find(tree, cwd, target) : { path: cwd, node: nodeAt(tree, cwd) }
  if (!found) return error(`${cmd}: ${target}: not found. Type ls to see what is here.`)

  if (cmd === 'cd') return found.node ? { cwd: found.path } : error(`cd: ${target}: this is a file, not a folder.`)
  if (!found.node) return { cwd, list: [{ name: found.path.at(-1), folder: false }], at: found.path.slice(0, -1) }
  return { cwd, list: entries(found.node), at: found.path }
}

// Tab key: finishes the command or the name being typed.
export const complete = (tree, cwd, line) => {
  const gap = line.search(/\s\S*$/)
  if (gap < 0) return line
  const word = line.slice(gap + 1)
  const cut = word.lastIndexOf('/') + 1
  const found = find(tree, cwd, word.slice(0, cut))
  if (!found?.node) return line
  const start = word.slice(cut).toLowerCase()
  const onlyFolders = /^\s*cd\s/i.test(line)
  const hits = entries(found.node).filter((e) => (e.folder || !onlyFolders) && e.name.toLowerCase().startsWith(start))
  if (!hits.length) return line
  let name = hits[0].name
  for (const h of hits) while (!h.name.startsWith(name)) name = name.slice(0, -1)
  if (name.length < start.length) return line
  return line.slice(0, gap + 1) + word.slice(0, cut) + name + (hits.length === 1 && hits[0].folder ? '/' : '')
}