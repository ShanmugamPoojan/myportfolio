// Illustrated tiles for the hobby trail. The key is the `icon` value of an interest in portfolio.json.
const INK = '#1b1b1e'
const CREAM = '#fbf6e9'
const stroke = (color, width) => ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' })

const BURST = Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 ? 31 : 46
  const a = (i / 24) * Math.PI * 2
  return `${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`
}).join(' ')

export const HOBBY_ICONS = {
  code: {
    bg: '#2f5d9b',
    art: [
      <>
        <rect x="18" y="28" width="84" height="66" rx="9" fill={CREAM} />
        <path d="M18 43v-6a9 9 0 0 1 9-9h66a9 9 0 0 1 9 9v6z" fill="#17294a" />
        <circle cx="28" cy="36" r="2.8" fill="#ff6b5e" />
        <circle cx="37" cy="36" r="2.8" fill="#ffc145" />
        <circle cx="46" cy="36" r="2.8" fill="#4fc46a" />
        <path d="M45 57L34 68l11 11M75 57l11 11-11 11M65 53l-9 30" {...stroke('#2f5d9b', 5.5)} />
      </>,
      <>
        <rect x="24" y="28" width="72" height="70" rx="16" fill="#b9c8e2" />
        <rect x="30" y="24" width="60" height="58" rx="13" fill={CREAM} />
        <path d="M53 38q-7 0-7 8 0 6-5 7 5 1 5 7 0 8 7 8M67 38q7 0 7 8 0 6 5 7-5 1-5 7 0 8-7 8" {...stroke('#17294a', 5)} />
      </>,
    ],
  },
  design: {
    bg: '#c3b1f1',
    art: [
      <>
        <path d="M26 88V48M94 32v40" {...stroke('#7a5fd0', 2.5)} />
        <path d="M26 88C26 48 94 72 94 32" {...stroke(INK, 5)} />
        <rect x="19" y="81" width="14" height="14" fill={CREAM} stroke={INK} strokeWidth="3" />
        <rect x="87" y="25" width="14" height="14" fill={CREAM} stroke={INK} strokeWidth="3" />
        <circle cx="26" cy="46" r="6.5" fill="#7a5fd0" />
        <circle cx="94" cy="74" r="6.5" fill="#7a5fd0" />
      </>,
      <>
        <rect x="22" y="24" width="62" height="62" rx="4" fill={CREAM} />
        <circle cx="45" cy="47" r="13" fill="#ff7d66" />
        <path d="M22 86l24-26 16 16 10-9 12 12v3a4 4 0 0 1-4 4z" fill="#7a5fd0" />
        <path d="M66 58l38 15-16 6-7 16z" fill={INK} stroke={CREAM} strokeWidth="3.5" strokeLinejoin="round" />
      </>,
    ],
  },
  anime: {
    bg: '#e4574d',
    art: [
      <>
        <path d="M44 20l16 19 16-19" {...stroke(CREAM, 5)} />
        <rect x="18" y="38" width="84" height="58" rx="12" fill={CREAM} />
        <rect x="27" y="47" width="54" height="40" rx="7" fill={INK} />
        <path d="M47 57v20l18-10z" fill="#ffc145" />
        <circle cx="91" cy="58" r="4" fill="#e4574d" />
        <circle cx="91" cy="72" r="4" fill={INK} />
      </>,
      <>
        <polygon points={BURST} fill={CREAM} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M45 41h12l-3 25h-6zM63 41h12l-3 25h-6z" fill={INK} />
        <circle cx="51" cy="75" r="4.4" fill={INK} />
        <circle cx="69" cy="75" r="4.4" fill={INK} />
      </>,
    ],
  },
  crochet: {
    bg: '#f0b13f',
    art: [
      <>
        <path d="M80 82q24 2 20 18" {...stroke('#b5324a', 4)} />
        <circle cx="56" cy="64" r="33" fill="#d9475f" />
        <path d="M28 50q28-14 54-4M24 64q32-14 64-2M28 80q26-14 58-2M44 34q-14 28 2 60M62 32q-10 32 6 62" {...stroke('#f2919f', 3)} />
        <path d="M34 98L92 30q5-7 10-1 3 6-5 8" {...stroke(INK, 5.5)} />
      </>,
      <>
        <rect x="20" y="20" width="80" height="80" rx="10" fill="#2f7f86" />
        <rect x="29" y="29" width="62" height="62" rx="8" fill={CREAM} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="60" cy="43" rx="7.5" ry="11" fill="#d9475f" transform={`rotate(${a} 60 60)`} />
        ))}
        <circle cx="60" cy="60" r="8.5" fill="#f0b13f" />
        <rect x="20" y="20" width="80" height="80" rx="10" strokeDasharray="1 8" {...stroke(CREAM, 3)} />
      </>,
    ],
  },
  art: {
    bg: '#4f9a73',
    art: [
      <>
        <path d="M20 96q12-14 22-4t22-3 18 2" {...stroke(CREAM, 5)} />
        <g transform="rotate(42 62 54)">
          <rect x="53" y="8" width="18" height="12" rx="4" fill="#f08a8a" />
          <rect x="53" y="19" width="18" height="7" fill="#c9d2d6" />
          <rect x="53" y="26" width="18" height="48" fill="#ffc145" />
          <rect x="59" y="26" width="6" height="48" fill="#e89f1f" />
          <path d="M53 74h18l-9 20z" fill="#f3d9b1" />
          <path d="M58.700 86.500h6.600L62 94z" fill={INK} />
        </g>
      </>,
      <>
        <path d="M60 22c-24 0-42 16-42 38s18 38 38 38c9 0 10-7 7-13-4-8 2-14 11-14h12c10 0 16-6 16-15 0-20-18-34-42-34z" fill={CREAM} />
        <circle cx="41" cy="48" r="8" fill="#e4574d" />
        <circle cx="62" cy="38" r="8" fill="#ffc145" />
        <circle cx="83" cy="49" r="8" fill="#2f5d9b" />
        <circle cx="36" cy="70" r="8" fill="#4f9a73" />
      </>,
    ],
  },
  movies: {
    bg: '#f08a3c',
    art: [
      <>
        <rect x="20" y="52" width="80" height="48" rx="7" fill={INK} />
        <g transform="rotate(-11 22 50)">
          <rect x="20" y="34" width="80" height="17" rx="4" fill={CREAM} />
          <path d="M30 34h13l-9 17H21zM56 34h13l-9 17H47zM82 34h13l-9 17H73z" fill={INK} />
        </g>
        <path d="M52 64v24l21-12z" fill="#ffc145" />
      </>,
      <>
        <circle cx="44" cy="40" r="12" fill={CREAM} />
        <circle cx="62" cy="33" r="13" fill="#fff" />
        <circle cx="79" cy="41" r="12" fill={CREAM} />
        <path d="M30 46h60l-8 54H38z" fill={CREAM} />
        <path d="M30 46h12l4 54h-8zM54 46h12v54H54zM78 46h12l-8 54h-8z" fill="#d9304a" />
      </>,
    ],
  },
  book: {
    bg: '#8a4f7d',
    art: [
      <>
        <path d="M60 38C48 28 32 27 17 30v58c15-3 31-2 43 8 12-10 28-11 43-8V30c-15-3-31-2-43 8z" fill={CREAM} />
        <path d="M60 38v58" {...stroke('#c9b9a0', 3)} />
        <path d="M27 44q12-1 23 5M27 57q12-1 23 5M27 70q12-1 23 5M93 44q-12-1-23 5M93 57q-12-1-23 5" {...stroke('#b79bb0', 3.5)} />
        <path d="M80 27v31l7-6 7 6V28q-7-2-14-1z" fill="#e4574d" />
      </>,
      <>
        <rect x="22" y="74" width="74" height="20" rx="4" fill="#ffc145" />
        <rect x="30" y="52" width="70" height="20" rx="4" fill="#7cc4c9" />
        <rect x="24" y="30" width="62" height="20" rx="4" fill="#e4574d" />
        <path d="M34 74v20M84 74v20M42 52v20M34 30v20M76 30v20" {...stroke(CREAM, 4)} />
      </>,
    ],
  },
  space: {
    bg: '#3a2f7d',
    art: [
      <>
        <circle cx="26" cy="30" r="3" fill={CREAM} />
        <circle cx="95" cy="92" r="3.5" fill={CREAM} />
        <circle cx="30" cy="96" r="2.5" fill="#ffc145" />
        <path d="M84 10l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffc145" />
        <g transform="rotate(-22 60 62)">
          <path d="M14 62a46 13 0 0 1 92 0" {...stroke('#7cc4c9', 6)} />
          <circle cx="60" cy="62" r="28" fill="#f08a3c" />
          <path d="M42 49h36M38 60h44" {...stroke('#ffc145', 5)} />
          <path d="M14 62a46 13 0 0 0 92 0" {...stroke(CREAM, 6)} />
        </g>
      </>,
      <>
        <circle cx="24" cy="38" r="3" fill={CREAM} />
        <circle cx="98" cy="80" r="3" fill={CREAM} />
        <circle cx="38" cy="20" r="2.5" fill="#ffc145" />
        <g transform="rotate(38 60 60)">
          <path d="M50 84h20l-10 26z" fill="#ffc145" />
          <path d="M42 58L28 76v14l16-8zM78 58l14 18v14l-16-8z" fill="#e4574d" />
          <path d="M60 10c14 12 20 28 20 44 0 12-3 22-7 30H47c-4-8-7-18-7-30 0-16 6-32 20-44z" fill={CREAM} />
          <path d="M60 10c7 6 12 13 15 21H45c3-8 8-15 15-21z" fill="#e4574d" />
          <circle cx="60" cy="50" r="10" fill="#7cc4c9" stroke={INK} strokeWidth="4" />
        </g>
      </>,
    ],
  },
  star: {
    bg: '#3d4a5c',
    art: [<path key="s" d="M60 22l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ffc145" />],
  },
}