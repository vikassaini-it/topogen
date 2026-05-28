import * as chromatic from 'd3-scale-chromatic';
import { interpolateRgb, interpolateRgbBasis } from 'd3-interpolate';
import { color as d3color } from 'd3-color';

const INTERPOLATORS = {
  Viridis:   chromatic.interpolateViridis,
  Inferno:   chromatic.interpolateInferno,
  Magma:     chromatic.interpolateMagma,
  Plasma:    chromatic.interpolatePlasma,
  Cividis:   chromatic.interpolateCividis,
  Turbo:     chromatic.interpolateTurbo,
  Blues:     chromatic.interpolateBlues,
  Greens:    chromatic.interpolateGreens,
  Oranges:   chromatic.interpolateOranges,
  Purples:   chromatic.interpolatePurples,
  Reds:      chromatic.interpolateReds,
  BuGn:      chromatic.interpolateBuGn,
  YlGn:      chromatic.interpolateYlGn,
  GnBu:      chromatic.interpolateGnBu,
  PuBu:      chromatic.interpolatePuBu,
  RdPu:      chromatic.interpolateRdPu,
  Spectral:  chromatic.interpolateSpectral,
  RdYlGn:    chromatic.interpolateRdYlGn,
  RdYlBu:    chromatic.interpolateRdYlBu,
  Coolwarm:  chromatic.interpolateRdBu,
  BrBG:      chromatic.interpolateBrBG,

  // Metallic presets — dark → midtone → bright highlight → midtone → dark
  Gold:      interpolateRgbBasis(['#1a0d00','#7a5500','#c89020','#ffd84a','#fff8a0','#ffd84a','#c89020','#7a5500','#1a0d00']),
  Silver:    interpolateRgbBasis(['#141414','#505050','#9a9a9a','#d8d8d8','#ffffff','#d8d8d8','#9a9a9a','#505050','#141414']),
  Copper:    interpolateRgbBasis(['#200800','#6e2810','#b05020','#d87840','#f0b878','#d87840','#b05020','#6e2810','#200800']),
  Bronze:    interpolateRgbBasis(['#180e00','#4e3010','#7e5818','#b88830','#deb85a','#b88830','#7e5818','#4e3010','#180e00']),
  Titanium:  interpolateRgbBasis(['#0e1016','#28303e','#505a6e','#8090a8','#bcc8d8','#8090a8','#505a6e','#28303e','#0e1016']),
  RoseGold:  interpolateRgbBasis(['#200808','#6e2828','#a86050','#d89070','#ffd0b8','#d89070','#a86050','#6e2828','#200808']),
};

export function getPaletteInterpolator(name) {
  return INTERPOLATORS[name] || INTERPOLATORS['Viridis'];
}

export function getLineColor(state, levelIndex, totalLevels) {
  const t = totalLevels > 1 ? levelIndex / (totalLevels - 1) : 0;

  switch (state.lineMode) {
    case 'elevation': {
      const interp = getPaletteInterpolator(state.palette);
      return withAlpha(interp(t), state.lineOpacity);
    }
    case 'gradient': {
      const interp = interpolateRgb(state.lineColor, state.lineColor2);
      return withAlpha(interp(t), state.lineOpacity);
    }
    default: // solid
      return withAlpha(state.lineColor, state.lineOpacity);
  }
}

export function withAlpha(colorStr, alpha) {
  const c = d3color(colorStr);
  if (!c) return colorStr;
  c.opacity = alpha;
  return c.toString();
}

export function buildBackground(ctx, state, w, h) {
  if (state.bgMode === 'transparent') return;

  if (state.bgMode === 'gradient') {
    const angle = (state.bgAngle || 135) * Math.PI / 180;
    const cx = w / 2, cy = h / 2;
    const len = Math.sqrt(w * w + h * h) / 2;
    const grd = ctx.createLinearGradient(
      cx - Math.cos(angle) * len, cy - Math.sin(angle) * len,
      cx + Math.cos(angle) * len, cy + Math.sin(angle) * len
    );
    grd.addColorStop(0, state.bgColor);
    grd.addColorStop(1, state.bgColor2);
    ctx.fillStyle = grd;
  } else {
    ctx.fillStyle = state.bgColor;
  }

  ctx.fillRect(0, 0, w, h);
}
