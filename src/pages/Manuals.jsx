import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Details from '../components/Details.jsx'
import OfflineBadge from '../components/OfflineBadge.jsx'
import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'
import { INPUT } from '../components/ui/Field.jsx'
import { EQUIPMENT } from '../data/equipment.js'
import { ASSET_STATUS } from '../data/labels.js'
import { searchManuals } from '../lib/search.js'
import { useData } from '../lib/store.js'

function ManualDetail({ manual, asset }) {
  const parts = EQUIPMENT[asset?.visual]?.parts ?? {}

  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl">{manual.title}</h2>
          <p className="mt-1 max-w-prose">{manual.summary}</p>
        </div>
        {asset && (
          <Link
            to={`/ar-guide?guide=${manual.id}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-linear-to-b from-accent-top to-accent-bottom px-4 font-cond text-[15px] font-semibold tracking-wide text-white uppercase"
          >
            <Icon name="ar" className="size-5" />
            Open AR guide
          </Link>
        )}
      </div>

      {manual.safety && (
        <p className="rounded-lg bg-danger-soft p-3 text-strong">
          <strong>Safety: </strong>
          {manual.safety}
        </p>
      )}

      <Details
        rows={[
          ['Equipment', asset ? `${asset.name} (${asset.tag})` : 'Unassigned'],
          ['Location', asset?.location ?? '—'],
          ['Status', ASSET_STATUS[asset?.status] ?? '—'],
          ['Tools', manual.tools.join(', ') || '—'],
        ]}
      />

      <div>
        <h3 className="mb-2 text-lg">Procedure</h3>
        <ol className="space-y-3">
          {manual.steps.map((step, index) => (
            <li key={step.id} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-sm text-accent-deep">
                {index + 1}
              </span>
              <div>
                <p className="font-semibold text-strong">{step.title}</p>
                <p>{step.instruction}</p>
                {parts[step.partId] && (
                  <p className="text-[13px] text-muted">Part: {parts[step.partId].title}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

export default function Manuals() {
  const { manuals, assets } = useData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')

  const matches = searchManuals(manuals, assets, query)
  const selected = matches.find((item) => item.id === params.get('manual')) ?? matches[0]
  const assetOf = (manual) => assets.find((asset) => asset.id === manual.assetId)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[360px_minmax(0,1fr)]">
      <Card title="Repair manuals" bodyClassName="flex flex-col gap-3 overflow-auto">
        <input
          type="search"
          aria-label="Search manuals"
          placeholder="Search title, equipment, tag or step…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={INPUT}
        />
        <ul className="space-y-2">
          {matches.map((manual) => {
            const active = manual.id === selected?.id
            return (
              <li key={manual.id}>
                <button
                  type="button"
                  aria-current={active}
                  onClick={() => setParams({ manual: manual.id }, { replace: true })}
                  className={`surface flex w-full items-center gap-3 p-3 text-left ${
                    active ? '!border-2 !border-accent' : 'hover:border-line-strong'
                  }`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-bg-deep text-strong">
                    <Icon name={manual.icon} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-cond text-base leading-tight font-bold tracking-wide text-strong uppercase">
                      {manual.title}
                    </span>
                    <span className="block truncate text-sm text-muted">
                      {assetOf(manual)?.name ?? 'Unassigned'} · {manual.steps.length} steps
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
          {!matches.length && <li className="text-muted">No manual matches “{query}”.</li>}
        </ul>
        <div className="mt-auto">
          <OfflineBadge />
        </div>
      </Card>

      <Card bodyClassName="overflow-auto">
        {selected ? (
          <ManualDetail manual={selected} asset={assetOf(selected)} />
        ) : (
          <p className="text-muted">Select a manual to read it.</p>
        )}
      </Card>
    </div>
  )
}
