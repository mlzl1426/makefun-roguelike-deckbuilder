# 🏮 LANTERNCHAIN — every card lights the next: feed the Chain x5 · 37 cards · 10 foes · 22-room branching spire · relics & THE UNLIT boss

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mlzl1426/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mlzl1426/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in plain static HTML/JS — no build step, no network, no assets.

## The signature: Lantern Chain

Every card has a flame colour — 🔥 EMBER, 💧 TIDE, 🌿 MOSS, ✦ STAR. Playing a card whose colour
matches the lit lantern **feeds the Chain** (x2 → x3 → x4 → x5), multiplying that card's damage
and block. An off-colour card **snuffs the Chain** back to x1. So the puzzle every turn is hand
*order*: kindle cheap same-flame cards first, then drop the big finisher at x5 — or break the
chain on purpose to draw, heal or block before a telegraphed hit lands.

## Content

- **37 cards** (attacks / skills / powers / curses, 4 flame colours, upgrades at +50%)
- **10 original foes** with readable intents, including 3 elites and the boss **THE UNLIT**
- **22-room branching spire**: 7 floors × 3 rooms (fight / elite / rest / shop / event) + boss
- **3 lantern-keepers** with distinct starter decks, **8 relics**, **4 potions**
- Full loop: pick keeper → map → combat → reward draft → rest/shop/event → boss → victory/defeat → restart
- Seeded runs: same seed = same spire, draws and rewards (seed shown in the HUD, editable on title)
- Keyboard + mouse: click cards/foes, `1`–`9` play, `Enter` end turn, `Esc` cancel

## Layout

- `game/index.html` — page + all CSS
- `game/src/cards.js` — 37-card pool, flame colours, keepers
- `game/src/enemies.js` — 10 foes with intent tables, relics, potions
- `game/src/map.js` — seeded branching-spire generation
- `game/src/combat.js` — Lantern Chain, statuses, draw/discard, enemy turns
- `game/src/render.js` — every screen (title/map/combat/reward/rest/shop/event/end)
- `game/src/main.js` — run controller, input, room flow
- `game/src/rng.js` — seeded RNG
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes `dossier.json`

## Run locally

Serve `game/` with any static server and open `index.html`, e.g. `python3 -m http.server -d game`.
Screenshot states: `?shot=cover|map|reward|boss&seed=7`.
