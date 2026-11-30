/**
 * Annotations the simulated supervisor can place during an expert call, per 3D model.
 * partId refers to data/equipment.js.
 */
const RED = '#ef3b2d'
const CYAN = '#00c2e0'

export const CALL_PRESETS = {
  motherboard: [
    {
      id: 'highlight',
      title: 'Highlight power connector',
      partId: 'atxPower',
      shape: 'circle',
      color: RED,
      label: '24-pin ATX',
      message: 'Check if the 24-pin ATX cable is seated.',
    },
    {
      id: 'mark',
      title: 'Mark reset pin',
      partId: 'resetPin',
      shape: 'box',
      color: CYAN,
      label: 'Reset pin',
      message: 'Confirm the reset switch lead sits on these pins.',
    },
  ],
  router: [
    {
      id: 'highlight',
      title: 'Highlight power inlet',
      partId: 'power',
      shape: 'circle',
      color: RED,
      label: 'Power inlet',
      message: 'Check that the power cord is firmly seated.',
    },
    {
      id: 'mark',
      title: 'Mark reset button',
      partId: 'reset',
      shape: 'box',
      color: CYAN,
      label: 'Reset button',
      message: 'This is the reset button. Do not press it without approval.',
    },
  ],
  projector: [
    {
      id: 'highlight',
      title: 'Highlight power button',
      partId: 'power',
      shape: 'circle',
      color: RED,
      label: 'Power button',
      message: 'Check the power light before opening any cover.',
    },
    {
      id: 'mark',
      title: 'Mark lamp cover',
      partId: 'lamp',
      shape: 'box',
      color: CYAN,
      label: 'Lamp cover',
      message: 'Open this cover only after the lamp has cooled.',
    },
  ],
}

export const APPROVE_PRESET = {
  id: 'approve',
  title: 'Clear & approve fix',
  message: 'Fix verified. You can close the unit.',
}
