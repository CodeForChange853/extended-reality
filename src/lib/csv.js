// Spreadsheet programs run text that starts with these as a formula
const FORMULA_START = /^[=+\-@\t\r]/

export function escapeCell(value) {
  if (value == null) return ''
  let text = String(value)
  if (typeof value === 'string' && FORMULA_START.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** columns: [[header, (row) => value]] */
export function toCsv(columns, rows) {
  const lines = [
    columns.map(([header]) => escapeCell(header)),
    ...rows.map((row) => columns.map(([, pick]) => escapeCell(pick(row)))),
  ]
  return lines.map((cells) => cells.join(',')).join('\r\n')
}
