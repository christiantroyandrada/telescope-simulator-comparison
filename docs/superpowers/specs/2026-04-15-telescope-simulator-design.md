# Telescope Eyepiece Simulator — Design Specification

## Overview

A Vue 3 web application that simulates what celestial objects actually look like through different telescopes, rendered as realistic eyepiece views. Users pick any two telescopes from the Philippine market and compare them side-by-side viewing the same object.

**Goal:** Help Filipino astronomy beginners set realistic expectations for what they'll see through affordable telescopes. More honest than Stellarium — DSOs look like faint fuzzy blobs, not colorful photos.

**Target audience:** Filipino beginners choosing their first telescope. Troy's wife. The PH astronomy community.

## Tech Stack

- **Vue 3** — Composition API + `<script setup>`
- **TypeScript** — Type safety for optical calculations and data
- **Vite** — Build tool
- **Canvas 2D** — Rendering engine (no Three.js)
- **No additional runtime dependencies** — pure Vue + Canvas

## Telescope Database (25 scopes, PH market)

### Cutting Edge (Celestron)

| Model | Aperture | FL | f/ | Type | Obstruction | Bird-Jones | PHP |
|-------|----------|-----|----|------|-------------|------------|-----|
| PowerSeeker 60EQ | 60mm | 900mm | f/15 | Achromatic Refractor | 0% | No | 10,399 |
| AstroMaster 80AZS | 80mm | 400mm | f/5 | Achromatic Refractor | 0% | No | 17,879 |
| PowerSeeker 127EQ | 127mm | 1000mm | f/7.9 | Bird-Jones | ~30% | **YES** | 17,999 |
| Inspire 100AZ | 100mm | 660mm | f/6.6 | Achromatic Refractor | 0% | No | 29,999 |
| NexStar 127SLT | 127mm | 1500mm | f/12 | Mak-Cas | ~27% | No | ~45,000 (discontinued, ref only) |
| NexStar 130SLT | 130mm | 650mm | f/5 | Newtonian (parabolic) | ~24% | No | 59,999 |
| NexStar 6SE | 150mm | 1500mm | f/10 | SCT | ~34% | No | 95,999 |
| NexStar 8SE | 203mm | 2032mm | f/10 | SCT | ~34% | No | 129,999 |
| NexStar Evolution 8 | 203mm | 2032mm | f/10 | SCT | ~34% | No | 189,999 |

### AstroPH (Shopee/Lazada)

| Model | Aperture | FL | f/ | Type | Obstruction | Bird-Jones | PHP |
|-------|----------|-----|----|------|-------------|------------|-----|
| Celestron 70AZ | 70mm | 700mm | f/10 | Achromatic Refractor | 0% | No | 12,000 |
| Meade EclipseView 82 | 82mm | 300mm | f/3.7 | Newtonian | ~25% | No | 6,000 |
| Meade EclipseView 114 | 114mm | 450mm | f/4 | Newtonian (parabolic) | ~25% | No | 11,000 |
| CELESTRON SCTW-80 | 80mm | 500mm | f/6.25 | Achromatic Refractor | 0% | No | 11,000 |
| Celestron PowerSeeker 80EQ | 80mm | 900mm | f/11 | Achromatic Refractor | 0% | No | 13,000 |
| Celestron PowerSeeker 114EQ | 114mm | 900mm | f/8 | Newtonian (spherical) | ~25% | No | 15,000 |
| StarSense Explorer LT 114AZ | 114mm | 1000mm | f/8.8 | Bird-Jones | ~30% | **YES** | 16,000 |
| StarSense Explorer LT 80AZ | 80mm | 900mm | f/11 | Achromatic Refractor | 0% | No | 14,500 |
| Celestron AstroMaster 130EQ | 130mm | 650mm | f/5 | Newtonian (parabolic) | ~24% | No | 18,000 |
| Newtonian 150/750 (OEM) | 150mm | 750mm | f/5 | Newtonian | ~25% | No | 17,000 |
| StarSense Explorer DX 130AZ | 130mm | 650mm | f/5 | Newtonian (parabolic) | ~24% | No | 31,000 |

### SvBony (Lazada PH)

| Model | Aperture | FL | f/ | Type | Obstruction | Bird-Jones |
|-------|----------|-----|----|------|-------------|------------|
| SV501P | 70mm | 400mm | f/5.7 | Achromatic Refractor | 0% | No |
| SV503 70ED | 70mm | 420mm | f/6 | ED Doublet Refractor | 0% | No |
| SV503 80ED | 80mm | 560mm | f/7 | ED Doublet Refractor | 0% | No |
| SV48P 102mm | 102mm | 663mm | f/6.5 | Achromatic Refractor | 0% | No |
| MK90 | 90mm | 1250mm | f/13.9 | Mak-Cas | ~28% | No |
| MK105 | 105mm | 1365mm | f/13 | Mak-Cas | ~27% | No |

### Optical Design Categories

Each design type has distinct rendering characteristics:

1. **Achromatic Refractor** — No obstruction (best contrast), chromatic aberration (purple fringe on bright objects). Severity: worse at fast f/ ratios. Rule: tolerable when f/ >= aperture_mm / 10.
2. **ED Refractor** — No obstruction, negligible chromatic aberration. Clean pinpoint stars. Gold standard.
3. **Newtonian (parabolic)** — 4 diffraction spikes from spider vanes. Coma at field edges (worse at fast f/). Coma-free zone radius = 0.0022 * f/^3 mm.
4. **Newtonian (spherical)** — Same as parabolic at f/8+, slight softness below f/6.
5. **Mak-Cas** — No spikes (aluminized spot secondary). High contrast, small obstruction. Narrow FOV.
6. **SCT** — No spikes usually. Larger obstruction = more light in diffraction rings = lower planetary contrast. Versatile.
7. **Bird-Jones** — Bloated stars, soft focus, asymmetric off-axis images. Render with extra wavefront error (~1/4 to 1/2 wave RMS). UI shows warning label.

## Celestial Object Catalog

### Planets

| Object | Apparent Size Range | Magnitude | Rendering |
|--------|-------------------|-----------|-----------|
| Jupiter | 30–50" disk | -2.5 | Equatorial bands (2-3 visible at 100x+), Great Red Spot (>150x), 4 Galilean moons as dots |
| Saturn | 15–20" disk, 35–45" rings | +0.5 | Ring system with Cassini Division (>100x, good seeing), Titan as faint dot |
| Mars | 4–25" disk | -2.9 to +1.8 | Polar cap (white dot at >100x), dark markings only near opposition (>20") |
| Venus | 10–64" disk | -4.6 | Phase only (crescent to gibbous). No surface detail. Dazzling white. CA very visible in achromats. |

### Moon

| View | Apparent Size | Rendering |
|------|--------------|-----------|
| Full disk | ~31' | Maria (dark patches), major craters, ray systems. Overwhelmingly bright. |
| Crater close-up | N/A (high mag) | Crater walls, shadows at terminator, central peaks. Most dramatic view through any telescope. |

### Sun (with solar filter)

| View | Apparent Size | Rendering |
|------|--------------|-----------|
| Full disk | ~32' | Orange/white disk with sunspots (dark dots), limb darkening. Solar filter renders as orange-tinted. |

### Messier Deep Sky Objects

| Object | Type | Size | Mag | SB (mag/arcmin^2) | Visual Description |
|--------|------|------|-----|-------------------|-------------------|
| M42 (Orion Nebula) | Emission nebula | 85' x 60' | 4.0 | ~20.0 | Bright core with trapezium, faint wings. Best DSO for small scopes. Hint of green in 150mm+. |
| M31 (Andromeda) | Spiral galaxy | 178' x 63' | 3.4 | ~22.2 | Bright oval core, faint extensions. Needs wide FOV — often doesn't fit in high-mag eyepieces. |
| M45 (Pleiades) | Open cluster | 110' | 1.6 | N/A | Scattered bright blue-white stars. Beautiful at lowest magnification. Nebulosity not visible visually. |
| M57 (Ring Nebula) | Planetary nebula | 1.4' x 1.0' | 8.8 | ~21.5 | Tiny smoke ring. Needs >100x to see ring shape. Central star invisible in <300mm. |
| M13 (Hercules Cluster) | Globular cluster | 20' | 5.8 | ~20.5 | Grainy fuzzball at 100mm. Individual stars resolve at 150mm+. Spectacular at 200mm+. |
| M27 (Dumbbell Nebula) | Planetary nebula | 8' x 5.7' | 7.5 | ~20.2 | Apple-core / bowtie shape visible at 80mm+. Bright for a PN. |
| M51 (Whirlpool Galaxy) | Spiral galaxy | 11' x 7' | 8.4 | ~22.0 | Two fuzzy blobs (M51 + companion). Spiral arms only in 200mm+ under dark skies. |
| M1 (Crab Nebula) | Supernova remnant | 6' x 4' | 8.4 | ~21.5 | Faint oval smudge. No detail in <200mm. Needs dark skies. |
| M44 (Beehive Cluster) | Open cluster | 95' | 3.7 | N/A | Loose scattered stars. Best at lowest magnification or binoculars. Needs very wide FOV. |
| M8 (Lagoon Nebula) | Emission nebula | 90' x 40' | 6.0 | ~21.0 | Bright region with dark lane through center. Best in wide-field scopes. |

## Optical Formulas

All calculations in `composables/useOptics.ts`:

```typescript
// Core calculations
magnification = telescopeFL / eyepieceFL
trueFOV = eyepieceAFOV / magnification  // degrees
exitPupil = aperture / magnification     // mm
dawesLimit = 116 / aperture              // arcseconds
rayleighLimit = 138.4 / aperture         // arcseconds
limitingMag = 2.7 + 5 * Math.log10(aperture)

// Useful magnification range
minUsefulMag = aperture / 7    // exit pupil = 7mm (dark-adapted eye)
maxUsefulMag = 2 * aperture    // theoretical max
practicalMaxMag = 1.5 * aperture  // realistic max

// DSO visibility
// Surface brightness loss from magnification:
sbLoss = 5 * Math.log10(7 / Math.min(exitPupil, 7))
// Object visible when: objectSB - sbLoss < skyBG + threshold

// Contrast transfer (simplified MTF)
contrastFactor = Math.pow(1 - obstructionRatio * obstructionRatio, 2)

// Chromatic aberration severity (achromats only)
caFactor = aperture / (2.5 * focalRatio)
// > 10 = severe, 5-10 = noticeable, < 5 = tolerable

// Newtonian coma (off-axis, in arcseconds)
comaArcsec = (3 * fieldAngleArcmin) / (16 * focalRatio * focalRatio)
```

## Rendering Pipeline

Each eyepiece view is a 280x280px Canvas 2D element (displayed in a circular clip). On mobile (<500px), canvases scale down to 240x240px.

### Pipeline stages:

1. **Background** — Near-black sky (#00000a)
2. **Stars** — Random fixed positions, brightness scaled by limiting magnitude
3. **Object rendering:**
   - For planets: Procedural drawing (globe + features) scaled by apparent size at magnification
   - For Moon: Texture-based with procedural crater highlights
   - For Sun: Orange disk with procedural sunspots
   - For DSOs: Base texture (NASA public domain) scaled, dimmed by surface brightness math, desaturated (DSOs appear gray/green-tinted, not colorful)
4. **Optical effects layer:**
   - Seeing blur: Gaussian blur (poor=3px, average=1px, good=0px)
   - Diffraction spikes: 4 thin triangles from center for Newtonians
   - Chromatic aberration: RGB channel offset for achromats on bright objects
   - Bird-Jones degradation: Extra blur + asymmetric PSF
   - Coma: Star elongation toward field edges for fast Newtonians
5. **FOV boundary** — Circular clip with vignette gradient
6. **Labels** — Object info, Cassini visible indicator, Barlow suggestion, etc.

### Per-object rendering approach:

**Planets (Jupiter, Saturn, Mars, Venus):**
- Procedural Canvas 2D (like the existing Saturn renderer)
- Scale: apparent_size_arcsec * magnification / reference_scale
- Jupiter: Elliptical globe with 3-4 band stripes, GRS oval, 4 moon dots
- Saturn: Existing renderer, already done
- Mars: Orange-red disk with white polar cap dot, dark V-shaped marking
- Venus: White/yellowish disk with phase (crescent to gibbous)

**Moon:**
- Full disk: NASA texture base, scaled to fill most of FOV at low mag
- Crater detail: Procedural terminator shadow rendering at high mag
- Key point: Moon is overwhelmingly bright — render bright with slight bloom

**Sun (w/ filter):**
- Orange-tinted circle (solar filter color), procedural sunspot groups
- Limb darkening gradient (darker at edges)

**DSOs:**
- Pre-loaded base textures (small PNG, ~200x200), sourced from NASA public domain
- Applied through Canvas: scale to correct angular size, reduce opacity/saturation based on telescope aperture + exit pupil
- Small scopes: DSO appears as dim gray smudge (honest)
- Large scopes: More structure visible, still mostly gray

## Vue 3 Application Structure

```
src/
  App.vue                         — Root layout
  components/
    AppHeader.vue                 — Title, subtitle
    ControlPanel.vue              — All controls container
    TelescopePicker.vue           — Grouped dropdown (Cutting Edge / AstroPH / SvBony)
    EyepiecePicker.vue            — Eyepiece FL buttons + Barlow toggle
    ObjectPicker.vue              — Celestial object selector (Planets / Moon / Sun / DSOs)
    SeeingControl.vue             — Poor / Average / Good buttons
    ComparisonView.vue            — Side-by-side eyepiece views
    ScopePanel.vue                — Single scope: header + canvas + stats
    EyepieceCanvas.vue            — Canvas 2D rendering (core component)
    ScopeStats.vue                — Aperture, FL, Magnification, TFOV, Exit Pupil
    NotesPanel.vue                — Dynamic comparison notes
    AppFooter.vue                 — Credits, disclaimer
  composables/
    useOptics.ts                  — Optical calculations (mag, FOV, exit pupil, limits)
    useRenderer.ts                — Canvas rendering pipeline orchestrator
    useTelescopes.ts              — Telescope database access
    useObjects.ts                 — Celestial object database access
  renderers/
    stars.ts                      — Background star field rendering
    jupiter.ts                    — Jupiter procedural renderer
    saturn.ts                     — Saturn procedural renderer (port from original)
    mars.ts                       — Mars procedural renderer
    venus.ts                      — Venus procedural renderer
    moon.ts                       — Moon renderer (texture + procedural)
    sun.ts                        — Sun renderer (w/ solar filter)
    dso.ts                        — DSO renderer (texture-based, dimmed/desaturated)
    effects.ts                    — Optical effects (spikes, coma, CA, blur, Bird-Jones)
  data/
    telescopes.ts                 — Full 25-scope database with all specs
    objects.ts                    — Celestial object data (sizes, magnitudes, SB)
    eyepieces.ts                  — Common eyepiece presets (25mm, 10mm, 9mm, 6mm, 4mm + Barlow)
  types/
    index.ts                      — TypeScript interfaces (Telescope, CelestialObject, Eyepiece, etc.)
  assets/
    textures/                     — NASA public domain base textures for Moon + DSOs
  style/
    variables.css                 — CSS custom properties (dark theme)
```

## UI Layout

```
+----------------------------------------------------------+
|              Telescope Eyepiece Simulator                 |
|    "See what the sky actually looks like"                 |
+----------------------------------------------------------+
| [Scope A dropdown ▼]          [Scope B dropdown ▼]       |
|                                                           |
| Object: [Jupiter] [Saturn] [Mars] [Venus] [Moon] [Sun]   |
|         [M42] [M31] [M45] [M57] [M13] [M27] ...         |
|                                                           |
| Eyepiece: [25mm] [10mm] [9mm] [6mm] [4mm]  [x2 Barlow]  |
| Seeing:   [Poor] [Average] [Good]                        |
|                                                           |
| Scope A: 130SLT: 72x    Scope B: 127EQ: 72x             |
+----------------------------------------------------------+
| +------------------------+ +------------------------+     |
| |  NexStar 130SLT       | |  PowerSeeker 127EQ     |     |
| |  Newtonian f/5    5/5 | |  Bird-Jones f/7.9  2/5 |     |
| | +--------------------+| | +--------------------+  |     |
| | |                    || | |                    |  |     |
| | |   (eyepiece view)  || | |   (eyepiece view)  |  |     |
| | |      280x280       || | |      280x280       |  |     |
| | |                    || | |                    |  |     |
| | +--------------------+| | +--------------------+  |     |
| | Aper: 130mm           | | Aper: 127mm            |     |
| | FL: 650mm   Mag: 72x  | | FL: 1000mm  Mag: 111x  |     |
| | TFOV: 0.69°  EP: 1.8mm| | TFOV: 0.45° EP: 1.1mm  |     |
| +------------------------+ +------------------------+     |
+----------------------------------------------------------+
| Comparison Notes                                          |
| NexStar 130SLT:          | PowerSeeker 127EQ:            |
| > True Newtonian optics  | > Bird-Jones design — soft    |
| > Wider field of view    | > Higher mag but blurry       |
| > 4 diffraction spikes   | > Corrector degrades stars    |
| > Needs collimation      | > Misleading specs            |
+----------------------------------------------------------+
```

## Scope Quality Rating (1-5 stars)

Each telescope gets a quality rating displayed in the header, based on:
- Optical design quality (refractor/Mak = high, Bird-Jones = low)
- Build quality tier (NexStar > AstroMaster > PowerSeeker)
- Aperture-to-price ratio

This is opinionated but honest — the whole point is helping beginners avoid traps like the PowerSeeker 127EQ.

## Dynamic Notes Generation

Notes are generated dynamically based on the two selected telescopes + selected object:

- **Telescope type differences** (spikes, contrast, FOV)
- **Object-specific advice** ("M31 won't fit in Scope A's FOV at this magnification")
- **Bird-Jones warnings** when applicable
- **Cooldown notes** for Maks/SCTs
- **Collimation notes** for Newtonians
- **Chromatic aberration notes** for fast achromats viewing Moon/planets

## Eyepiece Presets

| Eyepiece FL | AFOV | Notes |
|-------------|------|-------|
| 25mm | 50° | Stock eyepiece (most beginner scopes) |
| 10mm | 50° | Stock high-power eyepiece |
| 9mm | 50° | Common upgrade (NexStar stock) |
| 6mm | 50° | High magnification |
| 4mm | 50° | Very high magnification |
| + 2x Barlow | — | Doubles magnification of selected eyepiece |

Users select an eyepiece FL; the app calculates magnification per scope.

## Responsive Design

- Desktop: Side-by-side comparison (2 columns)
- Mobile (<500px): Stacked (1 column), swipeable
- Dark theme throughout (space/astronomy aesthetic matching original design)
- CSS custom properties for theming

## Image Assets

Base textures sourced from NASA public domain imagery:
- Moon full disk texture
- Jupiter base (bands reference)
- DSO thumbnails: M42, M31, M45, M57, M13, M27, M51, M1, M44, M8

These are small (~200x200px) reference textures processed through the optical simulation pipeline — not displayed as-is.

## Future Extensibility

- **Add telescopes:** Add entry to `telescopes.ts` array — UI auto-populates
- **Add objects:** Add entry to `objects.ts` + renderer in `renderers/` — object picker auto-populates
- **Add eyepieces:** Add to `eyepieces.ts` presets
- **AstroPH catalog updates:** Easy to add new scopes as they stock them
- **Messier expansion:** Architecture supports all 110 Messier objects
