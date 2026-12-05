import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getKraftTexture, getFluteTexture, getPrintTexture } from '../../lib/textures'

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = THREE.MathUtils.lerp
const FLARE = 0.42 // how far open flaps lean outward (radians)

function useMaterials(printAspect) {
  return useMemo(() => {
    const kraft = getKraftTexture()
    const outer = new THREE.MeshStandardMaterial({ map: kraft, roughness: 0.93, metalness: 0 })
    const inner = new THREE.MeshStandardMaterial({ map: kraft, roughness: 0.96, color: '#a4876a' })
    const edge = new THREE.MeshStandardMaterial({ map: getFluteTexture(), roughness: 1 })
    const print = printAspect
      ? new THREE.MeshStandardMaterial({ map: getPrintTexture(printAspect), roughness: 0.9 })
      : outer
    const tape = new THREE.MeshStandardMaterial({
      color: '#d2a96e',
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.9,
    })
    return { outer, inner, edge, print, tape }
  }, [printAspect])
}

/** Box-geometry material order is +x, -x, +y, -y, +z, -z. */
function faceMats(m, thin, outerSign, outerMat = m.outer) {
  const idx = { x: 0, y: 2, z: 4 }[thin]
  const arr = Array(6).fill(m.edge)
  arr[outerSign > 0 ? idx : idx + 1] = outerMat
  arr[outerSign > 0 ? idx + 1 : idx] = m.inner
  return arr
}

/**
 * A Regular Slotted Container. Dimensions in world units.
 * `anim` is a ref: { close: 0..1, tape: 0..1 } read every frame (no re-renders).
 */
export default function CorrugatedBox({ L = 2, W = 1.4, H = 1.3, T = 0.045, anim, printAspect = null, ...props }) {
  const m = useMaterials(printAspect)
  const front = useRef()
  const back = useRef()
  const left = useRef()
  const right = useRef()
  const tape = useRef()

  const mats = useMemo(
    () => ({
      front: faceMats(m, 'z', 1, m.print),
      back: faceMats(m, 'z', -1),
      right: faceMats(m, 'x', 1),
      left: faceMats(m, 'x', -1),
      bottom: faceMats(m, 'y', -1),
      fFront: faceMats(m, 'z', 1),
      fBack: faceMats(m, 'z', -1),
      fRight: faceMats(m, 'x', 1),
      fLeft: faceMats(m, 'x', -1),
    }),
    [m],
  )

  const longD = W / 2 - T / 2 // long (major) flaps meet in the middle
  const shortD = Math.min(W / 2, L / 2 - T / 2) - 0.004 // minor flaps
  const shortT = T * 0.96 // avoids z-fighting with the side walls
  const tapeLen = L + 0.12
  const tapeW = Math.min(0.3, W * 0.22)

  useFrame(() => {
    const a = anim?.current ?? { close: 1, tape: 1 }
    const c = clamp01(a.close)
    const s = easeInOut(clamp01(c / 0.6)) // minor flaps fold first
    const l = easeInOut(clamp01((c - 0.4) / 0.6)) // then the major flaps
    const angShort = lerp(-FLARE, Math.PI / 2, s)
    const angLong = lerp(FLARE, -Math.PI / 2, l)
    front.current.rotation.x = angLong
    back.current.rotation.x = -angLong
    right.current.rotation.z = angShort
    left.current.rotation.z = -angShort

    const tp = easeInOut(clamp01(a.tape))
    tape.current.visible = tp > 0.002
    tape.current.scale.x = Math.max(tp, 0.002)
    tape.current.position.x = (-tapeLen / 2) * (1 - tp)
  })

  return (
    <group {...props}>
      {/* walls */}
      <mesh position={[0, 0, W / 2 - T / 2]} material={mats.front}>
        <boxGeometry args={[L, H, T]} />
      </mesh>
      <mesh position={[0, 0, -W / 2 + T / 2]} material={mats.back}>
        <boxGeometry args={[L, H, T]} />
      </mesh>
      <mesh position={[L / 2 - T / 2, 0, 0]} material={mats.right}>
        <boxGeometry args={[T, H, W - 2 * T]} />
      </mesh>
      <mesh position={[-L / 2 + T / 2, 0, 0]} material={mats.left}>
        <boxGeometry args={[T, H, W - 2 * T]} />
      </mesh>
      <mesh position={[0, -H / 2 + T / 2, 0]} material={mats.bottom}>
        <boxGeometry args={[L - 2 * T, T, W - 2 * T]} />
      </mesh>

      {/* minor flaps (hinge slightly lower so they tuck under the major flaps) */}
      <group ref={right} position={[L / 2 - T / 2, H / 2 - T / 2, 0]}>
        <mesh position={[0, shortD / 2, 0]} material={mats.fRight}>
          <boxGeometry args={[shortT, shortD, W - 2 * T - 0.004]} />
        </mesh>
      </group>
      <group ref={left} position={[-L / 2 + T / 2, H / 2 - T / 2, 0]}>
        <mesh position={[0, shortD / 2, 0]} material={mats.fLeft}>
          <boxGeometry args={[shortT, shortD, W - 2 * T - 0.004]} />
        </mesh>
      </group>

      {/* major flaps */}
      <group ref={front} position={[0, H / 2 + T / 2, W / 2 - T / 2]}>
        <mesh position={[0, longD / 2, 0]} material={mats.fFront}>
          <boxGeometry args={[L, longD, T]} />
        </mesh>
      </group>
      <group ref={back} position={[0, H / 2 + T / 2, -W / 2 + T / 2]}>
        <mesh position={[0, longD / 2, 0]} material={mats.fBack}>
          <boxGeometry args={[L, longD, T]} />
        </mesh>
      </group>

      {/* packing tape over the seam */}
      <mesh ref={tape} position={[0, H / 2 + T + 0.004, 0]} material={m.tape}>
        <boxGeometry args={[tapeLen, 0.006, tapeW]} />
      </mesh>
    </group>
  )
}
