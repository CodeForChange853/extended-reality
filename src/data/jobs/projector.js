import { plugInStep, plugPart, trayZone, unplugStep } from './shared.js'

const SOCKET = [-2.38, 0.6, 0.2]
const LAMP = [1, 0.8, 1.28]
const COVER = { position: [1, 0.8, 1.44] }
const GRILLE = [-1.05, 0.75, 1.32]
// The filter lying flat in the tray, ready to be brushed
const WASHING = [-4.4, 0.25, -0.75]

const coverOff = (at) => at.cover === 'tray'
const lampPending = (at) => coverOff(at) && at.newlamp !== 'bay'
// A lamp in its bay cannot be reached while the cover is on
const behindCover = (id) => (at) => at[id] === 'bay' && !coverOff(at)

export const projector = {
  id: 'projector',
  title: 'Projector image is dim',
  equipment: 'Projector',
  assetId: 'a-projector',
  brief: 'A worn-out lamp, a clogged filter and a smudged lens leave the picture barely visible.',
  finale: 'The picture is bright again!',
  sound: 'picture',
  tools: ['screwdriver', 'brush', 'blower', 'cloth'],
  parts: {
    plug: plugPart(SOCKET),
    cover: {
      name: 'Lamp cover',
      start: 'hatch',
      heldScale: 0.8,
      poses: {
        hatch: COVER,
        tray: { position: [-4.5, 0.15, 1.7], rotation: [-Math.PI / 2, 0, 0], scale: 0.8 },
      },
    },
    oldlamp: {
      name: 'Burnt lamp',
      start: 'bay',
      heldScale: 1.1,
      hidden: behindCover('oldlamp'),
      poses: { bay: { position: LAMP }, tray: { position: [-5.2, 0.45, 0.55] } },
    },
    newlamp: {
      name: 'New lamp',
      start: 'tray',
      heldScale: 1.1,
      hidden: behindCover('newlamp'),
      poses: { bay: { position: LAMP }, tray: { position: [-3.7, 0.45, 0.55] } },
    },
    filter: {
      name: 'Air filter',
      start: 'grille',
      heldScale: 0.9,
      poses: {
        grille: { position: GRILLE },
        tray: { position: WASHING, rotation: [-Math.PI / 2, 0, 0], scale: 1.3 },
      },
    },
  },
  zones: {
    socket: { name: 'Power socket', radius: 55, spots: [SOCKET] },
    // Moves aside while a lamp still has to go in, so the bay can be aimed at
    hatch: {
      name: (at) => (coverOff(at) ? 'Lamp opening' : 'Lamp cover'),
      radius: 58,
      spots: (at) => (lampPending(at) ? [[2, 0.8, 1.45]] : [[1, 0.8, 1.52]]),
    },
    bay: { name: 'Lamp bay', radius: 45, spots: [[1, 0.8, 1.45]], when: lampPending },
    grille: { name: 'Filter slot', radius: 55, spots: [[-1.05, 0.75, 1.45]] },
    wash: {
      name: 'Dirty filter',
      radius: 55,
      spots: [[-4.4, 0.4, -0.75]],
      sweep: [0.8, 0.2],
      when: (at) => at.filter === 'tray',
    },
    lens: { name: 'Lens', radius: 52, spots: [[-0.7, 1.95, -0.35]], sweep: [0.4, 0.25] },
    button: { name: 'Power button', radius: 45, spots: [[1.55, 1.8, 0.35]], press: true },
    tray: trayZone,
  },
  steps: [
    unplugStep('projector'),
    {
      id: 'open',
      item: 'cover',
      target: 'tray',
      title: 'Open the lamp cover',
      instruction: 'The lamp has cooled. Take its cover off.',
      hint: 'Drag the lamp cover into the parts tray.',
      done: 'The lamp is exposed.',
    },
    {
      id: 'remove',
      item: 'oldlamp',
      target: 'tray',
      title: 'Remove the burnt lamp',
      instruction: 'The old lamp is blackened. Take it out.',
      hint: 'Drag the burnt lamp into the parts tray.',
      done: 'Old lamp removed.',
    },
    {
      id: 'install',
      item: 'newlamp',
      target: 'bay',
      title: 'Fit the new lamp',
      instruction: 'Install the replacement lamp without touching its glass.',
      hint: 'Drag the new lamp from the tray onto the lamp bay.',
      done: 'Click! The lamp is seated.',
    },
    {
      id: 'close',
      item: 'cover',
      target: 'hatch',
      title: 'Close the lamp cover',
      instruction: 'Put the cover back over the lamp.',
      hint: 'Drag the lamp cover from the tray onto the lamp opening.',
      done: 'The cover is on.',
    },
    {
      id: 'pull',
      item: 'filter',
      target: 'tray',
      title: 'Take out the filter',
      instruction: 'The projector cannot breathe. Remove the clogged filter.',
      hint: 'Drag the air filter into the parts tray.',
      done: 'The filter is out.',
    },
    {
      id: 'wash',
      item: 'brush',
      target: 'wash',
      title: 'Clean the filter',
      instruction: 'Brush the dust off the mesh.',
      hint: 'Drag the brush onto the dirty filter in the tray.',
      done: 'The mesh is clear.',
    },
    {
      id: 'refit',
      item: 'filter',
      target: 'grille',
      title: 'Refit the filter',
      instruction: 'Slide the clean filter back in.',
      hint: 'Drag the air filter from the tray onto the filter slot.',
      done: 'The filter is back.',
    },
    {
      id: 'lens',
      item: 'cloth',
      target: 'lens',
      title: 'Clean the lens',
      instruction: 'Fingerprints on the lens blur the picture.',
      hint: 'Drag the cloth onto the lens on top.',
      done: 'The lens is clear.',
    },
    plugInStep,
    {
      id: 'start',
      item: 'hand',
      target: 'button',
      title: 'Switch it on',
      instruction: 'Start the projector and check the picture.',
      hint: 'Click the power button on top.',
      done: 'The picture is bright again!',
    },
  ],
}
