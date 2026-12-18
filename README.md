# Taiwan Sevens — Hygge Paws Card Game

![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/linsun2025-eng/taiwan-sevens-makefun/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/linsun2025-eng/taiwan-sevens-makefun/reward.svg)

An original browser card game for the make.fun bounty
[Make the best card game](https://make.fun/c/best-card-game-20261218-0000):
**Taiwan Sevens （排七）** — every suit grows on the table from its 7
towards the A on one side and the K on the other. Play a card that
touches a row end; if nothing fits, cover one card face down and its
value becomes penalty points. When the last hand is empty, the lowest
penalty wins.

- Four players: you against Er Er 🐩, Mo Mo 🐱 and Pudding 🐾
- Mouse and keyboard (arrow keys + Enter)
- Title screen, live table with both hands and penalty scores,
  victory and defeat screens
- Pure static files under `game/` — no build step, no network

## Run it locally

```
node serve.ts
```

then open http://localhost:8080

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library.

## License

MIT — see `LICENSE`.
