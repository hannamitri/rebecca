import { createMonogram } from './monogram.js'

// The hero object: returns { object, update(state), glow, dust, fade }.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t

// 1 ── SHATTER: faceted iridescent R that breaks into shards ─────────────
function createShatter({ mobile, reduced }) {
  const m = createMonogram({ cell: mobile ? 0.2 : 0.15 })
  if (reduced) m.material.transparent = true
  return {
    object: m.mesh,
    glow: true,
    dust: true,
    fade: 'dark',
    update(s) {
      m.uniforms.uProgress.value = s.explode
      m.uniforms.uTime.value = s.time
      m.material.envMapIntensity = 1.25 + s.re * 0.5
      m.material.color.setScalar(lerp(1, 0.3, clamp(s.scrollExplode)))
      if (reduced) m.material.opacity = 1 - 0.88 * s.reading
    },
  }
}

export const createHero = createShatter
