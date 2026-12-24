# FROSTLINE — Christmas Emergency

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**FROSTLINE — Christmas Emergency: 36 rescue missions, 5-level storm severity,
Ingrid Weiss dispatch, Eagle-7 air support, avalanche roadblocks, 6 vehicles,
district power restoration, time trials, garages, saves.**

A blizzard has cut the Kaltbrunn valley off on Christmas Eve. You are the
mountain rescue captain: walk or drive the snowbound valley — Christmas
market, frozen harbor and lighthouse, castle heights, pinewood cabins — take
36 dispatched tasks (rescue, evacuation, medicine, power repair, road
clearing, parcel delivery), relight five dark districts window by window,
route around avalanche closures, and keep the valley alive as storm severity
climbs from I to V. Dispatcher Ingrid Weiss talks you through every task
while helicopter Eagle-7 spotlights your objective.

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
| M | Full valley map (route, closures, districts) |
| G | Garage upgrade at the Rescue Garage |
| Mouse wheel | Zoom |
| R | Reset save |

Progress (tasks, district power, score, parcels, upgrades) saves to
localStorage. Screenshot presets: `?capture=market|harbor|castle|map`.

## Layout

- `game/index.html`, `game/style.css` — page and HUD
- `game/world.js` — districts, landmarks, roads, vehicles, 36-task board
- `game/render.js` — isometric blue-hour renderer, minimap and valley map
- `game/main.js` — game loop, driving, missions, storm, saves
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in and dossier
- `screenshots/` — four real renders of the game
