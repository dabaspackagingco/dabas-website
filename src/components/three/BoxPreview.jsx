import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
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
      <Canvas dpr={[1, 1.5]} frameloop={inView ? 'always' : 'never'} camera={{ position: [3.6, 2.6, 4.6], fov: 35 }}>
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
