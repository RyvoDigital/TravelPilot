# TravelPilot: build the demo app

You are building the demo app for **TravelPilot**, my group's final project for the course "Technology with Impact" (Decoding AI, Prof. Pablo Sanguinetti, IE University). We present it live. It must look and feel like a real, finished, beautiful iPhone app. Treat visual quality and motion as the main deliverable.

Read this whole file before doing anything. Then follow the steps in order.

---

## 1. What TravelPilot is

TravelPilot is a travel companion for a group of friends, before and during the trip. It is not just a trip planner.

1. The user describes the trip in plain text, by voice, or from a saved reel or screenshot, plus each friend's taste.
2. A language model understands the request and asks only about missing facts.
3. Live data tools find places, opening hours and prices.
4. A solver (code, not AI) picks the stops and their order so the **least happy friend does as well as possible**, while respecting opening hours and budget. Fairness first, then the group total.
5. The model explains why this plan was chosen. The group votes. A person books.
6. If something changes (rain, a museum closed, a late flight, someone skips a stop), the day is replanned automatically and the app shows what changed.

**The rule the whole product stands on:** AI chooses the words. Code and data choose the facts. People make the final decision. This rule must be visible in the interface (see section 8).

Business model: free to plan. Commission on booked hotels and flights. "Trip Pass" at EUR 9 per trip or EUR 39 per year for group votes and live replanning.

---

## 2. Scope

- **Functional UI only. No backend, no real AI calls, no API keys, no network requests at runtime.** Everything is mocked, local and deterministic, so the demo can never fail on stage.
- Interactions must feel real: typing a request, the model "thinking", tools "being called", the plan appearing, pressing an event and watching the day replan with an explanation.
- It must work with no internet once loaded (bundle fonts, photos and data locally).
- English UI.

---

## 3. How it will be shown (this drives the layout)

Two ways, same codebase:

1. **On a laptop connected to a big screen.** When the viewport is wide, show the app inside a realistic iPhone frame (about 393 x 852 points, Dynamic Island, rounded corners), centred on a calm backdrop. Beside the phone, show a slim **presenter rail**:
   - Demo controls: **Rain forecast**, **Museum closed**, **Flight lands late**, **Reset day**.
   - A "who does what" legend: AI model, Code and data, Human decision.
   - The seven pipeline steps (Listen, Clarify, Find, Solve, Explain, Approve, Adapt) with the current one lit.
   - Keyboard shortcuts for presenting: `1` rain, `2` museum closed, `3` flight late, `R` reset, left and right arrows to step through the story.
2. **On a real iPhone, installed to the home screen.** When the viewport is phone-sized or the app runs standalone, show no frame and no rail: just the app, full screen, respecting safe areas. The demo events are reachable from a small discreet "Demo" control inside the app.

Make it an installable PWA (manifest, icons, service worker, offline cache) so "Add to Home Screen" gives a full-screen app with no browser bar.

---

## 4. Step 0: get the visual references, then study them

I scored 42 reference images and clips from 0 to 10. Below are the ones I scored 7 or higher. **Download them first, then look at every single one before you design anything.** They are the visual brief.

Run this from the project root:

```bash
mkdir -p references/screens references/motion
D="https://cdn.dribbble.com/userupload"
P="https://i.pinimg.com/736x"
R="?resize=1600x1200&vertical=center"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36"
still() { curl -fsSL -A "$UA" "$D/$2$R" -o "$1" || curl -fsSL -A "$UA" "$D/$2" -o "$1" || echo "FAILED: $1"; }
raw()   { curl -fsSL -A "$UA" "$2" -o "$1" || echo "FAILED: $1"; }

# Screens
still references/screens/S04_score10_ai-travel-onboarding.jpg        49002945/file/51594f8c52143d4bc14c87d174bffa6d.jpg
still references/screens/S01_score9_destination-discovery.png        48780856/file/still-1988c423fa6a1ae9ed58ffc2126a109b.png
still references/screens/S03_score9_travel-ui-exploration.png        47630894/file/0f736ddcd817a10c776145fdd2fef114.png
still references/screens/S10_score8_live-journey-tracking-map.png    49194606/file/a2870914e06d182fc787c22e0fab6bba.png
still references/screens/S11_score8_ride-sharing-dark-map.png        47428281/file/a5d6eb467169a0e977fd4cf975541f52.png
still references/screens/S13_score8_group-chat-plans.png             49575447/file/ec34c338dc0dfdb9b6dccd3c0b6af4fb.png
still references/screens/S15_score8_liquid-glass-ui.png              48431569/file/9d95e852ceb1449cc4abab158d57740c.png
still references/screens/S02_score7_editorial-travel.png             48740800/file/e9805cb07150454c34222b4f0c912d76.png
still references/screens/S07_score7_ai-travel-concierge.png          48580575/file/8623d467fae2cf74e42d5203b1d56d65.png
still references/screens/S08_score7_ai-smart-planning-chat.png       45332901/file/d72a0c215657bc9ba5d54d9c9160ebf6.png
still references/screens/S19_score7_hotel-booking.png                46365292/file/cb6c3a45e8e075e1f0d2486b2adf4148.png
raw   references/screens/P05_score8_ai-orb-dark.jpg                  "$P/64/60/f9/6460f90850c774ab2e47a3d316f346e3.jpg"
raw   references/screens/P06_score7_voice-listening.jpg              "$P/dd/b5/5e/ddb55e2291a1f8e4ced34f589423818a.jpg"
raw   references/screens/P07_score7_glass-stats.jpg                  "$P/44/cc/9b/44cc9bdad046e339aad19679cc7536dc.jpg"
raw   references/screens/P08_score7_map-with-prices.jpg              "$P/5f/3b/9d/5f3b9d104d0503652507a7da794b20d5.jpg"

# Motion clips (mp4) and one poster frame each
raw   references/motion/M01_score9_group-travel-planning.mp4         "$D/49421296/file/large-6d717e12672eb01651b94cfcd2be1f31.mp4"
still references/motion/M01_poster.png                               49421296/file/still-53dbb1a9f630882ee6b1921d27fe320a.png
raw   references/motion/M07_score9_ai-assistant.mp4                  "$D/44648966/file/large-7f501d8858213376be805997584aa953.mp4"
still references/motion/M07_poster.png                               44648966/file/still-2fc30bd25298165a69174687da638b94.png
raw   references/motion/M08_score9_weather-day-night.mp4             "$D/49441164/file/large-777b04450e5775779d25fe6fc76eb2e5.mp4"
still references/motion/M08_poster.png                               49441164/file/still-d1b4b6493a5e5a5efb2495c3f7fe9d53.png
raw   references/motion/M02_score8_ai-travel-planner.mp4             "$D/48963800/file/large-869e1314c71bb1769e4d726997fbc4ec.mp4"
still references/motion/M02_poster.png                               48963800/file/still-c29091949f8673edfadfd809929c205e.png
raw   references/motion/M09_score8_ios-notification.mp4              "$D/49697528/file/large-db466f4efe42a5b5f783ed25c184d266.mp4"
still references/motion/M09_poster.png                               49697528/file/still-9fc384cc89c1644ca976f5b3b8a143a4.png
raw   references/motion/M03_score7_photo-spot-finder.mp4             "$D/49348617/file/large-ef72d06461e697221e6c796798e5e08e.mp4"
still references/motion/M03_poster.png                               49348617/file/still-076e09c719d28085967f1931b88d61cc.png
raw   references/motion/M05_score7_flight-card-microinteraction.mp4  "$D/46711675/file/large-c3b82c255a79d3bf4ad98a365ec70d6a.mp4"
still references/motion/M05_poster.png                               46711675/file/still-d0085175ae039b7063185524a0b6c5f5.png
raw   references/motion/M06_score7_ride-booking-map.mp4              "$D/49528685/file/large-1d39a111e5bbd9328ba6c14fa250e622.mp4"
still references/motion/M06_poster.png                               49528685/file/still-7fdb3ece975aa45c9f8b6291f85abd86.png
ls -la references/screens references/motion
```

Then:

1. **Open and look at every image in `references/screens`.** Do not skip any.
2. For each clip, extract frames so you can study the motion. If `ffmpeg` is installed: `ffmpeg -i clip.mp4 -vf "fps=3,scale=900:-1" references/motion/frames/M01_%03d.jpg` (one folder per clip is fine). Look at the frames in order and work out what moves, in what sequence, and with what easing. If `ffmpeg` is missing, tell me, and use the poster frames.
3. Tell me if any download failed. Do not silently continue without a reference.
4. Add `references/` to `.gitignore`. These are other designers' work, used only as private inspiration. **Never copy a layout, illustration, logo or photo from them into the app.** Learn the qualities, then design TravelPilot's own screens.

---

## 5. Visual direction (from my scores)

Higher score means stronger signal. When references disagree, the higher score wins.

| Code | Score | Use it as the reference for |
|---|---|---|
| S04 | 10 | The overall feel. Airy, bright, calm, premium. Lots of space, soft sky tones, one strong hero image, clean black pill buttons. **This is the north star.** |
| S01 | 9 | Photography-led screens: big full-bleed place photos, frosted glass cards floating over them, rounded shapes, deep blue accents. |
| S03 | 9 | Clean white layouts with photo cards, confident bold headings, a solid black primary button, a floating pill tab bar. |
| M01 | 9 | **Group trip planning in motion.** The closest clip to our product. Study how the plan builds and how people and stops animate in. |
| M07 | 9 | The AI assistant moment: a living, glowing orb while the model listens and thinks. |
| M08 | 9 | Weather as atmosphere: the whole scene changes with the weather. Use this for the rain replan. |
| S10, S11 | 8 | Map and live route screens. |
| S13 | 8 | Group chat and deciding together (the group vote). |
| S15 | 8 | Glass material: translucent, blurred, light-catching surfaces. |
| P05 | 8 | AI orb and voice on a dark surface. |
| M02 | 8 | AI travel planner motion. |
| M09 | 8 | An iOS notification arriving ("Rain at 19:00. Your evening was replanned"). |
| S02, S07, S08, S19 | 7 | Editorial type over photos; AI concierge and chat layouts; a booking screen. |
| P06, P07, P08 | 7 | Voice listening; glass stat cards; a map with price pins. |
| M03, M05, M06 | 7 | Discovery motion; a card micro-interaction; a route drawing on a map. |

**What I scored low, so do not go this way:** flat, plain chat-and-poll screens in grey-green with no depth; a loud purple nightlife look; a busy paywall crowded with review badges, star ratings and green "most popular" stickers.

**Put together, the direction is:**

- **Light and airy by default.** Soft sky whites and pale blues, real photography of real places, generous space.
- **Glass over imagery.** Frosted translucent cards and sheets floating over photos and over the map. Real blur, subtle inner highlights, soft shadows.
- **Deep ink and ocean blue** for text and accents. **Solid black pill buttons** for the main action.
- **A dark, glowing "AI moment".** When the model is listening or thinking, the screen dips to a dark surface with a living orb, then returns to light when the plan arrives. Use it sparingly so it stays special.
- **Weather is atmosphere.** The app's backdrop reflects the day's weather. When rain is triggered, the scene itself turns to rain.

**Hard design rules (my standing preferences):**

- Do not use these fonts: DM Sans, Inter, Fraunces, Playfair. Pick a distinctive, premium pairing and self-host it so it works offline.
- No generic three-card rows. No icon tiles sitting above headings. No default gradient heroes (a purple-to-blue CSS gradient is not a design).
- No emoji as icons. Use one consistent, refined icon set.
- Real content everywhere. No lorem ipsum, no grey placeholder boxes.
- If the design skills `emil-design-eng`, `impeccable` and `design-taste-frontend` are available in this environment, use them. Do not use `gpt-taste`, `stitch-design-taste` or `ryvo-immersive-web`.

---

## 6. Tech

- Vite + React + TypeScript. Tailwind CSS for styling. `motion` (Framer Motion) for animation.
- PWA with `vite-plugin-pwa`: manifest, app icons, offline precache of everything.
- **No map tiles and no map API.** Draw a stylised vector map of central Barcelona yourself (SVG or canvas): coastline, the Eixample grid, Gothic Quarter, El Born, Gracia, the main avenues, with the stops in their true relative positions. It must be beautiful in its own right, sit well under glass sheets, and work offline. The route is an animated path.
- **Photos:** the look depends on real photography. Download free-licence photos (Unsplash, Pexels or Wikimedia Commons) for each Barcelona stop and for the hero moments, optimise them, and bundle them in the project. List every photo with its source, author and licence in `CREDITS.md`. If you cannot fetch a good one, tell me which are missing. Do not use the reference images as app content.
- All app data lives in typed local files (`src/data`). A small pure function layer returns the plan for each scenario.
- Respect `prefers-reduced-motion`.
- Target 60 fps on a recent iPhone and on a laptop.

---

## 7. Sample data (keep these numbers, they match our written deliverables)

**Trip:** Barcelona, a long weekend, three friends. The phone belongs to **Ana**.

| Friend | Mostly wants |
|---|---|
| Ana | Culture |
| Ben | Food |
| Carla | Party |

**The request the user types (default example):** "Art for Ana, tapas for Ben, nightlife for Carla."

**The language step (show this faithfully on the Clarify screen).** In our real test, asked for "a long weekend somewhere warm-ish in Spain, around 300 euros each", the model worked out EUR 900 for the group and refused to invent a destination. It returned destination unknown, nights unknown, budget 900, and asked: which exact dates, and how many nights. The app should show that behaviour: it states what it understood, and asks only for what is missing.

**Whole trip, per person:** return flight EUR 156, 4 nights EUR 472, food EUR 225. **Total EUR 853, under the EUR 1,200 budget.**

**Stop pool (8 sample stops):** Gothic Quarter walk (outdoor, free), Boqueria market (indoor, free), Tapas lunch in El Born (indoor, EUR 20), Picasso Museum (indoor, EUR 14), Rooftop drinks (outdoor, EUR 15), Sagrada Familia (indoor, EUR 26), Park Guell (outdoor), and one more of your choice that fits.

**Scenario A: the group plan (sunny day, the default)**

| Time | Stop |
|---|---|
| 09:09 to 10:09 | Gothic Quarter walk |
| 10:18 to 11:03 | Boqueria market |
| 13:00 to 14:15 | Tapas lunch in El Born |
| 14:19 to 15:49 | Picasso Museum |
| 20:00 to 21:30 | Rooftop drinks |

Least happy friend 16.0. Group total 54.0. Walking 4.2 km. Day spend EUR 49 each. Happiness: Ana 16.0, Ben 19.0, Carla 19.0. Explanation: "This plan lifts the least happy friend first, then the group total."

**Scenario B: rain forecast**

| Time | Stop |
|---|---|
| 09:09 to 10:09 | Gothic Quarter walk |
| 10:18 to 11:03 | Boqueria market |
| 11:18 to 12:48 | Picasso Museum |
| 13:00 to 14:15 | Tapas lunch in El Born |
| 14:53 to 16:23 | Sagrada Familia |

Least happy 13.6. Group total 45.0, against 37.2 if they had kept the sunny plan. Walking 5.6 km. Day spend EUR 60 each. Happiness: Ana 16.8, Ben 13.6, Carla 14.6. What changed: "Rain applied. Removed Rooftop drinks. Added Sagrada Familia. Rain lowers the value of outdoor stops, so the plan favours indoor ones."

**Scenario C: Picasso Museum closed today.** Sagrada Familia and Park Guell come in. Rooftop drinks drops out. Walking rises to 8.4 km (show this trade-off honestly). Every stop still fits its opening hours.

**Scenario D: flight lands late.** The day now starts at 12:30. The same five stops as Scenario A, in a new order. Lunch and the market still fit their opening hours. Least happy friend still 16.0.

**Scenario E: the group skips the Gothic Quarter.** Sagrada Familia takes its place. Least happy friend rises to 17.0.

**Comparison views (to show why fairness matters):**

- "Only Ana": Ana scores 21, her best. Ben falls to 13 (19 in the group plan). Group total 50.0 against 54.0.
- "Nearest stop" (what simple route tools do): Tapas, Picasso, Gothic Quarter, Rooftop. Walking only 1.9 km, but the least happy friend scores 13 against 16.

Where a number is not given above (exact times in C, D and E, some happiness scores, Park Guell's price), choose values that are consistent and plausible, and keep a list of every number you invented in `SAMPLE_DATA_NOTES.md` so I can check it. Skipping any other stop should also work: replace it with the best remaining stop and say what changed.

---

## 8. Screens (build all of them)

The app follows the seven steps: Listen, Clarify, Find, Solve, Explain, Approve, Adapt.

1. **Welcome.** A few seconds of pure brand. One hero image, the name, one line: "Not a trip planner. A travel companion for the whole group." One button. (Reference: S04.)
2. **Describe your trip (Listen).** A single inviting input. Three ways in: type, speak, or add a saved reel or screenshot.
   - Voice: tap the mic, the screen dips to the dark AI surface with the living orb and a waveform, and the sentence types itself out. (References: M07, P05, P06.)
   - Screenshot: pick one of two sample screenshots. A "vision" pass highlights the place name in the image and a place card flies into the trip. No scraping, no account access: say so in one small line.
3. **Clarify.** Shows "Here's what I understood" as clean chips (who, tastes, budget, place). Then asks only what is missing (dates, nights) with tappable answers. Show the behaviour from our real test: it did the maths on the budget and did not invent a destination.
4. **The group.** Ana, Ben and Carla with avatars and taste chips. Tastes can be changed.
5. **Finding and solving (Find, Solve).** A short, beautiful sequence that shows the machinery honestly: tools being called (places, opening hours, prices), then "Solving for fairness" where candidate plans flicker and the least-happy score climbs to 16.0. Each step carries its badge: AI, Code and data, or Human. Keep it under about six seconds, skippable with a tap.
6. **The plan (Explain). This is the hero screen.** The vector map fills the top with the animated route and numbered stops. A glass bottom sheet holds the day's timeline: times, photos, indoor or outdoor, price, and a Skip control per stop. Above it, the four key numbers (least happy friend, group total, walking, spend). Each friend's happiness as a ring or bar that animates. A "Why this plan" card in the model's voice. A switch between **Group**, **Nearest stop** and **Only Ana** that morphs the route and the scores so the audience sees fairness win. (References: S01, S10, S11, P07, P08, M01, M06.)
7. **Stop detail.** Full-bleed photo, opening hours, price with a "checked at" time, why it was picked for this group, and a "Local score" that compares reviews by language (loved by locals versus loved only by tourists). Label Local score as "our hypothesis, to be tested".
8. **Group vote (Approve).** A group chat in the style of a messaging app: the plan is posted as a rich card, a poll appears, Ben's and Carla's votes arrive one by one with typing indicators, and the plan is approved. It must have depth and polish, not a flat grey chat. (References: S13, M01. Avoid the low-scored poll screen style.)
9. **Book.** The trip total (flight, 4 nights, food, EUR 853 under the EUR 1,200 budget) with booking buttons. Make clear that the person books on the provider's page and that TravelPilot has no payment access. A satisfying confirmation. (Reference: S19, M05.)
10. **Live trip (Adapt). The second hero moment.** "Today" view with a now-marker on the timeline. When an event fires:
    - an iOS-style notification drops in (reference: M09);
    - the atmosphere changes (for rain: the sky backdrop darkens and rain falls; reference: M08);
    - the route redraws on the map, removed stops slide out, new stops slide in, moved stops glide to their new time;
    - a **"What changed"** card explains it in plain words with before and after numbers (for rain: 45.0 against 37.2 if they had kept the sunny plan);
    - the user can accept, or undo.
    All four events must work: rain, museum closed, flight late, skip a stop. "Reset day" returns to Scenario A.
11. **Trip Pass.** Free (plan, edits, booking links), Trip Pass EUR 9 per trip (group votes and live replanning), Annual EUR 39 per year. Calm, elegant, honest. One line: "Commissions never affect rankings."
12. **How TravelPilot decides.** A short trust sheet reachable from anywhere: AI chooses the words, code and data choose the facts, people make the final decision. Also states plainly: "Demo with sample data. Prices and hours are not live."

A floating pill tab bar ties it together (Plan, Today, Group, Trip Pass or similar). The story should be easy to walk through in about three minutes, start to finish, without dead ends.

**Make the rule visible:** every piece of content that came from a step carries a small, tasteful marker of who produced it (AI model, Code and data, Human decision). It should feel like part of the design, not a debug label.

---

## 9. Motion

Motion is half of the impression. Use the clips as the bar.

- Shared-element transitions between a stop in the timeline and its detail screen.
- Spring physics for sheets, cards and the tab bar. No linear easing. Typical durations 200 to 450 ms; the replan sequence may run about 1.5 to 2.5 s in total, staged so the eye can follow: notification, atmosphere, route, timeline, explanation.
- The route draws itself along the path. Stop markers pop in order.
- Numbers count up or down when they change. Happiness rings animate to their new values.
- The AI orb is alive: slow breathing at rest, reacting while "listening", tightening while "thinking".
- The bottom sheet drags with a finger and snaps to three heights.
- Every tap gives feedback. Nothing teleports.
- With reduced motion on, keep cross-fades and drop the movement.

---

## 10. How to work

1. Do Step 0 (references) and report what you saw: 5 to 8 bullets on the qualities you will take from them, plus your chosen fonts and colour tokens. Keep going unless I object.
2. Build the foundation: tokens, type, the phone frame and presenter rail, the tab bar, the glass material, the map.
3. Build **the plan screen (screen 6) and the rain replan (screen 10) first**, end to end, with full motion. Run it, take screenshots at phone size and at laptop size, compare them honestly against S04, S01, S03 and the map references, and improve until it holds up next to them. Show me the screenshots.
4. Then build the remaining screens in story order, checking each one with a screenshot.
5. Finish with a full walkthrough of the story and all four events at both sizes. Fix anything that looks unfinished, misaligned, slow or generic.
6. Write `README.md`: how to run it, how to install it on an iPhone home screen, the presenter shortcuts, and a suggested three-minute demo script.
7. Deployment: prepare it for Vercel (a static build), but **do not deploy or create any account without asking me first**.

Quality bar: if a screen would not look at home beside my 9 and 10 references, it is not done. Prefer fewer things done beautifully over many things done adequately, but every screen in section 8 must exist and work.

If something in this brief is unclear or two instructions conflict, ask me before guessing.
