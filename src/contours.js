import { contours as d3contours } from 'd3-contour';
import { range } from 'd3-array';
import { GRID_WIDTH, GRID_HEIGHT } from './config.js';

export function extractContours(field, numLevels) {
  const thresholds = range(numLevels).map(i => (i + 1) / (numLevels + 1));
  return d3contours()
    .size([GRID_WIDTH, GRID_HEIGHT])
    .thresholds(thresholds)(field);
}

// Catmull-Rom closed spline: draws a smooth closed ring onto a canvas context.
// Points are assumed to be in grid coordinates; scaleX/scaleY map to canvas pixels.
export function drawSmoothedRing(ctx, ring, scaleX, scaleY) {
  const n = ring.length;
  if (n < 3) return;

  ctx.moveTo(ring[0][0] * scaleX, ring[0][1] * scaleY);

  for (let i = 0; i < n; i++) {
    const p0 = ring[(i - 1 + n) % n];
    const p1 = ring[i];
    const p2 = ring[(i + 1) % n];
    const p3 = ring[(i + 2) % n];

    const cp1x = (p1[0] + (p2[0] - p0[0]) / 6) * scaleX;
    const cp1y = (p1[1] + (p2[1] - p0[1]) / 6) * scaleY;
    const cp2x = (p2[0] - (p3[0] - p1[0]) / 6) * scaleX;
    const cp2y = (p2[1] - (p3[1] - p1[1]) / 6) * scaleY;

    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2[0] * scaleX, p2[1] * scaleY);
  }

  ctx.closePath();
}

// Draws a ring with no smoothing (for filled mode polygon accuracy).
export function drawRawRing(ctx, ring, scaleX, scaleY) {
  if (ring.length < 2) return;
  ctx.moveTo(ring[0][0] * scaleX, ring[0][1] * scaleY);
  for (let i = 1; i < ring.length; i++) {
    ctx.lineTo(ring[i][0] * scaleX, ring[i][1] * scaleY);
  }
  ctx.closePath();
}
