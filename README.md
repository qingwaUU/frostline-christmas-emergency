# FROSTLINE — Christmas Emergency

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**FROSTLINE — Christmas Emergency: living open-world valley under the aurora —
48 lantern villagers roaming the roads, Eagle-7 winch rescues (H), dynamic
avalanche events, combo ×5 good-deed chains, 36 rescue missions, 5-level
storm severity, Ingrid Weiss dispatch, 6 vehicles, district power
restoration, crew abilities (1/2/3), time-trial gates, gift parcels,
garages, saves.**

A blizzard has cut the Kaltbrunn valley off on Christmas Eve — under a
breathing aurora. You are the mountain rescue captain in a **living valley**:
48 named villagers carry lanterns along the roads between the Christmas
market, frozen harbor and lighthouse, castle heights and pinewood cabins;
greet them as you pass. Take 36 dispatched tasks (rescue, evacuation,
medicine, power repair, road clearing, parcel delivery), relight five dark
districts window by window, and chain good deeds inside 20 seconds to build
a **combo multiplier up to ×5**. The avalanche watch counts down to the next
slide — a pass buries itself with a shake and Ingrid reroutes you — while
helicopter Eagle-7 spotlights your objective and, on **H**, lowers its
winch cable to lift a survivor clear of the drifts. Storm severity climbs
from I to V as you keep the valley alive.

Runs in a desktop browser from static files, no network requests, no build
step. Built for the [make.fun "Make the best open world game"
bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).

## Play

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

| Key | Action |
| --- | --- |
| WASD / Arrows | Walk or drive |
| Shift | Sprint |
| E | Enter / leave one of 6 rescue vehicles |
| F | Rescue / repair at the objective |
| H | Eagle-7 winch rescue near objective / villager (30 s cooldown) |
| 1 / 2 / 3 | Crew abilities: Plow Crew speed boost, Medic Team score, Power Crew relights a district (cooldowns in HUD) |
| M | Full valley map (route, closures, districts) |
| G | Garage upgrade at the Rescue Garage |
| Mouse wheel | Zoom |
| R | Reset save |

Progress (tasks, district power, score, parcels, upgrades) saves to
localStorage. Follow the thick amber route band to each objective; chase the
8 glowing time-trial gates in order for a lap time; collect 24 gift parcels;
greet lantern villagers and chain everything into combo ×5 before the next
avalanche buries a pass. Screenshot presets: `?capture=market|harbor|castle|map`.

## Layout

- `game/index.html`, `game/style.css` — page and HUD
- `game/world.js` — districts, landmarks, roads, vehicles, 36-task board
- `game/render.js` — isometric blue-hour renderer, minimap and valley map
- `game/main.js` — game loop, driving, missions, storm, saves
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in and dossier
- `screenshots/` — four real renders of the game
