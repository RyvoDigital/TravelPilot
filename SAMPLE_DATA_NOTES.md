# Sample data notes

Every number the brief gave is reproduced exactly. `npm run check:data` verifies this and fails if any of them drifts. Everything below is a value the brief did not give, which I chose. Please check them against your written deliverables.

## How the numbers are produced

The app does not store the scenario numbers. It stores one small table and computes the rest in `src/data/planner.ts`:

- A **taste table**: how much a person with each taste enjoys each stop.
- **Walking minutes** between every pair of points, at 4.5 km/h (75 m per minute).
- **Opening hours**, **durations** and **prices** per stop.

Happiness is the sum of a friend's taste values over the day's stops. In rain, an outdoor stop counts for 0.3 of its value. Times come from walking the stops in order from the hotel and waiting for a stop to open if the group arrives early.

With these inputs the functions reproduce every figure in the brief: all times in Scenarios A and B, 16.0 / 54.0 / 4.2 km / EUR 49, the rain numbers 13.6 / 45.0 / 37.2 / 5.6 km / EUR 60, the 8.4 km in Scenario C, 17.0 in Scenario E, and both comparison views.

## Invented: the taste table

| Stop | Culture (Ana) | Food (Ben) | Party (Carla) |
|---|---|---|---|
| Gothic Quarter walk | 6 | 2 | 2 |
| Boqueria market | 1 | 6 | 2 |
| Tapas lunch in El Born | 1 | 5 | 5 |
| Picasso Museum | 6 | 1 | 3 |
| Rooftop drinks | 2 | 5 | 7 |
| Sagrada Familia | 7 | 1 | 4 |
| Park Guell | 1 | 4 | 2 |
| Barceloneta beach | 1 | 2 | 5 |

The app never shows these raw values. The stop detail screen shows them only as a bar and a phrase ("Strong match", "Some interest").

Rain factor for outdoor stops: **0.3**.

## Invented: the eighth stop

**Barceloneta beach**: outdoor, free, 75 minutes, open all day.

## Invented: stop details

| Stop | Duration | Hours used | Price |
|---|---|---|---|
| Gothic Quarter walk | 60 min | any time | free |
| Boqueria market | 45 min | 08:00 to 20:30 | free |
| Tapas lunch in El Born | 75 min | kitchen 13:00 to 16:00 | EUR 20 |
| Picasso Museum | 90 min | 10:00 to 19:00 | EUR 14 |
| Rooftop drinks | 90 min | terrace from 20:00 | EUR 15 |
| Sagrada Familia | 90 min | 09:00 to 20:00 | EUR 26 |
| Park Guell | 90 min | 09:30 to 19:30 | **EUR 10** |
| Barceloneta beach | 75 min | any time | free |

Durations follow from the brief's times. Hours and Park Guell's price are mine.

## Invented: scenario values the brief left open

**Scenario C, Picasso Museum closed**

| Time | Stop |
|---|---|
| 09:09 to 10:09 | Gothic Quarter walk |
| 10:18 to 11:03 | Boqueria market |
| 13:00 to 14:15 | Tapas lunch in El Born |
| 14:53 to 16:23 | Sagrada Familia |
| 17:03 to 18:33 | Park Guell |

Ana 16.0, Ben 18.0, Carla 15.0. Least happy 15.0. Group total 49.0. Spend EUR 56 each. Walking 8.4 km (given).

**Scenario D, flight lands late**

| Time | Stop |
|---|---|
| 12:44 to 13:29 | Boqueria market |
| 13:45 to 15:00 | Tapas lunch in El Born |
| 15:04 to 16:34 | Picasso Museum |
| 16:41 to 17:41 | Gothic Quarter walk |
| 20:00 to 21:30 | Rooftop drinks |

Happiness unchanged (16.0 / 19.0 / 19.0, total 54.0). Walking 3.9 km. Spend EUR 49. The delayed flight is shown as VY1009, landing 11:40.

**Scenario E, the group skips the Gothic Quarter**

| Time | Stop |
|---|---|
| 09:35 to 11:05 | Sagrada Familia |
| 11:45 to 12:30 | Boqueria market |
| 13:00 to 14:15 | Tapas lunch in El Born |
| 14:19 to 15:49 | Picasso Museum |
| 20:00 to 21:30 | Rooftop drinks |

Ana 17.0 (given as the least happy), Ben 18.0, Carla 21.0. Group total 56.0. Walking 8.5 km. Spend EUR 75 each.

**Rain, "if they had kept the sunny plan"**: total 37.2 is given. The split I use is Ana 10.4, Ben 14.1, Carla 12.7, so the What changed card also shows least happy 10.4 against 13.6.

**Only Ana**: Gothic Quarter, Picasso Museum, Tapas lunch, Sagrada Familia, Park Guell. Ana 21, Ben 13, total 50 are given; Carla is therefore 16. Walking 7.4 km, spend EUR 70.

**Nearest stop**: the order and 1.9 km are given. Times: Tapas 13:00, Picasso 14:19, Gothic Quarter 15:56, Rooftop 20:00. Ana 15, Ben 13, Carla 17, total 45. The "Why not this one" text says it reaches lunch four hours before the kitchen opens, which follows from the 13:00 opening time I chose.

## Invented: skipping any other stop

The rule: remove the stop, try each stop that is not in the day, keep the ones that fit their opening hours and keep the day under 9 km on foot, then take the one that is best for the least happy friend (then the group total, then less walking). The new stop takes the old stop's slot if it fits there. From the sunny plan:

| Skip | Replacement | Least happy | Total | Walking | Spend |
|---|---|---|---|---|---|
| Boqueria market | Barceloneta beach | 15.0 | 53.0 | 4.9 km | EUR 49 |
| Tapas lunch | Barceloneta beach | 16.0 | 51.0 | 5.8 km | EUR 29 |
| Picasso Museum | Sagrada Familia | 17.0 | 56.0 | 7.8 km | EUR 61 |
| Rooftop drinks | Sagrada Familia | 15.0 | 52.0 | 5.9 km | EUR 60 |

The 9 km walking cap is mine.

## Invented: changing a taste

With the default tastes the app always shows the brief's scenarios. If someone changes a taste on the Group screen, the app runs a real exhaustive search over all 6,720 ordered five-stop days for that group. Those results are computed, not from your deliverables.

## Invented: booking options

The default selection is exactly the trip in your deliverables: flight EUR 156, Casa Llum four nights EUR 472, food EUR 225, total EUR 853 each. Every other option is made up.

**Flights** (Madrid to Barcelona, return, price each)

| Airline | Flights | Out | Price | Default |
|---|---|---|---|---|
| Ryanair | FR6341, FR6342 | 06:10 to 07:25 | EUR 128 | |
| Vueling | VY1009, VY1016 | 07:25 to 08:40 | EUR 156 | yes |
| Iberia | IB3012, IB3019 | 10:15 to 11:35 | EUR 194 | |
| Air Europa | UX7701, UX7708 | 13:40 to 15:00 | EUR 239 | |

**Stays** (price each, per night)

| Name | Type | Area | Per night | Four nights | Default |
|---|---|---|---|---|---|
| Hostal Marina | Guesthouse | Barceloneta | EUR 62 | EUR 248 | |
| Pis Sant Pere | Apartment | Sant Pere | EUR 84 | EUR 336 | |
| Casa Llum | Boutique hotel | El Born | EUR 118 | EUR 472 | yes |
| Hotel Aribau | 4-star hotel | Eixample | EUR 149 | EUR 596 | |
| Gran Hotel Laietana | 5-star hotel | Gothic Quarter | EUR 236 | EUR 944 | |
| Palau Montcada | 5-star palace hotel | Passeig de Gracia | EUR 310 | EUR 1,240 | |

**Rules** (in `bookingFor`, `src/data/trip.ts`)

- Trip total each = flight + (stay per night x nights) + food.
- Food = EUR 45 a day, and days = nights + 1. Four nights is five days, EUR 225.
- A stay is shown only if the chosen flight + that stay + food is within the budget each. A flight is shown only if that flight + the chosen stay + food is within the budget. The screen says how many were hidden.
- With the defaults (EUR 1,200 each, four nights) all four flights fit, four stays fit, and two stays are hidden (Gran Hotel Laietana and Palau Montcada).
- If a change of budget or nights puts the current choice over budget, the app keeps the flight if it can and steps down to the best stay that fits.
- If nothing fits (for example EUR 600 each for seven nights), it shows the cheapest trip and says so.
- Walking times and the map do not change with the stay. The route always starts from the same point; only the name in "walk from ..." follows the chosen stay.

`npm run check:data` checks the default numbers and that no shown option ever takes a trip over budget, across every nights and budget setting.

## Invented: what you can change on the Clarify screen

- **Dates**: any range from Mon 7 to Sun 20 June. **Nights**: 3 to 7. The two stay in sync.
- **Budget each**: EUR 600 to EUR 2,000 in steps of 50. Default EUR 1,200.
- **The planned day** shown on the Plan, Today and group-chat screens is the third day of the trip. With the default dates that is Saturday 12 June. The plan itself (stops, times, scores) does not change with the dates.
- The three friends are fixed. Their tastes can be changed (on the Clarify and Group screens); the people cannot, because every score in the sample data belongs to these three.

## Invented: everything else

- **The request**: I put one sentence in front of your default example so that the Clarify screen has a place and a budget to report: "A long weekend in Barcelona, about 1,200 euros each. Art for Ana, tapas for Ben, nightlife for Carla." Your real test ("somewhere warm-ish in Spain, around 300 euros each", EUR 900, destination unknown) is shown on the Clarify screen as a quoted receipt.
- **Default dates**: Thu 10 to Mon 14 June (1 June is taken to be a Tuesday).
- **Clock in the Today view**: 10:42 (08:05 for the late flight).
- **Weather**: 24 degrees and sunny; 17 degrees with rain from 19:00.
- **Providers named on the buttons**: Skyscanner and Booking.com.
- **Prices "checked at"**: 08:40.
- **Local score**: every rating, review count and score on the stop detail screen is made up. The screen labels the idea "Our hypothesis, to be tested."
- **Solve animation**: "6,720 possible days compared" is 8 x 7 x 6 x 5 x 4, the true number of ordered five-stop days in a pool of eight.
- **Group chat**: all messages.
- **Trip Pass payment**: the confirmation sheet is a mock. Nothing is charged and no payment details are asked for.

## One thing to be ready for

By the brief's own numbers, skipping the Gothic Quarter gives a least happy friend of 17.0, which is higher than the 16.0 of the default plan. Someone may ask why the fair plan was not that one in the first place. The app does not claim an answer. It shows the cost honestly on the What changed card: EUR 75 each instead of EUR 49, and 8.5 km on foot instead of 4.2 km. If your real solver has a budget or walking limit that explains it, tell me the rule and I will state it in the app.
