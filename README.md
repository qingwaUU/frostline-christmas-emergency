# FROSTLINE — Christmas Emergency

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/qingwaUU/frostline-christmas-emergency/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**FROSTLINE — Christmas Emergency: 36 rescue missions · 6 vehicles ·
5 districts to relight · 8 time-trial gates · 24 gift parcels ·
3 crew abilities · combo ×5 · 5-level storm — one snowbound valley**

A blizzard has cut the Kaltbrunn valley off on Christmas Eve, and you are
the mountain rescue captain. Follow the glowing **amber route** across an
open valley — Christmas market, frozen harbor and lighthouse, castle
heights, pinewood cabins — driving **6 rescue vehicles** through
**36 dispatched missions** (rescue, evacuation, medicine, power repair,
road clearing, parcel delivery). Relight **5 dark districts** window by
window, call in **3 crew abilities**, chase **8 time-trial gates** against
the clock, collect **24 gift parcels**, and chain good deeds inside
20 seconds to build a **combo multiplier up to ×5** — while storm severity
climbs from I to V and Ingrid dispatches you over the radio.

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
localStorage. Every objective is one clear read: mission card, distance,
amber route on the road and the minimap. Screenshot presets:
`?capture=market|harbor|castle|map`.

## Layout

- `game/index.html`, `game/style.css` — page and HUD
- `game/world.js` — districts, landmarks, roads, vehicles, 36-task board
- `game/render.js` — isometric blue-hour renderer, minimap and valley map
- `game/main.js` — game loop, driving, missions, storm, saves
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in and dossier
- `screenshots/` — four real renders of the game
