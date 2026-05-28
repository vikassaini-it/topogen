import { createNoise2D } from 'simplex-noise';
import { GRID_WIDTH, GRID_HEIGHT } from './config.js';

function seededRandom(seed) {
  let s = seed ^ 0xdeadbeef;
  return function () {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s ^= s >>> 16;
    return ((s >>> 0) / 0x100000000);
  };
}

export function generateHeightField(params) {
  const { seed, scale, octaves, lacunarity, persistence } = params;
  const noise2D = createNoise2D(seededRandom(seed));
  const w = GRID_WIDTH;
  const h = GRID_HEIGHT;
  const field = new Float32Array(w * h);

  let min = Infinity, max = -Infinity;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let value = 0;
      let amplitude = 1;
      let frequency = 1 / scale;
      let maxAmp = 0;

      for (let o = 0; o < octaves; o++) {
        value += noise2D(x * frequency, y * frequency) * amplitude;
        maxAmp += amplitude;
        amplitude *= persistence;
        frequency *= lacunarity;
      }

      value /= maxAmp;
      field[y * w + x] = value;
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }

  const range = max - min || 1;
  for (let i = 0; i < field.length; i++) {
    field[i] = (field[i] - min) / range;
  }

  return field;
}
