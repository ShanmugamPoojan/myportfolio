import About from './components/About'
import BackgroundFX from './components/BackgroundFX'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Journey from './components/Journey'
import LightboxProvider from './components/Lightbox'
import More from './components/More'
import Nav from './components/Nav'
import PaperPlane from './components/PaperPlane'
import Projects from './components/Projects'
import Terminal from './components/Terminal'
import ThemeToggle from './components/ThemeToggle'
import useTheme from './hooks/useTheme'
import raw from './data/portfolio.json'
import { smartQuotes } from './utils/typography'

const data = smartQuotes(raw)

// Everything on the page comes from data/portfolio.json.
export default function App() {
  const { next, cycle } = useTheme()
  const { headings } = data
  return (
    <LightboxProvider>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <BackgroundFX />
      <PaperPlane />
      <Nav brand={data.navigation.brand} links={data.navigation.links} />
      <ThemeToggle next={next} onClick={cycle} />
      <main>
        <Hero hero={data.home.hero} />
        <About head={headings.about} profile={data.profile} about={data.about} />
        <Projects headings={headings} skills={data.skillsList} skillsVisible={data.skillsInitialVisible} projects={data.projects} />
        <Journey headings={headings} intro={data.journeyIntro} chapters={data.journey} achievements={data.achievements} notes={data.journeyNotes} />
        <More headings={headings} interests={data.interests} crochet={data.crochet} story={data.story} books={data.books} />
      </main>
      <Footer footer={data.footer} social={data.social} />
      {/* raw, so code quotes stay straight */}
      <Terminal {...raw.terminal} />
    </LightboxProvider>
  )
}
