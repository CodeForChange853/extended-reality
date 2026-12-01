import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useState } from 'react'
import { MathUtils, Vector3 } from 'three'
import Mover from './bench/Mover.jsx'
import PcBench from './bench/PcBench.jsx'
import { ToolModel } from './bench/tools.jsx'

const SCENES = { pc: PcBench }
const TARGET = new Vector3(-0.2, 1.95, 0.3)
const VIEW_DIRECTION = new Vector3(0.08, 0.34, 1).normalize()
// Half sizes of the area that must stay in view
const HALF_WIDTH = 6.5
const HALF_HEIGHT = 3.65

function BenchCamera() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)

  useLayoutEffect(() => {
    const halfTan = Math.tan(MathUtils.degToRad(camera.fov) / 2)
    const distance = Math.max(HALF_HEIGHT / halfTan, HALF_WIDTH / (halfTan * (size.width / size.height)))
    camera.position.copy(VIEW_DIRECTION).multiplyScalar(distance).add(TARGET)
    camera.lookAt(TARGET)
  }, [camera, size.width, size.height])

  return (
    <OrbitControls
      target={TARGET.toArray()}
      enablePan={false}
      enableZoom={false}
      minAzimuthAngle={-Math.PI * 0.2}
      maxAzimuthAngle={Math.PI * 0.2}
      minPolarAngle={Math.PI * 0.24}
      maxPolarAngle={Math.PI * 0.5}
    />
  )
}

/** Moves each HTML marker in `layer` over the 3D point it stands for. */
function MarkerProjector({ anchors, layer }) {
  const [point] = useState(() => new Vector3())
  useFrame(({ camera, size }) => {
    for (const anchor of anchors) {
      const marker = layer.current?.querySelector(`[data-anchor="${anchor.key}"]`)
      if (!marker) continue
      point.set(...anchor.position).project(camera)
      marker.style.transform = `translate(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px)`
      marker.style.visibility = 'visible'
    }
  })
  return null
}

/** `sceneKey` changes when a run restarts, which resets every animation. */
export default function BenchViewer({ jobId, sceneKey, anchors, layer, heldTool, pointer, ...scene }) {
  const Scene = SCENES[jobId]

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      camera={{ fov: 32, position: [1, 6, 17] }}
      role="img"
      aria-label="3D repair bench. Drag the tools and parts onto the markers."
    >
      <ambientLight intensity={1.35} />
      <directionalLight position={[5, 9, 8]} intensity={1.5} />
      <directionalLight position={[-7, 4, 2]} intensity={0.6} color="#ffb3d6" />
      <Scene key={sceneKey} pointer={pointer} {...scene} />
      {heldTool && (
        <Mover key={heldTool} pose={{ position: [0, 3, 2.3] }} held heldScale={1.15} pointer={pointer}>
          <group rotation={[0, 0, -0.5]}>
            <ToolModel id={heldTool} />
          </group>
        </Mover>
      )}
      <BenchCamera />
      <MarkerProjector anchors={anchors} layer={layer} />
    </Canvas>
  )
}
