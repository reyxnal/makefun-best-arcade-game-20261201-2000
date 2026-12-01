# LANTERNFALL ARENA

[![best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/reyxnal/makefun-best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/reyxnal/makefun-best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

A one-screen arena shooter for the make.fun best arcade game bounty. You are a
lantern drone holding a shrinking circle of light against waves of night
creatures. Shooting keeps you alive; flying close enough to graze danger is
what makes you rich.

## How to play

- **WASD / arrow keys** — move
- **Mouse** — aim, hold to fire
- **Space / Shift** — dash with brief invulnerability
- **E** — spend a bomb to clear the screen
- **P** — pause, **R** — instant restart

Near misses (grazes) raise your score multiplier up to x12, and every kill
pays out at that multiplier. The lantern light shrinks each wave; oil pickups
push it back. Shields absorb one hit, bombs erase the screen.

Enemies escalate in readable patterns: chasers swarm, splitters burst into
splitlings, orbiters circle you, and snipers telegraph a line before firing.
Every hit names what hurt you, and the game over screen shows your final
score, the wave reached and your best. Your best score is kept locally
between runs.

## Run it

Serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser. The game is plain ES modules with procedural WebAudio sound:
no build step, no network requests, no external assets.

Deterministic screenshot poses live in `game/src/shots.js`
(`?shot=cover|dash|boss|gameover&seed=7`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library in `vendor/makefun-game.ts`.

## Source layout

One job per file under `game/src/`: `config`, `input`, `random`, `player`,
`enemies`, `bullets`, `pickups`, `particles`, `audio`, `world`, `render`,
`hud`, `shots`, `main`.

MIT licensed. Original code, art direction, names and sounds.
