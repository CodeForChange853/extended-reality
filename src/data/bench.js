/**
 * Repair Bench jobs (data/jobs): drag a tool or a part onto the right place, one step
 * at a time.
 *
 * Positions are in scene units and shared by the 3D scene and the screen markers.
 * A step is done by putting `item` (a tool, a part, or "hand") on `target` (a zone).
 * Where a part currently is follows from the steps already done (lib/bench). A zone's
 * `radius` is how close, in screen pixels, a drop must land; its `name` and `spots`
 * may depend on where the parts are; `on` names a part the zone belongs to; `sweep` is
 * how far a wiping tool moves across it.
 */
import { aircon } from './jobs/aircon.js'
import { pc } from './jobs/pc.js'
import { printer } from './jobs/printer.js'
import { projector } from './jobs/projector.js'
import { router } from './jobs/router.js'

export const BENCH_TOOLS = {
  screwdriver: { name: 'Screwdriver', icon: 'screwdriver' },
  strap: { name: 'Wrist strap', icon: 'strap' },
  blower: { name: 'Air blower', icon: 'blower' },
  cloth: { name: 'Cloth', icon: 'cloth' },
  brush: { name: 'Soft brush', icon: 'brush' },
}

export const BENCH_JOBS = { pc, router, projector, printer, aircon }
