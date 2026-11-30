import { useEffect, useState } from 'react'

/** 'checking', 'supported' or 'unsupported', based on what the browser reports. */
export function useVrSupport() {
  const [support, setSupport] = useState('checking')

  useEffect(() => {
    let active = true
    const answer = navigator.xr?.isSessionSupported('immersive-vr') ?? Promise.resolve(false)
    answer
      .catch(() => false)
      .then((supported) => active && setSupport(supported ? 'supported' : 'unsupported'))
    return () => {
      active = false
    }
  }, [])

  return support
}
