# Topogen — Topographic Wallpaper Generator

Procedurally generates topographic contour-line wallpapers in the browser.

## Running

ES modules require an HTTP server — opening via `file://` won't work.

```bash
# Python (built-in)
python3 -m http.server 8000
# then open http://localhost:8000

# Node (npx)
npx serve .
```

## Features

- fBm terrain over Simplex noise — configurable octaves, scale, lacunarity, persistence
- Marching-squares contour extraction via `d3-contour`
- Closed Catmull-Rom spline smoothing for clean lines
- Index (major) contours with separate thickness
- Line coloring: solid, by elevation (palette), or two-color gradient
- Filled / hypsometric mode with palette bands
- Background: solid color, gradient, or transparent (checkerboard preview)
- Export: PNG, JPEG, WebP (raster at any resolution), SVG (vector paths)
- Preset and custom export resolutions up to 4K

## Project layout

```
index.html          entry point + UI markup
css/styles.css      dark-theme UI
src/
  config.js         constants, ranges, presets, defaults
  state.js          central app state + listeners
  terrain.js        simplex noise + fBm height field
  contours.js       d3-contour wrapper + spline drawing
  render.js         canvas rendering (line + filled modes)
  color.js          palettes, gradients, alpha helpers
  ui.js             control panel wiring + debounce
  main.js           bootstrap, resize observer, RAF loop
  export/
    raster.js       PNG / JPEG / WebP offscreen canvas export
    svg.js          vector SVG path export
```
