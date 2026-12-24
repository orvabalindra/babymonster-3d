import { Center, Text3D } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, type Group, type MeshStandardMaterial, type Texture } from 'three'
import type { FontData } from '@react-three/drei'
import font from '../../assets/fonts/wordmark.typeface.json'
import { motion } from '../../app/motionStore.ts'
import type { Quality } from '../../app/useQuality.ts'
import { useSlot } from '../../app/sceneSlot.ts'
import { CAMERA_DISTANCE, CAMERA_FOV } from '../../three/camera.ts'
import { fitArrangement } from '../../three/fit.ts'
import { createChromeTexture } from '../../three/textures.ts'

const TRACKING = 0.045
const fontData = font as unknown as FontData

/** Width in font units at size 1, used to fit the word to the viewport. */
function measure(word: string) {
  const data = font as { resolution: number; glyphs: Record<string, { ha: number }> }
  return [...word].reduce((w, ch) => w + data.glyphs[ch].ha / data.resolution + TRACKING, -TRACKING)
}

interface WordProps {
  text: string
  detail: Quality['textDetail']
  y: number
  chrome?: Texture
  mirrored?: boolean
}

function Word({ text, detail, y, chrome, mirrored }: WordProps) {
  return (
    <Center position={[0, y, 0]} scale={[1, mirrored ? -1 : 1, 1]}>
      <Text3D
        font={fontData}
        size={1}
        height={0.34}
        letterSpacing={TRACKING}
        curveSegments={detail.curve}
        bevelEnabled
        bevelThickness={0.045}
        bevelSize={0.018}
        bevelSegments={detail.bevel}
      >
        {text}
        {mirrored ? (
          <meshBasicMaterial color="#6d5a8f" transparent opacity={0.04} depthWrite={false} />
        ) : (
          <>
            {/* Group 0 is the letter faces, group 1 the sides and bevels. */}
            <meshStandardMaterial
              attach="material-0"
              map={chrome}
              emissiveMap={chrome}
              emissive="#5a5668"
              color="#ffffff"
              metalness={1}
              roughness={0.24}
              envMapIntensity={1.7}
            />
            <meshStandardMaterial attach="material-1" color="#9a94ad" metalness={1} roughness={0.14} envMapIntensity={1.9} />
          </>
        )}
      </Text3D>
    </Center>
  )
}

export function Wordmark({ quality }: { quality: Quality }) {
  const group = useRef<Group>(null)
  const size = useThree((s) => s.size)
  const chrome = useMemo(() => createChromeTexture(), [])
  useEffect(() => () => chrome.dispose(), [chrome])
  const aspect = size.width / size.height
  const viewHeight = 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) * CAMERA_DISTANCE
  const viewWidth = viewHeight * aspect

  // Constrained screens: fit the word into the room the HTML layout leaves for it.
  const slot = useSlot('home')
  const fitted = slot
    ? fitArrangement(
        [
          [{ x: 0, y: 0, w: measure('BABYMONSTER'), h: 0.8 }],
          [{ x: 0, y: 0, w: measure('MONSTER'), h: 2 }],
        ],
        slot,
        size,
        1.3,
        0.98,
      )
    : null

  const stacked = fitted ? fitted.index === 1 : aspect < 0.95
  const lines = stacked ? ['BABY', 'MONSTER'] : ['BABYMONSTER']
  const widest = Math.max(...lines.map(measure))
  const scale = fitted ? fitted.scale : Math.min((viewWidth * (stacked ? 0.88 : 0.84)) / widest, stacked ? 1 : 1.3)
  const x = fitted ? fitted.x : 0
  const height = fitted ? fitted.y : viewHeight * (stacked ? 0.2 : aspect < 1.5 ? 0.12 : 0.14)

  useFrame(({ clock }) => {
    const g = group.current
    // A slow sweep of light across the faces, steered by the pointer.
    g?.traverse((child) => {
      const material = (child as unknown as { material?: MeshStandardMaterial[] }).material
      const map = Array.isArray(material) ? material[0].map : null
      if (map) map.offset.x = clock.elapsedTime * 0.025 + motion.pointerX * 0.12
    })
    if (!g) return
    const reveal = MathUtils.smootherstep(motion.intro, 0.42, 0.92)
    g.visible = reveal > 0.001
    // On scroll the word lifts away and recedes, clearing the second screen.
    g.position.set(x, height + (1 - reveal) * -0.8 + motion.scroll * 5.5, (1 - reveal) * -5 - motion.scroll * 8)
    g.rotation.x = (1 - reveal) * 0.9 - motion.pointerY * 0.07 - motion.scroll * 0.5
    g.rotation.y = motion.pointerX * 0.14 + Math.sin(clock.elapsedTime * 0.35) * 0.035
    g.scale.setScalar(scale * (0.85 + reveal * 0.15))
  })

  return (
    <group ref={group}>
      {lines.map((line, i) => (
        <Word key={line} text={line} chrome={chrome} detail={quality.textDetail} y={stacked ? (i === 0 ? 0.6 : -0.6) : 0} />
      ))}
      {!stacked && !fitted && <Word text="BABYMONSTER" detail={{ curve: 3, bevel: 1 }} y={-1.15} mirrored />}
    </group>
  )
}
