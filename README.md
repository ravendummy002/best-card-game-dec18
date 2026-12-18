# Tidebound — Duel of the Drowned Lanterns

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ravendummy002/best-card-game-dec18/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ravendummy002/best-card-game-dec18/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original lane card battler for the make.fun best card game bounty:
https://make.fun/bounty/best-card-game-20261218-0000

You are the Lantern Keeper. The Tide Warden is drowning the coast one
lantern at a time — reduce it from 20 life to 0 before your own light
goes out.

![The table mid-duel](screenshots/01-table.jpg)
![Title screen](screenshots/02-title.jpg)
![Victory](screenshots/03-win.jpg)
![Defeat](screenshots/04-loss.jpg)

## How to play

- Open `game/index.html` in a desktop browser (or serve `game/` with any
  static server). No network, no build step, no dependencies.
- Each turn your mana grows by one lantern (up to 8) and you draw a card.
- Click a card in your hand, then a glowing lane: creatures enter one of
  three lanes (West Pier, Lantern Channel, East Reef); spells resolve at
  once.
- Click a glowing creature to attack. It fights the creature opposite
  it; an open lane strikes the Warden directly. A Guard creature must be
  answered before anything behind it can be hit.
- Four affinities — ● Tide, ▲ Ember, ◆ Gale, ■ Stone — each with its own
  colour and shape. Play two cards of one affinity in a turn to trigger
  Resonance: draw, burn, rally or heal.
- Keywords: Rush attacks at once, Guard protects, Leech heals you,
  Ward blocks the first hit.
- The Tide Warden plays its own hand, blocks threatened lanes, burns and
  heals, then attacks with everything ready.

## Controls

- Mouse: select cards, choose lanes, attack, end turn.
- Keyboard: `1`–`6` select card, `Q`/`W`/`E` choose lane, `Enter` play,
  `Space` end turn, `R` restart, `M` mute, `Esc` deselect.

## Layout

- `game/index.html` — title, table and end screens.
- `game/style.css` — the table, cards and screens (all art is CSS).
- `game/cards.js` — the 26-card pool, affinities and deck recipe.
- `game/engine.js` — rules: mana, lanes, combat, Resonance, Warden AI.
- `game/render.js` — heroes, hands, lanes, mana orbs, duel log, floaters.
- `game/audio.js` — WebAudio synth effects and harbour ambience.
- `game/sea.js` — canvas backdrop: moon, waves, drifting lanterns.
- `game/main.js` — input, turn flow and staged screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders: title, table, victory, defeat.

Sound is synthesised live with WebAudio oscillators; there are no audio
files, fonts, images or libraries in the game.

## Running the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/game/`, `out/screenshots/` and `out/dossier.json`,
exactly what the grader receives. Requires Node.js 22.18 or later.

## License

MIT — see `LICENSE`.
