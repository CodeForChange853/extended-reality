import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import AnnotationLayer from '../components/AnnotationLayer.jsx'
import CameraSource from '../components/CameraSource.jsx'
import EquipmentStage from '../components/EquipmentStage.jsx'
import OfflineBadge from '../components/OfflineBadge.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Field, { INPUT } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import { APPROVE_PRESET, CALL_PRESETS } from '../data/callPresets.js'
import { useCamera } from '../hooks/useCamera.js'
import { formatClock } from '../lib/format.js'
import { useConnection } from '../lib/offline.js'
import { logEvent } from '../lib/records.js'
import { updateData, useData } from '../lib/store.js'

const CONNECT_MS = 1600
const CAMERA_NOTES = {
  starting: 'Waiting for camera permission · showing sample',
  error: 'Camera unavailable · showing sample',
}
const PEN_COLORS = [
  { value: '#ef3b2d', name: 'Red' },
  { value: '#00c2e0', name: 'Cyan' },
  { value: '#ffd21f', name: 'Yellow' },
]

function useCallClock(startedAt, running) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!running) return undefined
    const tick = () => setSeconds((Date.now() - startedAt) / 1000)
    tick()
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [startedAt, running])

  return seconds
}

const initials = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')

/** Picture-in-picture tile for the person on the other end. */
function PeerTile({ person, title }) {
  return (
    <div className="surface flex items-center gap-3 !rounded-2xl p-2.5 pr-4">
      <div className="relative grid size-14 shrink-0 place-items-center rounded-xl bg-linear-to-b from-accent-top to-accent-bottom font-cond text-xl font-bold text-white">
        {initials(person.name)}
        <span className="absolute -right-1 -bottom-1 size-4 rounded-full border-2 border-card bg-success" />
      </div>
      <div>
        <p className="font-cond text-sm font-bold tracking-wide text-success uppercase">{title}</p>
        <p className="text-sm font-semibold text-strong">{person.name}</p>
        <div className="mt-1 flex h-3 items-end gap-0.5" aria-hidden="true">
          {[0, 180, 90, 270, 140, 40].map((delay) => (
            <span
              key={delay}
              className="h-full w-1 animate-pulse rounded-sm bg-success"
              style={{ animationDelay: `-${delay * 5}ms`, height: `${40 + (delay % 61)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ExpertCall() {
  const { user } = useOutletContext()
  const { assets, users } = useData()
  const { offline } = useConnection()
  const [assetId, setAssetId] = useState(
    () => (assets.find((asset) => asset.visual === 'motherboard') ?? assets[0])?.id,
  )
  const [source, setSource] = useState('camera')
  // 'idle' | 'connecting' | 'live' | 'ended'
  const [phase, setPhase] = useState('idle')
  const [startedAt, setStartedAt] = useState(0)
  const [log, setLog] = useState([])
  const [markIds, setMarkIds] = useState([])
  const [focusId, setFocusId] = useState(null)
  const [verified, setVerified] = useState(false)
  const [strokes, setStrokes] = useState([])
  const [drawing, setDrawing] = useState(false)
  const [pen, setPen] = useState(PEN_COLORS[0].value)
  const layer = useRef(null)
  const picker = useRef(null)

  const inCall = phase === 'connecting' || phase === 'live'
  const live = phase === 'live'
  const camera = useCamera(inCall && source === 'camera')
  const seconds = useCallClock(startedAt, live)
  const asset = assets.find((item) => item.id === assetId) ?? assets[0]
  const presets = CALL_PRESETS[asset?.visual] ?? []
  const marks = presets.filter((preset) => markIds.includes(preset.id))
  const peerRole = user.role === 'supervisor' ? 'technician' : 'supervisor'
  const peer = users.find((item) => item.role === peerRole) ?? { name: 'Remote expert' }
  const peerLabel = peerRole === 'supervisor' ? 'Supervisor' : 'Technician'
  const lastMessage = log.findLast((entry) => entry.from === 'Supervisor')

  const addLog = (from, message) =>
    setLog((entries) => [...entries, { id: entries.length, from, message, at: new Date() }])

  const clearAnnotations = () => {
    setMarkIds([])
    setStrokes([])
    setFocusId(null)
  }

  const startCall = () => {
    clearAnnotations()
    setVerified(false)
    setLog([])
    setPhase('connecting')
  }

  useEffect(() => {
    if (phase !== 'connecting' || offline) return undefined
    const timer = setTimeout(() => {
      setStartedAt(Date.now())
      setPhase('live')
      addLog('System', `${peerLabel} connected (simulated).`)
      try {
        updateData((data) => logEvent(data, 'call_started', user.id))
      } catch (error) {
        console.warn(error.message)
      }
    }, CONNECT_MS)
    return () => clearTimeout(timer)
  }, [phase, offline])

  const endCall = () => {
    setDrawing(false)
    addLog('System', `Call ended after ${formatClock(seconds)}.`)
    setPhase('ended')
  }

  const applyPreset = (preset) => {
    setVerified(false)
    setMarkIds((ids) => (ids.includes(preset.id) ? ids : [...ids, preset.id]))
    setFocusId(preset.partId)
    addLog('Supervisor', preset.message)
  }

  const approve = () => {
    clearAnnotations()
    setDrawing(false)
    setVerified(true)
    addLog('Supervisor', APPROVE_PRESET.message)
  }

  const changeEquipment = (id) => {
    clearAnnotations()
    setVerified(false)
    setAssetId(id)
  }

  if (!asset) {
    return (
      <Card title="No equipment" className="h-full">
        <p>An administrator needs to add equipment first.</p>
      </Card>
    )
  }

  const controlsDisabled = !live || offline

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <EquipmentStage
        key={asset.id}
        className="min-h-[34rem] max-lg:!aspect-auto lg:min-h-0"
        visual={asset.visual}
        activeId={focusId}
        stream={camera.stream}
        defaultLabels={false}
        defaultGhost={0.3}
        layerRef={layer}
        pickRef={picker}
        layer={
          <AnnotationLayer
            ref={layer}
            pickRef={picker}
            marks={marks}
            strokes={strokes}
            drawing={drawing && !controlsDisabled}
            color={pen}
            onStroke={(stroke) => {
              setVerified(false)
              setStrokes((all) => [...all, stroke])
            }}
          />
        }
      >
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="surface !rounded-full px-3 py-1 font-cond text-sm font-bold tracking-wide text-accent-deep uppercase">
              Simulated session
            </p>
            {live && (
              <p role="timer" className="surface flex items-center gap-2 !rounded-full px-3 py-1 font-mono text-sm text-strong">
                <span className="size-2.5 animate-pulse rounded-full bg-danger" />
                {formatClock(seconds)}
              </p>
            )}
            {inCall && CAMERA_NOTES[camera.status] && (
              <p className="surface !rounded-full px-3 py-1 text-[13px] font-semibold text-strong">
                {CAMERA_NOTES[camera.status]}
              </p>
            )}
          </div>
          {live && !offline && <PeerTile person={peer} title={`${peerLabel} connected`} />}
        </div>

        {verified && live && !offline && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p
              data-testid="verified-stamp"
              className="flex -rotate-12 items-center gap-3 rounded-2xl border-[6px] border-double border-success bg-card/90 px-7 py-4 font-cond text-3xl font-bold tracking-wider text-success uppercase shadow-lift"
            >
              <Icon name="check" className="size-10" strokeWidth={4} />
              Supervisor verified
            </p>
          </div>
        )}

        {live && !offline && lastMessage && (
          <div className="pointer-events-none absolute top-14 left-3 max-w-64 xl:max-w-72">
            <p key={lastMessage.id} role="status" className="surface !border-2 !border-accent px-3 py-2 text-sm text-strong">
              <strong className="font-cond tracking-wide uppercase">Supervisor: </strong>
              {lastMessage.message}
            </p>
          </div>
        )}

        {(!live || offline) && (
          <div className="absolute inset-0 grid place-items-center bg-bg/70 p-4">
            <div className="panel w-full max-w-sm p-2">
              <div className="surface space-y-3 p-5 text-center">
                {offline ? (
                  <>
                    <Icon name="alert" className="mx-auto size-10 text-danger" />
                    <h2 className="text-xl">Needs connection</h2>
                    <p>A live call cannot run offline. Repair guides and manuals still work.</p>
                    {inCall && (
                      <Button variant="ghost" onClick={endCall}>
                        End call
                      </Button>
                    )}
                  </>
                ) : phase === 'connecting' ? (
                  <>
                    <Icon name="headset" className="mx-auto size-10 animate-bounce text-accent" />
                    <h2 className="text-xl">Connecting to {peerLabel.toLowerCase()}…</h2>
                    <Button variant="ghost" onClick={() => setPhase('idle')}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Icon name="headset" className="mx-auto size-10 text-accent" />
                    <h2 className="text-xl">{phase === 'ended' ? 'Call ended' : 'Remote expert call'}</h2>
                    <p>
                      {phase === 'ended'
                        ? `Duration ${formatClock(seconds)}.`
                        : `Demo call with ${peer.name}. No video or audio is sent.`}
                    </p>
                    <Button className="w-full" onClick={startCall}>
                      {phase === 'ended' ? 'Call again' : 'Start expert call'}
                    </Button>
                    {phase === 'ended' && user.role === 'technician' && (
                      <Link to="/task-log" className="block font-semibold text-accent-deep underline underline-offset-4">
                        Log this job
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </EquipmentStage>

      <Card title="Supervisor console" bodyClassName="space-y-4 overflow-auto">
        <Field label="Equipment on the call">
          <select value={asset.id} onChange={(e) => changeEquipment(e.target.value)} className={INPUT}>
            {assets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.tag})
              </option>
            ))}
          </select>
        </Field>

        <CameraSource source={source} camera={camera} onChange={setSource} />

        <section aria-label="Supervisor presets" className="space-y-2">
          <h3 className="text-base">Demo presets</h3>
          {presets.map((preset, index) => (
            <button
              key={preset.id}
              type="button"
              disabled={controlsDisabled}
              aria-pressed={markIds.includes(preset.id)}
              onClick={() => applyPreset(preset)}
              className="surface flex w-full items-center gap-3 p-3 text-left transition enabled:hover:-translate-y-0.5 enabled:hover:shadow-lift disabled:opacity-45"
            >
              <span
                className={`size-6 shrink-0 border-4 ${preset.shape === 'circle' ? 'rounded-full' : 'rounded-sm'}`}
                style={{ borderColor: preset.color }}
              />
              <span className="font-cond text-[15px] font-bold tracking-wide text-strong uppercase">
                {index + 1}. {preset.title}
              </span>
            </button>
          ))}
          <Button variant="success" className="w-full" disabled={controlsDisabled} onClick={approve}>
            3. {APPROVE_PRESET.title}
          </Button>
        </section>

        <section aria-label="Drawing" className="space-y-2">
          <h3 className="text-base">Draw on screen</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={drawing ? 'primary' : 'ghost'}
              aria-pressed={drawing}
              disabled={controlsDisabled}
              onClick={() => setDrawing((value) => !value)}
            >
              {drawing ? 'Drawing on' : 'Draw'}
            </Button>
            {PEN_COLORS.map((color) => (
              <button
                key={color.value}
                type="button"
                title={`${color.name} pen`}
                aria-label={`${color.name} pen`}
                aria-pressed={pen === color.value}
                onClick={() => setPen(color.value)}
                className={`size-8 rounded-full border-[3px] ${pen === color.value ? 'border-strong' : 'border-card shadow-card'}`}
                style={{ background: color.value }}
              />
            ))}
            <Button variant="ghost" disabled={!strokes.length && !markIds.length} onClick={clearAnnotations}>
              Clear
            </Button>
          </div>
          <p className="text-[13px] text-muted">
            {drawing ? 'Drag on the view to draw. Turn drawing off to rotate.' : 'Drawings stay on the same spot when the view moves.'}
          </p>
        </section>

        {live && (
          <Button variant="danger" className="w-full" onClick={endCall}>
            End call
          </Button>
        )}

        <section aria-label="Call log">
          <h3 className="mb-1 text-base">Call log</h3>
          <ol className="space-y-1.5 rounded-xl bg-bg-deep p-3 font-mono text-xs text-strong">
            {log.map((entry) => (
              <li key={entry.id}>
                <span className="text-muted">{entry.at.toLocaleTimeString('en-GB')}</span>{' '}
                <strong>{entry.from}:</strong> {entry.message}
              </li>
            ))}
            {!log.length && <li className="text-muted">No call yet.</li>}
          </ol>
        </section>

        <OfflineBadge />
      </Card>
    </div>
  )
}
