import Motherboard from './Motherboard.jsx'
import Projector from './Projector.jsx'
import Router from './Router.jsx'

const DRAWINGS = { motherboard: Motherboard, router: Router, projector: Projector }

/** The drawing that matches an asset's `visual` key. */
export default function EquipmentArt({ visual, className }) {
  const Drawing = DRAWINGS[visual] ?? Motherboard
  return <Drawing className={className} />
}
