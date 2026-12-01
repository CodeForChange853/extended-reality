const PATHS = {
  home: 'M4 14.5 16 4.5l12 10M7 12.5V27h7v-7h4v7h7V12.5',
  book: 'M16 9C13.4 7.1 9.6 6.4 5 6.6v18c4.600-.2 8.400.5 11 2.4 2.600-1.9 6.400-2.600 11-2.4v-18c-4.600-.2-8.400.5-11 2.4zM16 9v18',
  ar: 'M5 11V7a2 2 0 0 1 2-2h4M21 5h4a2 2 0 0 1 2 2v4M27 21v4a2 2 0 0 1-2 2h-4M11 27H7a2 2 0 0 1-2-2v-4M16 11l5 3v5l-5 3-5-3v-5zM11 14l5 3 5-3M16 17v5',
  headset:
    'M6 20v-4a10 10 0 0 1 20 0v4M6 18h4v8H8a2 2 0 0 1-2-2zM26 18h-4v8h2a2 2 0 0 0 2-2zM24 26c0 2-3 3-7 3',
  goggles:
    'M4 11a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5l-3-4h-4l-3 4H6a2 2 0 0 1-2-2zM9.5 15h3M19.5 15h3',
  clipboard:
    'M11 7H8a1.500 1.500 0 0 0-1.500 1.500v18A1.500 1.500 0 0 0 8 28h16a1.500 1.500 0 0 0 1.500-1.500v-18A1.500 1.500 0 0 0 24 7h-3M11 4.5h10V10H11zM11 19l3.500 3.500L21 16',
  chart: 'M5 5v22h22M10 22v-7M16 22V10M22 22v-10',
  box: 'M16 4 27 10v12l-11 6-11-6V10zM5 10l11 6 11-6M16 16v12',
  report: 'M8.500 4h10l6 6v17.500H8.500zM18.500 4v6h6M12 16h9M12 20h9M12 24h6',
  check: 'M7 17l6 6 12-13',
  left: 'M19 7l-9 9 9 9',
  right: 'M13 7l9 9-9 9',
  plus: 'M16 7v18M7 16h18',
  minus: 'M7 16h18',
  reset: 'M7 12a10 10 0 1 1-1 7M6 6v7h7',
  camera:
    'M5 11h5l2-3h8l2 3h5v15H5zM16 22a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9z',
  alert: 'M16 5 29 27H3zM16 13v7M16 23.500v.500',
  power: 'M16 4v11M10 8a11 11 0 1 0 12 0',
  lock: 'M8 14h16v13H8zM11 14v-4a5 5 0 0 1 10 0v4M16 19v3',
  move: 'M16 4v24M4 16h24M12 8l4-4 4 4M12 24l4 4 4-4M8 12l-4 4 4 4M24 12l4 4-4 4',
  orbit: 'M16 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM27.5 19.5C25.5 22.7 21.1 25 16 25 8.8 25 3 21 3 16s5.8-9 13-9c5.1 0 9.500 2.3 11.500 5.5M28 7v6h-6',
  logout: 'M13 5H7v22h6M21 10l6 6-6 6M27 16H13',
  wrench: 'M27 9l-4.5 4.5-4-4L23 5a7 7 0 0 0-8.800 9.200L5 23.400 8.600 27l9.200-9.200A7 7 0 0 0 27 9z',
  screwdriver: 'M21 4l7 7-5 5-7-7zM18.500 13.500 9 23l-4 4M9 23l-2.500-.5M9 23l.5 2.500',
  strap: 'M12 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 18c0 9 11 1 12 10M21 28h6',
  blower: 'M9 13h9v15H9zM11 13V8h5v5M16 8h5M24 6l3-2M24 9h4M24 12l3 2',
  cloth: 'M5 8c4-3 7 2 11 0s7-3 11 0v17c-4-3-7-2-11 0s-7 3-11 0zM11 14l4 4M17 13l5 5',
  brush: 'M28 4 18 14M15 12l5 5-3 3-5-5zM12 15l-7 6M14.500 17.500l-6 7M17 20l-5 8',
  sound: 'M5 12h5l7-6v20l-7-6H5zM21 11.500a7 7 0 0 1 0 9M24.500 7.500a12.500 12.500 0 0 1 0 17',
  mute: 'M5 12h5l7-6v20l-7-6H5zM22 12.500l7 7M29 12.500l-7 7',
  explode: 'M16 11.500l5.500 3v7L16 24.500l-5.500-3v-7zM16 3v5M5 6.500l4.500 4M27 6.500l-4.500 4M5 28l4.500-3.500M27 28l-4.500-3.500',
}

export default function Icon({ name, className = 'size-6', strokeWidth = 2.2 }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
