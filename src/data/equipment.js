/**
 * Parts that can be pointed at on each equipment drawing.
 * `point` is the part's centre and `box` the callout card position, both as
 * percentages of the 800x600 artboard used by components/svg.
 */
const COLORS = {
  orange: '#f86b1d',
  blue: '#2c5f9e',
  green: '#27a689',
  red: '#cf4532',
  amber: '#b97d0c',
  purple: '#8a56b3',
}

export const EQUIPMENT = {
  motherboard: {
    label: 'Desktop motherboard',
    parts: {
      rearIO: {
        title: 'Rear ports',
        text: 'Unplug before opening.',
        icon: 'power',
        color: COLORS.blue,
        point: { x: 19.8, y: 29.7 },
        box: { x: -6, y: 6, w: 23 },
      },
      ram: {
        title: 'Memory slots',
        text: 'Press until clips lock.',
        icon: 'box',
        color: COLORS.purple,
        point: { x: 61.8, y: 31.7 },
        box: { x: 79, y: 3, w: 27 },
      },
      atxPower: {
        title: '24-pin power',
        text: 'Seat until it clicks.',
        icon: 'power',
        color: COLORS.orange,
        point: { x: 74.4, y: 34.3 },
        box: { x: 79, y: 38, w: 27 },
      },
      cmos: {
        title: 'CMOS battery',
        text: 'Keeps BIOS settings.',
        icon: 'clipboard',
        color: COLORS.green,
        point: { x: 47.5, y: 65 },
        box: { x: -6, y: 72, w: 27 },
      },
      resetPin: {
        title: 'Reset pins',
        text: 'Front panel header.',
        icon: 'reset',
        color: COLORS.red,
        point: { x: 69.4, y: 79.2 },
        box: { x: 79, y: 78, w: 27 },
      },
    },
  },
  router: {
    label: 'Router rear panel',
    parts: {
      power: {
        title: 'Power inlet',
        text: 'Check cord and switch.',
        icon: 'power',
        color: COLORS.orange,
        point: { x: 18.8, y: 55 },
        box: { x: -6, y: 12, w: 27 },
      },
      leds: {
        title: 'Status lights',
        text: 'Read before unplugging.',
        icon: 'alert',
        color: COLORS.amber,
        point: { x: 74, y: 40.8 },
        box: { x: 79, y: 14, w: 27 },
      },
      wan: {
        title: 'WAN port',
        text: 'Uplink to the network.',
        icon: 'box',
        color: COLORS.blue,
        point: { x: 53.8, y: 55 },
        box: { x: 36, y: 6, w: 27 },
      },
      lan: {
        title: 'LAN ports',
        text: 'Reseat loose cables.',
        icon: 'box',
        color: COLORS.green,
        point: { x: 72.5, y: 55 },
        box: { x: 73, y: 76, w: 27 },
      },
      console: {
        title: 'Console port',
        text: 'Connect a laptop here.',
        icon: 'clipboard',
        color: COLORS.purple,
        point: { x: 43.1, y: 55 },
        box: { x: 36, y: 76, w: 27 },
      },
      reset: {
        title: 'Reset button',
        text: 'Last resort only.',
        icon: 'reset',
        color: COLORS.red,
        point: { x: 33.8, y: 58.5 },
        box: { x: -3, y: 76, w: 27 },
      },
    },
  },
  projector: {
    label: 'Classroom projector',
    parts: {
      power: {
        title: 'Power button',
        text: 'Let it cool first.',
        icon: 'power',
        color: COLORS.orange,
        point: { x: 29, y: 34.7 },
        box: { x: -6, y: 8, w: 27 },
      },
      lamp: {
        title: 'Lamp cover',
        text: 'Hot after use.',
        icon: 'alert',
        color: COLORS.red,
        point: { x: 68, y: 34.7 },
        box: { x: 79, y: 8, w: 27 },
      },
      lens: {
        title: 'Lens',
        text: 'Wipe with lens cloth.',
        icon: 'camera',
        color: COLORS.blue,
        point: { x: 34, y: 57 },
        box: { x: -6, y: 76, w: 27 },
      },
      filter: {
        title: 'Air filter',
        text: 'Dust causes overheating.',
        icon: 'box',
        color: COLORS.green,
        point: { x: 76, y: 56 },
        box: { x: 79, y: 76, w: 27 },
      },
      ports: {
        title: 'Input ports',
        text: 'HDMI and VGA.',
        icon: 'clipboard',
        color: COLORS.purple,
        point: { x: 54, y: 62 },
        box: { x: 37, y: 76, w: 27 },
      },
    },
  },
}

/** Callout items for CalloutLayer, one per part of the drawing. */
export function calloutsFor(visual) {
  return Object.entries(EQUIPMENT[visual]?.parts ?? {}).map(([id, { point, ...part }]) => ({
    id,
    anchor: point,
    ...part,
  }))
}
