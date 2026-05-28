import { EXPORT_RESOLUTIONS, MAX_EXPORT_PIXELS } from '../config.js';
import { generateHeightField } from '../terrain.js';
import { render } from '../render.js';

function getResolution(state) {
  if (state.exportResolution === 'custom') {
    return { w: parseInt(state.exportCustomW) || 1920, h: parseInt(state.exportCustomH) || 1080 };
  }
  const preset = EXPORT_RESOLUTIONS.find(r => r.value === state.exportResolution);
  return preset ? { w: preset.w, h: preset.h } : { w: 1920, h: 1080 };
}

export async function exportRaster(state) {
  const { w, h } = getResolution(state);

  if (w * h > MAX_EXPORT_PIXELS) {
    const proceed = confirm(
      `Export size ${w}×${h} = ${(w * h / 1e6).toFixed(1)}MP. This may be slow or cause memory issues. Continue?`
    );
    if (!proceed) return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const field = generateHeightField(state);
  render(ctx, field, state, w, h);

  const mime = state.exportFormat === 'jpeg' ? 'image/jpeg'
             : state.exportFormat === 'webp' ? 'image/webp'
             : 'image/png';
  const quality = (state.exportFormat === 'jpeg' || state.exportFormat === 'webp')
    ? state.exportQuality / 100 : undefined;

  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `topo-seed${state.seed}-${w}x${h}.${state.exportFormat}`;
    a.click();
    URL.revokeObjectURL(url);
  }, mime, quality);
}
