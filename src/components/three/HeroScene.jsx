import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from '../../lib/gsap'
import { useInView } from '../../lib/useInView'
import CorrugatedBox from './CorrugatedBox'

const { damp, clamp } = THREE.MathUtils
const c01 = (v) => clamp(v, 0, 1)
const BOX = { L: 2.2, W: 1.5, H: 1.45, T: 0.05 }

function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    document.fonts?.ready.then(() => setReady(true))
  }, [])
  return ready
}

function Rig({ progressRef, ready }) {
  const outer = useRef()
  const drop = useRef()
  const anim = useRef({ close: 0, tape: 0 })
  const mouse = useRef({ x: 0, y: 0 })
  const fonts = useFontsReady()
  const { size } = useThree()
  const mobile = size.width < 768

  useEffect(() => {
    const on = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [])

  // drop-in entrance once the preloader clears
  useEffect(() => {
    if (!ready) return
    const tl = gsap.timeline()
    tl.fromTo(drop.current.position, { y: 6 }, { y: 0, duration: 1.5, ease: 'bounce.out' })
    tl.fromTo(drop.current.rotation, { z: 0.5, y: -1.2 }, { z: 0, y: 0, duration: 1.6, ease: 'expo.out' }, 0)
    return () => tl.kill()
  }, [ready])

  useFrame((state, dt) => {
    const p = progressRef.current
    const t = state.clock.elapsedTime
    // scroll story: close flaps → tape → ship off-screen
    anim.current.close = c01((p - 0.06) / 0.38) + (p < 0.06 ? Math.sin(t * 1.6) * 0.03 + 0.03 : 0)
    anim.current.tape = c01((p - 0.48) / 0.18)
    const ship = Math.pow(c01((p - 0.78) / 0.2), 2)
    const center = c01((p - 0.25) / 0.3)

    const g = outer.current
    const baseX = mobile ? 0 : lerp(1.45, 0.9, center)
    g.position.x = damp(g.position.x, baseX + ship * 9, 9, dt)
    g.position.y = damp(g.position.y, (mobile ? 0.55 : 0.05) + Math.sin(t * 1.1) * 0.05, 9, dt)
    g.rotation.x = damp(g.rotation.x, 0.4 + mouse.current.y * 0.12 + center * 0.12, 9, dt)
    g.rotation.y = damp(g.rotation.y, -0.7 + mouse.current.x * 0.3 + p * Math.PI * 0.85 - ship * 0.5, 9, dt)
    g.rotation.z = damp(g.rotation.z, -ship * 0.2, 9, dt)
  })

  return (
    <group ref={outer} position={[1.45, 0, 0]} scale={mobile ? 0.72 : 1}>
      <group ref={drop} position={[0, 6, 0]}>
        <CorrugatedBox {...BOX} anim={anim} printAspect={fonts ? BOX.L / BOX.H : null} />
      </group>
    </group>
  )
}

const lerp = THREE.MathUtils.lerp

export default function HeroScene({ progressRef, ready }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 1.1, 7.2], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={2.6}
          color="#fff0d8"
        />
        <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#ffb877" />
        <pointLight position={[-2, -1, 3]} intensity={6} color="#ff9a3c" distance={8} />
        <Rig progressRef={progressRef} ready={ready} />
        <ContactShadows position={[0, -1.15, 0]} opacity={0.55} scale={14} blur={2.8} far={4} resolution={256} color="#000" />
      </Canvas>
    </div>
  )
}
