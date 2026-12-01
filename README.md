# Bramblewick Allotment

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/aditisstillalive/mkfn-gardening_game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/aditisstillalive/mkfn-gardening_game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original, cosy gardening game for the desktop browser, built for the make.fun bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).
Six raised beds, 28 crops, four seasons, one village market. Every plant, tool and cloud is drawn by the game's own
canvas code; sounds are synthesised; nothing is loaded from the network.

![cover](screenshots/1-cover.jpg)

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

| Input | Does |
| --- | --- |
| Click a plot / Space | use the tool in hand on it (ripe crops are picked by any tool) |
| WASD / arrows | walk |
| 1-5 | hoe, watering can, seed pouch, basket, compost |
| Q / R | change seed (or click a packet in the satchel) |
| click the well | refill the can |
| Tab | Seed Almanac |
| M | Market: sell, buy seeds and upgrades, deliver orders |
| Z / Enter | sleep: the night grows every plot whose soil held enough water |

## How the garden works

- **Growth**: each crop needs its soil moisture at nightfall to grow one day; five visible stages from seed mound
  to ripe. Three dry nights and it withers. Regrowing crops (tomato, beans, strawberry...) fruit again after picking.
- **Soil**: moisture carries over and dries by the day's weather; fertility drops with each harvest, legumes put it
  back, compost restores it, and rich soil gives double harvests.
- **Companions**: flowers in bloom bring bees (+1 pick for fruiting neighbours), legumes feed the soil beside them,
  basil makes tomatoes, peppers and aubergines grow faster. The plot inspector (hover a plot) shows all of it.
- **Seasons and weather**: 28-day seasons; crops out of season die back when it turns. Weather is rolled four days
  ahead (sun, heat, overcast, rain, storm, frost, snow); rain and snow water the beds, frost sets tender crops back.
- **Market and goals**: prices sag when you flood a crop and recover overnight; patrons post orders with deadlines;
  each season has a coin goal and a showpiece crop; festivals change prices; upgrades buy bigger cans,
  sprinklers, a sixth bed, cold frames and a market cart.

## Source map

| Folder | Job |
| --- | --- |
| `game/src/data` | crops, seasons and weather, progression (tools, upgrades, patrons, goals), garden layout |
| `game/src/sim` | game state, garden actions, the night's day cycle, weather, market |
| `game/src/render` | palette, plant and produce art, gardener, garden scene, weather, HUD, overlays |
| `game/src/play` | controls, gardener motion, feedback |
| `game/src/shots` | the scripted screenshot scenarios (`?shot=cover|seasons|almanac|market`) |

`main.ts` hands the entry in: it copies `game/` and `screenshots/` and writes the dossier with the kit's
`vendor/makefun-game.ts`. `tools/capture-shots.sh` regenerates the screenshots from the game itself.

## License

MIT, see [LICENSE](LICENSE).
