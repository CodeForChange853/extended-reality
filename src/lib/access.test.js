import { describe, expect, it } from 'vitest'
import { canAccess, destinationFor, navFor } from '../nav.js'

const paths = (role) => navFor(role).map((item) => item.path)

describe('role access', () => {
  it('gives technicians field tools only', () => {
    expect(paths('technician')).toEqual([
      '/',
      '/manuals',
      '/ar-guide',
      '/expert-call',
      '/vr-training',
      '/repair-bench',
      '/task-log',
    ])
  })

  it('gives supervisors oversight without asset editing', () => {
    expect(canAccess('supervisor', '/dashboard')).toBe(true)
    expect(canAccess('supervisor', '/reports')).toBe(true)
    expect(canAccess('supervisor', '/expert-call')).toBe(true)
    expect(canAccess('supervisor', '/assets')).toBe(false)
  })

  it('gives admins management pages but no expert call', () => {
    expect(canAccess('admin', '/assets')).toBe(true)
    expect(canAccess('admin', '/dashboard')).toBe(true)
    expect(canAccess('admin', '/expert-call')).toBe(false)
  })

  it('starts each role on its own page', () => {
    for (const requested of [undefined, null, '/']) {
      expect(destinationFor('technician', requested)).toBe('/')
      expect(destinationFor('supervisor', requested)).toBe('/dashboard')
      expect(destinationFor('admin', requested)).toBe('/assets')
    }
  })

  it('returns to a requested page only when the role may open it', () => {
    expect(destinationFor('supervisor', '/reports')).toBe('/reports')
    expect(destinationFor('technician', '/reports')).toBe('/')
    expect(destinationFor('supervisor', '/assets')).toBe('/dashboard')
  })

  it('lets every role read About without listing it in the side menu', () => {
    for (const role of ['technician', 'supervisor', 'admin']) {
      expect(canAccess(role, '/about')).toBe(true)
      expect(paths(role)).not.toContain('/about')
    }
  })

  it('denies unknown roles and paths', () => {
    expect(canAccess('visitor', '/')).toBe(false)
    expect(canAccess('admin', '/nowhere')).toBe(false)
    expect(canAccess('admin', undefined)).toBe(false)
  })
})
