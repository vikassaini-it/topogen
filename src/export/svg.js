import { EXPORT_RESOLUTIONS } from '../config.js';
import { extractContours } from '../contours.js';
import { getLineColor } from '../color.js';
import { GRID_WIDTH, GRID_HEIGHT } from '../config.js';

function resolveDims(state) {
  if (state.exportResolution === 'custom') {
    return { w: parseInt(state.exportCustomW) || 1920, h: parseInt(state.exportCustomH) || 1080 };
  }
  const preset = EXPORT_RESOLUTIONS.find(r => r.value === state.exportResolution);
  return preset ? { w: preset.w, h: preset.h } : { w: 1920, h: 1080 };
}

function ringToPath(ring, scaleX, scaleY) {
  if (ring.length < 2) return '';
  const pts = ring.map(([x, y]) => `${(x * scaleX).toFixed(2)},${(y * scaleY).toFixed(2)}`);
  return `M${pts.join('L')}Z`;
}

export function exportSVG(field, state) {
  const { w, h } = resolveDims(state);
  const scaleX = w / GRID_WIDTH;
  const scaleY = h / GRID_HEIGHT;

  const contourList = extractContours(field, state.levels);
  const totalLevels = contourList.length;

  const bgPart = state.bgMode === 'transparent' ? '' :
    `<rect width="${w}" height="${h}" fill="${state.bgColor}"/>`;

  const paths = contourList.map((contour, li) => {
    const isMajor = state.indexEnabled && ((li + 1) % state.indexInterval === 0);
    const color = getLineColor(state, li, totalLevels);
    const lw = isMajor ? state.indexLineWidth : state.lineWidth;
    const d = contour.coordinates
      .flatMap(poly => poly.map(ring => ringToPath(ring, scaleX, scaleY)))
      .join(' ');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
${bgPart}
${paths}
</svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `topo-seed${state.seed}-${w}x${h}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}
