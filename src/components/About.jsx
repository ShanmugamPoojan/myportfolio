import Img from './Img'
import Mosaic from './Mosaic'
import Reveal from './Reveal'
import SectionHead from './SectionHead'

export default function About({ head, profile, about }) {
  return (
    <section className="sec" id="about">
      <div className="wrap">
        <div className="about">
          <Reveal className="portrait">
            <Img name={about.photo} alt={`Portrait of ${profile.name}`} />
          </Reveal>
          <div className="about__text">
            <SectionHead head={head} />
            <Reveal as="p">{profile.subtitle}</Reveal>
            <Reveal as="p">{about.intro}</Reveal>
            <Reveal as="p">{about.interests}</Reveal>
          </div>
        </div>

        <Reveal className="story">
          <Mosaic images={about.story.images} label={`Moments from ${profile.name}'s journey`} />
          <div className="cols cols--cap">
            {about.story.paragraphs.map((text) => (
              <p key={text.slice(0, 40)}>{text}</p>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
