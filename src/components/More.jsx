import { has } from '../utils/data'
import Books from './Books'
import CrochetGallery from './CrochetGallery'
import HobbyTrail from './HobbyTrail'
import Reveal from './Reveal'
import SectionHead from './SectionHead'

export default function More({ headings, interests, crochet, story, books }) {
  return (
    <section className="sec" id="more">
      {has(interests) && (
        <>
          <div className="wrap">
            <SectionHead head={headings.interests} />
          </div>
          <HobbyTrail items={interests} />
        </>
      )}
      <div className="wrap">
        {has(story) && (
          <>
            <SectionHead head={headings.story} gap />
            <div className="tale">
              {story.map((text, i) => (
                <Reveal as="p" key={text.slice(0, 40)} className={i === 0 ? 'tale__lead' : ''} delay={i * 60}>
                  {text}
                </Reveal>
              ))}
            </div>
          </>
        )}
        {has(crochet) && (
          <div id="crochet">
            <SectionHead head={headings.crochet} gap />
            <CrochetGallery items={crochet} />
          </div>
        )}
        {has(books) && (
          <div id="books">
            <SectionHead head={headings.books} gap />
            <Books books={books} />
          </div>
        )}
      </div>
    </section>
  )
}
