import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { createXRStore, useXR, XR } from '@react-three/xr'
import { useEffect, useImperativeHandle, useLayoutEffect, useState } from 'react'
import { MathUtils, Vector3 } from 'three'
import InstructionBoard from './InstructionBoard.jsx'
import PcScene from './PcScene.jsx'
import StereoView from './StereoView.jsx'

const TARGET = new Vector3(0, 1.9, 0)
const VIEW_DIRECTION = new Vector3(0.28, 0.34, 1).normalize()
// Half sizes of the area that must stay in view
const HALF_WIDTH = 4.9
const HALF_HEIGHT = 3.8
// In a headset: shrink the bench to arm's length, with its top about 1 m high
const VR_SCALE = 0.14
const VR_POSITION = [0, 1, -0.9]

/** Frames the whole bench, and leaves room for the board in split-screen. */
function BenchCamera({ stereo }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)

  useLayoutEffect(() => {
    const halfTan = Math.tan(MathUtils.degToRad(camera.fov) / 2)
    const aspect = size.width / size.height / (stereo ? 2 : 1)
    const target = stereo ? new Vector3(0, 3, 0) : TARGET
    const height = stereo ? HALF_HEIGHT + 0.4 : HALF_HEIGHT
    const distance = Math.max(height / halfTan, HALF_WIDTH / (halfTan * aspect))
    camera.position.copy(VIEW_DIRECTION).multiplyScalar(distance).add(target)
    camera.lookAt(target)
  }, [camera, size.width, size.height, stereo])

  return (
    <OrbitControls
      target={stereo ? [0, 3, 0] : TARGET.toArray()}
      enablePan={false}
      minDistance={6}
      maxDistance={45}
      minAzimuthAngle={-Math.PI * 0.32}
      maxAzimuthAngle={Math.PI * 0.42}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.52}
    />
  )
}

function Scene({ done, wrongPart, onPick, board, stereo }) {
  const inHeadset = useXR((state) => state.session != null)
  const split = stereo && !inHeadset

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[5, 9, 8]} intensity={1.5} />
      <directionalLight position={[-7, 4, 2]} intensity={0.6} color="#ffb3d6" />

      <group scale={inHeadset ? VR_SCALE : 1} position={inHeadset ? VR_POSITION : [0, 0, 0]}>
        <PcScene done={done} wrongPart={wrongPart} onPick={onPick} />
        {(inHeadset || split) && <InstructionBoard {...board} position={[0, 5.9, -0.8]} />}
      </group>

      {!inHeadset && <BenchCamera stereo={stereo} />}
      {split && <StereoView />}
    </>
  )
}

/** apiRef.current.enterVR() starts an immersive session on a connected headset. */
export default function WorkbenchViewer({ apiRef, ...props }) {
  const [store] = useState(() =>
    createXRStore({
      // No emulated headset, no automatic session prompts, and no models from a CDN
      emulate: false,
      offerSession: false,
      controller: { model: false },
      hand: { model: false },
    }),
  )
  useImperativeHandle(apiRef, () => ({ enterVR: () => store.enterVR() }), [store])
  useEffect(
    () => () => {
      document.body.style.cursor = ''
      store.getState().session?.end()
    },
    [store],
  )

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      camera={{ fov: 32, position: [4, 7, 18] }}
      role="img"
      aria-label="3D training workbench with a PC tower. Click the part named by the current step."
    >
      <XR store={store}>
        <Scene {...props} />
      </XR>
    </Canvas>
  )
}
