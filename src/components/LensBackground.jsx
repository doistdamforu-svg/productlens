import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Interactive 3D magnifying lens — a LANDING-PAGE-ONLY brand moment.
//
// Deliberately absent from the /app workspace: that surface is a data
// instrument, and a moving 3D scene behind dense analytics competes with
// the numbers for attention. The lens sells the product; the workspace
// does the work.
//
// - the lens rides a spiral orbit around centre while spinning on its axis,
//   banking into the direction of travel like something caught in a gust
// - flicking the cursor throws extra momentum into both spin and orbit
// - the wind is simulated, not faked: streak ribbons are advected through a
//   turbulent flow field (ambient gust cycles + cursor-stirred gusts) and the
//   field deflects around the lens, so streaks visibly bend past the glass.
//   Each ribbon tapers in width and alpha at both ends (custom shader).
// - dispersive refractive glass + ACES filmic tone mapping, theme-aware
// Rendered on a fixed, pointer-events-none canvas at z-index -1 so the
// glassmorphic cards blur it via backdrop-filter.

const COLORS = {
  light: { ring: 0x2a78d6, handle: 0x1c5cab, glassTint: 0xf2f7ff, wind: 0x7d95b5, windOpacity: 0.55, intensity: 1.0 },
  dark: { ring: 0x3987e5, handle: 0x5598e7, glassTint: 0xdce9fb, wind: 0x93accb, windOpacity: 0.45, intensity: 0.7 },
}

const TRAIL_N = 42 // history points per streak ribbon
const X_BOUND = 11
const Y_BOUND = 5

export default function LensBackground() {
  const canvasRef = useRef(null)
  // read the route from the hash directly — keeps this lazy component
  // fully outside the router so navigation can never suspend on it
  const [inApp, setInApp] = useState(() => window.location.hash.startsWith('#/app'))

  useEffect(() => {
    const onHash = () => setInApp(window.location.hash.startsWith('#/app'))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (inApp) return // workspace runs without the 3D scene entirely
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 50)
    camera.position.set(0, 0, 9)

    // ---- magnifying lens ----
    const lens = new THREE.Group()

    const ringMat = new THREE.MeshStandardMaterial({ metalness: 0.95, roughness: 0.16, envMapIntensity: 1.5 })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 32, 140), ringMat)
    lens.add(ring)

    const bezelMat = new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.35 })
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.045, 24, 120), bezelMat)
    bezel.position.z = 0.055
    lens.add(bezel)

    const glassMat = new THREE.MeshPhysicalMaterial({
      transmission: 1,
      thickness: 1.6,
      roughness: 0.02,
      ior: 1.52,
      dispersion: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      specularIntensity: 1.3,
      envMapIntensity: 1.2,
      transparent: true,
    })
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.48, 64, 48), glassMat)
    glass.scale.set(1, 1, 0.3)
    lens.add(glass)

    const handleMat = new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3 })
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.9, 24), handleMat)
    const dir = new THREE.Vector3(0.7071, -0.7071, 0)
    handle.position.copy(dir.clone().multiplyScalar(1.68 + 0.92))
    handle.rotation.z = -Math.PI * 0.75
    lens.add(handle)

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), handleMat)
    cap.position.copy(dir.clone().multiplyScalar(1.68 + 1.88))
    lens.add(cap)

    scene.add(lens)

    // ---- wind: ribbon streaks advected through a turbulent flow field ----
    const windColor = new THREE.Color()
    let windOpacityBase = 0.5

    const makeStreakMaterial = () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color(0x7d95b5) },
          uOpacity: { value: 0.4 },
          uFade: { value: 0 }, // lifecycle fade in/out
        },
        vertexShader: /* glsl */ `
          attribute float aT;
          varying float vT;
          void main() {
            vT = aT;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uFade;
          varying float vT;
          void main() {
            // taper alpha at both ends of the ribbon; head slightly brighter
            float a = pow(sin(3.14159 * vT), 1.3) * (0.55 + 0.45 * vT);
            gl_FragColor = vec4(uColor, a * uOpacity * uFade);
          }
        `,
      })

    const STREAKS = window.innerWidth < 700 ? 8 : 15
    const streaks = []
    for (let i = 0; i < STREAKS; i++) {
      const geo = new THREE.BufferGeometry()
      const positions = new Float32Array(TRAIL_N * 2 * 3)
      const aT = new Float32Array(TRAIL_N * 2)
      const index = []
      for (let p = 0; p < TRAIL_N; p++) {
        const t = p / (TRAIL_N - 1)
        aT[p * 2] = t
        aT[p * 2 + 1] = t
        if (p < TRAIL_N - 1) {
          const a = p * 2
          index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
        }
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1))
      geo.setIndex(index)
      const mat = makeStreakMaterial()
      const mesh = new THREE.Mesh(geo, mat)
      mesh.frustumCulled = false
      scene.add(mesh)
      streaks.push({
        mesh,
        mat,
        trail: [], // Vector2 history, head first
        head: new THREE.Vector2(),
        z: -2.8 + Math.random() * 1.7,
        speedMul: 0.75 + Math.random() * 0.7,
        width: 0.05 + Math.random() * 0.075,
        opacity: 0.5 + Math.random() * 0.5,
        age: 0,
        maxAge: 5 + Math.random() * 6,
        seed: Math.random() * 100,
      })
    }

    const spawnStreak = (s, randomX = false) => {
      s.head.set(randomX ? -X_BOUND + Math.random() * 2 * X_BOUND : -X_BOUND - Math.random() * 2, (Math.random() - 0.5) * 2 * Y_BOUND)
      s.trail = [s.head.clone()]
      s.age = 0
      s.maxAge = 5 + Math.random() * 6
      s.speedMul = 0.75 + Math.random() * 0.7
    }
    streaks.forEach((s) => spawnStreak(s, true)) // initial fill scattered across screen

    // turbulent flow field: layered sines ≈ curl noise + deflection around the lens
    const flow = (p, t, out) => {
      const gustCycle = 1 + 0.45 * Math.sin(t * 0.13) + 0.25 * Math.sin(t * 0.047 + 2.1)
      out.set(
        2.1 * gustCycle + 0.7 * Math.sin(p.y * 0.55 + t * 0.9) + 0.45 * Math.sin(p.y * 1.7 - t * 1.6 + p.x * 0.2),
        0.55 * Math.sin(p.x * 0.45 + t * 0.7) * Math.cos(p.y * 0.5 + t * 0.31) + 0.3 * Math.sin(p.x * 1.3 + t * 1.1)
      )
      // the lens is an obstacle: air squeezes around it (outward + tangential slip)
      const rx = p.x - lens.position.x
      const ry = p.y - lens.position.y
      const d = Math.hypot(rx, ry)
      const R0 = 2.7
      if (d < R0 && d > 0.05) {
        const s = (R0 - d) / R0
        const inv = 1 / d
        out.x += (rx * inv * 1.9 + -ry * inv * 1.3) * s
        out.y += (ry * inv * 1.9 + rx * inv * 1.3) * s
      }
      return out
    }

    const rebuildRibbon = (s) => {
      const pos = s.mesh.geometry.attributes.position.array
      const n = s.trail.length
      for (let i = 0; i < TRAIL_N; i++) {
        const j = Math.min(i, n - 1)
        const p = s.trail[j]
        // direction from neighbours for the ribbon's perpendicular
        const pPrev = s.trail[Math.min(j + 1, n - 1)]
        const pNext = s.trail[Math.max(j - 1, 0)]
        let dx = pNext.x - pPrev.x
        let dy = pNext.y - pPrev.y
        const len = Math.hypot(dx, dy) || 1
        dx /= len
        dy /= len
        const tAlong = 1 - i / (TRAIL_N - 1) // head = 1
        const halfW = s.width * Math.sin(Math.PI * tAlong) ** 0.7 + 0.004
        const o = i * 6
        pos[o] = p.x - dy * halfW
        pos[o + 1] = p.y + dx * halfW
        pos[o + 2] = s.z
        pos[o + 3] = p.x + dy * halfW
        pos[o + 4] = p.y - dx * halfW
        pos[o + 5] = s.z
      }
      s.mesh.geometry.attributes.position.needsUpdate = true
    }

    scene.add(new THREE.HemisphereLight(0xffffff, 0x444455, 0.65))
    const key = new THREE.DirectionalLight(0xffffff, 1.25)
    key.position.set(3, 4, 5)
    scene.add(key)

    // ---- theming ----
    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === 'dark'
      const c = COLORS[dark ? 'dark' : 'light']
      ringMat.color.setHex(c.ring)
      bezelMat.color.setHex(c.handle)
      handleMat.color.setHex(c.handle)
      glassMat.color.setHex(c.glassTint)
      key.intensity = 1.25 * c.intensity
      windColor.setHex(c.wind)
      windOpacityBase = c.windOpacity
      streaks.forEach((s) => s.mat.uniforms.uColor.value.copy(windColor))
    }
    applyTheme()
    const mo = new MutationObserver(applyTheme)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    // ---- interaction ----
    let px = 0
    let py = 0
    let pulse = 0
    let spin = 0.6
    let orbitBoost = 0
    let gust = 0
    let bank = 0
    let lastMove = 0
    let lastX = 0
    let lastY = 0

    const onMove = (e) => {
      const now = performance.now()
      const dtm = Math.min(100, now - lastMove) || 16
      const vx = (e.clientX - lastX) / dtm
      const vy = (e.clientY - lastY) / dtm
      lastX = e.clientX
      lastY = e.clientY
      lastMove = now

      px = e.clientX / window.innerWidth - 0.5
      py = -(e.clientY / window.innerHeight - 0.5)

      const v = Math.hypot(vx, vy)
      spin += vx * 3
      spin = THREE.MathUtils.clamp(spin, -11, 11)
      orbitBoost = Math.min(2.5, orbitBoost + v * 0.9)
      gust = Math.min(3.5, gust + v * 1.2)
    }
    const onDown = () => {
      pulse = 1
      orbitBoost = Math.min(3, orbitBoost + 0.8)
      gust = Math.min(4, gust + 1.2)
    }
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    let raf
    let orbitAngle = 0
    const prevPos = new THREE.Vector3()
    const flowV = new THREE.Vector2()
    const clock = new THREE.Clock()

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) return
      const dt = Math.min(0.05, clock.getDelta())
      const t = clock.getElapsedTime()

      // momentum decay — air friction
      spin += (0.6 * Math.sign(spin || 1) - spin) * (1 - Math.pow(0.55, dt))
      orbitBoost *= Math.pow(0.45, dt)
      gust *= Math.pow(0.45, dt)

      // spiral orbit: radius breathes while the angle advances → corkscrew path
      orbitAngle += (0.45 + orbitBoost + Math.abs(spin) * 0.06) * dt
      const R = 1.0 + Math.sin(t * 0.21) * 0.75
      const targetX = Math.cos(orbitAngle) * R + px * 0.9
      const targetY = Math.sin(orbitAngle) * R * 0.55 + py * 0.6
      const targetZ = Math.sin(orbitAngle * 0.5 + 1.2) * 0.7

      prevPos.copy(lens.position)
      lens.position.x += (targetX - lens.position.x) * (1 - Math.pow(0.02, dt))
      lens.position.y += (targetY - lens.position.y) * (1 - Math.pow(0.02, dt))
      lens.position.z += (targetZ - lens.position.z) * (1 - Math.pow(0.02, dt))

      lens.rotation.y += spin * dt
      const lvx = (lens.position.x - prevPos.x) / Math.max(dt, 1e-4)
      const lvy = (lens.position.y - prevPos.y) / Math.max(dt, 1e-4)
      bank += (THREE.MathUtils.clamp(-lvx * 0.22, -0.6, 0.6) - bank) * (1 - Math.pow(0.03, dt))
      lens.rotation.z = bank
      lens.rotation.x += (THREE.MathUtils.clamp(lvy * 0.16, -0.45, 0.45) - lens.rotation.x) * (1 - Math.pow(0.03, dt))

      pulse *= Math.pow(0.02, dt)
      lens.scale.setScalar(1 + pulse * 0.09)

      // advect the wind streaks through the flow field
      const windSpeed = (1 + gust * 0.9 + Math.abs(spin) * 0.08) * 1.15
      for (const s of streaks) {
        s.age += dt
        flow(s.head, t + s.seed, flowV)
        s.head.x += flowV.x * s.speedMul * windSpeed * dt
        s.head.y += flowV.y * s.speedMul * windSpeed * dt
        s.trail.unshift(s.head.clone())
        if (s.trail.length > TRAIL_N) s.trail.pop()

        if (s.head.x > X_BOUND || Math.abs(s.head.y) > Y_BOUND + 1 || s.age > s.maxAge) {
          spawnStreak(s)
        }

        // lifecycle fade: in over 0.7s, out over the last 1.2s
        const fadeIn = Math.min(1, s.age / 0.7)
        const fadeOut = Math.min(1, Math.max(0, (s.maxAge - s.age) / 1.2))
        s.mat.uniforms.uFade.value = fadeIn * fadeOut
        s.mat.uniforms.uOpacity.value = windOpacityBase * s.opacity * (0.75 + gust * 0.25)
        rebuildRibbon(s)
      }

      renderer.render(scene, camera)
    }
    // paint one frame immediately (also compiles all shaders up front)
    streaks.forEach((s) => rebuildRibbon(s))
    renderer.render(scene, camera)
    if (!reduced) tick()

    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', onResize)
      streaks.forEach((s) => {
        s.mesh.geometry.dispose()
        s.mat.dispose()
      })
      ;[ring, bezel, glass, handle, cap].forEach((m) => m.geometry.dispose())
      ringMat.dispose()
      bezelMat.dispose()
      glassMat.dispose()
      handleMat.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [inApp])

  // entering the workspace tears the scene down and frees the GPU context
  if (inApp) return null

  return <canvas ref={canvasRef} className="lens-bg" aria-hidden="true" />
}
