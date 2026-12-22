import { has } from '../utils/data'
import Img from './Img'
import Reveal from './Reveal'
import SectionHead from './SectionHead'
import Skills from './Skills'

function Project({ project: p, number }) {
  return (
    <Reveal as="article" className="wcard">
      <div className="whead">
        <span className="wn">{String(number).padStart(2, '0')}</span>
        <span className="wt">Project</span>
        <span className="wline" />
      </div>
      <div className={`project${p.image ? '' : ' project--text'}`}>
        <div className="project__text">
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          {has(p.tags) && (
            <div className="chips">
              {p.tags.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
          )}
          {p.link && (
            <a className="btn" href={p.link} target="_blank" rel="noopener noreferrer">
              {p.linkLabel || 'View on GitHub >>'}
            </a>
          )}
        </div>
        {p.image && (
          <div className="project__img">
            <Img name={p.image} alt={`Screenshot of ${p.title}`} />
          </div>
        )}
      </div>
    </Reveal>
  )
}

export default function Projects({ headings, skills, skillsVisible, projects }) {
  const list = [...(projects || [])].reverse()
  return (
    <section className="sec" id="projects">
      <div className="wrap">
        {has(skills) && (
          <>
            <SectionHead head={headings.skills} />
            <Skills items={skills} visible={skillsVisible} />
          </>
        )}
        {has(list) && (
          <>
            <SectionHead head={headings.projects} gap={has(skills)} />
            <div className="stack">
              {list.map((p, i) => (
                <Project key={p.title} project={p} number={i + 1} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
