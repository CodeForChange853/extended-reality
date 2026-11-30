import { useState } from 'react'
import Button from './Button.jsx'

/** A button that asks for a second press before acting. */
export default function ConfirmButton({
  onConfirm,
  confirmLabel = 'Confirm',
  variant = 'ghost',
  children,
  ...props
}) {
  const [armed, setArmed] = useState(false)

  return (
    <Button
      {...props}
      variant={armed ? 'danger' : variant}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (!armed) return setArmed(true)
        setArmed(false)
        onConfirm()
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  )
}
