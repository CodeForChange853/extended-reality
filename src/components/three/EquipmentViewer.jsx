import { ContactShadows, Grid } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'
import CameraRig from './CameraRig.jsx'
import MotherboardModel from './models/MotherboardModel.jsx'
import ProjectorModel from './models/ProjectorModel.jsx'
import RouterModel from './models/RouterModel.jsx'
import { Ghost } from './primitives.jsx'

const MODELS = { motherboard: MotherboardModel, router: RouterModel, projector: ProjectorModel }

const point = new Vector3()
const toCamera = new Vector3()
const normal = new Vector3()

/** Report where each part's anchor lands on screen, every frame. */
function AnchorReporter({ parts, onProject }) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld()
    const points = {}
    for (const [id, part] of Object.entries(parts)) {
      point.fromArray(part.anchor)
      const facing = toCamera.copy(camera.position).sub(point).dot(normal.fromArray(part.normal)) > 0
      point.project(camera)
      points[id] = {
        x: ((point.x + 1) / 2) * size.width,
        y: ((1 - point.y) / 2) * size.height,
        facing,
      }
    }
    onProject(points, size)
  })
  return null
}

function Floor({ visual, height }) {
  // Shadows are baked once per model, after its meshes exist
  const [shadowKey, setShadowKey] = useState(null)
  useEffect(() => setShadowKey(visual), [visual])

  return (
    <>
      <Grid
        position={[0, height - 0.02, 0]}
        infiniteGrid
        cellSize={1}
        cellThickness={0.7}
        cellColor="#e5d8c5"
        sectionSize={4}
        sectionThickness={1}
        sectionColor="#d6c6af"
        fadeDistance={42}
        fadeStrength={2}
      />
      {shadowKey && (
        <ContactShadows
          key={`shadow-${shadowKey}`}
          position={[0, height, 0]}
          scale={16}
          far={5}
          blur={2.4}
          opacity={0.32}
          color="#4a3418"
          frames={1}
        />
      )}
    </>
  )
}

/** `ghost` (0 to 1) draws the model see-through, for laying it over a camera image. */
export default function EquipmentViewer({
  visual,
  activeId,
  onSelect,
  onProject,
  ghost = null,
  moveMode = false,
  labelColumns = true,
  autoRotate = false,
  apiRef,
}) {
  const Model = MODELS[visual] ?? MotherboardModel
  const equipment = EQUIPMENT[visual] ?? EQUIPMENT.motherboard
  const overCamera = ghost != null

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      camera={{ fov: 32, position: [6, 10, 12] }}
      aria-label={`Interactive 3D model: ${equipment.label}. Drag to rotate, scroll to zoom.`}
      role="img"
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[6, 10, 7]} intensity={1.5} />
      <directionalLight position={[-8, 4, -6]} intensity={0.6} color="#fdecdd" />

      <Ghost.Provider value={ghost}>
        {/* Sibling keys must differ, or React leaves old models in the scene */}
        <Model key={`model-${visual}`} activeId={activeId} onSelect={onSelect} />
      </Ghost.Provider>

      {!overCamera && <Floor visual={visual} height={equipment.floor} />}

      <CameraRig
        visual={visual}
        focusId={activeId}
        follow={!overCamera}
        moveMode={moveMode}
        labelColumns={labelColumns}
        autoRotate={autoRotate}
        apiRef={apiRef}
      />
      <AnchorReporter parts={equipment.parts} onProject={onProject} />
    </Canvas>
  )
}
