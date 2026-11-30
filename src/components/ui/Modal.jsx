import { useEffect, useId, useRef } from 'react'
import Button from './Button.jsx'

export default function Modal({ title, onClose, className = 'max-w-xl', children }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={`panel m-auto max-h-[90dvh] w-[calc(100%-2rem)] !bg-bg p-2 text-ink backdrop:bg-black/70 ${className}`}
    >
      <header className="flex items-center justify-between gap-3 px-3 pb-2">
        <h2 id={titleId} className="text-lg">
          {title}
        </h2>
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </header>
      <div className="surface max-h-[calc(90dvh-5rem)] overflow-auto p-4">{children}</div>
    </dialog>
  )
}
