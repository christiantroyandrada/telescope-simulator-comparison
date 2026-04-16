import type { Telescope } from '../types'

export const telescopes: Telescope[] = [
  // === Cutting Edge (Celestron) ===
  {
    id: 'ps60eq', name: 'PowerSeeker 60EQ', brand: 'Celestron', source: 'Cutting Edge', tier: 'Beginner',
    aperture: 60, focalLength: 900, focalRatio: 15, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 10399, quality: 2,
    notes: 'Long-tube 60mm refractor. Decent optics but tiny aperture limits views.'
  },
  {
    id: 'am80azs', name: 'AstroMaster 80AZS', brand: 'Celestron', source: 'Cutting Edge', tier: 'Beginner',
    aperture: 80, focalLength: 400, focalRatio: 5, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 17879, quality: 3,
    notes: 'Fast achromat. Noticeable chromatic aberration on bright objects. Wide FOV.'
  },
  {
    id: 'ps127eq', name: 'PowerSeeker 127EQ', brand: 'Celestron', source: 'Cutting Edge', tier: 'Beginner',
    aperture: 127, focalLength: 1000, focalRatio: 7.9, design: 'bird-jones',
    obstruction: 0.30, isBirdJones: true, pricePHP: 17999, quality: 1,
    notes: 'Bird-Jones design. Misleading specs — corrector lens degrades images. Avoid.'
  },
  {
    id: 'inspire100', name: 'Inspire 100AZ', brand: 'Celestron', source: 'Cutting Edge', tier: 'Intermediate',
    aperture: 100, focalLength: 660, focalRatio: 6.6, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 29999, quality: 3,
    notes: 'Decent 100mm achromat. Some chromatic aberration. Good for Moon and planets.'
  },
  {
    id: 'ns127slt', name: 'NexStar 127SLT', brand: 'Celestron', source: 'Cutting Edge', tier: 'Intermediate',
    aperture: 127, focalLength: 1500, focalRatio: 12, design: 'mak-cas',
    obstruction: 0.27, isBirdJones: false, pricePHP: 45000, quality: 4,
    notes: 'Compact Mak-Cas. Excellent planetary contrast. GoTo mount. Discontinued in PH.'
  },
  {
    id: 'ns130slt', name: 'NexStar 130SLT', brand: 'Celestron', source: 'Cutting Edge', tier: 'Intermediate',
    aperture: 130, focalLength: 650, focalRatio: 5, design: 'newtonian-parabolic',
    obstruction: 0.24, isBirdJones: false, pricePHP: 59999, quality: 4,
    notes: 'Fast parabolic Newtonian. Wide FOV, great for DSOs. GoTo mount. Needs collimation.'
  },
  {
    id: 'ns6se', name: 'NexStar 6SE', brand: 'Celestron', source: 'Cutting Edge', tier: 'Advanced',
    aperture: 150, focalLength: 1500, focalRatio: 10, design: 'sct',
    obstruction: 0.34, isBirdJones: false, pricePHP: 95999, quality: 5,
    notes: 'Versatile 6-inch SCT. Great all-rounder. GoTo. Larger obstruction than Maks.'
  },
  {
    id: 'ns8se', name: 'NexStar 8SE', brand: 'Celestron', source: 'Cutting Edge', tier: 'Advanced',
    aperture: 203, focalLength: 2032, focalRatio: 10, design: 'sct',
    obstruction: 0.34, isBirdJones: false, pricePHP: 129999, quality: 5,
    notes: 'The classic 8-inch SCT. Serious light bucket. Resolves globular clusters. GoTo.'
  },
  {
    id: 'nsevo8', name: 'NexStar Evolution 8', brand: 'Celestron', source: 'Cutting Edge', tier: 'Advanced',
    aperture: 203, focalLength: 2032, focalRatio: 10, design: 'sct',
    obstruction: 0.34, isBirdJones: false, pricePHP: 189999, quality: 5,
    notes: 'Premium 8-inch SCT. WiFi GoTo, built-in battery. Same optics as 8SE.'
  },

  // === AstroPH (Shopee/Lazada) ===
  {
    id: 'c70az', name: 'Celestron 70AZ', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 70, focalLength: 700, focalRatio: 10, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 12000, quality: 2,
    notes: 'Basic 70mm refractor. Tolerable chromatic aberration at f/10.'
  },
  {
    id: 'ev82', name: 'Meade EclipseView 82', brand: 'Meade', source: 'AstroPH', tier: 'Beginner',
    aperture: 82, focalLength: 300, focalRatio: 3.7, design: 'newtonian-parabolic',
    obstruction: 0.25, isBirdJones: false, pricePHP: 6000, quality: 2,
    notes: 'Very fast tabletop Newtonian. Solar filter included. Significant coma at f/3.7.'
  },
  {
    id: 'ev114', name: 'Meade EclipseView 114', brand: 'Meade', source: 'AstroPH', tier: 'Beginner',
    aperture: 114, focalLength: 450, focalRatio: 4, design: 'newtonian-parabolic',
    obstruction: 0.25, isBirdJones: false, pricePHP: 11000, quality: 3,
    notes: 'Tabletop 114mm. Fast f/4 — strong coma at edges. Solar filter included.'
  },
  {
    id: 'sctw80', name: 'CELESTRON SCTW-80', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 80, focalLength: 500, focalRatio: 6.25, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 11000, quality: 3,
    notes: 'Compact 80mm achromat. Moderate chromatic aberration. Good travel scope.'
  },
  {
    id: 'ps80eq', name: 'PowerSeeker 80EQ', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 80, focalLength: 900, focalRatio: 11, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 13000, quality: 2,
    notes: 'Long tube 80mm. Tolerable CA at f/11. Flimsy EQ mount.'
  },
  {
    id: 'ps114eq', name: 'PowerSeeker 114EQ', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 114, focalLength: 900, focalRatio: 8, design: 'newtonian-spherical',
    obstruction: 0.25, isBirdJones: false, pricePHP: 15000, quality: 2,
    notes: 'Spherical mirror Newtonian. OK at f/8 but no parabolic correction. Basic mount.'
  },
  {
    id: 'ss114az', name: 'StarSense Explorer LT 114AZ', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 114, focalLength: 1000, focalRatio: 8.8, design: 'bird-jones',
    obstruction: 0.30, isBirdJones: true, pricePHP: 16000, quality: 2,
    notes: 'Bird-Jones with StarSense app. Phone app is great but optics are Bird-Jones.'
  },
  {
    id: 'ss80az', name: 'StarSense Explorer LT 80AZ', brand: 'Celestron', source: 'AstroPH', tier: 'Beginner',
    aperture: 80, focalLength: 900, focalRatio: 11, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: 14500, quality: 3,
    notes: '80mm refractor with StarSense phone app. Decent optics. App helps beginners.'
  },
  {
    id: 'am130eq', name: 'AstroMaster 130EQ', brand: 'Celestron', source: 'AstroPH', tier: 'Intermediate',
    aperture: 130, focalLength: 650, focalRatio: 5, design: 'newtonian-parabolic',
    obstruction: 0.24, isBirdJones: false, pricePHP: 18000, quality: 3,
    notes: 'Same optics as 130SLT but on manual EQ mount. Great value for the aperture.'
  },
  {
    id: 'newt150', name: 'Newtonian 150/750 (OEM)', brand: 'Generic', source: 'AstroPH', tier: 'Intermediate',
    aperture: 150, focalLength: 750, focalRatio: 5, design: 'newtonian-parabolic',
    obstruction: 0.25, isBirdJones: false, pricePHP: 17000, quality: 3,
    notes: 'OEM 6-inch Newtonian. Tube only — needs a mount. Good bang-for-buck aperture.'
  },
  {
    id: 'ssdx130', name: 'StarSense Explorer DX 130AZ', brand: 'Celestron', source: 'AstroPH', tier: 'Intermediate',
    aperture: 130, focalLength: 650, focalRatio: 5, design: 'newtonian-parabolic',
    obstruction: 0.24, isBirdJones: false, pricePHP: 31000, quality: 4,
    notes: 'Quality 130mm parabolic Newtonian with StarSense DX app integration.'
  },

  // === SvBony (Lazada PH) ===
  {
    id: 'sv501p', name: 'SV501P', brand: 'SvBony', source: 'SvBony', tier: 'Beginner',
    aperture: 70, focalLength: 400, focalRatio: 5.7, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: null, quality: 2,
    notes: 'Budget 70mm achromat. Fast f/5.7 means noticeable chromatic aberration.'
  },
  {
    id: 'sv503-70', name: 'SV503 70ED', brand: 'SvBony', source: 'SvBony', tier: 'Intermediate',
    aperture: 70, focalLength: 420, focalRatio: 6, design: 'ed-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: null, quality: 4,
    notes: 'ED doublet refractor. Minimal chromatic aberration. Clean pinpoint stars.'
  },
  {
    id: 'sv503-80', name: 'SV503 80ED', brand: 'SvBony', source: 'SvBony', tier: 'Intermediate',
    aperture: 80, focalLength: 560, focalRatio: 7, design: 'ed-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: null, quality: 4,
    notes: '80mm ED doublet. Excellent color correction. Great for astrophotography too.'
  },
  {
    id: 'sv48p', name: 'SV48P 102mm', brand: 'SvBony', source: 'SvBony', tier: 'Intermediate',
    aperture: 102, focalLength: 663, focalRatio: 6.5, design: 'achromatic-refractor',
    obstruction: 0, isBirdJones: false, pricePHP: null, quality: 3,
    notes: 'Large achromat. 2.5-inch dual-speed focuser. Some chromatic aberration.'
  },
  {
    id: 'mk90', name: 'MK90', brand: 'SvBony', source: 'SvBony', tier: 'Intermediate',
    aperture: 90, focalLength: 1250, focalRatio: 13.9, design: 'mak-cas',
    obstruction: 0.28, isBirdJones: false, pricePHP: null, quality: 4,
    notes: 'Compact Mak. High contrast. Excellent for planets. Narrow FOV.'
  },
  {
    id: 'mk105', name: 'MK105', brand: 'SvBony', source: 'SvBony', tier: 'Intermediate',
    aperture: 105, focalLength: 1365, focalRatio: 13, design: 'mak-cas',
    obstruction: 0.27, isBirdJones: false, pricePHP: null, quality: 4,
    notes: 'Serious Mak. 210x max. No collimation needed. Sharp planetary views.'
  },
]
