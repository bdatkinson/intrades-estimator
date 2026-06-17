export const color = {
  concreteDark: '#121212',
  concreteLight: '#EBEBEB',
  onyx: '#1A1A1A',
  hivis: '#00E676',
  caution: '#FF6B00',
  danger: '#FF1744',
  muted: '#555555',
} as const;

export const border = {
  structural: '3px solid #1A1A1A',
  active: '3px solid #00E676',
  caution: '3px solid #FF6B00',
  danger: '3px solid #FF1744',
} as const;

export const font = {
  mono: "'IBM Plex Mono', monospace",
  header: "'Roboto Condensed', sans-serif",
} as const;

export const spacing = {
  cell: '16px',
  gap: '12px',
  section: '32px',
} as const;
