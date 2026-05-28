import { state, setState } from './state.js';
import { PALETTES, EXPORT_RESOLUTIONS, DPI_PRESETS, PARAM_RANGES } from './config.js';

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function bindSlider(id, key, displayId) {
  const el = document.getElementById(id);
  const display = document.getElementById(displayId);
  if (!el) return;
  const r = PARAM_RANGES[key];
  if (r) { el.min = r.min; el.max = r.max; el.step = r.step; }
  el.value = state[key];
  if (display) display.textContent = state[key];

  const update = debounce(v => setState({ [key]: parseFloat(v) }), 30);
  el.addEventListener('input', e => {
    if (display) display.textContent = parseFloat(e.target.value);
    update(e.target.value);
  });
}

function bindColor(id, key) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = state[key];
  el.addEventListener('input', debounce(e => setState({ [key]: e.target.value }), 30));
}

function bindSelect(id, key) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = state[key];
  el.addEventListener('change', e => setState({ [key]: e.target.value }));
}

function bindCheck(id, key) {
  const el = document.getElementById(id);
  if (!el) return;
  el.checked = state[key];
  el.addEventListener('change', e => setState({ [key]: e.target.checked }));
}

function populateSelect(id, options) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = options.map(o =>
    `<option value="${o.value}">${o.label}</option>`
  ).join('');
}

export function initUI(onExportRaster, onExportSVG) {
  // Populate dynamic selects
  populateSelect('palette', PALETTES.map(p => ({ value: p, label: p })));
  populateSelect('exportResolution', EXPORT_RESOLUTIONS.map(r => ({ value: r.value, label: r.label })));

  // Terrain
  bindSlider('scale', 'scale', 'scaleVal');
  bindSlider('octaves', 'octaves', 'octavesVal');
  bindSlider('lacunarity', 'lacunarity', 'lacunarityVal');
  bindSlider('persistence', 'persistence', 'persistenceVal');

  // Seed
  const seedInput = document.getElementById('seed');
  if (seedInput) {
    seedInput.value = state.seed;
    seedInput.addEventListener('change', e => {
      const v = parseInt(e.target.value);
      if (!isNaN(v)) setState({ seed: v });
    });
  }
  document.getElementById('randomize')?.addEventListener('click', () => {
    const seed = Math.floor(Math.random() * 1e9);
    document.getElementById('seed').value = seed;
    setState({ seed });
  });

  // Contours
  bindSlider('levels', 'levels', 'levelsVal');
  bindCheck('smoothing', 'smoothing');
  bindCheck('indexEnabled', 'indexEnabled');
  bindSlider('indexInterval', 'indexInterval', 'indexIntervalVal');

  // Line style
  bindSelect('lineMode', 'lineMode');
  bindColor('lineColor', 'lineColor');
  bindColor('lineColor2', 'lineColor2');
  bindSlider('lineOpacity', 'lineOpacity', 'lineOpacityVal');
  bindSlider('lineWidth', 'lineWidth', 'lineWidthVal');
  bindSlider('indexLineWidth', 'indexLineWidth', 'indexLineWidthVal');
  bindSelect('palette', 'palette');

  // Background
  bindSelect('bgMode', 'bgMode');
  bindColor('bgColor', 'bgColor');
  bindColor('bgColor2', 'bgColor2');
  bindSlider('bgAngle', 'bgAngle', 'bgAngleVal');

  // Render mode
  document.querySelectorAll('input[name="renderMode"]').forEach(el => {
    el.checked = el.value === state.renderMode;
    el.addEventListener('change', e => setState({ renderMode: e.target.value }));
  });

  // Invert button
  document.getElementById('invertColors')?.addEventListener('click', () => {
    setState({ lineColor: state.bgColor, bgColor: state.lineColor });
    document.getElementById('lineColor').value = state.lineColor;
    document.getElementById('bgColor').value = state.bgColor;
  });

  // Export
  bindSelect('exportResolution', 'exportResolution');
  bindSelect('exportFormat', 'exportFormat');
  bindSlider('exportQuality', 'exportQuality', 'exportQualityVal');
  bindSlider('exportDpi', 'exportDpi', 'exportDpiVal');

  document.getElementById('exportResolution')?.addEventListener('change', e => {
    const custom = document.getElementById('customResWrap');
    if (custom) custom.style.display = e.target.value === 'custom' ? 'flex' : 'none';
  });

  document.getElementById('exportCustomW')?.addEventListener('input', debounce(e => {
    setState({ exportCustomW: e.target.value });
  }, 200));
  document.getElementById('exportCustomH')?.addEventListener('input', debounce(e => {
    setState({ exportCustomH: e.target.value });
  }, 200));

  document.getElementById('exportFormat')?.addEventListener('change', e => {
    const qualityRow = document.getElementById('qualityRow');
    const show = e.target.value === 'jpeg' || e.target.value === 'webp';
    if (qualityRow) qualityRow.style.display = show ? 'flex' : 'none';
  });

  document.getElementById('btnExport')?.addEventListener('click', () => {
    if (state.exportFormat === 'svg') onExportSVG();
    else onExportRaster();
  });

  // Sidebar toggle (mobile)
  document.getElementById('toggleSidebar')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// Sync color inputs when state changes externally (e.g. invert)
export function syncColorInputs() {
  ['lineColor', 'lineColor2', 'bgColor', 'bgColor2'].forEach(k => {
    const el = document.getElementById(k);
    if (el) el.value = state[k];
  });
}
