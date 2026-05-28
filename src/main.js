import { state, onStateChange } from './state.js';
import { generateHeightField } from './terrain.js';
import { render } from './render.js';
import { initUI } from './ui.js';
import { exportRaster } from './export/raster.js';
import { exportSVG } from './export/svg.js';

const canvas = document.getElementById('preview');
const ctx = canvas.getContext('2d');

let field = null;
let rafId = null;

function scheduleRender() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    rafId = null;
    renderFrame();
  });
}

function renderFrame() {
  const dpr = window.devicePixelRatio || 1;
  const displayW = canvas.clientWidth;
  const displayH = canvas.clientHeight;
  const pw = Math.round(displayW * dpr);
  const ph = Math.round(displayH * dpr);

  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }

  render(ctx, field, state, canvas.width, canvas.height);
}

let prevTerrainKey = null;
function terrainKey(s) {
  return `${s.seed}|${s.scale}|${s.octaves}|${s.lacunarity}|${s.persistence}`;
}

function update(s) {
  const key = terrainKey(s);
  if (key !== prevTerrainKey) {
    field = generateHeightField(s);
    prevTerrainKey = key;
  }
  scheduleRender();
}

onStateChange(update);

// Export handlers
function handleExportRaster() {
  exportRaster(state);
}
function handleExportSVG() {
  exportSVG(field, state);
}

// Init
initUI(handleExportRaster, handleExportSVG);
update(state);

// Re-render on resize
const ro = new ResizeObserver(scheduleRender);
ro.observe(canvas);
