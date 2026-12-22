import HeroMessages from './HeroMessages'
import Rich from './Rich'

export default function Hero({ hero }) {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <HeroMessages messages={hero.messages || []} />
      <div className="hero__text">
        {hero.tag && <div className="tag">{hero.tag}</div>}
        <h1>
          <Rich text={hero.title} />
        </h1>
        <p className="hero__role">{hero.subtitle}</p>
        <p className="hero__lead">{hero.description}</p>
        <div className="btns">
          {(hero.buttons || []).map((b, i) => (
            <a key={b.label} className={`btn${i === 0 ? ' btn--primary' : ''}`} href={b.link}>
              {b.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
