# Pantrip – clickable mobile prototype

Pantrip helps people decide what to cook with what they already have at home and deal with missing ingredients. This repository is the clickable prototype for the in-person usability tests of our HCI group project (BLG 551E, Part 2). It is a prototype for testing, not a product: there is no backend, and all data is seed data stored in the browser (`localStorage`).

- `CLAUDE.md`: screens, revisions, seed data and the four test tasks (the specification)
- `MILESTONES.md`: build plan and progress
- `DECISIONS.md`: design decisions beyond the specification, for the report

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev          # development server on http://localhost:3000
```

For a production-like run (what the test phone will see):

```bash
npm run build
npm run start        # http://localhost:3000
```

Open it in a desktop browser with the device toolbar set to a phone (390 × 844), or on a phone in the same network at `http://<your-computer's-IP>:3000`.

Checks before pushing: `npm run lint` and `npm run build` must pass.

## Deploy on Vercel

1. Push the repository to GitHub.
2. On [vercel.com](https://vercel.com), choose **Add New… → Project**, import the GitHub repository and keep the detected **Next.js** settings (no environment variables needed).
3. Click **Deploy**. Every push to `main` then deploys automatically; the URL stays the same.

## Run on your own server

Build the production image and start it behind an HTTPS proxy or tunnel:

```bash
docker build -t pantrip .
docker run -d --name pantrip --restart unless-stopped -p 127.0.0.1:3000:3000 pantrip
```

The loopback binding lets a proxy on the same server reach the app without publishing its Node.js port. Use a different host port if 3000 is taken. Sharing in Pantrip is a simulation and does not send WhatsApp messages.

## Install on the test phone's home screen

Installing opens the app full screen, without the browser's address bar.

- **iPhone (Safari):** open the Vercel URL → tap **Share** → **Add to Home Screen** → **Add**.
- **Android (Chrome):** open the Vercel URL → tap the **⋮** menu → **Add to Home screen** (or **Install app**) → **Install**.

Then always start the app from the home screen icon. Note: on an iPhone, the home-screen app keeps its own data, separate from Safari, so reset it from inside the app (see below).

## Open the facilitator page

The facilitator page is not linked anywhere in the app. Open it in either way:

- **Hidden gesture (works full screen):** on Home, tap the greeting **"Good evening" five times within about two seconds**. Nothing is shown while tapping; the facilitator page opens on the fifth tap.
- **By URL:** go to `/facilitator` (e.g. `https://<your-app>.vercel.app/facilitator`).

Every button on the facilitator page returns to Home and removes the facilitator page from the back history, so a participant cannot swipe back to it.

## Facilitator routine for a session

Before the participant arrives:
1. Open the app from the home screen icon and open the facilitator page (5 taps on "Good evening").
2. Tap **Reset everything** and confirm. This restores the seed data and starts a new event log.

For each task (T1 → T4):
1. Open the facilitator page and tap **Start state for T*n***. This sets the state the task expects (pantry, household, F3 choices, swaps and shopping list; T3 adds chicken) and returns to Home. The event log is kept and gets a marker.
2. Hand the phone over, read the task card, start the stopwatch.
3. In the log, each event shows the time since the last start state (e.g. `+01:23`) to compare with the stopwatch.

After the session:
1. Open the facilitator page and tap **Copy log**. Paste it into the session notes (one line per event: time, time since start, screen, action; tab-separated, so it also pastes into a spreadsheet).
2. Tap **Reset everything** for the next participant.

**Back to the app without changes** leaves the facilitator page without touching the current state.

## Screenshots for the report

Requires Node.js 22.18 or later (the script uses Node's built-in TypeScript support).

```bash
npx playwright install chromium   # once, downloads the browser
npm run build
npm run screenshots
```

The script `scripts/screenshots.ts` starts its own production server, resets the app, uses the start states to reach each state and saves numbered images (iPhone 13 size, 390 × 844, device scale factor 2) to `screenshots/`, e.g. `18-F5-dish-detail-after-swap.png`. To capture the deployed app instead: `BASE_URL=https://<your-app>.vercel.app npm run screenshots`.
