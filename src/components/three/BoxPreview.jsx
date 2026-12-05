import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, OrbitControls } from '@react-three/drei'
import { gsap } from '../../lib/gsap'
import { useInView } from '../../lib/useInView'
import CorrugatedBox from './CorrugatedBox'

const PLY_T = { 3: 0.035, 5: 0.06, 7: 0.085 }

function useTweened(target) {
  const [v, setV] = useState(target)
  const obj = useRef({ ...target })
  const key = Object.values(target).join('|')
  useEffect(() => {
    const tw = gsap.to(obj.current, { ...target, duration: 0.7, ease: 'power3.out', onUpdate: () => setV({ ...obj.current }) })
    return () => tw.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return v
}

const CAM = [3.6, 2.6, 4.6]
const CAM_DIST = Math.hypot(...CAM)

/**
 * Keep the whole box in frame on any screen: work out how far the camera must be
 * to fit a sphere around the box (plus open flaps and size tags), and glide there.
 * Never comes closer than the original desktop framing.
 */
function FitCamera({ L, W, H, open }) {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / s.size.height)
  const top = H - 0.9 + (open ? W / 2 : 0) // box sits on y = -0.9; open flaps stand up W/2
  const R = Math.hypot(L / 2 + 0.35, W / 2 + 0.35, Math.max(0.9, top) + 0.15)
  const halfV = THREE.MathUtils.degToRad(camera.fov / 2)
  const halfH = Math.atan(Math.tan(halfV) * aspect)
  const target = Math.max(CAM_DIST, R / Math.sin(Math.min(halfV, halfH)))
  useFrame((_, dt) => {
    const d = camera.position.length()
    if (Math.abs(d - target) > 0.001) camera.position.setLength(THREE.MathUtils.damp(d, target, 4, dt))
  })
  return null
}

function Tag({ children }) {
  return (
    <span className="whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[12px] uppercase tracking-[0.1em] text-kraft-light backdrop-blur">
      {children}
    </span>
  )
}

export default function BoxPreview({ dims, ply, open }) {
  const [ref, inView] = useInView()
  const anim = useRef({ close: 1, tape: 1 })
  const max = Math.max(dims.L, dims.W, dims.H)
  const s = 2.6 / max
  const view = useTweened({ L: dims.L * s, W: dims.W * s, H: dims.H * s, T: PLY_T[ply] })

  useEffect(() => {
    const a = anim.current
    const tl = gsap.timeline()
    if (open) tl.to(a, { tape: 0, duration: 0.4, ease: 'power2.in' }).to(a, { close: 0, duration: 1.1, ease: 'power3.inOut' })
    else tl.to(a, { close: 1, duration: 1.1, ease: 'power3.inOut' }).to(a, { tape: 1, duration: 0.6, ease: 'power2.out' })
    return () => tl.kill()
  }, [open])

  return (
    <div ref={ref} className="absolute inset-0" data-cursor="Drag">
      <Canvas dpr={[1, 1.5]} frameloop={inView ? 'always' : 'never'} camera={{ position: CAM, fov: 35 }}>
        <FitCamera L={view.L} W={view.W} H={view.H} open={open} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 7, 4]} intensity={2.4} color="#fff0d8" />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#ffb877" />
        <group position={[0, view.H / 2 - 0.9, 0]}>
          <CorrugatedBox L={view.L} W={view.W} H={view.H} T={view.T} anim={anim} />
          <Html position={[0, -view.H / 2 - 0.02, view.W / 2 + 0.25]} center>
            <Tag>L {dims.L} mm</Tag>
          </Html>
          <Html position={[view.L / 2 + 0.25, -view.H / 2 - 0.02, 0]} center>
            <Tag>W {dims.W} mm</Tag>
          </Html>
          <Html position={[-view.L / 2 - 0.3, 0, view.W / 2]} center>
            <Tag>H {dims.H} mm</Tag>
          </Html>
        </group>
        <ContactShadows position={[0, -0.9, 0]} opacity={0.5} scale={8} blur={2.4} far={3} resolution={256} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} minPolarAngle={0.3} maxPolarAngle={1.45} />
      </Canvas>
    </div>
  )
}
