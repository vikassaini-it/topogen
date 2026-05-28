import { DEFAULTS } from './config.js';

const listeners = [];

export const state = { ...DEFAULTS };

export function setState(updates) {
  Object.assign(state, updates);
  listeners.forEach(fn => fn(state));
}

export function onStateChange(fn) {
  listeners.push(fn);
}
