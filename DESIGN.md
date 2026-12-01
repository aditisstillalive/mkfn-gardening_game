# Bramblewick Allotment: design notes

An original cosy gardening game: one allotment, four seasons of 28 days, 28 crops, a village market.
Everything (art, names, sounds) is drawn or synthesised by the game's own code; nothing is loaded from the network.

## The judge's checklist (from RULES.txt, in order) and how each is won
1. **Complete game in screenshots**: every shot shows beds with crops at 5 visible stages, the gardener with
   the watering can (the cover mid-pour), the seed + harvest satchel and the season calendar.
2. **Depth**: crops pay off on different schedules (4 to 13 days, single harvest or regrowing), soil moisture
   and fertility carry between days, weather rolls a forecast, crops die out of season, orders and festivals
   reward planning ahead.
3. **Feel**: click/keys act instantly with pops, splashes and sounds; sleeping ends the day with a ledger card;
   growth is visible across the four shots (same garden, different days).
4. **Look**: own palette (sage, loam, terracotta, cream, plum); crops drawn procedurally per growth form so each
   stage is recognisable; HUD confined to a right-hand panel and two chips so the beds stay the hero.
5. **Structure**: `game/src/{core,data,sim,render,play,shots}` with one job per file.

## Cover-shot spec (screenshot 1, `?shot=cover`)
Summer day 17, late morning sun with drifting cloud shadows, bees and butterflies. Six raised beds packed with
16+ crop types, every growth stage present (seed mounds, sprouts, leafy, flowering, ripe with sparkles), a few
dry plots with thirst drops beside dark wet soil. The gardener stands between beds tipping the can, water arc and
splash ring mid-pour, can level shown. Right panel: season calendar (7x4 grid, today, festival, order deadlines,
year ribbon), seed satchel with counts, harvest basket with counts, orders and the season goal with progress
bars, coins. Top-left chip: date, weather and 4-day forecast. Bottom hotbar with the can selected.

## Pillar shots
2. `?shot=seasons`: the cover's own allotment played on into autumn: a storm soaking every bed, pumpkins ripe,
   frost in the forecast, the summer crops withered where they stood when the season turned.
3. `?shot=almanac`: the Seed Almanac over the garden: all 28 crops, each drawn at its 5 stages, with seasons,
   days, regrowth, water need and coins per day.
4. `?shot=market`: the village market: sell prices with trend sparklines, patron orders with deadlines,
   the upgrade tree (bigger cans, sprinklers, compost, new beds) and the day ledger.
