# Topographic Wallpaper Generator — Functional Requirements

**Document type:** Functional Requirements Document (FRD)
**Target deliverable:** A properly structured client-side web project — multiple files permitted (HTML entry point plus JS modules and CSS). An optional single-file build MAY also be produced.
**Status:** Draft for implementation
**Revision:** v4 — relaxed the single-file constraint; added architecture / code-organization requirements (§4.13) and a suggested file layout (Appendix A)

---

## 1. Purpose

Define the functional behavior of a browser-based tool that procedurally generates topographic-style (contour-line) wallpapers and lets the user customize, regenerate, and export them as image files. This document describes *what* the application must do, not *how* the code must be written, though it references the intended algorithms and libraries where they constrain behavior.

## 2. Scope

**In scope:** Client-side application (delivered as a single page; the codebase MAY span multiple files). Procedural terrain generation, contour extraction, canvas rendering, interactive controls, deterministic seeding, full color/line/background customization, transparency, configurable output resolution and DPI, RGB/CMYK color-model output, multi-format export, and a maintainable modular code structure.

**Out of scope:** User accounts, server-side storage, real-world geographic/DEM data import, animation/video export, 3D rendering, and *full color-managed prepress with guaranteed ICC accuracy*. These are listed explicitly in §11.

## 3. Glossary

| Term | Meaning |
|------|---------|
| Height field | A 2D grid of elevation values in `[0, 1]` that defines the terrain. |
| fBm | Fractal Brownian motion — layered noise octaves producing organic terrain. |
| Octave | One layer of noise at a given frequency/amplitude in the fBm sum. |
| Contour / isoline | A line connecting points of equal elevation. |
| Threshold / level | An elevation value at which a contour is drawn. |
| Density | How closely spaced the contour lines are; a function of level count and/or threshold spacing. |
| Index (major) contour | Every Nth contour, rendered with extra emphasis (thicker/different color), as on real topo maps. |
| Marching squares | The algorithm that traces contour rings from a grid (provided by `d3-contour`). |
| Seed | An integer that makes a given terrain reproducible. |
| Hypsometric tint | Coloring elevation bands between contour levels. |
| Alpha / transparency | A pixel's opacity; required for transparent backgrounds and exports that preserve it. |
| DPI / PPI | Dots/pixels per inch; relates pixel dimensions to physical print size (physical size = pixels ÷ DPI). |
| Color model | RGB (additive, screen) vs CMYK (subtractive, print). |
| Gamut | The range of colors a model/device can reproduce; CMYK gamut is smaller than sRGB. |
| ICC profile | A color profile mapping device color to a reference space; needed for accurate CMYK conversion. |
| Soft proof | An on-screen simulation of how CMYK/print colors will appear. |

---

## 4. Functional Requirements

Requirements use the keyword **MUST** (mandatory), **SHOULD** (recommended), and **MAY** (optional).

### 4.1 Terrain Generation

- **FR-1.** The system MUST generate a 2D height field using fractal Brownian motion over a coherent noise function (Simplex/Perlin).
- **FR-2.** The system MUST normalize all elevation values to the range `[0, 1]` before contouring.
- **FR-3.** The system MUST compute the height field on a coarse internal grid (resolution independent of export size) for performance, and scale coordinates up at render time.
- **FR-4.** The number of fBm octaves MUST be user-adjustable within a bounded range (suggested 1–8).
- **FR-5.** Noise scale ("zoom") MUST be user-adjustable, controlling the spatial frequency of the base terrain.
- **FR-6.** The system SHOULD support adjustable lacunarity and gain (persistence) for advanced control, with sensible defaults if not exposed.
- **FR-7.** Terrain generation MUST be fully deterministic for a given seed and parameter set: identical inputs always produce an identical height field.

### 4.2 Contour Extraction

- **FR-8.** The system MUST extract contour lines from the height field using marching squares (via `d3-contour` or equivalent).
- **FR-9.** The number of contour levels MUST be user-adjustable within a bounded range (suggested 4–80).
- **FR-10.** Contour thresholds MUST be evenly distributed across the elevation range by default.
- **FR-11.** Each contour ring MUST be treated as a closed loop during smoothing and rendering (no visible gaps).
- **FR-12.** The system SHOULD smooth contour paths with a spline curve (e.g. closed Catmull-Rom / basis) so that coarse-grid output renders as clean flowing lines rather than blocky steps.

### 4.3 Density

- **FR-13.** The system MUST provide a **line density** control that adjusts how closely spaced the contour lines are.
- **FR-14.** The density control MUST map to the number of contour levels and/or threshold spacing, with results updating live (see FR-31).
- **FR-15.** The system SHOULD support **index (major) contours**: an interval N at which every Nth line is emphasized.
- **FR-16.** When index contours are enabled, the system MUST allow the index interval (N) to be user-adjustable and MUST allow major lines to differ in thickness and/or color from minor lines.

### 4.4 Colors — Lines

- **FR-17.** Line color MUST be user-adjustable via a color picker (single solid color).
- **FR-18.** The system MUST support multiple **line coloring modes**, selectable by the user:
  - **Solid** — one color for all lines.
  - **By elevation** — each contour level takes a color sampled from a ramp/palette.
  - **Gradient** — colors interpolated between two (or more) user-chosen endpoints across the level range.
- **FR-19.** Line **opacity (alpha)** MUST be independently user-adjustable from `0`–`100%`.
- **FR-20.** Line **thickness/stroke width** MUST be user-adjustable.
- **FR-21.** The system SHOULD allow major (index) and minor lines to have separate colors and thicknesses.

### 4.5 Colors — Background

- **FR-22.** Background fill MUST support a user-adjustable **solid color**.
- **FR-23.** The system SHOULD support a **two-color gradient** background (with adjustable direction/angle).
- **FR-24.** The system MUST provide a **transparent background** toggle. When enabled, no background is drawn and exported alpha is preserved (see FR-44).
- **FR-25.** The system SHOULD provide an **invert / swap** action that exchanges line and background colors.

### 4.6 Colors — Filled / Hypsometric Mode

- **FR-26.** The system MUST provide a **Line mode** that strokes contour rings over the background.
- **FR-27.** The system SHOULD provide a **Filled / hypsometric mode** that fills the band between consecutive levels with a color ramp, with optional contour strokes on top.
- **FR-28.** The system MUST provide a selection of predefined color palettes (e.g. d3-scale-chromatic schemes) for filled and by-elevation modes.
- **FR-29.** The system SHOULD allow a **custom palette** defined from user-chosen colors.

### 4.7 Rendering

- **FR-30.** The system MUST render to an HTML5 Canvas 2D context for high line counts and direct raster export.
- **FR-31.** The on-screen preview MUST update to reflect any parameter change without a page reload.
- **FR-32.** The preview MUST render at device-appropriate (CSS) size while keeping the export pipeline at true target resolution (see §4.9).
- **FR-33.** The system SHOULD respect device pixel ratio so the preview is not blurry on high-DPI displays.
- **FR-34.** When transparent background is active, the preview SHOULD indicate transparency visually (e.g. a checkerboard) so the user can see it.

### 4.8 Controls & User Interface

- **FR-35.** The UI MUST expose, at minimum, controls for: seed, noise scale, octaves, line density, contour/index settings, line thickness, line color, line coloring mode, line opacity, render mode (line/filled), color palette, background mode (solid / gradient / transparent), background color(s), output resolution, DPI, color model (RGB/CMYK), and export format.
- **FR-36.** Each numeric control MUST display its current value and operate within a clearly bounded range.
- **FR-37.** The UI MUST provide a **Randomize** action that assigns a new random seed and regenerates the wallpaper.
- **FR-38.** The UI SHOULD provide a way to view and manually set the current seed so a liked result can be reproduced.
- **FR-39.** The UI MUST remain usable on both desktop and mobile-width viewports.
- **FR-40.** Parameter changes SHOULD be debounced/throttled so dragging a slider does not cause stutter from excessive recomputation.

### 4.9 Export — Formats

- **FR-41.** The system MUST export the current wallpaper as a downloadable image.
- **FR-42.** The system MUST support multiple export formats, selectable by the user:
  - **PNG** — lossless, supports transparency, RGB only.
  - **JPEG** — lossy, adjustable quality, no transparency.
  - **WebP** — lossy/lossless, supports transparency and quality, RGB only.
  - **SVG** — vector output (see FR-46).
  - **CMYK-capable raster/vector** (e.g. TIFF or PDF) — required when CMYK output is selected (see §4.12).
- **FR-43.** For lossy formats (JPEG/WebP) the system MUST provide a quality control.
- **FR-44.** Transparency MUST be preserved on export for formats that support it (PNG, WebP) when the transparent-background option is active.
- **FR-45.** When exporting to a format without alpha (JPEG) while transparency is active, the system MUST flatten the image onto a user-chosen matte color and SHOULD warn the user that transparency will be lost.
- **FR-46.** The SVG export, if provided, MUST output contour lines as vector `path` elements (not an embedded raster), so the result is resolution-independent.
- **FR-47.** Raster export MUST render at a true target pixel resolution independent of the preview's on-screen size (rendered to an offscreen/resized canvas).
- **FR-48.** The system MUST offer preset export resolutions covering at least: 1920×1080, 2560×1440, 3840×2160, and at least one portrait/phone resolution (e.g. 1170×2532).
- **FR-49.** The system SHOULD allow a custom width/height export.
- **FR-50.** The exported filename SHOULD be descriptive and SHOULD include the seed so source parameters are traceable.
- **FR-51.** The system MAY support exporting the parameter set (seed + settings) as JSON for later re-import.
- **FR-52.** The system MAY provide a **copy to clipboard** action for the rendered image.

### 4.10 State & Reproducibility

- **FR-53.** The complete visual output MUST be reconstructable from the seed plus the exposed parameters.
- **FR-54.** The system SHOULD initialize with a defined default state so first load always shows a valid wallpaper.
- **FR-55.** The system MAY persist the last-used settings in the URL hash so a refresh restores the previous result. *(In artifact/sandbox environments, prefer in-memory or URL state over browser storage.)*

### 4.11 Resolution & Output Size

- **FR-56.** The system MUST allow the user to select an output **DPI/PPI** (suggested presets: 72 for screen, 150, and 300 for print; plus a custom value).
- **FR-57.** The system SHOULD allow output to be specified by **physical size** — either paper-size presets (e.g. A4, A3, Letter) or custom dimensions in mm/inches — and MUST compute the resulting pixel dimensions from the selected DPI (pixels = physical size × DPI).
- **FR-58.** The system SHOULD provide **aspect-ratio presets** (e.g. 16:9, 9:16, 4:3, 1:1, 21:9) and a lock so that changing one dimension preserves the chosen ratio.
- **FR-59.** Raster exports SHOULD embed the selected DPI as metadata where the format supports it (e.g. PNG `pHYs` chunk, JPEG/TIFF DPI fields). The system MUST make clear that for screen formats DPI is metadata only — actual detail is determined by pixel count.
- **FR-60.** The system MUST guard against excessive output dimensions (memory/time): it SHOULD warn before exporting beyond a defined pixel-count threshold and MUST NOT silently crash on very large requests.

### 4.12 Color Model — RGB / CMYK

- **FR-61.** The system MUST let the user select the output **color model: RGB (default) or CMYK**.
- **FR-62.** RGB output MUST be standard sRGB (the native canvas output).
- **FR-63.** Because the browser canvas is RGB-only, CMYK output MUST be produced by an explicit RGB→CMYK conversion plus a CMYK-capable encoder (e.g. TIFF or PDF) — it MUST NOT be assumed available from `canvas.toBlob`.
- **FR-64.** CMYK output MUST be restricted to formats that can carry CMYK (e.g. TIFF, PDF, CMYK-JPEG). Selecting CMYK MUST adjust the available export-format choices accordingly; PNG and WebP remain RGB-only.
- **FR-65.** The system MUST clearly communicate that, without an embedded ICC profile, RGB→CMYK conversion is **approximate** and colors may shift versus the on-screen preview.
- **FR-66.** The system SHOULD provide a **soft-proof preview** that simulates the CMYK gamut so the user can anticipate color shifts before exporting.
- **FR-67.** The system MAY allow embedding or selecting an **ICC profile** to improve CMYK conversion accuracy.
- **FR-68.** The system SHOULD warn when chosen colors fall **out of CMYK gamut** (e.g. highly saturated RGB values that cannot be reproduced in print).

### 4.13 Architecture & Code Organization

- **FR-69.** The code MUST be organized into modules separated by concern — at minimum: terrain/noise generation, contour extraction, rendering, color/palette, export (per format), and UI/controls.
- **FR-70.** Rendering and generation logic MUST be decoupled from UI wiring; modules SHOULD communicate through a clear interface such as a central application-state object, so the engine can be tested or reused independently of the DOM.
- **FR-71.** If native ES modules (`import`/`export`) are used, the project MUST account for the fact that module imports do **not** work from the `file://` protocol: the project MUST either document running via a local HTTP server, or provide a bundled / no-module build that opens directly.
- **FR-72.** Third-party libraries MAY be loaded via CDN or vendored locally; the approach MUST be consistent across the project and documented.
- **FR-73.** The project SHOULD include brief run/build instructions (e.g. a README) and SHOULD be structured so it can optionally be bundled into a single distributable file without re-architecting.
- **FR-74.** Configuration constants (parameter ranges, defaults, palette lists, resolution/DPI presets) SHOULD live in a single place rather than being scattered or hard-coded across modules.

---

## 5. Non-Functional Requirements

- **NFR-1. Code organization.** The codebase MAY be split across multiple files (an HTML entry point plus JS modules and CSS). Code MUST be organized by concern (terrain/noise, contouring, rendering, color, export, UI, state) rather than as one monolithic script. The application MUST still run entirely client-side with no backend; an optional bundled single-file build MAY be produced for convenient distribution. See §4.13 and Appendix A.
- **NFR-2. Performance.** A parameter change MUST re-render the preview in well under one second on typical hardware. Noise MUST NOT be computed per-pixel at full export resolution.
- **NFR-3. Export performance.** A 4K export SHOULD complete within a few seconds and MUST NOT freeze the UI indefinitely without feedback.
- **NFR-4. Compatibility.** MUST work in current evergreen browsers (Chrome, Firefox, Safari, Edge). WebP export support SHOULD be feature-detected and the option hidden/disabled where unsupported.
- **NFR-5. No backend.** All computation MUST run client-side; no network calls beyond loading static library assets.
- **NFR-6. Usability.** Default settings MUST produce an attractive result with zero configuration.
- **NFR-7. Resilience.** Invalid or extreme parameter combinations MUST NOT crash the app; values are clamped to valid ranges.
- **NFR-8. Color honesty.** The on-screen preview is sRGB; the app MUST NOT imply screen-accurate CMYK without a color-managed (ICC) workflow.

---

## 6. Intended Technical Stack (reference)

- **`d3-contour`** — marching-squares contour extraction.
- **`d3-scale` / `d3-scale-chromatic`** — color ramps and palettes.
- **`simplex-noise`** — coherent noise source for fBm.
- **Canvas 2D API** — rendering and RGB raster export (`canvas.toBlob`; MIME types `image/png`, `image/jpeg`, `image/webp`).
- **Manual SVG path construction** — for vector (SVG) export, since Canvas cannot emit vectors.
- **CMYK-capable encoder** — a JS TIFF or PDF library to write CMYK channels, since canvas/`toBlob` are RGB-only.
- **DPI metadata writer** — e.g. inject a PNG `pHYs` chunk or set JPEG/TIFF DPI fields.
- **Vanilla JS + HTML + CSS** — UI; no framework or bundler required.

All loadable from a CDN (e.g. cdnjs) to keep the single-file constraint.

---

## 7. Core Behavior Flow

1. User loads the page → default seed + parameters produce an initial wallpaper.
2. User adjusts a control (color, density, opacity, background, resolution, color model, etc.) → height field and/or contours recompute as needed → preview re-renders.
3. User clicks **Randomize** → new seed assigned → full regeneration.
4. User chooses resolution/DPI (or physical size), color model (RGB/CMYK), and format, then clicks **Export** → offscreen render or SVG/CMYK build at target size → file download.
5. (Optional) User copies the seed or settings JSON to reproduce the result later.

---

## 8. Acceptance Criteria

The build satisfies this FRD when:

- **AC-1.** Opening the HTML file in a browser shows a topographic wallpaper with no setup.
- **AC-2.** Re-entering a previously used seed with the same parameters reproduces an identical image.
- **AC-3.** Adjusting octaves, scale, and density produces visibly different, smooth (non-blocky) terrain.
- **AC-4.** Line color, line opacity, line thickness, and background color can each be changed independently and update the preview live.
- **AC-5.** Each line coloring mode (solid, by-elevation, gradient) renders correctly.
- **AC-6.** Both Line mode and Filled mode render correctly and are switchable.
- **AC-7.** Enabling transparent background removes the fill; a PNG exported in that state has a transparent background when opened over another image.
- **AC-8.** Exporting the same view as PNG, JPEG, and WebP each produces a valid file; JPEG/WebP respect the quality setting.
- **AC-9.** SVG export (if implemented) opens as crisp vector lines at any zoom.
- **AC-10.** Selecting a DPI together with a physical size yields the correct pixel dimensions (pixels = size × DPI).
- **AC-11.** Aspect-ratio lock keeps the chosen ratio when one dimension is changed.
- **AC-12.** Exporting at 3840×2160 yields a sharp image at exactly that pixel resolution.
- **AC-13.** Selecting RGB exports an sRGB file; selecting CMYK produces a file in a CMYK-capable format with separated CMYK channels.
- **AC-14.** Selecting CMYK disables or hides RGB-only formats (PNG/WebP) and surfaces the approximate-conversion notice.
- **AC-15.** Randomize reliably produces a new, valid wallpaper each time.
- **AC-16.** No parameter combination crashes or hangs the application.

---

## 9. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Blocky contour lines | Spline-smooth closed rings; do not fix by raising grid resolution. |
| 4K / large-DPI performance or UI freeze | Coarse-grid noise + scaled paths; render export off-screen; show progress/disabled state; guard max pixel count (FR-60). |
| Blurry preview on high-DPI | Account for `devicePixelRatio` in preview canvas sizing. |
| Open contour gaps | Use closed-curve variants for smoothing and filling. |
| JPEG cannot store transparency | Flatten onto a matte color on JPEG export and warn the user (FR-45). |
| WebP not supported in older browsers | Feature-detect and hide/disable the WebP option (NFR-4). |
| SVG export from Canvas | Canvas cannot emit vectors — build SVG paths separately from the same contour data. |
| Huge SVG / TIFF file size at high level counts or 300 DPI | Limit point density, round coordinates, cap levels for vector; warn and guard for large raster (FR-60). |
| **Browser canvas is RGB-only** | True CMYK requires explicit RGB→CMYK conversion + a CMYK encoder (TIFF/PDF), not `toBlob` (FR-63). |
| **Inaccurate CMYK without ICC** | Naive conversion shifts colors; provide soft-proof + clear caveat (FR-65/66); offer optional ICC profile (FR-67). |
| DPI misunderstood as "quality" | Communicate that for screen formats DPI is metadata only; pixel count drives detail (FR-59). |
| CDN unavailable offline | Optionally inline/vendor libraries for a truly offline build. |
| ES module imports fail from `file://` | Serve via a local HTTP server, or ship a bundled / no-module build that opens directly (FR-71). |

---

## 10. Traceability Note

Functional requirement IDs are stable. New requirements are **appended** (v3 added §4.11 / §4.12 as FR-56–FR-68; v4 adds §4.13 as FR-69–FR-74) rather than renumbering existing IDs, so prior references remain valid. Section numbers are added at the end of §4, and non-normative material is added as appendices, to preserve order without disturbing earlier numbering.

---

## 11. Out of Scope (explicit)

User accounts and cloud sync; real DEM/GeoTIFF terrain import; animation or video export; 3D/relief rendering; server-side rendering; and a **full color-managed prepress workflow with guaranteed ICC accuracy** (basic RGB/CMYK output and print resolutions *are* in scope, but professional, profile-exact color matching is not). These MAY be considered for future versions but are not part of this specification.

---

## Appendix A — Suggested File Layout (non-normative)

This is one reasonable structure that satisfies §4.13; it is illustrative, not mandatory.

```
topo-wallpaper/
├── index.html              # entry point: markup + control panel, loads main.js
├── README.md               # how to run (local server) and how to build
├── css/
│   └── styles.css          # UI styling, preview canvas, transparency checkerboard
├── src/
│   ├── main.js             # bootstraps app, wires UI ↔ state ↔ engine
│   ├── state.js            # central app-state object + defaults
│   ├── config.js           # parameter ranges, palette list, resolution/DPI presets
│   ├── terrain.js          # simplex noise + fBm height-field generation
│   ├── contours.js         # d3-contour wrapper + spline smoothing
│   ├── render.js           # canvas drawing: line/filled modes, colors, density
│   ├── color.js            # palettes, gradients, RGB↔CMYK conversion, soft-proof
│   ├── ui.js               # control panel: bind inputs, debounce, randomize
│   └── export/
│       ├── raster.js       # PNG/JPEG/WebP via offscreen canvas + DPI metadata
│       ├── svg.js          # vector path export
│       └── cmyk.js         # TIFF/PDF CMYK encoder + matte flattening
└── vendor/                 # (optional) locally vendored d3-contour, simplex-noise
```

**Engine vs UI separation:** `terrain.js`, `contours.js`, `render.js`, and `color.js` form a UI-agnostic "engine" driven entirely by the object in `state.js`; `ui.js` and `main.js` are the only modules that touch the DOM. This keeps FR-70 satisfied and lets the engine be bundled, tested, or reused on its own.

**Run / build options:**
- *Dev:* serve the folder over any static HTTP server (ES modules require this — see FR-71).
- *Distribute:* optionally bundle `src/` into one script and inline it into `index.html` for a single-file artifact (FR-73), or keep the modular layout as-is.