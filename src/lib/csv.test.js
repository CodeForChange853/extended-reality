import { describe, expect, it } from 'vitest'
import { escapeCell, toCsv } from './csv.js'

describe('CSV export', () => {
  it('quotes commas, quotes and line breaks', () => {
    expect(escapeCell('Room 1, East')).toBe('"Room 1, East"')
    expect(escapeCell('say "hi"')).toBe('"say ""hi"""')
    expect(escapeCell('one\ntwo')).toBe('"one\ntwo"')
  })

  it('stops text from running as a spreadsheet formula', () => {
    for (const text of ['=1+1', '+1', '-1', '@cmd', '\t=1']) {
      expect(escapeCell(text).startsWith("'")).toBe(true)
    }
    expect(escapeCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
  })

  it('leaves numbers and empty values alone', () => {
    expect(escapeCell(-5)).toBe('-5')
    expect(escapeCell(null)).toBe('')
    expect(escapeCell(undefined)).toBe('')
  })

  it('builds a header row and data rows', () => {
    const csv = toCsv(
      [
        ['Name', (row) => row.name],
        ['Steps', (row) => row.steps],
      ],
      [{ name: 'Pump', steps: 3 }],
    )
    expect(csv).toBe('Name,Steps\r\nPump,3')
  })
})
