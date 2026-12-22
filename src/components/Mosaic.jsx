import Img from './Img'
import useLightbox from '../hooks/useLightbox'
import { asset } from '../utils/asset'

const MAX = 5

// Responsive photo grid. 1 large tile + thumbnails for 4+ photos, equal tiles for 1-3.
// With more than 5 photos the last tile shows how many are left; all of them open in the viewer.
export default function Mosaic({ images = [], label }) {
  const { open } = useLightbox()
  if (!images.length) return null
  const count = Math.min(images.length, MAX)
  const extra = images.length - MAX
  const list = images.map((name, i) => ({ src: asset(name), alt: `${label}, photo ${i + 1}` }))
  return (
    <div className={`mosaic mosaic--n${count}`}>
      {images.slice(0, MAX).map((name, i) => (
        <button key={name} type="button" className="tile" onClick={() => open(list, i)} aria-label={`Enlarge photo ${i + 1}: ${label}`}>
          <Img name={name} alt="" />
          {extra > 0 && i === MAX - 1 && <span className="tile__more">+{extra}</span>}
        </button>
      ))}
    </div>
  )
}
