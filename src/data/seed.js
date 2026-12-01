/** Demo data. Dates are generated relative to "now" so history always looks recent. */
export const DEMO_PASSWORD = 'demo1234'

const USERS = [
  {
    id: 'u-tech',
    name: 'Jamie Cruz',
    role: 'technician',
    email: 'technician@fieldassist.demo',
  },
  {
    id: 'u-tech-2',
    name: 'Noel Ramos',
    role: 'technician',
    email: 'technician2@fieldassist.demo',
  },
  {
    id: 'u-sup',
    name: 'Rina Santos',
    role: 'supervisor',
    email: 'supervisor@fieldassist.demo',
  },
  {
    id: 'u-admin',
    name: 'Alex Reyes',
    role: 'admin',
    email: 'admin@fieldassist.demo',
  },
]

const ASSETS = [
  {
    id: 'a-pc',
    tag: 'ICT-PC-014',
    name: 'Dell OptiPlex Desktop PC',
    category: 'Computer',
    location: 'Computer Laboratory 2',
    status: 'needs-repair',
    visual: 'motherboard',
  },
  {
    id: 'a-router',
    tag: 'ICT-NET-003',
    name: 'Cisco Router',
    category: 'Network',
    location: 'Server Room, Admin Building',
    status: 'operational',
    visual: 'router',
  },
  {
    id: 'a-projector',
    tag: 'ICT-AV-007',
    name: 'Epson Projector',
    category: 'Audio-visual',
    location: 'Lecture Room 105',
    status: 'under-repair',
    visual: 'projector',
  },
  {
    id: 'a-printer',
    tag: 'ICT-PRN-002',
    name: 'HP LaserJet Printer',
    category: 'Printer',
    location: 'Registrar’s Office',
    status: 'needs-repair',
    visual: 'printer',
  },
  {
    id: 'a-aircon',
    tag: 'FAC-AC-011',
    name: 'Carrier Split-type Aircon',
    category: 'Air conditioning',
    location: 'Faculty Room',
    status: 'needs-repair',
    visual: 'aircon',
  },
]

const step = (id, partId, title, instruction) => ({ id, partId, title, instruction })

const MANUALS = [
  {
    id: 'm-pc',
    assetId: 'a-pc',
    title: 'PC will not boot',
    icon: 'power',
    summary: 'Check power, memory and board connections on a desktop that does not start.',
    safety: 'Unplug the unit and touch bare metal on the case before handling parts.',
    tools: ['Phillips screwdriver', 'Anti-static wrist strap', 'Spare CR2032 battery'],
    steps: [
      step('s1', 'rearIO', 'Isolate power', 'Shut down, unplug the power cord and all rear cables, then hold the power button for 5 seconds.'),
      step('s2', 'atxPower', 'Reseat 24-pin power', 'Press the latch, remove the 24-pin ATX connector, then push it back until it clicks.'),
      step('s3', 'ram', 'Reseat memory', 'Open both clips, lift each memory module and reinsert it until the clips snap closed.'),
      step('s4', 'cmos', 'Check CMOS battery', 'Check the coin cell sits flat. Replace it if the clock keeps resetting.'),
      step('s5', 'resetPin', 'Check reset pins and test', 'Confirm the front panel connectors are seated, close the case and test the boot.'),
    ],
  },
  {
    id: 'm-router',
    assetId: 'a-router',
    title: 'Router has no network',
    icon: 'ar',
    summary: 'Trace a lost connection from power through uplink and local ports.',
    safety: 'Get approval before restarting network equipment that other rooms depend on.',
    tools: ['Console cable', 'Cable tester', 'Spare patch cable'],
    steps: [
      step('s1', 'power', 'Check power', 'Confirm the power cord is firm and the power switch is on.'),
      step('s2', 'leds', 'Read status lights', 'Note which lights are off or amber before changing anything.'),
      step('s3', 'wan', 'Check the uplink', 'Reseat the WAN cable and confirm its link light turns on.'),
      step('s4', 'lan', 'Test local ports', 'Test each LAN cable and swap any that fails the cable tester.'),
      step('s5', 'console', 'Review from console', 'Connect a laptop to the console port and check interface status.'),
      step('s6', 'reset', 'Escalate before reset', 'A reset can erase the configuration. Use it only with approval and a saved backup.'),
    ],
  },
  {
    id: 'm-projector',
    assetId: 'a-projector',
    title: 'Projector image is dim',
    icon: 'alert',
    summary: 'Restore brightness by checking airflow, optics, lamp and input settings.',
    safety: 'Unplug and let the lamp cool for at least 30 minutes before opening any cover.',
    tools: ['Lens cloth', 'Soft brush', 'Screwdriver'],
    steps: [
      step('s1', 'power', 'Power down and cool', 'Switch off, wait for the fan to stop, then unplug the projector.'),
      step('s2', 'filter', 'Clean the air filter', 'Remove the filter and brush out dust. Replace it if torn.'),
      step('s3', 'lens', 'Clean the lens', 'Wipe the lens gently with a clean lens cloth.'),
      step('s4', 'lamp', 'Inspect the lamp', 'Check lamp hours in the menu and replace a lamp past its rated life.'),
      step('s5', 'ports', 'Check input and mode', 'Reconnect the video cable and turn off eco brightness mode.'),
    ],
  },
  {
    id: 'm-printer',
    assetId: 'a-printer',
    title: 'Printer jams paper',
    icon: 'report',
    summary: 'Clear a paper jam, replace an empty toner cartridge and confirm a clean print.',
    safety: 'Switch off and let the fuser cool before reaching inside. Do not shake or open the toner.',
    tools: ['Lint-free cloth', 'Air blower', 'Spare toner cartridge'],
    steps: [
      step('s1', 'power', 'Switch off and unplug', 'Turn the printer off and remove the power cord. Wait for the fuser to cool.'),
      step('s2', 'cover', 'Open the cover', 'Open the cover fully so the paper path is visible.'),
      step('s3', 'toner', 'Take out the toner', 'Pull the cartridge straight out and set it on paper, away from sunlight.'),
      step('s4', 'tray', 'Clear the jam', 'Pull jammed paper slowly in the direction it travels. Check the tray for torn pieces.'),
      step('s5', 'toner', 'Refit or replace toner', 'Wipe the rollers, then push the cartridge in until it clicks.'),
      step('s6', 'ports', 'Reconnect and test', 'Reconnect power and data cables, then print a test page.'),
    ],
  },
  {
    id: 'm-aircon',
    assetId: 'a-aircon',
    title: 'Aircon cools poorly',
    icon: 'reset',
    summary: 'Restore airflow and cooling by cleaning the filter and coil and checking the drain.',
    safety: 'Switch off at the breaker. Keep water away from electrical parts and do not bend the coil fins.',
    tools: ['Soft brush', 'Air blower', 'Cloth', 'Mild detergent'],
    steps: [
      step('s1', 'power', 'Switch off power', 'Turn the unit off with the remote, then switch off its breaker or unplug it.'),
      step('s2', 'panel', 'Lift the front cover', 'Hold both sides and lift until the cover stays open.'),
      step('s3', 'filter', 'Wash the filter', 'Slide the filter out, brush off the dust, rinse it and let it dry fully.'),
      step('s4', 'coil', 'Clean the coil', 'Blow dust from the cooling fins without touching them.'),
      step('s5', 'drain', 'Check the drain', 'Confirm water flows freely and the hose is not kinked.'),
      step('s6', 'louver', 'Test airflow', 'Restore power and confirm the louver moves and cold air flows.'),
    ],
  },
]

// Raise this when equipment is added, so data saved earlier receives it (see upgradeData)
const SEED_REVISION = 2
const ADDED_ASSETS = ['a-printer', 'a-aircon']

// [days ago, technician, asset, minutes, mistakes, fixed on first visit, note]
const JOBS = [
  [1, 'u-tech', 'a-pc', 28, 0, true, 'Reseated 24-pin connector. Unit boots.'],
  [2, 'u-tech-2', 'a-projector', 41, 1, true, 'Filter was clogged. Brightness restored.'],
  [3, 'u-tech', 'a-router', 35, 0, true, 'Replaced faulty patch cable on the uplink.'],
  [5, 'u-tech-2', 'a-pc', 52, 1, false, 'Memory fault. Returned with a replacement module.'],
  [6, 'u-tech', 'a-projector', 24, 0, true, 'Switched off eco mode and cleaned lens.'],
  [8, 'u-tech', 'a-pc', 31, 0, true, 'Replaced CMOS battery.'],
  [10, 'u-tech-2', 'a-router', 47, 2, false, 'Needed configuration restore on second visit.'],
  [12, 'u-tech', 'a-router', 22, 0, true, 'Reseated LAN cables.'],
  [15, 'u-tech-2', 'a-pc', 38, 0, true, 'Front panel connector was loose.'],
  [18, 'u-tech', 'a-projector', 55, 1, false, 'Lamp ordered, fitted on follow-up.'],
  [21, 'u-tech-2', 'a-router', 29, 0, true, 'Restored power after tripped strip.'],
  [25, 'u-tech', 'a-pc', 33, 1, true, 'Reseated memory modules.'],
]

/**
 * Whether a job, bench run or VR attempt came with the demo. Records made in the app
 * get long random ids (see newId in lib/records.js), so short numbered ids are ours.
 */
export const isSample = (record) => /^(log|bench|vr)-\d{1,3}$/.test(record.id)

export function createSeed(now = new Date()) {
  const daysAgo = (days, hour = 9) => {
    const date = new Date(now)
    date.setDate(date.getDate() - days)
    date.setHours(hour, 15, 0, 0)
    return date.toISOString()
  }

  const manualFor = (assetId) => MANUALS.find((manual) => manual.assetId === assetId)

  const jobLogs = JOBS.map(([days, userId, assetId, minutes, mistakes, firstVisitFix, notes], index) => ({
    id: `log-${index + 1}`,
    userId,
    assetId,
    manualId: manualFor(assetId).id,
    createdAt: daysAgo(days),
    durationSec: minutes * 60,
    stepsTotal: manualFor(assetId).steps.length,
    mistakes,
    firstVisitFix,
    notes,
    photo: null,
    consent: true,
  }))

  const events = jobLogs.flatMap((log) =>
    ['guide_opened', 'guide_completed'].map((type) => ({
      id: `${type}-${log.id}`,
      type,
      userId: log.userId,
      manualId: log.manualId,
      createdAt: log.createdAt,
    })),
  )

  const trainingAttempts = [
    { id: 'vr-1', userId: 'u-tech', createdAt: daysAgo(4, 14), correct: 5, wrong: 2 },
    { id: 'vr-2', userId: 'u-tech-2', createdAt: daysAgo(9, 15), correct: 5, wrong: 3 },
  ]

  const benchRuns = [
    { id: 'bench-1', userId: 'u-tech-2', jobId: 'pc', createdAt: daysAgo(3, 10), correct: 12, wrong: 2, stars: 2, durationSec: 148 },
  ]

  return structuredClone({
    version: 1,
    seedRevision: SEED_REVISION,
    users: USERS.map((user) => ({ ...user, password: DEMO_PASSWORD })),
    assets: ASSETS,
    manuals: MANUALS,
    jobLogs,
    events,
    trainingAttempts,
    benchRuns,
  })
}

/**
 * Give data saved by an earlier version the equipment and manuals added since, once, so
 * anything an administrator deletes afterwards stays deleted. Returns `data` unchanged
 * when it is already up to date.
 */
export function upgradeData(data) {
  if (data.seedRevision >= SEED_REVISION) return data
  const assets = ASSETS.filter(
    (asset) =>
      ADDED_ASSETS.includes(asset.id) &&
      !data.assets.some((item) => item.id === asset.id || item.tag === asset.tag),
  )
  const manuals = MANUALS.filter(
    (manual) =>
      assets.some((asset) => asset.id === manual.assetId) && !data.manuals.some((item) => item.id === manual.id),
  )
  return structuredClone({
    ...data,
    seedRevision: SEED_REVISION,
    assets: [...data.assets, ...assets],
    manuals: [...data.manuals, ...manuals],
  })
}
