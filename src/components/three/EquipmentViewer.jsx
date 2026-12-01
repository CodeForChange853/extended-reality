import { ContactShadows, Grid } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { MathUtils, Plane, Vector2, Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'
import { useTheme } from '../../lib/theme.js'
import CameraRig from './CameraRig.jsx'
import AirconModel from './models/AirconModel.jsx'
import MotherboardModel from './models/MotherboardModel.jsx'
import PrinterModel from './models/PrinterModel.jsx'
import ProjectorModel from './models/ProjectorModel.jsx'
import RouterModel from './models/RouterModel.jsx'
import { Explode, Ghost } from './primitives.jsx'

const MODELS = {
  motherboard: MotherboardModel,
  router: RouterModel,
  projector: ProjectorModel,
  printer: PrinterModel,
  aircon: AirconModel,
}

const point = new Vector3()
const toCamera = new Vector3()
const normal = new Vector3()

/** Eases the model apart or back together. */
function Exploder({ exploded, progress }) {
  useFrame((_, delta) => {
    const goal = exploded ? 1 : 0
    const next = progress.current + (goal - progress.current) * (1 - Math.exp(-delta * 6))
    progress.current = Math.abs(goal - next) < 0.001 ? goal : next
  })
  return null
}

/**
 * Report where each part's anchor lands on screen, every frame. Also passes the
 * pixels per model unit at each anchor, and a toScreen() for any model position.
 */
function AnchorReporter({ parts, progress, onProject }) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld()
    const toScreen = ([x, y, z]) => {
      point.set(x, y, z).project(camera)
      return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height }
    }
    const unitAtOne = size.height / (2 * Math.tan(MathUtils.degToRad(camera.fov) / 2))
    const points = {}
    for (const [id, part] of Object.entries(parts)) {
      // The anchor travels with its part when the model is pulled apart
      const anchor = part.anchor.map((value, i) => value + part.explode[i] * progress.current)
      point.fromArray(anchor)
      const facing = toCamera.copy(camera.position).sub(point).dot(normal.fromArray(part.normal)) > 0
      const scale = unitAtOne / camera.position.distanceTo(point)
      points[id] = { ...toScreen(anchor), facing, scale }
    }
    onProject(points, size, toScreen)
  })
  return null
}

/**
 * pickRef.current(x, y, level) returns a model position under a screen point. Without
 * `level` it is the surface there. With `level`, or over empty space, it lies on the
 * plane facing the camera through `level` (or through the model's centre).
 */
function Picker({ pickRef, model }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const raycaster = useThree((state) => state.raycaster)

  useImperativeHandle(pickRef, () => (x, y, level) => {
    const pointer = new Vector2((x / size.width) * 2 - 1, 1 - (y / size.height) * 2)
    raycaster.setFromCamera(pointer, camera)
    if (!level) {
      const hit = raycaster.intersectObject(model.current, true)[0]
      if (hit) return hit.point.toArray()
    }
    const plane = new Plane().setFromNormalAndCoplanarPoint(
      camera.getWorldDirection(new Vector3()),
      new Vector3(...(level ?? [0, 0, 0])),
    )
    return raycaster.ray.intersectPlane(plane, new Vector3())?.toArray() ?? null
  })
  return null
}

// WebGL cannot read the CSS colour tokens, so the floor keeps its own per theme
const FLOORS = {
  dark: { cell: '#43283f', section: '#8a2f62', shadow: 0.55 },
  light: { cell: '#eed8e2', section: '#e0b4c8', shadow: 0.32 },
}

function Floor({ visual, height }) {
  const theme = useTheme()
  const floor = FLOORS[theme]
  // Shadows are baked once per model and theme, after the model's meshes exist
  const [shadowKey, setShadowKey] = useState(null)
  useEffect(() => setShadowKey(`${visual}-${theme}`), [visual, theme])

  return (
    <>
      <Grid
        position={[0, height - 0.02, 0]}
        infiniteGrid
        cellSize={1}
        cellThickness={0.7}
        cellColor={floor.cell}
        sectionSize={4}
        sectionThickness={1}
        sectionColor={floor.section}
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
          opacity={floor.shadow}
          color="#000000"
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
  pickRef,
  exploded = false,
}) {
  const model = useRef(null)
  const progress = useRef(0)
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
      <directionalLight position={[-8, 4, -6]} intensity={0.6} color="#ffb3d6" />

      <Exploder exploded={exploded} progress={progress} />
      <group ref={model}>
        <Explode.Provider value={progress}>
          <Ghost.Provider value={ghost}>
            {/* Sibling keys must differ, or React leaves old models in the scene */}
            <Model key={`model-${visual}`} activeId={activeId} onSelect={onSelect} />
          </Ghost.Provider>
        </Explode.Provider>
      </group>

      {!overCamera && <Floor visual={visual} height={equipment.floor} />}

      <CameraRig
        visual={visual}
        focusId={activeId}
        follow={!overCamera}
        moveMode={moveMode}
        labelColumns={labelColumns}
        autoRotate={autoRotate}
        apiRef={apiRef}
        // Room for the pieces that move outwards
        spread={exploded ? 1.3 : 1}
      />
      <AnchorReporter parts={equipment.parts} progress={progress} onProject={onProject} />
      <Picker pickRef={pickRef} model={model} />
    </Canvas>
  )
}
