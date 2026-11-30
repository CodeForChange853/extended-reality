import { useEffect, useState } from 'react'

const MESSAGES = {
  NotAllowedError: 'Camera permission was denied. Allow it in the address bar, then retry.',
  NotFoundError: 'No camera was found on this device.',
  NotReadableError: 'The camera is in use by another app.',
}

const UNSUPPORTED = 'This browser cannot use the camera here. A secure (https) address is required.'

const IDLE = { status: 'idle', stream: null, error: '' }

const stopTracks = (stream) => stream?.getTracks().forEach((track) => track.stop())

/**
 * Open the camera while `enabled`, and release it when disabled or unmounted.
 * status: 'idle' | 'starting' | 'live' | 'error'
 */
export function useCamera(enabled) {
  const [camera, setCamera] = useState(IDLE)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) {
      setCamera(IDLE)
      return undefined
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera({ status: 'error', stream: null, error: UNSUPPORTED })
      return undefined
    }

    let released = false
    let stream = null
    setCamera({ status: 'starting', stream: null, error: '' })

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      .then((result) => {
        // Permission can arrive after the page has moved on
        if (released) return stopTracks(result)
        stream = result
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          if (!released) setCamera({ status: 'error', stream: null, error: 'The camera stopped.' })
        })
        setCamera({ status: 'live', stream, error: '' })
      })
      .catch((error) => {
        if (released) return
        const message = MESSAGES[error.name] ?? 'The camera could not be started.'
        setCamera({ status: 'error', stream: null, error: message })
      })

    return () => {
      released = true
      stopTracks(stream)
    }
  }, [enabled, attempt])

  return { ...camera, retry: () => setAttempt((value) => value + 1) }
}
