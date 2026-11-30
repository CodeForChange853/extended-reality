import { useState } from 'react'
import { EQUIPMENT, VISUALS } from '../../data/equipment.js'
import { ASSET_STATUS } from '../../data/labels.js'
import { deleteAsset, saveAsset } from '../../lib/records.js'
import { updateData, useData } from '../../lib/store.js'
import Button from '../ui/Button.jsx'
import ConfirmButton from '../ui/ConfirmButton.jsx'
import Field, { INPUT } from '../ui/Field.jsx'
import Modal from '../ui/Modal.jsx'

const BLANK = { tag: '', name: '', category: '', location: '', status: 'operational', visual: VISUALS[0] }

function AssetForm({ initial, onClose }) {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const bind = (name) => ({
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    className: INPUT,
  })

  const submit = (event) => {
    event.preventDefault()
    try {
      updateData((data) => saveAsset(data, form))
      onClose()
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <Modal title={initial.id ? 'Edit equipment' : 'Add equipment'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <Field label="Asset tag">
          <input required maxLength="30" placeholder="ICT-PC-015" {...bind('tag')} />
        </Field>
        <Field label="Name">
          <input required maxLength="80" {...bind('name')} />
        </Field>
        <Field label="Category">
          <input maxLength="40" placeholder="Computer" {...bind('category')} />
        </Field>
        <Field label="Location">
          <input required maxLength="80" {...bind('location')} />
        </Field>
        <Field label="Status">
          <select {...bind('status')}>
            {Object.entries(ASSET_STATUS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="3D model">
          <select {...bind('visual')}>
            {VISUALS.map((visual) => (
              <option key={visual} value={visual}>
                {EQUIPMENT[visual].label}
              </option>
            ))}
          </select>
        </Field>
        <p role="alert" className="text-sm text-danger sm:col-span-2">
          {error}
        </p>
        <Button type="submit" className="sm:col-span-2">
          Save equipment
        </Button>
      </form>
    </Modal>
  )
}

export default function AssetsPanel() {
  const { assets } = useData()
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const remove = (id) => {
    try {
      setError('')
      updateData((data) => deleteAsset(data, id))
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
        <Button onClick={() => setEditing(BLANK)}>Add equipment</Button>
      </div>
      <ul className="space-y-2">
        {assets.map((asset) => (
          <li key={asset.id} className="surface flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-56 flex-1">
              <p className="font-cond text-base font-bold tracking-wide text-strong uppercase">{asset.name}</p>
              <p className="text-sm">
                <span className="font-mono">{asset.tag}</span> · {asset.category} · {asset.location}
              </p>
            </div>
            <span className="rounded-full bg-bg-deep px-3 py-1 text-xs font-semibold text-strong">
              {ASSET_STATUS[asset.status] ?? asset.status}
            </span>
            <Button variant="ghost" onClick={() => setEditing(asset)}>
              Edit
            </Button>
            <ConfirmButton confirmLabel="Delete?" onConfirm={() => remove(asset.id)}>
              Delete
            </ConfirmButton>
          </li>
        ))}
      </ul>
      {editing && <AssetForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
