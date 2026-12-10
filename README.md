# Pantrip – Project 3 mobile prototype

Pantrip helps households decide what to cook with ingredients they already have. This BLG 551E Group 4 prototype includes the Project 3 redesign, with dish search, ingredient swaps, visible household dislikes, recipe steps, estimated nutrition, and simulated shopping-list sharing. The sample data and any changes are stored in the browser.

[Home](screenshots/project3/home.png) · [Recipe and nutrition](screenshots/project3/dish-detail.png) · [Sharing preview](screenshots/project3/sharing-preview.png)

- `CLAUDE.md`: screens, revisions, seed data and the four test tasks (the specification)
- `MILESTONES.md`: build plan and progress
- `DECISIONS.md`: design decisions beyond the specification, for the report

## Run locally

Requires Node.js 20.9 or later. The production build was checked with Node.js 24.

```bash
npm ci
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

- **iPhone (Safari):** open the hosted Pantrip site → tap **Share** → **Add to Home Screen** → **Add**.
- **Android (Chrome):** open the hosted Pantrip site → tap the **⋮** menu → **Add to Home screen** (or **Install app**) → **Install**.

Then always start the app from the home screen icon. Note: on an iPhone, the home-screen app keeps its own data, separate from Safari, so reset it from inside the app (see below).

## Open the facilitator page

The facilitator page is not linked anywhere in the app. Open it in either way:

- **Hidden gesture (works full screen):** on Home, tap the greeting **"Good evening" five times within about two seconds**. Nothing is shown while tapping; the facilitator page opens on the fifth tap.
- **By URL:** add `/facilitator` to the hosted Pantrip address.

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

The script `scripts/screenshots.ts` starts its own production server, uses the facilitator start states, and saves numbered 390 × 844 mobile screenshots to `screenshots/`. Set `BASE_URL` to capture a deployed copy and `SCREENSHOTS_DIR` to choose a different output folder.
