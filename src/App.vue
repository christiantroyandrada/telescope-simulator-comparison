<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import type { SeeingCondition } from './types'
import { telescopes } from './data/telescopes'
import { celestialObjects } from './data/objects'
import { eyepieces } from './data/eyepieces'
import { calcOptics } from './composables/useOptics'
import { renderEyepiece } from './renderers'
import { preloadTexture, preloadAll } from './renderers/textures'

const scopeAId = ref('ns130slt')
const scopeBId = ref('ps127eq')
const objectId = ref('saturn')
const eyepieceId = ref('ep-9')
const barlow = ref(1)
const seeing = ref<SeeingCondition>('average')
const redFilter = ref(false)

const scopeA = computed(() => telescopes.find(t => t.id === scopeAId.value)!)
const scopeB = computed(() => telescopes.find(t => t.id === scopeBId.value)!)
const object = computed(() => celestialObjects.find(o => o.id === objectId.value)!)
const eyepiece = computed(() => eyepieces.find(e => e.id === eyepieceId.value)!)

const opticsA = computed(() => calcOptics(scopeA.value, eyepiece.value, barlow.value))
const opticsB = computed(() => calcOptics(scopeB.value, eyepiece.value, barlow.value))

const canvasARef = ref<HTMLCanvasElement | null>(null)
const canvasBRef = ref<HTMLCanvasElement | null>(null)

const grouped = computed(() => {
  const groups: Record<string, typeof telescopes> = {}
  telescopes.forEach(t => {
    const key = t.source
    if (!groups[key]) groups[key] = []
    groups[key].push(t)
  })
  return groups
})

const objectGroups = computed(() => ({
  'Planets': celestialObjects.filter(o => o.category === 'planet'),
  'Moon & Sun': celestialObjects.filter(o => o.category === 'moon' || o.category === 'sun'),
  'Deep Sky': celestialObjects.filter(o => o.category === 'dso'),
}))

function designLabel(design: string): string {
  const map: Record<string, string> = {
    'achromatic-refractor': 'Achromat',
    'ed-refractor': 'ED Refractor',
    'newtonian-parabolic': 'Newtonian',
    'newtonian-spherical': 'Newtonian (sph)',
    'mak-cas': 'Mak-Cas',
    'sct': 'SCT',
    'bird-jones': 'Bird-Jones',
  }
  return map[design] || design
}

function qualityStars(q: number): string {
  return '\u2605'.repeat(q) + '\u2606'.repeat(5 - q)
}

function scopeColor(design: string, isBJ: boolean): string {
  if (isBJ) return 'var(--signal-red)'
  if (design === 'ed-refractor') return 'var(--ed-green)'
  if (design.includes('refractor')) return 'var(--sea-teal)'
  if (design === 'mak-cas') return 'var(--mak-amber)'
  if (design === 'sct') return 'var(--sct-violet)'
  return 'var(--manila-gold)'
}

function canvasAriaLabel(scope: typeof telescopes[0], optics: ReturnType<typeof calcOptics>): string {
  return `${object.value.name} through ${scope.name} at ${optics.magnification}x magnification`
}

function toggleRedFilter() {
  redFilter.value = !redFilter.value
  document.documentElement.classList.toggle('red-filter', redFilter.value)
}

function generateNotes(scope: typeof telescopes[0]): string[] {
  const notes: string[] = []
  const obj = object.value
  const optics = scope.id === scopeAId.value ? opticsA.value : opticsB.value

  if (scope.isBirdJones) {
    notes.push('Bird-Jones design \u2014 degraded image quality')
    notes.push('Stars appear bloated, never reach sharp focus')
    notes.push('Corrector lens in focuser adds aberrations')
  }

  if (scope.design === 'newtonian-parabolic' || scope.design === 'newtonian-spherical') {
    notes.push('4 diffraction spikes on bright stars')
    if (scope.focalRatio <= 5) notes.push('Fast f/ ratio \u2014 coma visible at field edges')
    notes.push('Needs periodic collimation')
  }

  if (scope.design === 'mak-cas') {
    notes.push('No diffraction spikes \u2014 clean star images')
    notes.push('High contrast \u2014 excellent for planets')
    notes.push('Narrow field of view')
    notes.push('30\u201360 min thermal cooldown in PH heat')
  }

  if (scope.design === 'sct') {
    notes.push('Versatile all-rounder')
    notes.push('Larger obstruction reduces planetary contrast slightly')
  }

  if (scope.design === 'achromatic-refractor') {
    notes.push('No obstruction \u2014 clean contrast')
    if (optics.caFactor > 5) notes.push('Noticeable purple fringe on bright objects')
  }

  if (scope.design === 'ed-refractor') {
    notes.push('ED glass \u2014 minimal chromatic aberration')
    notes.push('Sharpest contrast per aperture')
  }

  if (obj.category === 'dso') {
    const fovArcmin = optics.trueFOV * 60
    if (obj.apparentSizeArcmin > fovArcmin) {
      notes.push(`${obj.shortName} won\u2019t fit in FOV at ${optics.magnification}x`)
    }
    if (optics.exitPupil > 4) {
      notes.push('Good exit pupil for DSO surface brightness')
    }
  }

  if (optics.isOverMagnified) {
    notes.push('Over-magnified \u2014 image will be dim and blurry')
  }

  return notes.slice(0, 6)
}

function render() {
  if (canvasARef.value) {
    renderEyepiece(canvasARef.value, scopeA.value, object.value, opticsA.value, seeing.value)
  }
  if (canvasBRef.value) {
    renderEyepiece(canvasBRef.value, scopeB.value, object.value, opticsB.value, seeing.value)
  }
}

watch([scopeAId, scopeBId, objectId, eyepieceId, barlow, seeing], () => {
  // When object changes, ensure its texture is loaded then render
  preloadTexture(objectId.value).then(() => nextTick(render)).catch(() => nextTick(render))
})

// Also watch objectId specifically to preload texture
watch(objectId, (id) => {
  preloadTexture(id).then(() => nextTick(render)).catch(() => {})
})

onMounted(() => {
  // Start preloading all textures in background
  preloadAll()
  // Preload the initial object's texture, then render
  preloadTexture(objectId.value)
    .then(() => nextTick(render))
    .catch(() => nextTick(render))
})
</script>

<template>
  <div class="container">
    <header>
      <div class="header-row">
        <div>
          <h1>Telescope <span class="accent">Simulator</span></h1>
          <p>See what the sky actually looks like through telescopes available in the Philippines</p>
        </div>
        <button
          class="red-filter-toggle"
          :class="{ active: redFilter }"
          @click="toggleRedFilter"
          :aria-pressed="redFilter"
          aria-label="Toggle red filter mode for dark-adapted eyes"
        >
          <span class="dot"></span>
          Night mode
        </button>
      </div>
    </header>

    <!-- Telescope Selection -->
    <div class="controls">
      <div class="ctrl-group" style="min-width: 220px;">
        <label class="ctrl-label" for="scope-a">Scope A</label>
        <select id="scope-a" v-model="scopeAId">
          <optgroup v-for="(scopes, source) in grouped" :key="source" :label="String(source)">
            <option v-for="s in scopes" :key="s.id" :value="s.id">
              {{ s.name }} ({{ s.aperture }}mm {{ designLabel(s.design) }})
            </option>
          </optgroup>
        </select>
      </div>
      <div class="ctrl-group" style="min-width: 220px;">
        <label class="ctrl-label" for="scope-b">Scope B</label>
        <select id="scope-b" v-model="scopeBId">
          <optgroup v-for="(scopes, source) in grouped" :key="source" :label="String(source)">
            <option v-for="s in scopes" :key="s.id" :value="s.id">
              {{ s.name }} ({{ s.aperture }}mm {{ designLabel(s.design) }})
            </option>
          </optgroup>
        </select>
      </div>
    </div>

    <!-- Object, Eyepiece, Seeing -->
    <div class="controls">
      <div class="ctrl-group">
        <label class="ctrl-label" for="object-select">Object</label>
        <select id="object-select" v-model="objectId">
          <optgroup v-for="(objs, group) in objectGroups" :key="group" :label="String(group)">
            <option v-for="o in objs" :key="o.id" :value="o.id">
              {{ o.name }}
            </option>
          </optgroup>
        </select>
      </div>
      <div class="ctrl-group">
        <span class="ctrl-label">Eyepiece</span>
        <div class="btn-row" role="radiogroup" aria-label="Eyepiece focal length">
          <button
            v-for="ep in eyepieces" :key="ep.id"
            class="btn" :class="{ active: eyepieceId === ep.id }"
            role="radio" :aria-checked="eyepieceId === ep.id"
            @click="eyepieceId = ep.id"
          >{{ ep.label }}</button>
        </div>
        <div class="btn-row" style="margin-top: 4px;" role="radiogroup" aria-label="Barlow lens">
          <button class="btn" :class="{ active: barlow === 1 }" role="radio" :aria-checked="barlow === 1" @click="barlow = 1">No Barlow</button>
          <button class="btn" :class="{ active: barlow === 2 }" role="radio" :aria-checked="barlow === 2" @click="barlow = 2">2x Barlow</button>
        </div>
      </div>
      <div class="ctrl-group" style="min-width: 140px;">
        <span class="ctrl-label">Seeing</span>
        <div class="btn-row" role="radiogroup" aria-label="Atmospheric seeing conditions">
          <button class="btn" :class="{ 'active-poor': seeing === 'poor' }" role="radio" :aria-checked="seeing === 'poor'" @click="seeing = 'poor'">Poor</button>
          <button class="btn" :class="{ 'active-avg': seeing === 'average' }" role="radio" :aria-checked="seeing === 'average'" @click="seeing = 'average'">Average</button>
          <button class="btn" :class="{ 'active-good': seeing === 'good' }" role="radio" :aria-checked="seeing === 'good'" @click="seeing = 'good'">Good</button>
        </div>
      </div>
    </div>

    <!-- Magnification Badges -->
    <div class="mag-badges">
      <span class="mag-badge" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">
        {{ scopeA.name }}: {{ opticsA.magnification }}x
      </span>
      <span class="mag-badge" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">
        {{ scopeB.name }}: {{ opticsB.magnification }}x
      </span>
    </div>

    <!-- Side-by-side Views -->
    <div class="views">
      <!-- Scope A Panel -->
      <div class="scope-panel">
        <div class="scope-header">
          <h2 :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ scopeA.name }}</h2>
          <span class="scope-sub">
            <span class="design-tag">{{ designLabel(scopeA.design) }}</span>
            f/{{ scopeA.focalRatio }}
          </span>
        </div>
        <div v-if="scopeA.isBirdJones" class="bird-jones-warning">
          Bird-Jones optical design — image quality is significantly degraded
        </div>
        <div class="canvas-wrap">
          <canvas
            ref="canvasARef"
            class="eyepiece"
            width="260" height="260"
            role="img"
            :aria-label="canvasAriaLabel(scopeA, opticsA)"
            :style="{
              boxShadow: `0 0 0 1.5px ${scopeColor(scopeA.design, scopeA.isBirdJones)}, 0 0 24px ${scopeColor(scopeA.design, scopeA.isBirdJones)}22`
            }"
          ></canvas>
        </div>
        <div class="scope-stats">
          <div class="stat-item">
            <div class="stat-lbl">Aperture</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ scopeA.aperture }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Focal Len</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ scopeA.focalLength }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Magnif.</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ opticsA.magnification }}x</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">True FOV</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ opticsA.trueFOV }}&deg;</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Exit Pupil</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ opticsA.exitPupil }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Quality</div>
            <div class="stat-val quality-stars" :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ qualityStars(scopeA.quality) }}</div>
          </div>
        </div>
        <div v-if="scopeA.pricePHP" class="scope-price">
          ~&#8369;{{ scopeA.pricePHP?.toLocaleString() }}
        </div>
      </div>

      <!-- Scope B Panel -->
      <div class="scope-panel">
        <div class="scope-header">
          <h2 :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ scopeB.name }}</h2>
          <span class="scope-sub">
            <span class="design-tag">{{ designLabel(scopeB.design) }}</span>
            f/{{ scopeB.focalRatio }}
          </span>
        </div>
        <div v-if="scopeB.isBirdJones" class="bird-jones-warning">
          Bird-Jones optical design — image quality is significantly degraded
        </div>
        <div class="canvas-wrap">
          <canvas
            ref="canvasBRef"
            class="eyepiece"
            width="260" height="260"
            role="img"
            :aria-label="canvasAriaLabel(scopeB, opticsB)"
            :style="{
              boxShadow: `0 0 0 1.5px ${scopeColor(scopeB.design, scopeB.isBirdJones)}, 0 0 24px ${scopeColor(scopeB.design, scopeB.isBirdJones)}22`
            }"
          ></canvas>
        </div>
        <div class="scope-stats">
          <div class="stat-item">
            <div class="stat-lbl">Aperture</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ scopeB.aperture }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Focal Len</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ scopeB.focalLength }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Magnif.</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ opticsB.magnification }}x</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">True FOV</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ opticsB.trueFOV }}&deg;</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Exit Pupil</div>
            <div class="stat-val" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ opticsB.exitPupil }}mm</div>
          </div>
          <div class="stat-item">
            <div class="stat-lbl">Quality</div>
            <div class="stat-val quality-stars" :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ qualityStars(scopeB.quality) }}</div>
          </div>
        </div>
        <div v-if="scopeB.pricePHP" class="scope-price">
          ~&#8369;{{ scopeB.pricePHP?.toLocaleString() }}
        </div>
      </div>
    </div>

    <!-- Comparison Notes -->
    <div class="notes">
      <div class="note-col">
        <h3 :style="{ color: scopeColor(scopeA.design, scopeA.isBirdJones) }">{{ scopeA.name }}</h3>
        <div class="note-item" v-for="(note, i) in generateNotes(scopeA)" :key="i">{{ note }}</div>
      </div>
      <div class="note-col">
        <h3 :style="{ color: scopeColor(scopeB.design, scopeB.isBirdJones) }">{{ scopeB.name }}</h3>
        <div class="note-item" v-for="(note, i) in generateNotes(scopeB)" :key="i">{{ note }}</div>
      </div>
    </div>

    <footer>
      Simulation is approximate. Actual views depend on seeing, collimation, and eyepiece quality.<br>
      Telescope data based on PH market &mdash; <strong>Cutting Edge</strong>, <strong>AstroPH</strong>, <strong>SvBony</strong>. Prices in PHP.<br>
      Built for the Filipino astronomy community &mdash; Clear Skies!
    </footer>
  </div>
</template>
