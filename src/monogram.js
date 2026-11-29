import * as THREE from 'three'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import Delaunator from 'delaunator'
import glyph from './r-glyph.json'

const HEIGHT = 3.6 // world-unit height of the R
const DEPTH = 0.62

function inPoly(px, py, poly) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

function resample(points, step) {
  const pts = points.slice()
  if (pts.length > 1 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6) pts.pop()
  const out = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    const n = Math.max(1, Math.round(a.distanceTo(b) / step))
    for (let k = 0; k < n; k++) out.push(new THREE.Vector2().lerpVectors(a, b, k / n))
  }
  return out
}

// Shared outline of the R: raw shapes plus an inside-test in world units.
export function glyphData() {
  const font = new Font(glyph)
  const shapes = font.generateShapes('R', 4)
  const box = new THREE.Box2()
  const raw = shapes.map((s) => s.extractPoints(10))
  raw.forEach((r) => r.shape.forEach((p) => box.expandByPoint(p)))
  const size = box.getSize(new THREE.Vector2())
  const centre = box.getCenter(new THREE.Vector2())
  const k = HEIGHT / size.y
  const norm = (arr) => arr.map((p) => new THREE.Vector2((p.x - centre.x) * k, (p.y - centre.y) * k))
  const outlines = raw.map((r) => norm(r.shape))
  const holes = raw.flatMap((r) => r.holes.map(norm))
  const inside = (x, y) => outlines.some((o) => inPoly(x, y, o)) && !holes.some((h) => inPoly(x, y, h))
  return { shapes, k, inside, w: size.x * k, h: HEIGHT }
}

// Builds the R as hundreds of solid prism shards that tile into one faceted letter.
export function createMonogram({ cell = 0.15 } = {}) {
  const font = new Font(glyph)
  const shapes = font.generateShapes('R', 4)

  // normalise: centre the glyph and scale it to HEIGHT
  const box = new THREE.Box2()
  const raw = shapes.map((s) => s.extractPoints(10))
  raw.forEach((r) => r.shape.forEach((p) => box.expandByPoint(p)))
  const size = box.getSize(new THREE.Vector2())
  const centre = box.getCenter(new THREE.Vector2())
  const k = HEIGHT / size.y
  const norm = (arr) => arr.map((p) => new THREE.Vector2((p.x - centre.x) * k, (p.y - centre.y) * k))

  const outlines = []
  const holes = []
  raw.forEach((r) => {
    outlines.push(norm(r.shape))
    r.holes.forEach((h) => holes.push(norm(h)))
  })
  const inside = (x, y) => outlines.some((o) => inPoly(x, y, o)) && !holes.some((h) => inPoly(x, y, h))

  // points: resampled contours (edge) + jittered grid (interior)
  const pts = [] // {x, y, edge}
  ;[...outlines, ...holes].forEach((poly) =>
    resample(poly, cell * 0.8).forEach((p) => pts.push({ x: p.x, y: p.y, edge: true })),
  )
  const edgeCount = pts.length
  const w = size.x * k
  for (let y = -HEIGHT / 2; y <= HEIGHT / 2; y += cell) {
    for (let x = -w / 2; x <= w / 2; x += cell) {
      const px = x + (Math.random() - 0.5) * cell * 0.7
      const py = y + (Math.random() - 0.5) * cell * 0.7
      if (!inside(px, py)) continue
      let near = false
      for (let i = 0; i < edgeCount; i++) {
        if (Math.hypot(pts[i].x - px, pts[i].y - py) < cell * 0.45) {
          near = true
          break
        }
      }
      if (!near) pts.push({ x: px, y: py, edge: false })
    }
  }
  // faceted front/back heights: edges sit lower (a bevel), interior points vary like a cut gem
  pts.forEach((p) => {
    p.f = p.edge ? DEPTH / 2 - 0.09 : DEPTH / 2 + Math.random() * 0.1
    p.b = p.edge ? -DEPTH / 2 + 0.09 : -DEPTH / 2 - Math.random() * 0.1
  })

  const tri = Delaunator.from(
    pts,
    (p) => p.x,
    (p) => p.y,
  ).triangles

  const position = []
  const center = []
  const rand = []
  const maxR = Math.hypot(w / 2, HEIGHT / 2)
  let shards = 0

  for (let i = 0; i < tri.length; i += 3) {
    let a = pts[tri[i]]
    let b = pts[tri[i + 1]]
    let c = pts[tri[i + 2]]
    const cx = (a.x + b.x + c.x) / 3
    const cy = (a.y + b.y + c.y) / 3
    if (!inside(cx, cy)) continue
    const area = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)
    if (Math.abs(area) < 1e-6) continue
    if (area < 0) [b, c] = [c, b] // force counter-clockwise

    const F = (p) => [p.x, p.y, p.f]
    const B = (p) => [p.x, p.y, p.b]
    const v = []
    v.push(F(a), F(b), F(c)) // front
    v.push(B(a), B(c), B(b)) // back
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      v.push(F(p), B(p), B(q), F(p), B(q), F(q)) // side wall
    }
    // delay: the break travels outward from the middle, with some noise
    const delay = Math.min(1, (Math.hypot(cx, cy) / maxR) * 0.65 + Math.random() * 0.35)
    const r = [Math.random(), Math.random(), Math.random(), delay]
    for (const p of v) {
      position.push(...p)
      center.push(cx, cy, 0)
      rand.push(...r)
    }
    shards++
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geo.setAttribute('aCenter', new THREE.Float32BufferAttribute(center, 3))
  geo.setAttribute('aRand', new THREE.Float32BufferAttribute(rand, 4))
  geo.computeVertexNormals()

  const uniforms = { uProgress: { value: 0 }, uTime: { value: 0 } }

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.2,
    iridescence: 1,
    iridescenceIOR: 1.9,
    iridescenceThicknessRange: [180, 620],
    envMapIntensity: 1.25,
    flatShading: true,
    side: THREE.DoubleSide,
  })

  material.onBeforeCompile = (sh) => {
    sh.uniforms.uProgress = uniforms.uProgress
    sh.uniforms.uTime = uniforms.uTime
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        attribute vec3 aCenter;
        attribute vec4 aRand;
        uniform float uProgress;
        uniform float uTime;
        mat3 rotAxis(vec3 a, float t) {
          float s = sin(t), c = cos(t), o = 1.0 - c;
          return mat3(
            o*a.x*a.x + c,     o*a.x*a.y + a.z*s, o*a.z*a.x - a.y*s,
            o*a.x*a.y - a.z*s, o*a.y*a.y + c,     o*a.y*a.z + a.x*s,
            o*a.z*a.x + a.y*s, o*a.y*a.z - a.x*s, o*a.z*a.z + c
          );
        }`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        float spread = 0.6;
        float lp = clamp(uProgress * (1.0 + spread) - aRand.w * spread, 0.0, 1.0);
        float e = lp * lp * (3.0 - 2.0 * lp);
        float extra = max(uProgress - 1.0, 0.0);

        vec3 radial = normalize(vec3(aCenter.xy, 0.0) + vec3(aRand.xy - 0.5, 0.0) * 0.9 + vec3(0.0001));
        vec3 offset = radial * (2.6 + aRand.x * 5.2);
        offset.z = -(0.8 + aRand.z * 8.0); // debris always falls behind the text, never in front
        offset *= 1.0 + extra * 0.7;
        // slow swirl of the debris ring
        offset = rotAxis(vec3(0.0, 0.0, 1.0), uTime * 0.045 * (0.4 + aRand.y) * e) * offset;

        vec3 axis = normalize(aRand.xyz - 0.5 + vec3(0.0001));
        float spin = e * (2.0 + aRand.y * 7.0) + uTime * 0.35 * (aRand.x - 0.3) * e;
        vec3 transformed = aCenter + rotAxis(axis, spin) * (position - aCenter) * mix(1.0, 0.7, e) + offset * e;
        `,
      )
  }

  const mesh = new THREE.Mesh(geo, material)
  mesh.frustumCulled = false
  return { mesh, material, uniforms, shards }
}
