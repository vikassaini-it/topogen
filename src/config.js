export const GRID_WIDTH = 200;
export const GRID_HEIGHT = 200;

export const DEFAULTS = {
  seed: 42,
  scale: 300,
  octaves: 5,
  lacunarity: 2.0,
  persistence: 0.5,
  levels: 20,
  smoothing: true,
  indexInterval: 5,
  indexEnabled: true,
  lineMode: 'solid',        // 'solid' | 'elevation' | 'gradient'
  lineColor: '#1a3a2a',
  lineColor2: '#7ecfa0',    // gradient end
  lineOpacity: 1.0,
  lineWidth: 1.0,
  indexLineWidth: 2.5,
  renderMode: 'line',       // 'line' | 'filled'
  palette: 'Viridis',
  bgMode: 'solid',          // 'solid' | 'gradient' | 'transparent'
  bgColor: '#f5f0e8',
  bgColor2: '#d4c9b0',
  bgAngle: 135,
  exportFormat: 'png',
  exportResolution: '1920x1080',
  exportDpi: 72,
  exportQuality: 92,
};

export const PARAM_RANGES = {
  scale:       { min: 50,  max: 1000, step: 10 },
  octaves:     { min: 1,   max: 8,    step: 1  },
  lacunarity:  { min: 1.2, max: 4.0,  step: 0.1 },
  persistence: { min: 0.1, max: 0.9,  step: 0.05 },
  levels:      { min: 4,   max: 80,   step: 1  },
  indexInterval:{ min: 2,  max: 20,   step: 1  },
  lineOpacity: { min: 0,   max: 1,    step: 0.01 },
  lineWidth:   { min: 0.3, max: 8,    step: 0.1 },
  indexLineWidth:{ min: 0.5, max: 12, step: 0.1 },
  exportQuality:{ min: 10, max: 100,  step: 1  },
  exportDpi:   { min: 72,  max: 600,  step: 1  },
};

export const PALETTES = [
  // Standard d3 palettes
  'Viridis', 'Inferno', 'Magma', 'Plasma', 'Cividis',
  'Turbo', 'Blues', 'Greens', 'Oranges', 'Purples', 'Reds',
  'BuGn', 'YlGn', 'GnBu', 'PuBu', 'RdPu',
  'Spectral', 'RdYlGn', 'RdYlBu', 'Coolwarm', 'BrBG',
  // Metallic presets
  'Gold', 'Silver', 'Copper', 'Bronze', 'Titanium', 'RoseGold',
];

export const EXPORT_RESOLUTIONS = [
  { label: '1920 × 1080', value: '1920x1080', w: 1920, h: 1080 },
  { label: '2560 × 1440', value: '2560x1440', w: 2560, h: 1440 },
  { label: '3840 × 2160 (4K)', value: '3840x2160', w: 3840, h: 2160 },
  { label: '1170 × 2532 (Phone)', value: '1170x2532', w: 1170, h: 2532 },
  { label: '2048 × 2048 (Square)', value: '2048x2048', w: 2048, h: 2048 },
  { label: 'Custom', value: 'custom', w: null, h: null },
];

export const DPI_PRESETS = [72, 150, 300];

export const MAX_EXPORT_PIXELS = 4000 * 4000;
