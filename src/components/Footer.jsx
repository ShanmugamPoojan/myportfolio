import Reveal from './Reveal'
import Rich from './Rich'

export default function Footer({ footer, social }) {
  return (
    <footer className="footer" id="contact">
      <Reveal as="h2">
        <Rich text={footer.quote} />
      </Reveal>
      <div className="btns">
        {(social || []).map((s, i) => {
          const web = /^https?:/.test(s.link)
          return (
            <a key={s.label} className={`btn${i === 0 ? ' btn--primary' : ''}`} href={s.link} {...(web && { target: '_blank', rel: 'noopener noreferrer' })}>
              {s.label}
            </a>
          )
        })}
      </div>
      {footer.note && <p className="made">{footer.note}</p>}
    </footer>
  )
}
