# XR FieldAssist

AR/VR field support prototype for facilities and ICT field workers.

The prototype is frontend only. Data stays in the browser.

## Front page

Signed-out visitors to the main address see an opening screen that states the problem, then
a front page with a 3D computer board that comes apart as they scroll, how the system works
on site, links straight into each Repair Bench job and one-click buttons for each account.
The opening shows once per tab; the logo at the top replays it. Adding `?no3d` to the address shows the
page without the 3D view, and visitors who ask their system for reduced motion get a page
without scroll animation.

## Features

| Page | What it does | Technician | Supervisor | Admin |
|---|---|:-:|:-:|:-:|
| Home | Rotatable 3D equipment with part labels and repair steps | yes | yes | yes |
| Manuals | Searchable repair manuals | yes | yes | yes |
| AR Guide | Step-by-step overlay on the camera or a 3D sample | yes | yes | yes |
| Expert Call | Simulated supervisor call with on-screen markers and drawing | yes | yes | no |
| VR Lab | Scored practice on a 3D PC, with split-screen and WebXR entry | yes | yes | yes |
| Repair Bench | Drag tools and parts to repair five kinds of equipment in 3D, with sound and a star score | yes | yes | yes |
| Task Log | Job timer, photo with privacy consent, job history | own jobs | all jobs | all jobs |
| Dashboard | Task accuracy, completion time, first-visit fix rate | no | yes | yes |
| Reports | Filters, CSV export, printing, repair scores, usage counts | no | yes | yes |
| Assets | Equipment and manual editing, backup and restore | no | no | yes |

After signing in, a technician starts on Home, a supervisor on the Dashboard and an
administrator on Assets. The information button in the header opens **About**, which lists
what is simulated. Dashboard and Reports are marked while they include the made-up demo
history, and the CSV export flags those rows.

The app also keeps working on weak Wi-Fi: after the first visit, the built version is
cached for offline use. It can be installed to a phone's home screen.

The sun or moon button, in the header and on the sign-in page, switches between the dark
theme (the default) and a light one. The browser remembers the choice.

The 3D equipment views have an exploded-view button that pulls the parts apart. Sound
effects are generated in the browser, so they work offline; the speaker button in the
header mutes them.

## Run it

Requires Node 22.12 or newer.

```bash
npm install
npm run dev
```

## Demo accounts

Use the one-click buttons on the front page or the sign-in page, or sign in with
`technician@fieldassist.demo`, `supervisor@fieldassist.demo` or `admin@fieldassist.demo`
and the password `demo1234`.

An administrator can restore the starting data with the reset button beside their name.

## Test, build and preview

```bash
npm test
npm run build
npm run preview
```

Offline caching works only in the built version (`npm run preview` or a deployment),
not in `npm run dev`.

## Deploy to Vercel

Import the repository at [vercel.com/new](https://vercel.com/new) and keep the detected
Vite settings. [vercel.json](vercel.json) sends every path to the app, so refreshing a
page such as `/reports` works.

## VR headsets

**Enter VR** turns on when the browser reports headset support. This needs an HTTPS
address (or `localhost`) and a WebXR browser, such as the one in a Meta Quest. Without a
headset, **Split-screen VR** previews the two-eye view on screen.

Headset use has not been tested on physical hardware.

## Prototype limits

- The AR overlay is lined up by hand. It does not recognize or track equipment.
- The expert call is simulated. No video or audio is sent.
- Sign-in and roles run in the browser. They show access control but do not secure data.
- Records and backups stay in one browser. There is no server or shared database.

## Project layout

| Folder | Contents |
|---|---|
| `src/pages` | One component per page |
| `src/components` | Shared interface parts; `three` holds the 3D scenes |
| `src/data` | Starting data, equipment parts, call presets, training steps, repair jobs |
| `src/lib` | Storage, sign-in, job records, figures, CSV, backup, offline status, theme, sound |
| `src/hooks` | Camera, status card, VR support |
