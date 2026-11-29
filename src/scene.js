import * as THREE from 'three'

// A small studio of coloured light panels. Baked into an environment map,
// it is what the chrome R reflects.
function makeEnvScene() {
  const env = new THREE.Scene()
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(40, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x1c1714, side: THREE.BackSide }),
    ),
  )
  const panel = (hex, power, pos, w, h) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    env.add(m)
  }
  panel('#fff4e6', 8, [0, 14, 4], 26, 12) // warm white key from above
  panel('#ff7a3d', 4, [-14, 2, 6], 14, 20) // amber left
  panel('#ff2f7d', 3.5, [13, -3, -6], 14, 18) // magenta right/back
  panel('#2f5bff', 3.5, [4, -13, 5], 24, 12) // blue from below
  panel('#3df0c8', 2.5, [-8, 6, -12], 8, 12) // teal accent behind
  panel('#ffffff', 7, [9, 6, 12], 5, 14)
  panel('#ffd9b0', 3, [-3, -2, 16], 18, 10) // soft fill from the camera side // thin white strip
  return env
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,150,90,.55)')
  g.addColorStop(0.35, 'rgba(255,70,110,.18)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export function createScene(canvas, { mobile }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.set(0, 0, 9)

  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(makeEnvScene(), 0.03).texture
  pmrem.dispose()

  // soft halo behind the R
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    new THREE.MeshBasicMaterial({
      map: glowTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.3,
      toneMapped: false,
    }),
  )
  glow.position.z = -2.5
  scene.add(glow)

  // dust, for depth
  const n = mobile ? 220 : 480
  const dustPos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 3
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xefe9df, size: 0.03, transparent: true, opacity: 0.45, depthWrite: false }),
  )
  scene.add(dust)

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  return { renderer, scene, camera, glow, dust }
}
