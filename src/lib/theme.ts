// Design tokens: "liquid glass". Translucent frosted layers float over a slow,
// colourful ballroom-light backdrop. Glass blur and the specular sheen live in
// src/lib/glass.ts (web CSS); these are the colours and shapes.
export const BRAND = {
  name: 'Ovila', // working name until the founders pick one
  tagline: 'Your lessons, booked and paid. One link.',
};

export const C = {
  canvas: '#EFE9F0', // under the backdrop
  bg: 'rgba(255,255,255,0.42)', // inset panels inside glass
  paper: 'rgba(255,255,255,0.78)', // near-solid glass: inputs, inactive controls
  shell: 'rgba(255,255,255,0.30)',
  glass: 'rgba(255,255,255,0.46)',
  glassEdge: 'rgba(255,255,255,0.72)',
  glassInk: 'rgba(22,16,28,0.84)', // dark tinted glass
  onInk: '#FFFFFF',
  ink: '#16101C',
  inkSoft: '#2F2836',
  muted: '#5B5263',
  faint: '#8F8599',
  line: 'rgba(22,16,28,0.08)',
  accent: '#C21F3C', // ballroom crimson
  accentInk: '#FFFFFF',
  accentSoft: 'rgba(194,31,60,0.12)',
  brass: '#8A5A0B',
  brassSoft: 'rgba(222,160,46,0.20)',
  green: '#0F6E43',
  greenSoft: 'rgba(24,150,92,0.15)',
  red: '#C21F3C',
};

const SANS = {
  body: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

export const F = {
  display: SANS.bold,
  displayItalic: SANS.bold,
  displayBold: SANS.bold,
  ...SANS,
};

export const R = { xl: 30, lg: 22, md: 16, sm: 12, pill: 999 };

export const shadow = {
  // inner specular edges + a soft, wide float
  glass:
    'inset 0px 1px 0px rgba(255,255,255,0.95), inset 0px -1px 0px rgba(255,255,255,0.35), inset 0px 0px 24px rgba(255,255,255,0.25), 0px 24px 48px -24px rgba(48,18,52,0.30), 0px 2px 6px -2px rgba(48,18,52,0.08)',
  glassInk:
    'inset 0px 1px 0px rgba(255,255,255,0.28), inset 0px -1px 0px rgba(255,255,255,0.08), 0px 14px 30px -14px rgba(22,16,28,0.55)',
  soft: '0px 18px 40px -18px rgba(48,18,52,0.22), 0px 2px 6px -2px rgba(48,18,52,0.06)',
  lift: '0px 30px 60px -24px rgba(48,18,52,0.32)',
};
