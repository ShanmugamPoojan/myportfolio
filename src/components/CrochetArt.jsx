import { createElement } from 'react'

// Drawn crochet pieces, used until a gallery item has its own photo.
// Each shape is painted twice: once in its colour, once with the stitch pattern on top.
const INK = '#0b0b0b'

const Yarn = ({ as = 'path', fill, ...rest }) => (
  <>
    {createElement(as, { ...rest, fill, stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' })}
    {createElement(as, { ...rest, fill: 'url(#stitch)' })}
  </>
)

const Pic = ({ bg, children }) => (
  <svg viewBox="0 0 200 200" role="img" aria-label="Drawing of a crochet piece">
    <rect width="200" height="200" fill={bg} />
    {children}
  </svg>
)

const Face = ({ y = 100, gap = 17 }) => (
  <>
    <circle cx={100 - gap} cy={y} r="5" fill={INK} />
    <circle cx={100 + gap} cy={y} r="5" fill={INK} />
    <path d={`M92 ${y + 9}q8 8 16 0`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
  </>
)

const ART = {
  granny: (
    <Pic bg="#ffd9a0">
      <rect x="30" y="30" width="140" height="140" rx="6" fill="none" stroke="#d9476a" strokeWidth="18" strokeDasharray="0 20" strokeLinecap="round" />
      <Yarn as="rect" x="30" y="30" width="140" height="140" rx="6" fill="#d9476a" />
      <Yarn as="rect" x="50" y="50" width="100" height="100" rx="5" fill="#ffc145" />
      <Yarn as="rect" x="68" y="68" width="64" height="64" rx="5" fill="#2a8f8a" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="100" cy="85" rx="8" ry="12" fill="#fff4dc" stroke={INK} strokeWidth="2.5" transform={`rotate(${a} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="8" fill="#d9476a" stroke={INK} strokeWidth="2.5" />
    </Pic>
  ),
  octopus: (
    <Pic bg="#bcd6ff">
      {['M72 126C60 150 42 142 40 160', 'M86 130C82 156 66 156 70 176', 'M100 132V178', 'M114 130C118 156 134 156 130 176', 'M128 126C140 150 158 142 160 160'].map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke={INK} strokeWidth="21" />
          <path d={d} stroke="#8a6fe0" strokeWidth="14" />
          <path d={d} stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeDasharray="1 8" />
        </g>
      ))}
      <Yarn d="M46 92C46 56 70 34 100 34S154 56 154 92C154 124 132 138 100 138S46 124 46 92Z" fill="#8a6fe0" />
      <Face y={94} />
    </Pic>
  ),
  flower: (
    <Pic bg="#b9e4dc">
      <Yarn d="M100 100C140 128 160 160 178 164C176 134 148 104 100 100Z" fill="#3f9a5f" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <Yarn as="ellipse" cx="100" cy="58" rx="24" ry="33" fill="#ff7d96" />
        </g>
      ))}
      <Yarn as="circle" cx="100" cy="100" r="24" fill="#ffc145" />
    </Pic>
  ),
  beanie: (
    <Pic bg="#ffc4d0">
      <Yarn d="M42 134C38 76 64 48 100 48S162 76 158 134Z" fill="#2a8f8a" />
      <path d="M46 104H154" stroke="#fff4dc" strokeWidth="13" />
      <path d="M47 104H153" stroke="url(#stitch)" strokeWidth="13" />
      <Yarn as="rect" x="32" y="126" width="136" height="34" rx="12" fill="#ffc145" />
      <circle cx="100" cy="40" r="21" fill="#fff4dc" stroke={INK} strokeWidth="6" strokeDasharray="3 5" />
    </Pic>
  ),
  bag: (
    <Pic bg="#dcccff">
      <path d="M66 88C66 28 134 28 134 88" fill="none" stroke={INK} strokeWidth="17" />
      <path d="M66 88C66 28 134 28 134 88" fill="none" stroke="#e08a3c" strokeWidth="10" />
      <Yarn d="M42 80H158L150 162C149 170 144 174 136 174H64C56 174 51 170 50 162Z" fill="#e08a3c" />
      <path d="M46 112H154M48 134H152" stroke="#fff4dc" strokeWidth="9" />
      <path d="M46 112H154M48 134H152" stroke="url(#stitch)" strokeWidth="9" />
    </Pic>
  ),
  bunny: (
    <Pic bg="#ffe58a">
      <Yarn as="ellipse" cx="76" cy="52" rx="15" ry="38" fill="#fff4dc" transform="rotate(-10 76 52)" />
      <Yarn as="ellipse" cx="124" cy="52" rx="15" ry="38" fill="#fff4dc" transform="rotate(10 124 52)" />
      <Yarn as="ellipse" cx="100" cy="178" rx="44" ry="34" fill="#ff7d96" />
      <Yarn as="circle" cx="100" cy="112" r="50" fill="#fff4dc" />
      <Face y={108} gap={20} />
      <circle cx="66" cy="124" r="8" fill="#ff9db0" />
      <circle cx="134" cy="124" r="8" fill="#ff9db0" />
    </Pic>
  ),
  yarn: (
    <Pic bg="#ffd0a8">
      <Yarn as="circle" cx="96" cy="104" r="56" fill="#d9476a" />
      <path d="M48 78C84 66 126 84 148 122M42 104C76 92 112 108 130 148M66 56C102 58 140 78 152 104" fill="none" stroke="#fff4dc" strokeWidth="5" strokeLinecap="round" />
      <path d="M54 164L156 40" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    </Pic>
  ),
}

// `art` is the name of a drawing: granny, octopus, flower, beanie, bag, bunny or yarn
export default function CrochetArt({ art }) {
  return ART[art] || ART.yarn
}
