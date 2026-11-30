/**
 * VR training scenario on the PC tower workbench (components/three/PcScene).
 * `spot` is where each part's glowing hotspot sits, in scene units.
 */
export const TRAINING_PARTS = {
  cord: { name: 'Power cord', spot: [-2.55, 0.95, 0.35] },
  strap: { name: 'Anti-static wrist strap', spot: [3.2, 0.45, 1.35] },
  ram: { name: 'Memory module', spot: [0.5, 3.75, 0.05] },
  atx: { name: '24-pin power cable', spot: [1.25, 2.55, 0.15] },
  power: { name: 'Power button', spot: [2.4, 4.15, 0.35] },
  cooler: { name: 'CPU cooler', spot: [-0.85, 3.5, 0.2] },
  gpu: { name: 'Graphics card', spot: [-0.9, 2.05, 0.4] },
  cmos: { name: 'CMOS battery', spot: [0.45, 1.55, -0.35] },
  drive: { name: 'Hard drive', spot: [1.35, 0.9, 0.65] },
  psu: { name: 'Power supply unit', spot: [-1.2, 0.75, 0.8] },
}

export const TRAINING_STEPS = [
  {
    partId: 'cord',
    title: 'Isolate power',
    instruction: 'Disconnect the computer from mains power before touching anything.',
    done: 'Power cord unplugged.',
  },
  {
    partId: 'strap',
    title: 'Protect against static',
    instruction: 'Put on the protection that stops static from damaging components.',
    done: 'Wrist strap clipped to the case.',
  },
  {
    partId: 'ram',
    title: 'Reseat memory',
    instruction: 'One module is sitting high. Press it back into its slot.',
    done: 'Memory clicked into place.',
  },
  {
    partId: 'atx',
    title: 'Reconnect board power',
    instruction: 'Plug the main power connector back into the motherboard.',
    done: '24-pin connector seated.',
  },
  {
    partId: 'power',
    title: 'Test the boot',
    instruction: 'Power is restored for testing. Start the computer.',
    done: 'The computer boots.',
  },
]
