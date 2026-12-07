// Brand design tokens — ONE place. Taken from the real product/website,
// never invented per video (rule from the v9 self-upgrade sweep).
export const THEME = {
  cream: '#FDFBF6',
  ink: '#1E5B3A', // dark green — primary text / brand
  accent: '#256B42', // mid green — card heads, ticks
  bright: '#7ED957', // bright green — accent word on dark
  yellow: '#FFC53D', // price moment ONLY
  darkGreen: '#123524', // dark scenes
  dark: '#0B0F0C', // V12 magic scenes — near-black green
  carbon: '#151A16', // V12 glass panels on dark
  grey: '#5A6B60',
  line: '#E8E2D4',
  sand: '#F4F1E8', // light sand fill — row backgrounds, ghost slots
  red: '#D64545', // cost/pain ONLY
  mist: '#9AA5A0', // expense-line grey (data scenes only)
  mistBright: '#C3CCC7', // expense line, brightened round 2 (B5: read as a line, not a gridline)
  bubble: '#2A332D', // DM bubble fill on dark
  font: "'Montserrat', sans-serif",
  // Round 6, fix 11: the Playfair serif variant's verdict is in — $24
  // is brand sans now; the serif stack is removed with it.
  // Type scale (cinetic table): 84-100px for 5-6 words, 110-150 for 3-4,
  // 160-240 for 1-2, one spectacle size per film.
  type: {
    kicker: 30,
    hero: 112,
    label: 56,
    number: 340,
    spectacle: 340,
  },
};

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationFrames: 900, // 30s — override in config.ts if a video needs it
};
