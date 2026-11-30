/** Shared guards for the lazy-loaded 3D views. */
import { Component } from 'react'

export function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

export function Notice({ children }) {
  return (
    <p className="absolute inset-0 grid place-items-center px-6 text-center font-cond text-lg font-semibold tracking-wide text-muted uppercase">
      {children}
    </p>
  )
}

export class ViewerBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <Notice>The 3D view could not load. Reload the page to try again.</Notice>
    }
    return this.props.children
  }
}
