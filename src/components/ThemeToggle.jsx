// Shows the colours of the theme you get on the next click.
export default function ThemeToggle({ next, onClick }) {
  const label = `Switch to the ${next.name} theme`
  return (
    <button type="button" className="theme" onClick={onClick} aria-label={label} title={label}>
      <svg key={next.id} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill={next.page} />
        <path d="M34.1 5.9A20 20 0 0 1 5.9 34.1Z" fill={next.spot} />
      </svg>
    </button>
  )
}
