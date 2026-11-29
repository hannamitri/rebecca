import * as THREE from 'three'

const PW = 2.16
const PH = 2.88
const RADIUS = 8
const STEP = 0.36 // radians between panels on the arc

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)

// Project panels on a curved arc. They are born inside the R and fly out to their places.
export function createWork(scene, camera, sources, { fade = 'dark' } = {}) {
  const group = new THREE.Group()
  scene.add(group)
  const geo = new THREE.PlaneGeometry(PW, PH)
  const loader = new THREE.TextureLoader()

  const panels = sources.map((src, i) => {
    const tex = typeof src === 'string' ? loader.load(src) : new THREE.CanvasTexture(src)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      toneMapped: false,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.userData.index = i
    mesh.visible = false
    group.add(mesh)
    return {
      mesh,
      mat,
      hover: 0,
      seed: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(5),
    }
  })

  const raycaster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  let hovered = -1

  function update({ vis, t, pointer, canHover }) {
    const n = panels.length
    const active = t * (n - 1)
    const aspect = camera.aspect
    const fit = clamp(aspect / 1.25, 0.64, 1)
    group.scale.setScalar(fit * 0.86)
    group.position.y = 0.4
    group.visible = vis > 0.002

    hovered = -1
    if (group.visible && canHover && vis > 0.9) {
      ndc.set(pointer.x, -pointer.y)
      raycaster.setFromCamera(ndc, camera)
      const hit = raycaster.intersectObjects(group.children, false)[0]
      if (hit) hovered = hit.object.userData.index
    }

    panels.forEach((p, i) => {
      const m = p.mesh
      m.visible = group.visible
      if (!m.visible) return
      const theta = (i - active) * STEP
      const local = ease(clamp(vis * 1.6 - i * 0.1))
      const tx = Math.sin(theta) * RADIUS
      const tz = (Math.cos(theta) - 1) * RADIUS

      p.hover += ((hovered === i ? 1 : 0) - p.hover) * 0.12
      const inv = 1 - local
      m.position.set(tx * local, 0, tz * local - inv * 1.5 + p.hover * 0.35)
      m.rotation.set(
        p.seed.x * inv + pointer.y * -0.12 * p.hover,
        theta * local + p.seed.y * inv + pointer.x * 0.16 * p.hover,
        p.seed.z * inv * 0.5,
      )
      m.scale.setScalar(Math.max(0.0001, local) * (1 + p.hover * 0.04))
      const focus = 1 - clamp(Math.abs(theta) / (STEP * 1.4))
      const b = 0.3 + 0.7 * ease(focus)
      const lit = Math.min(1, b + p.hover * 0.3)
      // on light or coloured backgrounds, side panels only dim a little
      p.mat.color.setScalar(fade === 'soft' ? 0.62 + 0.38 * lit : lit)
    })
    return hovered
  }

  // tap / click picking, independent of hover (used on touch screens)
  function pick(x, y) {
    if (!group.visible) return -1
    ndc.set(x, -y)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects(group.children, false)[0]
    return hit ? hit.object.userData.index : -1
  }

  return { group, update, pick, count: panels.length }
}
