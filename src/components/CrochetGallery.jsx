import useLightbox from '../hooks/useLightbox'
import { asset } from '../utils/asset'
import Carousel from './Carousel'
import CrochetArt from './CrochetArt'
import Img from './Img'

// The yarn texture shared by all drawings
const StitchPattern = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <pattern id="stitch" width="11" height="9" patternUnits="userSpaceOnUse">
        <path d="M1 1.5L5.5 7.5L10 1.5" fill="none" stroke="#0b0b0b" strokeOpacity=".26" strokeWidth="1.8" strokeLinecap="round" />
      </pattern>
    </defs>
  </svg>
)

const Piece = ({ piece }) => (
  <span className="piece">
    <span className="piece__pic">{piece.image ? <Img name={piece.image} alt="" /> : <CrochetArt art={piece.art} />}</span>
    <span className="piece__text">
      <strong>{piece.title}</strong>
      {piece.note && <span>{piece.note}</span>}
    </span>
  </span>
)

// Give a piece an `image` in the JSON to show your photo; a click on it opens the full photo.
// Without one it shows the drawing named in `art`.
export default function CrochetGallery({ items }) {
  const { open } = useLightbox()
  const withPhoto = items.filter((c) => c.image)
  const photos = withPhoto.map((c) => ({ src: asset(c.image), alt: c.title }))
  return (
    <>
      <StitchPattern />
      <Carousel
        items={items}
        label="Crochet gallery"
        className="carousel--crochet"
        render={(c) => <Piece piece={c} />}
        nameOf={(c) => c.title}
        canOpen={(c) => Boolean(c.image)}
        onOpen={(c) => open(photos, withPhoto.indexOf(c))}
      />
    </>
  )
}