import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed.js'
import { addSnapshot, createBackupFile, keepPhotos, parseBackup } from './backup.js'

const data = createSeed()
const day = (n) => new Date(2026, 10, n, 9)

describe('daily snapshots', () => {
  it('saves once a day and keeps the newest three', () => {
    let list = addSnapshot([], data, day(1))
    expect(addSnapshot(list, data, day(1))).toBe(list)
    for (const n of [2, 3, 4]) list = addSnapshot(list, data, day(n))
    expect(list.map((item) => item.date)).toEqual(['2026-11-04', '2026-11-03', '2026-11-02'])
  })

  it('leaves photos out, and restoring keeps the ones still stored', () => {
    const withPhoto = structuredClone(data)
    withPhoto.jobLogs[0].photo = 'data:image/jpeg;base64,AAAA'
    const [snapshot] = addSnapshot([], withPhoto, day(1))
    expect(snapshot.data.jobLogs[0].photo).toBeNull()
    expect(keepPhotos(snapshot.data, withPhoto).jobLogs[0].photo).toBe(withPhoto.jobLogs[0].photo)
  })
})

describe('backup file', () => {
  it('restores what it exported', () => {
    expect(parseBackup(createBackupFile(data))).toEqual(data)
  })

  it('rejects other or damaged files', () => {
    expect(() => parseBackup('not json')).toThrow(/JSON/)
    expect(() => parseBackup('{"data":{}}')).toThrow(/backup/)
  })

  it.each([
    ['no administrator', (copy) => (copy.users = copy.users.filter((user) => user.role !== 'admin'))],
    ['a remote photo address', (copy) => (copy.jobLogs[0].photo = 'https://example.com/x.png')],
    ['an unknown 3D model', (copy) => (copy.assets[0].visual = 'toString')],
    ['a missing list', (copy) => delete copy.events],
  ])('rejects data with %s', (_, damage) => {
    const copy = structuredClone(data)
    damage(copy)
    expect(() => parseBackup(createBackupFile(copy))).toThrow(/backup/)
  })
})
