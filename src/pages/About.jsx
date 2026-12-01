import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'
import { NAV_ITEMS, ROLES } from '../nav.js'

// What each working page does. Who may open it comes from nav.js.
const FEATURES = {
  '/manuals': 'Searchable repair manuals with safety notes and tools.',
  '/ar-guide': 'Step-by-step 3D overlay on the camera view or a sample view.',
  '/expert-call': 'A supervisor points at parts and draws on the view. Simulated.',
  '/vr-training': 'Scored practice on a 3D computer, with a split-screen preview.',
  '/repair-bench': 'Drag tools and parts to repair five kinds of equipment.',
  '/task-log': 'Job timer, photo with privacy consent and job history.',
  '/dashboard': 'Task accuracy, completion time and first-visit fix rate.',
  '/reports': 'Filters, CSV export, printing, repair scores and usage counts.',
  '/assets': 'Equipment and manual editing, backup and restore.',
}

const DUTIES = {
  technician: 'Does the field work: follows guides, asks for help, practises and logs jobs.',
  supervisor: 'Supports technicians on calls and reviews their results.',
  admin: 'Manages equipment, manuals and data, and can also see the results.',
}

const LIMITS = [
  ['AR overlay', 'Lined up by hand. It does not recognise or track equipment.'],
  ['Expert call', 'Simulated. No video or audio is sent.'],
  ['Sign-in and roles', 'Run in this browser. They show access control but do not secure data.'],
  ['Records', 'Stay in this one browser. There is no server or shared database.'],
  ['Dashboard history', 'Sample data made up for the demo, not results from real users.'],
  ['VR headset', 'Not tested on physical hardware. The Repair Bench uses mouse or touch.'],
  ['3D equipment', 'Simplified models, not exact copies of any product.'],
]

const featureRows = NAV_ITEMS.filter((item) => FEATURES[item.path])

export default function About() {
  return (
    <div className="flex flex-col gap-3">
      <Card title="About this prototype">
        <p className="max-w-3xl">
          XR FieldAssist supports facilities and ICT field workers with repair guides, remote help,
          practice and job records. It runs entirely in the web browser and keeps working offline
          after the first visit.
        </p>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {Object.entries(ROLES).map(([role, label]) => (
            <li key={role} className="rounded-xl border-[1.5px] border-line p-3">
              <h3 className="text-base">{label}</h3>
              <p className="mt-1 text-sm">{DUTIES[role]}</p>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-3 xl:grid-cols-2">
        <Card title="What you can do">
          <ul className="divide-y-[1.5px] divide-line">
            {featureRows.map((item) => (
              <li key={item.path} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                <Icon name={item.icon} className="mt-0.5 size-6 shrink-0 text-accent-deep" />
                <div className="min-w-0">
                  <h3 className="text-base">{item.label}</h3>
                  <p className="text-sm">{FEATURES[item.path]}</p>
                  <p className="text-[13px] text-muted">
                    {item.roles.length === Object.keys(ROLES).length
                      ? 'All roles'
                      : item.roles.map((role) => ROLES[role]).join(', ')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="What is simulated or limited">
          <dl className="divide-y-[1.5px] divide-line">
            {LIMITS.map(([name, text]) => (
              <div key={name} className="py-2.5 first:pt-0 last:pb-0">
                <dt className="font-cond text-base font-bold tracking-wide text-strong uppercase">{name}</dt>
                <dd className="text-sm">{text}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  )
}
