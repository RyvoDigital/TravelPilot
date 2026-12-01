# TravelPilot demo app

The demo for TravelPilot, a travel companion for a group of friends. Final project for "Technology with Impact" (Decoding AI, IE University).

It is a functional interface only. There is no backend, no AI call, no API key and no network request at runtime. Everything is local and deterministic, so it behaves the same every time.

> Demo with sample data. Prices and hours are not live.

## Run it

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

- On a **wide window** you get the iPhone frame with the presenter rails on either side.
- On a **phone-sized window** (or an installed app) you get just the app, full screen.

To force one or the other, add `?frame=1` or `?frame=0` to the address. Add `?ios=1` to imitate an installed iPhone in a phone-sized window: it draws a white status bar and applies the iPhone's top and bottom insets, which is how the full-screen layout was checked.

### Build for presenting

```bash
npm run build
npm run preview
```

`npm run preview` serves the built app on http://localhost:4173 and prints a Network address too. Use the built version on stage: it includes the service worker, so once it has loaded it keeps working with no internet.

### Other commands

| Command | What it does |
|---|---|
| `npm run check:data` | Checks that the planner reproduces every number in the written deliverables |
| `npm run icons` | Regenerates the app icons |

Screenshots of every screen at phone and laptop size are in `screenshots/`. They were taken with `scripts/shoot.mjs`, a small tool that drives the dev server in headless Chrome.

## Put it on an iPhone home screen

The iPhone needs to load the app once over **HTTPS** to install it properly (a service worker does not run on a plain `http://192.168...` address). Use the live version (see below):

1. Open https://travelpilot-gamma.vercel.app in **Safari** on the iPhone.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open TravelPilot from the home screen. It fills the whole screen: photos and sky run behind the clock and battery.
4. Open it once while online and wait a few seconds. After that it works in airplane mode.

If you installed an earlier version, remove it from the home screen and add it again. iOS keeps the status bar style from the moment the app was added.

On the phone there is no frame and no rail. The four demo events are behind the small **Demo** button at the top right of each main screen.

For a quick look without deploying, run `npm run preview`, put the phone on the same Wi-Fi and open the Network address in Safari. It will look right, but it will not work offline.

## Presenter shortcuts

| Key | Action |
|---|---|
| `Right arrow` | Next step of the story |
| `Left arrow` | Previous step |
| `1` | Rain forecast |
| `2` | Museum closed |
| `3` | Flight lands late |
| `R` | Reset day |
| `Esc` | Close a stop or a sheet |

Pressing `1`, `2` or `3` from any screen jumps to the Today screen and plays the replan. The same four controls are buttons on the right rail. The seven steps on the left rail are clickable.

Go full screen in the browser before presenting (`Ctrl + Cmd + F` in Chrome on a Mac) so the phone is as large as it can be.

## A three-minute demo script

Times are a guide. Everything in quotes is something you can say.

**0:00 Welcome.** Let the screen land. "Not a trip planner. A travel companion for the whole group." Press **Plan a trip together**.

**0:15 Listen.** Tap **Speak**. The screen dips to the dark surface, the orb listens and the sentence types itself. "Three ways in: type, speak, or add a reel you saved." It moves on by itself.

**0:35 Clarify.** "It tells you what it understood. It did the maths on the budget. And it asks only for what is missing: dates and nights. In our real test it refused to invent a destination." Tap the first date, then **That is right**.

**0:55 The group.** "Three friends, three different trips. Ana wants culture, Ben wants food, Carla wants a party." Press **Find a fair plan**.

**1:05 Find and solve.** Let it run (about six seconds). "This part is not AI. Tools fetch places, hours and prices. A solver compares every possible day and lifts the least happy friend first."

**1:15 The plan.** "The least happy friend scores 16." Tap **Nearest stop**: "A normal route tool walks less, but Ben drops to 13." Tap **Only Ana**: "Ana's best day, and Ben pays for it." Tap **Group**. Drag the sheet up to show the timeline, tap a stop to show the detail, close it.

**1:50 Approve.** Press **Send**. The plan lands in the group chat. Tap **Yes, this works**. Ben and Carla vote. "People decide. The app never does."

**2:10 Book.** Press **Book the trip**. "EUR 853 each, under the EUR 1,200 budget. You book on the provider's page. We never touch a payment."

**2:25 Adapt.** Press `1`. "It is Saturday and rain is coming." Watch the notification, the sky, the route and the timeline. "Rooftop out, Sagrada Familia in. 45 against 37.2 if they had kept the sunny plan." Press **Accept the new plan**.

**2:45 The rule.** Click **How TravelPilot decides** on the right rail. "AI chooses the words. Code and data choose the facts. People make the final decision."

**2:55 Close** on the Trip Pass tab if you want the business model on screen: free to plan, EUR 9 per trip, EUR 39 per year.

If you have spare time, press `R`, then `2` (museum closed, walking doubles to 8.4 km) or `3` (late flight, same five stops in a new order).

## Live version

The app is deployed on Vercel at **https://travelpilot-gamma.vercel.app** (project `travelpilot`, team "Ryvo Digital's projects").

The Vercel project is connected to the GitHub repository, so every push to `main` builds and publishes a new production version. To deploy by hand instead:

```bash
vercel deploy --prod
```

`.vercelignore` keeps `references/`, `screenshots/` and `PROMPT.md` out of manual uploads.

## How it is built

- Vite, React, TypeScript, Tailwind CSS, and `motion` for animation.
- `vite-plugin-pwa` for the manifest, icons and offline cache.
- `src/data` holds all the sample data in typed files. `src/data/planner.ts` is the fact layer: pure functions that schedule a day and score it. Every number on screen comes from there.
- `src/map` is a hand-drawn vector map of central Barcelona. No map tiles and no map API.
- Fonts are bundled: Cabinet Grotesk (Indian Type Foundry, free licence in `src/assets/fonts`) and Onest (SIL Open Font License).
- Photos are bundled and credited in `CREDITS.md`.
- The values that were not in the written deliverables are listed in `SAMPLE_DATA_NOTES.md`.
- `references/` holds the private design references and is not part of the app.
