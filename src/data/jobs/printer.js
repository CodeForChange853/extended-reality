import { plugInStep, plugPart, trayZone, unplugStep } from './shared.js'

const SOCKET = [-2.52, 0.55, 0.5]
const BAY = [0, 1.45, 0.7]
const DOOR_SHUT = { position: [0, 1.2, 1.27] }

const doorOpen = (at) => at.door === 'swing'
// Anything inside the printer cannot be reached while the front door is shut
const inside = (id) => (at) => at[id] !== 'tray' && !doorOpen(at)

export const printer = {
  id: 'printer',
  title: 'Printer jams paper',
  equipment: 'Printer',
  assetId: 'a-printer',
  brief: 'Paper is stuck inside, toner has spilled and the cartridge is empty.',
  finale: 'The printer works!',
  sound: 'print',
  tools: ['screwdriver', 'blower', 'cloth', 'brush'],
  parts: {
    plug: plugPart(SOCKET),
    door: {
      name: 'Front door',
      start: 'closed',
      heldScale: 0.55,
      poses: {
        closed: DOOR_SHUT,
        latch: DOOR_SHUT,
        // flipped down on its bottom edge
        swing: { position: [0, 0.52, 2.04], rotation: [1.45, 0, 0] },
      },
    },
    oldtoner: {
      name: 'Empty toner',
      start: 'slot',
      heldScale: 0.75,
      hidden: inside('oldtoner'),
      poses: { slot: { position: BAY }, tray: { position: [-3.75, 0.3, 0.3], scale: 0.68 } },
    },
    paper: {
      name: 'Jammed paper',
      start: 'path',
      heldScale: 1.1,
      hidden: inside('paper'),
      poses: {
        path: { position: [0.65, 0.72, 0.85] },
        tray: { position: [-5.35, 0.22, 1.75], rotation: [-Math.PI / 2, 0, 0.3] },
      },
    },
    newtoner: {
      name: 'New toner',
      start: 'tray',
      heldScale: 0.75,
      hidden: inside('newtoner'),
      poses: { slot: { position: BAY }, tray: { position: [-5, 0.3, -1.1], scale: 0.68 } },
    },
  },
  zones: {
    socket: { name: 'Power socket', radius: 55, spots: [SOCKET] },
    swing: { name: 'Open position', radius: 60, spots: [[0, 0.45, 2.05]], when: (at) => !doorOpen(at) },
    latch: { name: 'Door latch', radius: 55, spots: [[0, 2.45, 1.25]], when: doorOpen },
    slot: { name: 'Toner bay', radius: 55, spots: [[0, 1.45, 1]], when: doorOpen },
    rollers: { name: 'Feed rollers', radius: 52, spots: [[-1.15, 0.65, 0.95]], sweep: [0.8, 0.25], when: doorOpen },
    button: { name: 'Print button', radius: 48, spots: [[1.75, 2.68, 0.75]], press: true, icon: 'report' },
    tray: trayZone,
  },
  steps: [
    unplugStep('printer'),
    {
      id: 'open',
      item: 'door',
      target: 'swing',
      title: 'Open the printer',
      instruction: 'Open the front door to reach the paper path.',
      hint: 'Drag the front door down to the open position.',
      done: 'The door is open.',
    },
    {
      id: 'remove',
      item: 'oldtoner',
      target: 'tray',
      title: 'Take out the empty toner',
      instruction: 'The cartridge is spent and blocks the paper path.',
      hint: 'Drag the empty toner into the parts tray.',
      done: 'Cartridge removed.',
    },
    {
      id: 'jam',
      item: 'paper',
      target: 'tray',
      title: 'Clear the jam',
      instruction: 'Pull out the crumpled sheet.',
      hint: 'Drag the jammed paper into the parts tray.',
      done: 'The paper path is clear.',
    },
    {
      id: 'dust',
      item: 'blower',
      target: 'slot',
      title: 'Clear spilled toner',
      instruction: 'Toner powder is left in the bay. Remove it without touching.',
      hint: 'Drag the air blower onto the toner bay.',
      done: 'The powder is gone.',
    },
    {
      id: 'rollers',
      item: 'cloth',
      target: 'rollers',
      title: 'Clean the feed rollers',
      instruction: 'Dirty rollers cause the next jam. Wipe them.',
      hint: 'Drag the cloth onto the feed rollers.',
      done: 'The rollers grip again.',
    },
    {
      id: 'install',
      item: 'newtoner',
      target: 'slot',
      title: 'Fit new toner',
      instruction: 'Install the replacement cartridge.',
      hint: 'Drag the new toner from the tray onto the toner bay.',
      done: 'Click! The cartridge is in.',
    },
    {
      id: 'close',
      item: 'door',
      target: 'latch',
      title: 'Close the printer',
      instruction: 'Shut the front door.',
      hint: 'Drag the front door up to the latch.',
      done: 'The door is shut.',
    },
    plugInStep,
    {
      id: 'test',
      item: 'hand',
      target: 'button',
      title: 'Print a test page',
      instruction: 'Check the result before leaving.',
      hint: 'Click the print button on top of the printer.',
      done: 'The test page prints!',
    },
  ],
}
