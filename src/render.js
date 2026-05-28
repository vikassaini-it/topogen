import { GRID_WIDTH, GRID_HEIGHT } from './config.js';
import { extractContours, drawSmoothedRing, drawRawRing } from './contours.js';
import { getLineColor, buildBackground, getPaletteInterpolator, withAlpha } from './color.js';

export function render(ctx, field, state, canvasW, canvasH) {
  const scaleX = canvasW / GRID_WIDTH;
  const scaleY = canvasH / GRID_HEIGHT;

  ctx.clearRect(0, 0, canvasW, canvasH);
  buildBackground(ctx, state, canvasW, canvasH);

  const contourList = extractContours(field, state.levels);
  const totalLevels = contourList.length;

  if (state.renderMode === 'filled') {
    renderFilled(ctx, contourList, state, scaleX, scaleY, canvasW, canvasH, totalLevels);
  }

  renderLines(ctx, contourList, state, scaleX, scaleY, totalLevels);
}

function renderFilled(ctx, contourList, state, scaleX, scaleY, w, h, totalLevels) {
  const interp = getPaletteInterpolator(state.palette);

  for (let li = 0; li < totalLevels; li++) {
    const contour = contourList[li];
    const t = totalLevels > 1 ? li / (totalLevels - 1) : 0;
    const fillColor = withAlpha(interp(t), state.lineOpacity);

    ctx.beginPath();
    for (const polygon of contour.coordinates) {
      for (let ri = 0; ri < polygon.length; ri++) {
        drawRawRing(ctx, polygon[ri], scaleX, scaleY);
      }
    }

    ctx.fillStyle = fillColor;
    ctx.fill('evenodd');
  }
}

function renderLines(ctx, contourList, state, scaleX, scaleY, totalLevels) {
  const drawFn = state.smoothing ? drawSmoothedRing : drawRawRing;

  for (let li = 0; li < totalLevels; li++) {
    const contour = contourList[li];
    const isMajor = state.indexEnabled && ((li + 1) % state.indexInterval === 0);
    const color = getLineColor(state, li, totalLevels);
    const lineWidth = isMajor ? state.indexLineWidth : state.lineWidth;

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const polygon of contour.coordinates) {
      for (let ri = 0; ri < polygon.length; ri++) {
        ctx.beginPath();
        drawFn(ctx, polygon[ri], scaleX, scaleY);
        ctx.stroke();
      }
    }
  }
}
