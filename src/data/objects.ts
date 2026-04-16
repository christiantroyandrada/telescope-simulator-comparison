import type { CelestialObject } from '../types'

export const celestialObjects: CelestialObject[] = [
  // Planets
  {
    id: 'jupiter', name: 'Jupiter', shortName: 'Jupiter', category: 'planet',
    apparentSizeArcmin: 0.75, magnitude: -2.5,
    description: 'Bands, Great Red Spot (>150x), 4 Galilean moons'
  },
  {
    id: 'saturn', name: 'Saturn', shortName: 'Saturn', category: 'planet',
    apparentSizeArcmin: 0.70, // ~42" rings
    magnitude: 0.5,
    description: 'Ring system, Cassini Division (>100x), Titan'
  },
  {
    id: 'mars', name: 'Mars', shortName: 'Mars', category: 'planet',
    apparentSizeArcmin: 0.30, // ~18" near opposition
    magnitude: -1.5,
    description: 'Polar cap, dark markings. Best near opposition.'
  },
  {
    id: 'venus', name: 'Venus', shortName: 'Venus', category: 'planet',
    apparentSizeArcmin: 0.40, // ~24" half phase
    magnitude: -4.6,
    description: 'Phase only. Dazzling white. CA very visible in achromats.'
  },
  // Moon & Sun
  {
    id: 'moon', name: 'Moon (Full Disk)', shortName: 'Moon', category: 'moon',
    apparentSizeArcmin: 31.1, magnitude: -12.7,
    description: 'Maria, craters, ray systems. Overwhelmingly bright.'
  },
  {
    id: 'sun', name: 'Sun (Solar Filter)', shortName: 'Sun', category: 'sun',
    apparentSizeArcmin: 32.0, magnitude: -26.7,
    description: 'Sunspots, limb darkening. REQUIRES solar filter.'
  },
  // DSOs
  {
    id: 'm42', name: 'M42 — Orion Nebula', shortName: 'M42', category: 'dso', dsoType: 'emission-nebula',
    apparentSizeArcmin: 85, apparentSizeMinor: 60, magnitude: 4.0, surfaceBrightness: 20.0,
    description: 'Bright core with trapezium. Best DSO for small scopes.'
  },
  {
    id: 'm31', name: 'M31 — Andromeda Galaxy', shortName: 'M31', category: 'dso', dsoType: 'spiral-galaxy',
    apparentSizeArcmin: 178, apparentSizeMinor: 63, magnitude: 3.4, surfaceBrightness: 22.2,
    description: 'Bright oval core, faint extensions. Needs wide FOV.'
  },
  {
    id: 'm45', name: 'M45 — Pleiades', shortName: 'M45', category: 'dso', dsoType: 'open-cluster',
    apparentSizeArcmin: 110, magnitude: 1.6,
    description: 'Scattered bright stars. Beautiful at lowest magnification.'
  },
  {
    id: 'm57', name: 'M57 — Ring Nebula', shortName: 'M57', category: 'dso', dsoType: 'planetary-nebula',
    apparentSizeArcmin: 1.4, apparentSizeMinor: 1.0, magnitude: 8.8, surfaceBrightness: 21.5,
    description: 'Tiny smoke ring. Needs >100x. Central star invisible in <300mm.'
  },
  {
    id: 'm13', name: 'M13 — Hercules Cluster', shortName: 'M13', category: 'dso', dsoType: 'globular-cluster',
    apparentSizeArcmin: 20, magnitude: 5.8, surfaceBrightness: 20.5,
    description: 'Grainy at 100mm, resolved stars at 150mm+.'
  },
  {
    id: 'm27', name: 'M27 — Dumbbell Nebula', shortName: 'M27', category: 'dso', dsoType: 'planetary-nebula',
    apparentSizeArcmin: 8, apparentSizeMinor: 5.7, magnitude: 7.5, surfaceBrightness: 20.2,
    description: 'Apple-core shape visible at 80mm+.'
  },
  {
    id: 'm51', name: 'M51 — Whirlpool Galaxy', shortName: 'M51', category: 'dso', dsoType: 'spiral-galaxy',
    apparentSizeArcmin: 11, apparentSizeMinor: 7, magnitude: 8.4, surfaceBrightness: 22.0,
    description: 'Two fuzzy blobs. Spiral arms only at 200mm+ dark skies.'
  },
  {
    id: 'm1', name: 'M1 — Crab Nebula', shortName: 'M1', category: 'dso', dsoType: 'supernova-remnant',
    apparentSizeArcmin: 6, apparentSizeMinor: 4, magnitude: 8.4, surfaceBrightness: 21.5,
    description: 'Faint oval smudge. No detail in <200mm.'
  },
  {
    id: 'm44', name: 'M44 — Beehive Cluster', shortName: 'M44', category: 'dso', dsoType: 'open-cluster',
    apparentSizeArcmin: 95, magnitude: 3.7,
    description: 'Loose scattered stars. Best at lowest magnification.'
  },
  {
    id: 'm8', name: 'M8 — Lagoon Nebula', shortName: 'M8', category: 'dso', dsoType: 'emission-nebula',
    apparentSizeArcmin: 90, apparentSizeMinor: 40, magnitude: 6.0, surfaceBrightness: 21.0,
    description: 'Bright with dark lane. Best in wide-field scopes.'
  },
]
