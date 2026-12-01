/**
 * Repair Bench jobs: drag a tool or a part onto the right place, one step at a time.
 *
 * Positions are in scene units and shared by the 3D scene and the screen markers.
 * A step is done by putting `item` (a tool, a part, or "hand") on `target` (a zone).
 * Where a part currently is follows from the steps already done (lib/bench).
 */
export const BENCH_TOOLS = {
  screwdriver: { name: 'Screwdriver', icon: 'screwdriver' },
  strap: { name: 'Wrist strap', icon: 'strap' },
  blower: { name: 'Air blower', icon: 'blower' },
  cloth: { name: 'Cloth', icon: 'cloth' },
}

// A memory module lying flat in the tray
const FLAT = [0, Math.PI / 2, Math.PI / 2]
const SOCKET = [-2.42, 0.9, 0.55]
const SLOT = [0.5, 3.55, -0.45]
export const PC_SCREWS = [
  [-1.9, 4.35, 1.12],
  [1.9, 4.35, 1.12],
  [-1.9, 0.45, 1.12],
  [1.9, 0.45, 1.12],
]

const caseOpen = (at) => at.panel === 'tray'
// Memory in the slot cannot be reached while the side panel is on
const underPanel = (id) => (at) => at[id] === 'slot' && !caseOpen(at)

const pc = {
  id: 'pc',
  title: 'PC will not boot',
  equipment: 'Desktop PC',
  assetId: 'a-pc',
  brief: 'A dusty computer with a scorched memory module will not start.',
  finale: 'The computer boots!',
  tools: ['screwdriver', 'strap', 'blower', 'cloth'],
  parts: {
    plug: {
      name: 'Power plug',
      start: 'socket',
      heldScale: 1.15,
      poses: { socket: { position: SOCKET }, tray: { position: [-3.3, 0.3, 2.1] } },
    },
    panel: {
      name: 'Side panel',
      start: 'front',
      heldScale: 0.45,
      poses: {
        front: { position: [0, 2.4, 1.04] },
        tray: { position: [-4.4, 0.2, -0.1], rotation: [-Math.PI / 2, 0, 0], scale: 0.6 },
      },
    },
    oldram: {
      name: 'Faulty memory',
      start: 'slot',
      heldScale: 1.35,
      hidden: underPanel('oldram'),
      poses: { slot: { position: SLOT }, tray: { position: [-5.45, 0.2, 2.1], rotation: FLAT } },
    },
    newram: {
      name: 'New memory',
      start: 'tray',
      heldScale: 1.35,
      hidden: underPanel('newram'),
      poses: { slot: { position: SLOT }, tray: { position: [-4.4, 0.2, 2.1], rotation: FLAT } },
    },
  },
  /**
   * `radius` is how close, in screen pixels, a drop must land. `spots` and `name` may
   * depend on where the parts are. `on` names a part the zone belongs to.
   */
  zones: {
    socket: { name: 'Power socket', radius: 55, spots: [SOCKET] },
    chassis: { name: 'Metal chassis', radius: 60, spots: [[2.2, 1.5, 0.85]] },
    screws: { name: 'Panel screws', radius: 44, spots: PC_SCREWS, on: 'panel', when: (at) => !caseOpen(at) },
    front: {
      name: (at) => (caseOpen(at) ? 'Case opening' : 'Side panel'),
      radius: 90,
      spots: (at) => (caseOpen(at) ? [[0.25, 1.75, 0.9]] : [[0, 2.4, 1.12]]),
    },
    cooler: { name: 'CPU cooler', radius: 60, spots: [[-0.85, 3.5, -0.1]], when: caseOpen },
    slot: { name: 'Memory slot', radius: 55, spots: [[0.5, 3.55, -0.2]], when: caseOpen },
    button: { name: 'Power button', radius: 48, spots: [[1.6, 4.95, 0.65]], press: true },
    tray: { name: 'Parts tray', radius: 115, spots: [[-4.4, 0.15, 1.15]] },
  },
  steps: [
    {
      id: 'unplug',
      item: 'plug',
      target: 'tray',
      title: 'Isolate power',
      instruction: 'Disconnect the computer from mains power before anything else.',
      hint: 'Drag the power plug into the parts tray.',
      done: 'Power is disconnected.',
    },
    {
      id: 'ground',
      item: 'strap',
      target: 'chassis',
      title: 'Protect against static',
      instruction: 'Ground yourself to the case before touching any part.',
      hint: 'Drag the wrist strap onto the metal chassis.',
      done: 'You are grounded.',
    },
    {
      id: 'loosen',
      item: 'screwdriver',
      target: 'screws',
      title: 'Free the side panel',
      instruction: 'Take out what is holding the side panel on.',
      hint: 'Drag the screwdriver onto the panel screws.',
      done: 'The screws are out.',
    },
    {
      id: 'open',
      item: 'panel',
      target: 'tray',
      title: 'Open the case',
      instruction: 'Set the side panel aside.',
      hint: 'Drag the side panel into the parts tray.',
      done: 'The case is open.',
    },
    {
      id: 'dust',
      item: 'blower',
      target: 'cooler',
      title: 'Clear the dust',
      instruction: 'Dust is choking the cooler. Clean it without touching it.',
      hint: 'Drag the air blower onto the CPU cooler.',
      done: 'The dust is gone.',
    },
    {
      id: 'remove',
      item: 'oldram',
      target: 'tray',
      title: 'Remove the faulty memory',
      instruction: 'One memory module is scorched. Take it out.',
      hint: 'Drag the faulty memory into the parts tray.',
      done: 'Faulty module removed.',
    },
    {
      id: 'install',
      item: 'newram',
      target: 'slot',
      title: 'Fit new memory',
      instruction: 'Install the replacement module.',
      hint: 'Drag the new memory from the tray onto the memory slot.',
      done: 'Click! The module is seated.',
    },
    {
      id: 'close',
      item: 'panel',
      target: 'front',
      title: 'Close the case',
      instruction: 'Put the side panel back on.',
      hint: 'Drag the side panel from the tray onto the case opening.',
      done: 'The panel is back on.',
    },
    {
      id: 'secure',
      item: 'screwdriver',
      target: 'screws',
      title: 'Secure the panel',
      instruction: 'Make sure the panel cannot come loose.',
      hint: 'Drag the screwdriver onto the panel screws.',
      done: 'The panel is secure.',
    },
    {
      id: 'clean',
      item: 'cloth',
      target: 'front',
      title: 'Clean up',
      instruction: 'Leave the equipment cleaner than you found it.',
      hint: 'Drag the cloth onto the side panel.',
      done: 'Spotless.',
    },
    {
      id: 'power',
      item: 'plug',
      target: 'socket',
      title: 'Restore power',
      instruction: 'Reconnect mains power.',
      hint: 'Drag the power plug from the tray onto the power socket.',
      done: 'Power is back.',
    },
    {
      id: 'boot',
      item: 'hand',
      target: 'button',
      title: 'Test the boot',
      instruction: 'Start the computer.',
      hint: 'Click the power button on top of the case.',
      done: 'The computer boots!',
    },
  ],
}

export const BENCH_JOBS = { pc }
