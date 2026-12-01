/** Pieces every Repair Bench job has: a parts tray and a power plug. */
export const TRAY_PLUG = [-3.3, 0.3, 2.1]

export const trayZone = { name: 'Parts tray', radius: 115, spots: [[-4.4, 0.15, 1.15]] }

export const plugPart = (socket, rotation) => ({
  name: 'Power plug',
  start: 'socket',
  heldScale: 1.15,
  poses: { socket: { position: socket, rotation }, tray: { position: TRAY_PLUG } },
})

export const unplugStep = (equipment) => ({
  id: 'unplug',
  item: 'plug',
  target: 'tray',
  title: 'Isolate power',
  instruction: `Disconnect the ${equipment} from mains power before anything else.`,
  hint: 'Drag the power plug into the parts tray.',
  done: 'Power is disconnected.',
})

export const plugInStep = {
  id: 'power',
  item: 'plug',
  target: 'socket',
  title: 'Restore power',
  instruction: 'Reconnect mains power.',
  hint: 'Drag the power plug from the tray onto the power socket.',
  done: 'Power is back.',
}
