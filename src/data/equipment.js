/**
 * Parts that can be pointed at on each 3D model (components/three/models).
 *
 * anchor: the part's position in model units
 * normal: the direction the part faces, used to dim its label when it turns away
 * view:   [azimuth, elevation] in degrees that shows the part best
 * side:   which column its label sits in; order within a side is top to bottom
 */
const COLORS = {
  orange: '#f86b1d',
  blue: '#2c5f9e',
  green: '#27a689',
  red: '#cf4532',
  amber: '#b97d0c',
  purple: '#8a56b3',
}

const UP = [0, 1, 0]
const FRONT = [0, 0, 1]
const BACK = [0, 0, -1]
const RIGHT = [1, 0, 0]

export const EQUIPMENT = {
  motherboard: {
    label: 'Desktop motherboard',
    radius: 4.9,
    floor: -0.7,
    view: [18, 52],
    parts: {
      rearIO: {
        title: 'Rear ports',
        text: 'Unplug before opening.',
        icon: 'power',
        color: COLORS.blue,
        side: 'left',
        anchor: [-3.37, 0.85, -1.63],
        normal: [-0.5, 1, 0],
        view: [-45, 48],
      },
      cmos: {
        title: 'CMOS battery',
        text: 'Keeps BIOS settings.',
        icon: 'clipboard',
        color: COLORS.green,
        side: 'left',
        anchor: [-0.2, 0.32, 1.4],
        normal: UP,
        view: [-8, 60],
      },
      ram: {
        title: 'Memory slots',
        text: 'Press until clips lock.',
        icon: 'box',
        color: COLORS.purple,
        side: 'right',
        anchor: [1.49, 1, -1.46],
        normal: UP,
        view: [22, 48],
      },
      atxPower: {
        title: '24-pin power',
        text: 'Seat until it clicks.',
        icon: 'power',
        color: COLORS.orange,
        side: 'right',
        anchor: [2.87, 0.7, -1.23],
        normal: UP,
        view: [42, 46],
      },
      resetPin: {
        title: 'Reset pins',
        text: 'Front panel header.',
        icon: 'reset',
        color: COLORS.red,
        side: 'right',
        anchor: [2.3, 0.45, 2.61],
        normal: UP,
        view: [25, 55],
      },
    },
  },
  router: {
    label: 'Network router',
    radius: 5.1,
    floor: -1.55,
    view: [24, 22],
    parts: {
      power: {
        title: 'Power inlet',
        text: 'Check cord and switch.',
        icon: 'power',
        color: COLORS.orange,
        side: 'left',
        anchor: [-3.57, -0.2, 2.35],
        normal: FRONT,
        view: [-26, 16],
      },
      console: {
        title: 'Console port',
        text: 'Connect a laptop here.',
        icon: 'clipboard',
        color: COLORS.purple,
        side: 'left',
        anchor: [-0.79, -0.2, 2.35],
        normal: FRONT,
        view: [-12, 16],
      },
      reset: {
        title: 'Reset button',
        text: 'Last resort only.',
        icon: 'reset',
        color: COLORS.red,
        side: 'left',
        anchor: [-1.86, -0.5, 2.3],
        normal: FRONT,
        view: [-20, 10],
      },
      leds: {
        title: 'Status lights',
        text: 'Read before unplugging.',
        icon: 'alert',
        color: COLORS.amber,
        side: 'right',
        anchor: [2.74, 0.8, 2.3],
        normal: FRONT,
        view: [18, 24],
      },
      wan: {
        title: 'WAN port',
        text: 'Uplink to the network.',
        icon: 'box',
        color: COLORS.blue,
        side: 'right',
        anchor: [0.43, -0.2, 2.35],
        normal: FRONT,
        view: [6, 16],
      },
      lan: {
        title: 'LAN ports',
        text: 'Reseat loose cables.',
        icon: 'box',
        color: COLORS.green,
        side: 'right',
        anchor: [2.59, -0.2, 2.35],
        normal: FRONT,
        view: [26, 16],
      },
    },
  },
  projector: {
    label: 'Classroom projector',
    radius: 5,
    floor: -1.55,
    view: [32, 24],
    parts: {
      power: {
        title: 'Power button',
        text: 'Let it cool first.',
        icon: 'power',
        color: COLORS.orange,
        side: 'left',
        anchor: [-2.4, 1.4, 1.2],
        normal: UP,
        view: [-18, 46],
      },
      lens: {
        title: 'Lens',
        text: 'Wipe with lens cloth.',
        icon: 'camera',
        color: COLORS.blue,
        side: 'left',
        anchor: [-1.9, -0.1, 3.4],
        normal: FRONT,
        view: [-22, 14],
      },
      ports: {
        title: 'Input ports',
        text: 'HDMI and VGA.',
        icon: 'clipboard',
        color: COLORS.purple,
        side: 'left',
        anchor: [0.6, -0.2, -2.85],
        normal: BACK,
        view: [160, 18],
      },
      lamp: {
        title: 'Lamp cover',
        text: 'Hot after use.',
        icon: 'alert',
        color: COLORS.red,
        side: 'right',
        anchor: [1.9, 1.36, -0.6],
        normal: UP,
        view: [28, 50],
      },
      filter: {
        title: 'Air filter',
        text: 'Dust causes overheating.',
        icon: 'box',
        color: COLORS.green,
        side: 'right',
        anchor: [4.15, 0, 0.6],
        normal: RIGHT,
        view: [68, 18],
      },
    },
  },
}

export const VISUALS = Object.keys(EQUIPMENT)

/** Callout items for CalloutLayer, one per part of the model. */
export function calloutsFor(visual) {
  return Object.entries(EQUIPMENT[visual]?.parts ?? {}).map(([id, part]) => ({ id, ...part }))
}
