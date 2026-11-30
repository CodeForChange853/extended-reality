/** rows: [[term, value]] */
export default function Details({ rows }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="font-semibold text-strong">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
