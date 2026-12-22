# Shanmugam Poojan S | Portfolio

A React + Vite portfolio in a manga style (ink outlines, dot shading, red accents) with light and dark modes, a paper plane that chases the cursor across the hero,
a winding "journey" route, and a floating terminal.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/myportfolio/
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run deploy     # publish dist/ to GitHub Pages (gh-pages branch)
```

`vite.config.js` sets `base: '/myportfolio/'` for GitHub Pages. Change it if the repo name changes.

## Where the content lives

Everything on the page comes from **`src/data/portfolio.json`**. Edit the file, save, and the page updates.
A list can have any number of items, and a section with an empty or missing list disappears from the page.

| Key | What it drives |
| --- | --- |
| `navigation` | `brand` (name in the phone menu) and `links` (`label`, `target` = id of a section: `top`, `about`, `journey`, `projects`, `more`, `crochet`, `books`) |
| `home.hero` | tag, title, role, description, `buttons`, and `messages` (the pop-ups: `text`, `style` = `talk`, `whisper` or `shout`) |
| `headings` | tag, title and subtitle of every section |
| `about` | portrait, intro, interests, and the story (`images`, `paragraphs`) |
| `skillsList`, `skillsInitialVisible` | skill cards. **Each new `category` adds its own filter button** |
| `projects` | project cards (`title`, `description`, `tags`, `link`, `linkLabel`, `image`; all but the title are optional) |
| `journeyIntro`, `journey`, `journeyNotes` | chapters in order; `image` is a list of photos of any length |
| `achievements` | the numbered cards |
| `interests` | hobbies. `icon` is one of `code`, `design`, `anime`, `movies`, `crochet`, `art`, `book`, `star`; add `images: ["file.jpg"]` to mix in photos |
| `crochet` | gallery pieces: `title`, `note`, `image`. With an empty `image` the drawing named in `art` shows instead |
| `story` | the paragraphs under "More about me" |
| `books` | `title`, `author`, `genre`. **Each new `genre` adds its own shelf**, and its icon is picked from the genre name (rules in `src/utils/genre.js`) |
| `terminal` | `title`, `lines` (start a line with `$ ` for a command) and `speed` in milliseconds: `command` and `output` per letter, `pause` between lines, `restart` before it loops |
| `social`, `footer` | footer links, quote and note |

In titles and the footer quote, `*stars*` mark the coloured words and `\n` starts a new line.

Images are file names inside `public/assets/`. Drop a new file there and use its name in the JSON.

**Sample data to replace:** the crochet pieces, the book list and the e-mail address.

## Project structure

```
src/
  components/   one file per section, plus shared parts: SectionHead, Rail (sideways scroller), ExpandGrid, Mosaic, Lightbox, Reveal
  hooks/        useTheme, useLightbox
  styles/       base, nav, hero, sections, journey, terminal, responsive (all breakpoints), manga (the look)
  data/         portfolio.json
public/assets/  optimized photos (about 4 MB in total, down from 53 MB)
```

## Notes

- Colours for both modes are the variables at the top of `src/styles/base.css`; outlines, shadows and heading sizes are in `manga.css`.
- Below 760 px the nav becomes a menu button and the theme button moves to the bottom-left.
- The colour themes are in `src/styles/themes.css` and their order in `src/hooks/useTheme.js`.
- Photo tiles keep a fixed aspect ratio, so they never stretch or collapse when the screen shrinks.
- Respects `prefers-reduced-motion`; the terminal starts minimized and opens from the launcher at the bottom-right.
- Fonts (Dela Gothic One, Karla, JetBrains Mono) load from Google Fonts in `index.html`.
