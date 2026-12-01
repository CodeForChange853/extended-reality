import { plugInStep, plugPart, trayZone, unplugStep } from './shared.js'

const SOCKET = [-3, 1.5, -1.05]
const FRAME = [0, 3.5, 0.05]
const COVER_SHUT = { position: [0, 3.5, 0.3] }
// A filter lying flat in the tray, ready to be washed
const WASHING = [-4.4, 0.25, -0.45]

const coverUp = (at) => at.panel === 'raise'

export const aircon = {
  id: 'aircon',
  title: 'Aircon cools poorly',
  equipment: 'Aircon',
  assetId: 'a-aircon',
  brief: 'A clogged filter and a dusty cooling coil leave the room warm.',
  finale: 'Cool air is back!',
  sound: 'breeze',
  tools: ['screwdriver', 'brush', 'blower', 'cloth'],
  parts: {
    // the socket is on the wall, so the plug faces backwards into it
    plug: plugPart(SOCKET, [0, Math.PI / 2, 0]),
    panel: {
      name: 'Front cover',
      start: 'front',
      heldScale: 0.45,
      poses: {
        front: COVER_SHUT,
        // swung up and back on its top edge
        raise: { position: [0, 4.8, 0.82], rotation: [-2.4, 0, 0] },
      },
    },
    filter: {
      name: 'Air filter',
      start: 'slot',
      heldScale: 0.55,
      hidden: (at) => at.filter === 'slot' && !coverUp(at),
      poses: {
        slot: { position: FRAME },
        tray: { position: WASHING, rotation: [-Math.PI / 2, 0, 0], scale: 0.68 },
      },
    },
  },
  zones: {
    socket: { name: 'Wall socket', radius: 55, spots: [SOCKET] },
    raise: { name: 'Open position', radius: 60, spots: [[0, 4.75, 0.9]], when: (at) => !coverUp(at) },
    front: {
      name: (at) => (coverUp(at) ? 'Cover seat' : 'Front cover'),
      radius: 75,
      spots: (at) => (coverUp(at) ? [[0, 2.6, 0.6]] : [[0, 3.45, 0.45]]),
      sweep: [1.9, 0.9],
    },
    slot: { name: 'Filter frame', radius: 45, spots: [[0, 3.5, 0.15]], when: coverUp },
    coil: {
      name: 'Cooling coil',
      radius: 58,
      spots: [
        [-1.45, 3.55, -0.4],
        [1.45, 3.55, -0.4],
      ],
      when: (at) => coverUp(at) && at.filter === 'tray',
    },
    wash: {
      name: 'Dirty filter',
      radius: 55,
      spots: [[-4.4, 0.4, -0.45]],
      sweep: [1.1, 0.2],
      when: (at) => at.filter === 'tray',
    },
    button: { name: 'Remote control', radius: 55, spots: [[3.9, 0.45, 1.8]], press: true },
    tray: trayZone,
  },
  steps: [
    unplugStep('air conditioner'),
    {
      id: 'open',
      item: 'panel',
      target: 'raise',
      title: 'Lift the front cover',
      instruction: 'Open the unit to reach the filter.',
      hint: 'Drag the front cover up to the open position.',
      done: 'The cover is up.',
    },
    {
      id: 'remove',
      item: 'filter',
      target: 'tray',
      title: 'Slide out the filter',
      instruction: 'Take the clogged filter down to clean it.',
      hint: 'Drag the air filter into the parts tray.',
      done: 'The filter is out.',
    },
    {
      id: 'wash',
      item: 'brush',
      target: 'wash',
      title: 'Clean the filter',
      instruction: 'Scrub the caked dust off the mesh.',
      hint: 'Drag the brush onto the dirty filter in the tray.',
      done: 'The mesh is clear.',
    },
    {
      id: 'coil',
      item: 'blower',
      target: 'coil',
      title: 'Freshen the coil',
      instruction: 'Remove the dust from the cooling fins without bending them.',
      hint: 'Drag the air blower onto the cooling coil.',
      done: 'The coil can breathe.',
    },
    {
      id: 'refit',
      item: 'filter',
      target: 'slot',
      title: 'Refit the filter',
      instruction: 'Slide the clean filter back into the unit.',
      hint: 'Drag the air filter from the tray onto the filter frame.',
      done: 'Click! The filter is in.',
    },
    {
      id: 'close',
      item: 'panel',
      target: 'front',
      title: 'Close the cover',
      instruction: 'Lower the front cover until it seats.',
      hint: 'Drag the front cover down onto the cover seat.',
      done: 'The cover is shut.',
    },
    {
      id: 'clean',
      item: 'cloth',
      target: 'front',
      title: 'Wipe the unit',
      instruction: 'Remove the smudges from the cover.',
      hint: 'Drag the cloth onto the front cover.',
      done: 'Spotless.',
    },
    plugInStep,
    {
      id: 'start',
      item: 'hand',
      target: 'button',
      title: 'Switch it on',
      instruction: 'Start cooling and check the airflow.',
      hint: 'Click the remote control on the table.',
      done: 'Cool air is flowing!',
    },
  ],
}
