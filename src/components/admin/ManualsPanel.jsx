import { useState } from 'react'
import { EQUIPMENT } from '../../data/equipment.js'
import { deleteManual, newId, saveManual } from '../../lib/records.js'
import { updateData, useData } from '../../lib/store.js'
import Button from '../ui/Button.jsx'
import ConfirmButton from '../ui/ConfirmButton.jsx'
import Field, { INPUT } from '../ui/Field.jsx'
import Modal from '../ui/Modal.jsx'

const blankStep = () => ({ id: newId('s'), partId: '', title: '', instruction: '' })

function ManualForm({ initial, onClose }) {
  const { assets } = useData()
  const [form, setForm] = useState(() => ({
    ...initial,
    tools: initial.tools.join(', '),
  }))
  const [error, setError] = useState('')
  const asset = assets.find((item) => item.id === form.assetId)
  const parts = Object.entries(EQUIPMENT[asset?.visual]?.parts ?? {})

  const bind = (name) => ({
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    className: INPUT,
  })
  const setSteps = (steps) => setForm({ ...form, steps })
  const bindStep = (index, name) => ({
    value: form.steps[index][name] ?? '',
    onChange: (event) =>
      setSteps(form.steps.map((step, i) => (i === index ? { ...step, [name]: event.target.value } : step))),
    className: INPUT,
  })

  const submit = (event) => {
    event.preventDefault()
    try {
      updateData((data) => saveManual(data, form))
      onClose()
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <Modal title={initial.id ? 'Edit manual' : 'Add manual'} onClose={onClose} className="max-w-2xl">
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title">
            <input required maxLength="80" {...bind('title')} />
          </Field>
          <Field label="Equipment">
            <select required {...bind('assetId')}>
              <option value="">Choose equipment…</option>
              {assets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.tag})
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Summary">
          <textarea rows="2" maxLength="300" {...bind('summary')} />
        </Field>
        <Field label="Safety note">
          <textarea rows="2" maxLength="300" {...bind('safety')} />
        </Field>
        <Field label="Tools" hint="Separate tools with commas.">
          <input maxLength="300" {...bind('tools')} />
        </Field>

        <h3 className="pt-1 text-base">Steps</h3>
        {form.steps.map((step, index) => (
          <fieldset key={step.id} className="space-y-2 rounded-xl border-[1.5px] border-line p-3">
            <legend className="px-1 font-cond text-sm font-semibold text-strong uppercase">
              Step {index + 1}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Title">
                <input required maxLength="80" {...bindStep(index, 'title')} />
              </Field>
              <Field label="Highlighted part">
                <select {...bindStep(index, 'partId')}>
                  <option value="">No highlight</option>
                  {parts.map(([id, part]) => (
                    <option key={id} value={id}>
                      {part.title}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Instruction">
              <textarea required rows="2" maxLength="500" {...bindStep(index, 'instruction')} />
            </Field>
            {form.steps.length > 1 && (
              <ConfirmButton confirmLabel="Remove?" onConfirm={() => setSteps(form.steps.filter((_, i) => i !== index))}>
                Remove step
              </ConfirmButton>
            )}
          </fieldset>
        ))}
        <Button variant="ghost" onClick={() => setSteps([...form.steps, blankStep()])}>
          Add step
        </Button>

        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
        <Button type="submit" className="w-full">
          Save manual
        </Button>
      </form>
    </Modal>
  )
}

export default function ManualsPanel() {
  const { manuals, assets } = useData()
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const add = () =>
    setEditing({ assetId: '', title: '', summary: '', safety: '', tools: [], steps: [blankStep()] })

  const remove = (id) => {
    try {
      setError('')
      updateData((data) => deleteManual(data, id))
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
        <Button onClick={add}>Add manual</Button>
      </div>
      <ul className="space-y-2">
        {manuals.map((manual) => (
          <li key={manual.id} className="surface flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-56 flex-1">
              <p className="font-cond text-base font-bold tracking-wide text-strong uppercase">{manual.title}</p>
              <p className="text-sm">
                {assets.find((asset) => asset.id === manual.assetId)?.name ?? 'Unassigned'} ·{' '}
                {manual.steps.length} steps
              </p>
            </div>
            <Button variant="ghost" onClick={() => setEditing(manual)}>
              Edit
            </Button>
            <ConfirmButton confirmLabel="Delete?" onConfirm={() => remove(manual.id)}>
              Delete
            </ConfirmButton>
          </li>
        ))}
      </ul>
      {editing && <ManualForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
