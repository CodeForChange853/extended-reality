import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { StereoCamera, Vector2 } from 'three'

/**
 * Draws the scene twice, side by side, one view per eye, as a headset would show it.
 * Pointer picking is remapped so clicks work in either half.
 */
export default function StereoView() {
  const setEvents = useThree((state) => state.setEvents)
  const get = useThree((state) => state.get)
  const stereo = useMemo(() => {
    const result = new StereoCamera()
    result.aspect = 0.5
    return result
  }, [])

  useEffect(() => {
    const previous = get().events.compute
    setEvents({
      compute(event, state) {
        const half = state.size.width / 2
        const rightEye = event.offsetX >= half
        const eye = rightEye ? stereo.cameraR : stereo.cameraL
        const x = ((event.offsetX - (rightEye ? half : 0)) / half) * 2 - 1
        const y = 1 - (event.offsetY / state.size.height) * 2
        state.pointer.copy(new Vector2(x, y))
        eye.updateMatrixWorld()
        eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
        state.raycaster.setFromCamera(state.pointer, eye)
      },
    })
    return () => {
      setEvents({ compute: previous })
      const { gl, size } = get()
      gl.setScissorTest(false)
      gl.setViewport(0, 0, size.width, size.height)
    }
  }, [get, setEvents, stereo])

  // A priority above 0 takes over rendering from react-three-fiber
  useFrame(({ gl, scene, camera, size }) => {
    camera.updateMatrixWorld()
    stereo.update(camera)
    const half = size.width / 2
    gl.setScissorTest(true)
    ;[stereo.cameraL, stereo.cameraR].forEach((eye, index) => {
      gl.setScissor(index * half, 0, half, size.height)
      gl.setViewport(index * half, 0, half, size.height)
      gl.render(scene, eye)
    })
    gl.setScissorTest(false)
    gl.setViewport(0, 0, size.width, size.height)
  }, 1)

  return null
}
