/**
 * Texture preloader and cache for celestial object images.
 * Images are loaded from /textures/ (public directory).
 * All images are NASA/ESA/NOIRLab public domain or CC-BY.
 */

const cache = new Map<string, HTMLImageElement>()
const loading = new Map<string, Promise<HTMLImageElement>>()

// Map object IDs to texture filenames
const TEXTURE_MAP: Record<string, string> = {
  jupiter: 'jupiter.jpg',
  saturn: 'saturn.jpg',
  mars: 'mars.jpg',
  venus: 'venus.jpg',
  moon: 'moon.jpg',
  sun: 'sun.jpg',
  m42: 'm42.jpg',
  m31: 'm31.jpg',
  m45: 'm45.jpg',
  m57: 'm57.jpg',
  m13: 'm13.jpg',
  m27: 'm27.jpg',
  m51: 'm51.jpg',
  m1: 'm1.jpg',
  m44: 'm44.jpg',
  m8: 'm8.jpg',
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load: ${src}`))
    img.src = src
  })
}

/** Get a cached texture, or null if not yet loaded */
export function getTexture(objectId: string): HTMLImageElement | null {
  return cache.get(objectId) ?? null
}

/** Start loading a texture (idempotent) */
export function preloadTexture(objectId: string): Promise<HTMLImageElement> {
  if (cache.has(objectId)) return Promise.resolve(cache.get(objectId)!)
  if (loading.has(objectId)) return loading.get(objectId)!

  const file = TEXTURE_MAP[objectId]
  if (!file) return Promise.reject(new Error(`No texture for: ${objectId}`))

  const promise = loadImage(`/textures/${file}`).then(img => {
    cache.set(objectId, img)
    loading.delete(objectId)
    return img
  })
  loading.set(objectId, promise)
  return promise
}

/** Preload all textures in background */
export function preloadAll(): void {
  Object.keys(TEXTURE_MAP).forEach(id => preloadTexture(id).catch(() => {}))
}
