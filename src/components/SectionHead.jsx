import Reveal from './Reveal'
import Rich from './Rich'

// Tag, title and subtitle of a section. Every part is optional.
export default function SectionHead({ head = {}, gap = false }) {
  return (
    <>
      {head.tag && <Reveal className="tag">{head.tag}</Reveal>}
      {head.title && (
        <Reveal as="h2" className={gap ? 'h2--gap' : ''}>
          <Rich text={head.title} />
        </Reveal>
      )}
      {head.sub && (
        <Reveal as="p" className="sub">
          {head.sub}
        </Reveal>
      )}
    </>
  )
}
