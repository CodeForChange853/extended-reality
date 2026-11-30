import { useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { DEFAULT_STATUS } from '../components/Layout.jsx'

/** Show a page's progress in the header while that page is open. */
export function useStatus(label, value, total) {
  const { setStatus } = useOutletContext()

  useEffect(() => {
    setStatus({ label, value, total })
    return () => setStatus(DEFAULT_STATUS)
  }, [label, value, total, setStatus])
}
