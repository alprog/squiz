# Design notes

Decisions about the game, so they are not lost between sessions. Newest details may be added
to any section; each decision carries the date it was made.

## Terms

- **iOS panel** («iOS-панель»): the iPhone's system bar with the clock and battery at the
  top of the screen. Used in every conversation and in these notes (2026-12-17).
- **marginPanel** (removed 2026-12-17): our former fixed 6px block at the top edge, right
  under the iOS panel, that gave the iOS panel its colour. Called "the strip" in older
  notes. Replaced by the fixedFrame.
- **fixedFrame**: a fixed, opaque block over the whole window, always shown; all screens
  lie in it and are shown and hidden inside it. In code `.fixed-frame` (the `main`
  element). Replaced the marginPanel (2026-12-17).
- Screens are named `<name>-screen` in code (`#game-screen`, `.game-screen`; in talk
  `gameScreen`, `eventScreen`): menu, settings, stats, talk, event, game (2026-12-17).
- The game screen, top to bottom, from the top edge (2026-12-17):
  - **topPanel**: the keeper, hearts, gold, topics, badges, exit, the floor bar (the part
    with the three layouts);
  - **middlePanel**: only the picture, which stretches to fill the free height;
  - **bottomPanel**: the timer, the question, the answers and the hints.
  These three are on the game screen only. In code (2026-12-17): `#top-panel`
  (`.top-panel`, layouts `.top-panel-1`…`-3`, parts `.top-panel-exit`, `-vitals`, `-gold`,
  `-floor`, `-topics`, `-badges`), `.middle-panel`, `.bottom-panel`; in JS `el.topPanel`,
  `el.middlePanel`. CSS and HTML names use hyphens, JS names camelCase. `--panel` is a
  colour (the tile background), not the topPanel.

## Principles

- **Audience: family and friends**, not a public release. Accessibility features such as
  colour-blind support are not a goal. (2026-12-16)
- **Difficulty is `knownBy`**: the share of adults (%) who know the answer. (before 2026-12)
- **Main play is on questions 100–50.** 50 is already rare; below 50 is rare by design,
  so many hard questions are not a problem. (2026-12-16)
- **Fillers** (85–99) come up often; the ideal filler is about 90. Obvious 99 questions are
  welcome but optional: the player needs rest, not only hard ones. (2026-12-16)
- **60–80 is the main playing mass** and must hold interesting questions. (2026-12-16)
- History eras and games may lack fillers; that is fine. (2026-12-16)
- Global `knownBy` calibration is postponed; fix only gross errors for now. (2026-12-16)
- Many mechanics are fine: the player meets them one at a time, at the moment they happen
  ("this kind of question", "this action"), not all at once. (2026-12-16)

## Balance rules

Agreed one by one with the owner (2026-12-17).

1. **One error budget for the whole run; each floor has a price in hearts.** Hearts do not
   come back between floors. A floor's price is how many hearts it eats on average (its
   expected number of errors). A run is won if the floors' prices add up to less than
   the hearts the player has. The starting number of hearts can be raised between runs:
   that is the auto-balance (a weaker player buys more hearts). Bonuses (hints, shields,
   buffs) are also counted in hearts: how many errors they save on average.
2. **Hint values in hearts, for the shop** (owner, 2026-12-18): 50/50 is worth **0.32**
   heart, the dice **0.42**. Why: a hint is spent on a question the player does not know,
   so its value is how much it lowers the error there; the model with thrown-out options
   (absurd 0.75, sensible 0.25, tricky never; usual mix 321, 4 options) gives an error of
   0.651 on such a question. 50/50 removes 2 random wrong options; the one left is absurd,
   sensible or tricky (1/3 each), the error drops to 0.333 (a left absurd one is almost
   always thrown out), so it saves 0.651 − 0.333 = 0.318 on any floor. The dice swaps the
   question for a new one of the same level, which costs 0.651 · (1 − k): it saves
   0.651 · k, 0.42 at knownBy 65 (main play), from 0.59 at 90 to 0.26 at 40. Both are per
   use on an unknown question; on a question taken at random 50/50 would save only
   0.318 · (1 − k) and the dice nothing.
   Earlier (2026-12-17, pure guessing, replaced): the dice 0.5, 50/50 0.25.
   Old reasoning: a hint is used when the player does not know the answer. With 4
   options an unknown answer is an error 3 times in 4 (0.75); 50/50 leaves 2 options
   (0.5), so it saves 0.25 on any floor (less with more options: 6 → 0.17, 8 → 0.13). The
   dice swaps that 0.75 for the price of a new question of the same level, c = 0.75 ·
   (1 − knownBy): it saves 0.75 − c, from 0.68 at knownBy 90 to 0.38 at 50, about 0.5 on
   the main floors.

3. **A floor is built from a budget in hearts** (owner, 2026-12-19): the floor gets N
   debuffs / buffs, and the rest of the budget goes to questions. An effect's price in
   hearts = its share of the question's price (`effectPriceShare`) × the floor's question
   price × the number of questions it covers, so effects priced as a share fit the budget
   on any floor.

### How the prices are calculated (notes, 2026-12-17)

- **Price of a question**: the chance to get it wrong, in hearts. k is `knownBy` as a share
  (0.8, not 80). The share 1 − k does not know the answer and guesses.
  - Regular question, n options: (1 − k) · (1 − 1/n); with the default 4 options
    0.75 · (1 − k).
  - Typed answer: 1 − k (no guessing), always 4/3 of the 4-option price.
    Simple model kept on purpose (owner, 2026-12-19): no guessing, those who know answer
    right, those who do not are wrong; recall vs recognition and misspelt forms are not
    counted. With thrown-out options the regular question is 0.651 · (1 − k), so typed is
    ×1.54 of it. The dice saves k there; 50/50 and +time do not work; a shield saves
    nothing (the second try is again without options). Shown on `balance.html`, also among
    the approved prices as a share (owner, 2026-12-19).
  - Mini-game "which came first" (2 options, k of the event): (1 − k) / 2.
- **Price of a floor or a round**: the sum of its questions' prices (expected errors add
  up). Bonuses and hints are subtracted from it.
- Prices by `knownBy` (4 options / typed):

  | knownBy | 99 | 95 | 90 | 85 | 80 | 75 | 70 | 65 | 60 | 55 | 50 |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | 4 options | 0.008 | 0.038 | 0.075 | 0.113 | 0.15 | 0.188 | 0.225 | 0.263 | 0.3 | 0.338 | 0.375 |
  | typed | 0.01 | 0.05 | 0.1 | 0.15 | 0.2 | 0.25 | 0.3 | 0.35 | 0.4 | 0.45 | 0.5 |

  | knownBy | 45 | 40 | 35 | 30 | 25 | 20 | 15 | 10 | 5 | 1 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | 4 options | 0.413 | 0.45 | 0.488 | 0.525 | 0.563 | 0.6 | 0.638 | 0.675 | 0.713 | 0.743 |
  | typed | 0.55 | 0.6 | 0.65 | 0.7 | 0.75 | 0.8 | 0.85 | 0.9 | 0.95 | 0.99 |

- **Hint value**: a hint is used on a question the player does not know, so its value
  is the error it removes there. 50/50: 0.75 → 0.5 with 4 options. The dice: 0.75 → the
  price of a new question of the same level:

  | Mean knownBy of the level | 90 | 80 | 65 | 50 | 35 |
  |---|---|---|---|---|---|
  | Dice saves, hearts | 0.68 | 0.6 | 0.49 | 0.38 | 0.26 |

- Limits of the model: these are upper estimates for the dice (a player may not swap a
  question they wrongly think they know) and lower ones for 50/50 (a player torn between
  two options gains more). `knownBy` is for adults in general; the family may know more.
- **Wrong-answer levels** (owner, 2026-12-18): a player who does not know first throws out
  an absurd option (level 1) with chance 0.75 and a sensible one (level 2) with 0.25; a
  tricky one (level 3) is never thrown out; then guesses among the rest. (0.8 and 0.5 were
  used first and replaced, owner, 2026-12-18.) Players who know
  are not confused. Error of a player who does not know, and the price at knownBy 65, by
  the 4-option mix (`data/answer-mix.js`):

  | Mix | 111 | 211 | 321 (default) | 332 (no absurd) | 333 (all tricky) |
  |---|---|---|---|---|---|
  | Error of one who does not know | 0.32 | 0.49 | 0.65 | 0.73 | 0.75 |
  | Price at knownBy 65 | 0.11 | 0.17 | 0.23 | 0.26 | 0.26 |

  So the plain table above (pure guessing) is in fact the price of mix 333; with the
  default 321 the real price is about 0.87 of it.
- **Answer mix table** (owner, 2026-12-19), in `data/answer-mix.js`: levels of the wrong
  options by the number of options (rows) and the bias (columns −2 нелепые, −1 без хитрых,
  0 норма, +1 без нелепых, +2 хитрые). Error of one who does not know, by the model above:

  | Options | нелепые | без хитрых | норма | без нелепых | хитрые |
  |---|---|---|---|---|---|
  | 2 | `1` 0.12 | `2` 0.38 | `2` 0.38 | `2` 0.38 | `3` 0.50 |
  | 3 | `11` 0.23 | `12` 0.44 | `13` 0.54 | `23` 0.62 | `33` 0.67 |
  | 4 | `111` 0.32 | `122` 0.60 | `123` 0.65 | `223` 0.70 | `333` 0.75 |
  | 5 | `1112` 0.54 | `1222` 0.69 | `1223` 0.72 | `2223` 0.76 | `2333` 0.79 |
  | 6 | `11122` 0.66 | `11222` 0.71 | `12223` 0.77 | `22333` 0.82 | `22333` 0.82 |
  | 7 | `111222` 0.73 | `111222` 0.73 | `112233` 0.79 | `222333` 0.84 | `222333` 0.84 |
  | 8 | `1112223` 0.79 | `1112223` 0.79 | `1122233` 0.82 | `1222333` 0.84 | `1222333` 0.84 |

  Equal cells in a row: that effect changes nothing at that number of options (only 3
  wrong answers per level). With 7–8 options the whole row spans 0.73–0.84, so the
  answer-level effects barely matter on top of extra options. The mix 211/332 in the
  table above is the old one (now 122/223).
- The discard chances live in `data/answer-mix.js` as `DISCARD_CHANCE` (1: 0.75, 2: 0.25,
  3: 0), and the error table above is recomputed from them on load as `ANSWER_MIX_ERROR`
  (`guessError`), so the balance is changed in one place (owner, 2026-12-19). The game does
  not use it yet.
- Effect names follow the answer mix columns (owner, 2026-12-19): Простодушие → «Без
  хитрых», Полное простодушие → «Нелепые», Коварство → «Без нелепых», Полное коварство →
  «Хитрые»; Напёрстки (+N) and Лупа (−N) are both «Варианты».
- **Effects priced as a share of the question's price** (owner, 2026-12-19): only effects
  that hit those who do not know the answer, so the share is the same on every floor.
  Marked with `priceShare` in `data/effects.js`; `effectPriceShare(effect, power, count)` in
  `data/answer-mix.js` turns it into a share; to be used to build floors and equal choices
  of a debuff / a gift. At 4 options: Без хитрых −8%, Нелепые −51%, Без нелепых +8%,
  Хитрые +15%, Варианты +1 / +2 / +3 / +4: +11% / +18% / +22% / +26% (+1 and +3 approved by
  the owner 2026-12-19; before only +2 or +4), Варианты −1 / −2: −17% / −42%,
  Своя тема 0. Подвох +20%, set by hand (owner, 2026-12-19): +13% by the discard model for
  those who do not know, plus about 7% for the doubt of those who know (1 in 10 misses when
  there is no right answer) at knownBy 65; really more on easy floors and less on hard ones.
  Не спеши +5 s −3% and Спешка −5 s +10%, set by hand (owner, 2026-12-19; the model has no
  time; both now always 5 s, were 1–5). Not in this group: Право на ошибку (one shield, many
  errors on hard floors), Богач / Дырявый мешок (gold). Shown on `balance.html`.

### Debuff "all tricky" by the number of options (DRAFT calculations, 2026-12-18)

Model as above (absurd thrown out 0.75, sensible 0.25, tricky never). Every price is a
coefficient times (1 − k). Base: pure guessing, (n − 1)/n. "All tricky" takes as many tricky
options as the question has (3), then sensible, then absurd. Debuff price = all tricky −
the usual mix. Ratio = price of a usual question / price of the debuff: how many questions
with the debuff cost as much as one extra usual question (the same on every floor).

| Options | Usual mix | All tricky | Base | Usual | All tricky | Debuff | Ratio |
|---|---|---|---|---|---|---|---|
| 4 | `321` | `333` | 0.750 | 0.651 | 0.750 | 0.099 | 6.6 |
| 6 | `12233` | `22333` | 0.833 | 0.784 | 0.816 | 0.032 | 24 |
| 6 | `12223` | `22333` | 0.833 | 0.768 | 0.816 | 0.048 | 16 |
| 8 | `1122233` | `1222333` | 0.875 | 0.821 | 0.843 | 0.023 | 36 |

4 options, by knownBy:

| knownBy | Base | Usual (`321`) | All tricky (`333`) | Debuff | Ratio |
|---|---|---|---|---|---|
| 99 | 0.008 | 0.007 | 0.008 | +0.001 | 6.6 |
| 95 | 0.038 | 0.033 | 0.038 | +0.005 | 6.6 |
| 90 | 0.075 | 0.065 | 0.075 | +0.010 | 6.6 |
| 85 | 0.113 | 0.098 | 0.113 | +0.015 | 6.6 |
| 80 | 0.150 | 0.130 | 0.150 | +0.020 | 6.6 |
| 75 | 0.188 | 0.163 | 0.188 | +0.025 | 6.6 |
| 70 | 0.225 | 0.195 | 0.225 | +0.030 | 6.6 |
| 65 | 0.263 | 0.228 | 0.263 | +0.035 | 6.6 |
| 60 | 0.300 | 0.260 | 0.300 | +0.040 | 6.6 |
| 55 | 0.338 | 0.293 | 0.338 | +0.045 | 6.6 |
| 50 | 0.375 | 0.326 | 0.375 | +0.049 | 6.6 |
| 45 | 0.413 | 0.358 | 0.413 | +0.054 | 6.6 |
| 40 | 0.450 | 0.391 | 0.450 | +0.059 | 6.6 |
| 35 | 0.488 | 0.423 | 0.488 | +0.064 | 6.6 |
| 30 | 0.525 | 0.456 | 0.525 | +0.069 | 6.6 |
| 25 | 0.563 | 0.488 | 0.563 | +0.074 | 6.6 |
| 20 | 0.600 | 0.521 | 0.600 | +0.079 | 6.6 |
| 15 | 0.638 | 0.553 | 0.638 | +0.084 | 6.6 |
| 10 | 0.675 | 0.586 | 0.675 | +0.089 | 6.6 |
| 5 | 0.713 | 0.618 | 0.713 | +0.094 | 6.6 |
| 1 | 0.743 | 0.644 | 0.743 | +0.098 | 6.6 |

For 6 and 8 options each column is its coefficient from the first table times (1 − k).

### Debuff prices (DRAFT calculations, 2026-12-18, not decisions)

A rough first estimate, to be checked by playtesting. Model as above (absurd thrown out
0.75, sensible 0.25, tricky never); a debuff on the options changes only the error of a
player who does not know, so its price is that change times (1 − k). Base: a regular
question with mix 321 costs 0.065 / 0.23 / 0.39 hearts at knownBy 90 / 65 / 40. Mixes from
`data/answer-mix.js` (no bias).

Extra hearts per question:

| Debuff | 90 | 65 | 40 | Share of the price |
|---|---|---|---|---|
| +2 options (6: `33221`) | +0.013 | +0.046 | +0.08 | +20% |
| +4 options (8: `3332211`) | +0.018 | +0.063 | +0.11 | +28% |
| + option "no right answer" (always wrong; counted as sensible…tricky) | +0.007…0.009 | +0.024…0.032 | +0.04…0.056 | +11…14% |
| All tricky (`333`) | +0.01 | +0.035 | +0.06 | +15% |
| No absurd (`332`) | +0.008 | +0.027 | +0.047 | +12% |
| No hints | 0…0.07 | 0…0.05 | 0…0.18 | — |
| Less gold | 0 | 0 | 0 | — |
| Faster timer (15 s), a guess | ≈+0.01 | ≈+0.02 | ≈+0.03 | — |
| Half the time (10 s), a guess | ≈+0.02…0.04 | ≈+0.05…0.1 | ≈+0.08…0.15 | — |

- A debuff on N questions costs N times as much (expected errors add up).
- "No hints": a hint is not lost, only spent on another question, so ≈0 while hints are
  scarce; the upper value is for a player with many hints. Gold costs hearts only through
  the shop. The timer is not in the model: the numbers are guesses; time of answers and
  timeouts should be recorded to check them.
- **Decided (owner, 2026-12-19):** the debuff «Подвох» adds the option «Нет правильного
  ответа», and it is the right one with a fixed chance of 25% (`NO_CORRECT_CHANCE` in
  `script.js`). Why: with 4 options and this one, a fair chance would be 1 / 5 = 20%; 25%
  is a little more, so the option comes up right often enough to be interesting.
  Before: 25 or 50% at random. 1 / (number of options) was considered and dropped the
  same day.
- If "no right answer" is sometimes the right answer, it costs more (it confuses players
  who know); not counted.

Time in the model (being built, 2026-12-18):
- Reading takes about 4 s for the question plus 1 s per option (owner, 2026-12-18): 8 s
  with 4 options, 12 s with 8. The rest of the timer is the time to think.
- A fuller time model (recall time; time measured in "option readings" as a budget that
  speed and upgrades change) was discussed and set aside: the owner does not want to
  complicate the model (2026-12-18). Time debuffs stay rough guesses.

Draft conclusions (not agreed):
1. Option debuffs are worth almost nothing on easy floors (+4 options on 3 questions at
   90: 0.05 hearts) and are felt on hard ones (at 40: 0.32).
2. Their share of the question's price is the same on every floor, so a debuff could be
   measured as a share of the floor's price.
3. Easy floors need debuffs that hit players who know too: time, or a question one level
   higher (90 → 80 doubles the price, about +0.06 per question).
4. Less gold and no hints are not priced in hearts directly; they depend on the shop and
   on the hints the player holds.

## Run

- **Run model approved** (owner, 2026-12-19), simulated on `floors.html` (200 players, the
  defaults there):
  - each floor has an error budget (expected errors): 1.2, 1.5, 1.8, 2.1, 2.4, 2.8, 3.2,
    3.6, 4, 4.4; 27 in all;
  - start: 1 heart, no hints (owner, 2026-12-19; 3 hearts and one of each hint before);
  - gold for a right answer = 0.35 × the question's price × 1000 (35 × the floor's budget:
    42 on floor 1 … 154 on floor 10; ~370 … ~860 a floor); between floors gold buys hearts
    (1000 = 1 heart); XP = gold;
  - player levels: the player starts at level 1 (owner, 2026-12-19). Levels 2 and 3 come
    fast (500 and 3000 more XP, owner 2026-12-19; 200 / 500 and 400 / 1000 tried before) and give +1 heart and +2 hints
    each, so level 3 is the «начальный уровень» (3 hearts, 4 hints; owner). Each later level
    gives +1 heart and +1 hint and costs 12 000 × n XP (n = 1, 2, 3 … for levels 4, 5, 6 …;
    11 000 was tried and taken back, owner 2026-12-19);
  - result (median player): level 2 from run 3, level 3 from run 6; floor 1 cleared on
    run 3, floor 5 on 10, 6 on 15, 7 on 25, 8 on 44, 9 on 68, the win on run ~105
    (12–14 hearts at the start).
  Simplified: a question is wrong with chance budget / 10; hints count as hearts by their
  value; gold buys fractional hearts.

- **A run starts with 1 heart and no hints** (owner, 2026-12-19, for the new run generator).
  The permanent upgrades up to 3 hearts and 1 of each hint are very cheap, so a player gets
  them after the first runs (owner, 2026-12-19); upgrades past that cost more.
- **«Начальный уровень»** (term, owner, 2026-12-19): 3 hearts and one of each hint (the
  bomb, the hourglass, the dice, the shield). The game started a run with it until
  2026-12-19; now it starts with 1 heart and no hints (the bomb was 2 before).
- **Permanent progress: player levels with a choice** (owner, 2026-12-19): XP raises the
  player's level between runs; each level offers 2–3 cards (+1 heart, +1 of a hint at the
  start) and the player takes one. Picked over a pure XP shop (no second currency, a visible
  level, a known pace) and over automatic rewards (no choice). Rough pace (my feel): the
  starting level (3 hearts, one of each hint) after ~10 runs, a level every ~5 runs in the
  middle and ~7 late; after ~100 runs about 10 hearts and 3 of each hint, enough to win.
- **Profiles** (owner, 2026-12-19; built the same day, no profile screen yet): a profile has
  a name, a level, XP, the hearts and hints a run starts with, its own stats (the questions
  answered too, so a profile is not shown its own seen questions first) and its record.
  Settings stay shared. Kept in `squiz.profiles`; the stats and record from before become
  the first profile «Игрок». A new profile starts from the beginning: level 1, 1 heart,
  no hints (owner). «Сбросить» on the stats screen clears only the profile's stats and
  record; its level, XP, hearts and hints stay (my choice).
  Levels are given automatically for now (owner, 2026-12-19; the card choice later): XP as
  in the run model (level 2 at 500, level 3 at 3000 more, then 12 000 × n); levels 2 and 3
  give +1 heart and 2 hints, later levels +1 heart and 1 hint. Which hints is my choice, the
  dearest first: level 2 the dice and the bomb, level 3 the shield and the hourglass, then
  in turn the dice, the shield, the bomb, the hourglass. A level reached mid-run counts
  from the next run. The stats screen shows the level and XP. The portrait (the character's
  stage in `players/`, one per level, `_10` from level 10 on) matches the level (owner).
- **Hero screen** (owner, 2026-12-19; `hero-screen`): «Продолжить» in the menu (owner, 2026-12-19; «Играть» before) opens it; it
  shows the character, the name, the level, an XP bar with «XP in this level / XP to the
  next» and the button «Начать забег» (and «В меню», my choice). A profile has a
  `character` (billy, johny, rita, sara), chosen on the new-character screen; «Игрок» made
  from the old stats is billy (my choice). Layout from the owner's mockup (2026-12-19): the
  portrait on a cream card on the left, about 60% of the screen tall; the name, level and
  XP on the right; the buttons at the bottom. The portrait takes only its sprite's width,
  with no space added around it (owner, 2026-12-19; it was a card half the screen wide with
  the sprite centred); every stage is drawn at the same height, so at the same scale. The portrait
  and the info are centred in the free space between the top edge and the buttons (owner,
  2026-12-19; at the top before). A cheat button «Чит +1» in the top-left corner gives the
  XP up to the next level, with its heart and hints (owner, 2026-12-19); shown only with
  `?cheat` in the address (owner, 2026-12-20; always shown before, my choice).
  Also on the hero screen (owner, 2026-12-19): the rank by level, in one line with the level
  («Уровень 1 · Новичок», owner, 2026-12-19; the rank in orange), the hearts
  and the hints a run starts with (each hint's icon and count, dim at 0), the number of runs
  and the best floor reached (`maxFloor`, «—» before the first). Ranks (owner, 2026-12-19; my
  first list, Новичок … Легенда, replaced): Новичок, Ученик, Любитель, Бывалый, Знаток,
  Эрудит, Эксперт, Ветеран, Мастер, Магистр (level 10 and on; `HERO_TITLES`). Ветеран was
  my pick for the tenth (owner agreed): levels come from runs, and it is about long play,
  next to Эксперт and Мастер, which are about skill. The hearts a run starts with: up to 5
  drawn in a row, from 6 one heart and the number (owner, 2026-12-20; always a heart and the
  number before). Look (owner asked for a glow, 2026-12-19; the rest my
  choice): a warm glow behind the character (inside the portrait's box, so it never
  reaches the iOS panel); the hearts and hints on a tile (its label «В забег» removed,
  owner, 2026-12-19); runs and the best floor
  as two tiles like the stats screen's. «Заново» after a run and the debug start skip the screen.
  «Статистика» left of «В меню» opens the profile's stats (owner, 2026-12-19); the stats
  screen's button is «Назад» and returns to the hero screen (my choice; «В меню» before).
  The runs count grows when a run starts, the stats and XP at every answer, so a run left
  early still counts (owner, 2026-12-20; it was so already). The profile keeps what the hero
  screen showed last (`heroShown`); when the XP has grown since, even after a reload or a
  run left early (owner, 2026-12-20), the hero screen opens with those old values; the XP bar and the XP number then run to the new values; at every level reached
  the level, the rank, the portrait, the hearts and the hints change. My choices: a 0.4 s
  pause first, 1.2 s per level of progress, ease in and out, the new portrait pops.
- **New character** (owner, 2026-12-19; `create-screen`): with no profile the menu has only
  «Новая игра» (no «Продолжить»). It opens the new-character screen: the four
  avatars in a row (their level 1 pictures), each tile as wide as its sprite, no cream
  left and right (owner, 2026-12-19); choosing one shows the name field, which is not focused (only a tap focuses it) and reads «Введите имя» while empty (owner, 2026-12-19). «Создать»
  (shown only once a name is typed and the keyboard is closed, owner 2026-12-19; up to 20 letters, my choice) makes the profile and opens the
  hero screen (my choice). Without a saved profile the old stats and record still become
  «Игрок»; with none of them there is no profile.
- **Player sprites have a transparent background** (owner, 2026-12-19): the cream backdrop
  looked bad on the dark theme. All 40 pictures in `players/` were cut with rembg
  (`isnet-general-use`, alpha matting), no shadow (owner); leftover cream pockets between
  arms and legs were cleaned by hand. The drawing is moved to the centre of its picture, up and
  down and left and right (owner, 2026-12-19): a small child was at the bottom with empty
  space above, so the characters sat at different heights on the hero screen.
  Billy's levels 1–6 are scaled up a little (×1.08 at level 1 down to ×1.01 at level 6;
  owner, 2026-12-19: he looked too small next to Johny); he stays a little shorter (about
  15 px of 724). The hero card and the avatar tiles have no cream
  backdrop any more.
- **XP besides gold** (owner, 2026-12-19): a right answer gives exactly as much XP as gold
  (owner, 2026-12-19).
  Gold is spent in the shop during the run; XP stays between runs (for the permanent
  upgrades, my reading). The gold model itself is not decided yet.

- **Floor generator from the budget** (owner, 2026-12-19; built the same day,
  `makeFloorLayout` in `script.js`, `budget` per floor in `data/levels.js`). The floor's
  budget is spent on:
  - exactly one special question per floor, the mini-game (0.4) or a typed answer (price
    1 − k), never the first question;
  - a curse on every floor: two debuffs to choose from, of two different lengths from 3 to
    10 questions (owner, 2026-12-19; the long one at least 2 longer, my choice), whose
    prices (share × length) differ at most 1.25 times; counted as the mean of the two. It
    may come before the first question and never runs past the floor's end. Curses of 8–10
    are rare, mostly shorter (owner, 2026-12-19): lengths are drawn with weights (`CURSE`
    in `floor-layout.js`, my numbers), so the long offer is 5–7 on ~85% of floors and 8–10
    on ~15%;
  - a gift on half of the floors: two buffs of different lengths (owner, 2026-12-19; 2–6
    questions, my choice) and about the same price, like the curse; counted as the mean;
  - the questions: price p of the norm mix of 4 options, knownBy = 1 − p / 0.651; an effect
    adds its share to the price of every question it covers.
  Difficulty peaks: 2 per floor (one in each half), price ×2, the question after a peak
  ×0.6 (a rest), and a rise of ±15% to the end of the floor; prices are scaled to fit the
  budget, kept within knownBy 1–99. A question is picked with knownBy within ±2 of the
  wanted one, the window widening until it has 3 fresh questions. My choices, not
  discussed: the 50% gift, 2 peaks, ×2 / ×0.6 / ±15%.
  A category choice on every floor (owner, 2026-12-19; worth 0): usually a topic,
  sometimes another category type, era, place, culture layer or world (owner). Weights
  topic 6, the others 1 each (my choice: a topic on ~60% of floors). Titles «Своя тема»,
  «Своё время», «Своё место», «Свой пласт», «Свой мир» (my choice). The two offers are the
  categories of that type of two questions near the wanted knownBy; if two different ones
  are not found, another type is tried, a topic last. An offer may be a group (Естественные
  науки, Искусство…) in place of the question's own category (owner, 2026-12-20): with a
  chance of 0.3 one of the groups the category is in (`GROUP_OFFER_CHANCE`, my number); the
  two offers never overlap (not a group and its member).
  The group «Космос» (`space`: astronomy and cosmonautics) is back (owner, 2026-12-20; it
  was removed on 2026-12-15). Its members stay in their groups too (astronomy in
  Естественные науки, cosmonautics in Техника), so they are in two groups each, and the
  stats list them under both. «Космос» and Естественные науки (or Техника) may be offered
  together: they share a member but neither holds the other. A choice lasts at least 3 questions
  (owner, 2026-12-19): 3–5, set by the layout, and no other event is placed in its first 3
  questions.
  Sometimes two choices on a floor (owner, 2026-12-19): on about 3 floors of 10
  (`TWO_CHOICES_CHANCE` 0.3); one is a topic, the other another type, and they share at
  least 2 questions (owner). Two trains then run at once: a question is taken from both
  categories, or from the newer one alone if there is none (my choice); the second choice
  offers categories among questions of the running train. Replaced: the question level from the floor
  (±1 at random) and the event bag. On floors 6–10 a peak often reaches knownBy 1.
  The generator lives in `floor-layout.js` (shared by the game and `runs.html`, a page that
  lays out a whole run of 10 floors on a button press; owner, 2026-12-19).
- **The generator raises every floor's budget by 25%** (owner, 2026-12-20: floor 10 felt
  easy; nothing else in the balance changed): `BUDGET_TIMES` 1.25 in `floor-layout.js`, so
  1.5, 1.88, 2.25, 2.63, 3, 3.5, 4, 4.5, 5, 5.5. `data/levels.js` and `floors.html` keep the
  run model's budgets. Gold follows the question prices, so it grows by about 25% too.
- **The first 3 questions of floor 1 are plain** (owner, 2026-12-20): no special question,
  no curse, gift or category choice before or over them (`CALM_START` in
  `floor-layout.js`); my choice: no difficulty peak there either. The curse on floor 1 is
  then at most 7 questions long.
- **Every floor has 10 questions** (owner, 2026-12-19; before 4–6 on floor 1, 6–8 on
  floor 2, 8–12 on floors 3–7, 7–10 on floors 8–10): `questions: [10, 10]` in
  `data/levels.js`. The mini-game and the typed question count among the 10.

- Hearts are finite in the game since 2026-12-19 (owner): a run starts with 1 heart and no
  hints (`START_LIVES`, `START_ABILITIES`), so the first error ends it; hints and hearts
  are bought in the shop between floors. Infinite hearts are a debug cheat (owner): with
  `?infinite` in the address a wrong answer costs no heart and the top panel shows ❤️∞
  (2026-12-18 to 2026-12-19 they were always on). Since profiles (2026-12-19) a run starts with the
  profile's hearts and hints, which grow with its level. A shield still breaks on a wrong answer.

- Runs are generated dynamically: balance question difficulty and vary categories. (2026-12-16)
- Error budget under consideration: a successful run is 10 rounds × 10 questions = 100;
  about 15 errors allowed (1 in 7), maybe more. The average run is shorter. (2026-12-16)
- Rough math: P(correct) ≈ k + (100 − k)/4 for k = knownBy and 4 options. An 85% success
  rate needs an average knownBy of about 80. Error cost per question: 90 → 0.075,
  70 → 0.22, 50 → 0.375. (2026-12-16)

## Data

- **All pictures live in `images/`** (owner, 2026-12-20): `images/categories/`,
  `images/characters/`, `images/icons/` (with `icons/categories/` and `icons/characters/`),
  `images/players/` and `images/cover.jpg`. The painted buff and debuff pictures are in
  `images/buffs/` (owner, 2026-12-20; in `icons/` before). Paths in these notes written before that day
  (`icons/…`, `players/…`) mean the same files under `images/`.

### Questions — `data/questions/<topic>.js`

- One file per main topic; history is split by era (`history-<era>.js`, no "future").
  Each history era is treated as a full topic. (before 2026-12)
- `categories`: topic(s), era, place, world (`real` / `fiction` / `abstract`), culture layer.

### Events — `data/events/events.js`

- Base for the "which came first" mini-game; 635 events as of 2026-12-16. Not wired in yet.
- Fields: `year` (negative = BC), `month` (only where reliably known), `knownBy` (share who
  can place it in the right decade, or century for old events), `categories` (same scheme
  as questions), `event`, `tags`. (2026-12-16)
- Dense coverage of 1850–2020, where players have a feel for the era; ancient and medieval
  events serve mostly as anchors. (2026-12-16)
- No legendary dates (e.g. founding of Rome); one clear point in time per event
  ("opened", "began"), not a span. (2026-12-16)

## Question types

The game will have several kinds of questions. (2026-12-16)

1. **Regular question** with complications or buffs. (2026-12-16)
2. **Typed answer**: the player types the answer instead of choosing. (2026-12-16)
   - No timer.
   - Taken from the main question base, but only questions whose answer is a single word
     and unambiguous. Such questions will be marked later (a flag in the question data).
   - Rare: roughly 1 in 50 questions (a first feel, not a final number).
   - Marked in the data with `typed: true` (after `correct`), 2026-12-17: the answer is one
     word of Russian letters in the nominative (or a dictionary form that has no case:
     indeclinable names, adverbs). 3855 of 6787 questions. Found with a morphology
     analyser (pymorphy3); doubtful cases checked by hand against the question.
     `tools/add-questions.js` does not set the flag yet.
   - Alternative right answers: `alt: ['3']` (after `typed`), owner 2026-12-19. Set for the
     58 typed questions «Сколько …» whose answer is a number word («Три»): the digits count
     too. Answers with another common spelling of a foreign word (Сёгун / Шогун, Рагнарёк /
     Рагнарок, Мьёльнир, Ёрмунганд, Ёкодзуна, Темучин, Кетцалькоатль, Тюркие) lose `typed`
     instead (owner, 2026-12-19).
     Other names of a country or a city go to `alt` (Белоруссия → Беларусь, Алматы →
     Алма-Ата, США → Америка, Великобритания → Британия, Нидерланды → Голландия, Англия →
     Великобритания; СССР → Советский Союз, not Союз; ОАЭ → Эмираты, Эверест → Джомолунгма,
     Фудзи → Фудзияма, Денали → Мак-Кинли; owner, 2026-12-19).
     Abbreviations also in Latin letters: СМС → SMS, ГТА → GTA, ДНК → DNA, ВИЧ → HIV,
     НЛО → UFO (owner, 2026-12-19).
     Synonyms and other spellings: Татуировка → Тату, Пилот → Лётчик, Медсестра → Медбрат,
     Ноутбук → Лэптоп, Вторая (chromosome) → 2, Стоматолог → Дантист, Окулист → Офтальмолог,
     Стюардесса → Бортпроводница, Стюард, Ластик → Резинка, Стёрка, Картофель → Картошка,
     Пауэрбанк → Повербанк, Скриншот → Скрин, Шаурма → Шаверма, Диджей → DJ, Ди-джей,
     Риелтор → Риелтер, Мэйдэй → Mayday, Гамбургер → Бургер, Помидор → Томат, Гифка → GIF,
     Гиф, Микроволновка → СВЧ, Кошка → Кот, Собака → Пёс, Конура → Будка, Бегемот →
     Гиппопотам, Дронт → Додо, Ачивка → Ачивмент, Денди → Dendy, Пакман → Пэкмен, Pac-Man,
     Респаун → Респавн, Тиммейт → Тимейт, Катсцена → Кат-сцена; not Геймпад → Джойстик
     (owner, 2026-12-19).
     Names: Мёллер → Мюллер, Бьорк → Бьёрк, Габера → Хабера, Уатт → Ватт, Экзюпери →
     Сент-Экзюпери, Толкин → Толкиен, Кэрролл → Кэролл, Ватсон → Уотсон, Хюррем → Роксолана,
     Сиддхартха → Гаутама, Джибриль → Джабраил, Гавриил; not Ленин → Ульянов (owner, 2026-12-19).
     Other synonyms: Амур → Купидон, Эрот, Цербер → Кербер, Атлант → Атлас, Медуза → Горгона,
     Харакири → Сэппуку, Удалёнка → Дистанционка, Смерч → Торнадо, Двое → 2, Трое → 3,
     Сверху → Вверху, Наверху, Собака (@) → Собачка, Ь → Мягкий знак (owner, 2026-12-19). An `alt` that differs only by ё / э / е
     or й / и is not needed and was removed (Тайланд too) (owner, 2026-12-19).
     `isTypedCorrect` accepts `correct` or any `alt`, in any letter case.
     ё, э and е count as one letter, and й as и: both sides are compared with ё and э
     turned into е and й into и (owner, 2026-12-19).
     Typos are forgiven (owner, 2026-12-19, my plan): answers up to 4 letters none, 5–8
     letters one edit, 9 and more two (Damerau–Levenshtein: replace, insert, delete a letter,
     swap two neighbours; `checkTyped`, `editDistance`). Not when the typed word is any
     option in the base, right or wrong, of any question: that is another word (Австрия is
     not a typo of Австралия). An answer taken with a typo turns green and the field shows
     the right spelling.
   - Built 2026-12-17 (first version): the system keyboard, a text field and a send button
     in the bottomPanel; the picture stays; no timer. The hints panel stays (owner, 2026-12-17):
     50/50 and +time are inactive there, the dice works. Only the exact answer counts,
     in any letter case (spaces around it are ignored). After sending, the field is inactive
     and green or red like an answer option; the right answer is not shown (owner, 2026-12-17). For now the last question of floor 1 is always typed (layout `kinds`).
     Game screen blocks carry `data-kind` (question kinds); `setQuestionKind` shows only
     the current kind's blocks.
   - The iOS keyboard shifts the screen up (the field is at the bottom). Shrinking the
     fixedFrame to the visual viewport (v0.2.5) worked poorly on the iPhone and was
     rolled back (owner, 2026-12-17). The game never focuses a text field: only a tap on
     it does (owner, 2026-12-19; before, a typed question focused its field on arrival).
     The bottomPanel above the picture (v0.2.7) still jumped up a little and was rolled
     back too (owner, 2026-12-17). Decided: leave the shift as it is (owner, 2026-12-17);
     forum tricks (an input made transparent or moved off-screen for the moment of focus)
     were looked at and not taken.
3. **Scouted question**: usually a hard question. Intel is shown for two candidate
   questions, and the player picks which one to answer. (2026-12-16)
   Scouting kinds:
   - by pictures;
   - by one or several known categories;
   - by some of the words of the question.

   Usually one scouting kind is used for both candidates; a mixed kind (several kinds
   combined) should also be supported. (2026-12-16)
4. **Mini-game "which came first"**: see its own section below. (2026-12-16)

These four types are enough for now; no new types until they are built and played.
Extra variety should come from complications/buffs on the regular question rather than
new types. Ideas parked for later: "true or false" (one shown option, reuses question
data) and "guess the year" (slider, reuses the events base). (2026-12-16)

## Floor progress bar

First step, done (2026-12-16): the bar shows only the floor's questions (green/red/grey
segments); event marks between questions were removed, effects are not on the bar.

New look (2026-12-16):
- Made of segments, one per question, all of the same width and height.
- Tall enough to fit an icon in the middle of a segment. The icon marks special
  questions (special question types).
- The bar is desaturated; answered segments fill green (correct) or red (wrong).
- Red/green alone is enough: the game is made for family, colour-blind support is not a goal.
- One tone everywhere: the road ahead is one grey, answered segments one green or one red
  (a pure red, not orange). Difficulty is not shown on the bar. Colour comes only from the
  special-question icons, which are multi-coloured, emoji-like. (2026-12-16) Earlier tries with
  difficulty shades (5, then 3 tones) looked too motley.
- A topic "train" (a run of consecutive questions from one topic) has a blue frame around
  its segments. (2026-12-16)
- Trains can be by other category kinds too; the frame colour tells the kind:
  topic blue, era/place brown, culture layer/world purple. (2026-12-16)
- Trains may overlap in theory (a question can be in two trains at once). (2026-12-16)
- Overlapping trains are drawn as nested frames: the second frame sits inside the first,
  a couple of pixels in. (2026-12-16)

Two bar modes (2026-12-17):
- Normal: as now, thin. Extended: a taller bar with room for a special icon in the middle
  of a segment, shown only where a question is special. For debugging now, maybe later
  for hard games. Nothing else differs.
- Switched on a settings screen (opened from the menu) or with the F key on a computer.
  The choice is kept in the browser.
- Built 2026-12-17: the floor layout has `icons` (an image path by question index, from
  the question kind: `KIND_ICONS` in `script.js`); the mini-game has scales, the typed
  question a pencil (owner, 2026-12-17).
- Icons are our own flat SVG pictures in `icons/` (owner, 2026-12-17), not emoji: emoji
  look different on every system, and some (a treasure chest) do not exist. Drawn so far:
  `scales.svg`, `pencil.svg`, `chest.svg` (for a prize; not used yet).
- Every category and group has a flat SVG icon in `icons/categories/`, chosen one by one
  with the owner (2026-12-17); alternatives stay in the folder with a suffix
  (`ancient-colosseum.svg` …). In `data/categories.js` `icon` is the SVG (shown in the
  stats) and `logo` the old large painted PNG, still shown on the choice screen and on
  badges (owner, 2026-12-17). 11 categories have no painted picture (architecture, celebrities,
  cultures, inventions, medicine, painting, professions, sculpture, society, tech, transport):
  their `logo` was a missing file, so the choice cards and badges showed a broken image; now
  their `logo` is the SVG icon (2026-12-20). The owner made painted pictures for all 11 the
  same day (2026-12-20). The old `technology.png` was renamed to `tech.png` (the Техника
  group) by the owner, and Компьютеры got a new `computer.png`. The new pictures were
  scaled to 512 px like the others.
- The 10 floor characters have flat SVG icons in `icons/characters/NN.svg`, field `icon`
  in `data/levels.js` (owner, 2026-12-17): whole animals, mostly in side view, like classic
  animal icons (heads only were tried first and kept as `NN-face.svg`); no scarves; the
  octopus has a moustache and beard and no mouth. Shown next to the levels in the stats (owner, 2026-12-17).

## Menu

- The cover art is shown whole between the title and the controls. The tagline «Десять
  этажей. Десять хранителей. Одна жизнь.» was removed (owner, 2026-12-19). A cover over the
  whole screen was tried the same day and taken back (owner).
- The record is not shown in the menu (owner, 2026-12-19); the profile still keeps it.
- With a profile, the character's name and level are written over «Продолжить» (owner,
  2026-12-19). The cover does not move for it (owner): the text takes no height and sits
  in the middle of the free space between the picture and the button (owner); with too
  little space, right above the button, over the picture's bottom edge. The name and level
  on the button in place of «Продолжить» were tried the same day and taken back (owner).
- **Profiles screen** (owner, 2026-12-19; `profiles-screen`): a square ⇄ button right of
  «Продолжить» opens it (owner, 2026-12-19; first it hung right of the name and level). My choices, not discussed: a row per
  profile (portrait, name, level), the current one framed in gold; a tap makes it current;
  «Новый персонаж» opens the new-character screen, which has no «Назад»
  (owner, 2026-12-19). Owner, 2026-12-19: «Новый персонаж» is a plain (secondary) button
  right under the last character; the main button at the bottom is «Выбрать»: it opens the
  hero screen of the chosen one (owner, 2026-12-19; first it went back to the menu, «В меню»
  before that). No renaming yet.
  Deleting (owner, 2026-12-19): a separate button with a trash icon (`icons/trash.svg`)
  right of the profile's card (owner), after a confirmation (my choice); if the current profile goes, the first left becomes current; with none left the
  menu has only «Новая игра».

## Floor cards

- **No keepers' scenes at the start and end of a floor** (owner, 2026-12-19): the talk
  screen shows a card instead: a big title over the keeper's picture and one button.
  Floor start: «Этаж 1» and the keeper's name «Дурковатый пёс» under it, «Начать». Floor
  won: «Этаж 1 завершён», «Дальше» (then the shop). Run lost: «Забег окончен», «Дальше»
  (then the hero screen: the result box with «В меню» / «Заново» is not shown since
  owner, 2026-12-20). My choices: the run won reads «Все этажи пройдены»; the
  run-start scene is dropped too; the card hides the effect badges and the hud. The title and the
  keeper are centred together in the free space above the button (owner, 2026-12-19).
  The keeper shows the mood of the card (owner, 2026-12-20): «Этаж N завершён» its `win`
  picture (as after a right answer), «Забег окончен» its `lose` picture.
  A card's new picture stays hidden until it is loaded (owner, 2026-12-20): the old one
  flashed for a moment (the Elephant of the lore card before the dog). The next card's picture is
  loaded ahead (owner, 2026-12-20): the first keeper on the lore card, the next keeper (or
  the victory pictures on floor 10) on a floor's start card; the keeper's moods during the
  floor.
  `data/scenes.js` and `playScene` stay in the code, unused, kept for later (owner,
  2026-12-19); the Owl's intro and run-lost scenes are gone with them.
- **Lore card before a character's very first run** (owner, 2026-12-19): in small print,
  the evil Elephant sits on the 10th floor of a tower; nine enchanted doors bar the way;
  nine royal sages work to lift the spell and need the player's help (text by the owner). My choices: the same card as the floor cards, the
  title «Башня Слона», the Elephant's picture, the text under it, the button «В путь», then
  the «Этаж 1» card; shown when the profile has no runs yet (not on a debug start higher up).

- **The Elephant on a right answer** (owner, 2026-12-20): always `characters/10_win.png`,
  the picture where he takes damage; `10_win2.png` (slumped) was picked at random with it
  before.
- **Victory cards** (owner, 2026-12-20): after every won run, in place of «Все этажи
  пройдены», two cards, then the hero screen: «Слон повержен» with the beaten Elephant
  (`10_win2.png`) and «Вы прошли игру» with the Owl (`08_win.png`) (`VICTORY_CARDS`). My
  choices: the texts under the pictures (the Elephant is beaten and has lost his power, the kingdom is calm (owner's wording); the Owl
  and the sages thank the player, the game is fully passed (owner's wording)) and «Дальше» on both.

## Question screen top row

- One row, as tall as the keeper: hearts in the top left corner with the floor under
  them, the keeper in the middle, gold in the top right corner with the topic titles
  under it. A separate line for hearts and gold above the keeper was tried and rejected:
  it took height from the picture. (2026-12-17)
- The top panel holds: the progress bar, the keeper, topic titles, buff / debuff badges,
  room for hearts and shields, gold, an exit-to-menu button. Layouts are being compared;
  they are switched on the settings screen or with the G key. (2026-12-17)
- The progress bar always spans the full width; layouts with a shorter bar were dropped.
  (2026-12-17)
- The exit button sits on the right (a layout with it on the left was dropped) and is
  square with rounded corners in every layout. (2026-12-17)
- Layouts kept, built 2026-12-17 (2–3 my own choices, not discussed): 2 keeper in the
  middle, 3 keeper on the left, 1 (the default) from the owner's mockup:
  keeper on the left; hearts, shields and gold in three lines beside it; topics in
  capitals in the middle, all lines the same size; a square exit button top right with
  badges on dark tiles under it; no floor label. Shields show as 🛡️ but do not exist in
  the game yet. Exit asks for confirmation, then ends the run.
- The keepers' names are the first ones again (owner, 2026-12-20; from 2026-12-14, renamed
  2026-12-15): Дурковатый пёс, Любознательный котёнок, Смышлёная свинка, Находчивый барсук,
  Хитрая лиса, Проницательный енот, Искусный ворон, Учёная сова, Мудрый осьминог,
  Всезнающий слон.
- Layout 1, right of the keeper (owner, 2026-12-20): «Этаж N» and the keeper's name in two
  lines; under them the hearts flush with the
  left edge of those lines and the gold a little right of the hearts (owner; 1.25rem, my
  number; 0.75rem first, a little more asked). Tried the same day and taken back: the free space split in two halves, the
  hearts in the middle of the left one and the gold of the right one (one heart looked lost
  there); the hearts and the gold pressed to the bottom corners; «Этаж N» left of the exit button or in the free middle; the hearts, the gold
  and the name (with or without «Этаж N» above it) in one column, with equal gaps or pressed
  to the top and the bottom. My choices: «Этаж N» gold and bold, the name muted, both the
  same size.
  The hearts and the gold are larger (owner, 2026-12-20, variant A of two; B put them on
  dark tiles): hearts 1.25rem with a small shadow, the gold 1.375rem bold, the coin 1.2em
  with a warm glow (sizes my choice). Both fit at 375 px with 8 hearts in two rows.
  The two lines (with the exit button centred on them) and the hearts with the gold sit with
  equal gaps above, between and below (owner, 2026-12-20: the lines were too close to the
  top and the hearts too far from the bottom; 0.5rem of room at the top was tried first).
- Topic lines are coloured by category type (topic blue, era/place brown, layer/world
  purple), in every layout. (2026-12-17)
- iPhone Home Screen app: no blur under the iOS panel. A translucent bar blurred the top
  of the game even with extra room, and an opaque `black` bar still blurred.
  (2026-12-17)
- Built 2026-12-17, not yet checked on the phone: no `apple-mobile-web-app-status-bar-style`
  meta tag, and a fixed solid strip (12px, the game background colour) at the top edge.
  iOS 26 fills the iOS panel with the colour of such a strip instead of blurring (rules
  from github.com/rexdotsh/ios-pwa-top-blur). The Home Screen icon must be re-added.
- Tested on the iPhone (v0.4–v0.7, 2026-12-17): a 3px strip brings the blur back; 6px is
  enough (no blur). A strip with an opaque picture over a red `background-color` gave a red
  iOS panel: iOS takes the strip's `background-color`, not its pixels; a picture on the
  strip does not hurt.
- The marginPanel is 6px, on every screen, in the screens' background colour (2026-12-17).
  Screens start at the top edge and leave room for it. The iOS panel gets only a plain
  colour, so a glow cut at its edge looked poor. The owner prefers the marginPanel and the
  iOS panel in the background colour to a black bar (2026-12-17).
- Tested on the iPhone (v0.1.4, 2026-12-17): the topPanel lying over the marginPanel
  (starting at the top edge, higher z-index) works fine: no blur, the iOS panel keeps
  the colour.
- Tested on the iPhone (v0.2.0, 2026-12-17): every screen a fixed, opaque block over the
  whole window, marginPanel hidden. No blur, but the iOS panel's colour flickers on screen
  changes: the shown screen is swapped and fades in from transparent.
- **Decided (v0.2.1, tested on the iPhone, 2026-12-17):** one fixedFrame that is never
  hidden, with the screens inside it (owner's idea). No blur, no flicker, the iOS panel
  takes the fixedFrame's colour. The marginPanel was removed from the code.
- Rule: a screen's background glow must not reach the iOS panel: it dies out by the
  top edge of the page. On the
  game screen the glow is an ellipse 260px wide and 140px tall (radii), centred 140px
  down, so it dies out at the top edge; chosen by the owner from three widths
  (2026-12-17).

## Effects on the question screen

- (Replaced 2026-12-18 by pills on the picture, see below.) Topics (trains) are shown as
  text titles in the free space right of the keeper
  (now under the gold), centred. Small: the font fits the width, up to a modest maximum (an earlier, much
  larger version was rejected). With more than one, the rest are smaller subtitles under
  the first. The counter (questions left) sits right of the name. Not above the question
  text (rejected). (2026-12-16)
- Buffs and debuffs stay badges (not text). (2026-12-16) First on the picture; since
  2026-12-17 in the top panel.
- **Running buffs and debuffs other than categories are not shown at all** (owner,
  2026-12-20): no badges in the top panel, only the trains on the talk and event screens;
  they are still chosen on the curse and gift cards.
- **No effect badges on the talk and choice screens either** (owner, 2026-12-20): the
  running trains are shown only as the pills on the question's picture.
- **Since 2026-12-18 (owner):** the running trains are shown as pills at the top centre
  of the picture, one under another, like the mini-game's years, in place of the topic
  titles in the topPanel (removed). No count of questions left on the pill (owner); it is
  only in the tooltip. Text and border in the type's colour (topic blue, era/place brown,
  layer/world purple) on the dark surface; shown for regular and typed questions, not on
  the mini-game's two pictures (my choice). The question's own categories were shown
  there first for a moment and replaced (owner, 2026-12-18).
- The pills are about 1.5 times larger since 2026-12-20 (owner): font 13 → 20px, the padding
  and the gap between them too.
- **Since 2026-12-19 (owner):** a topic is blue, every other category type (era, place,
  culture layer, world) brown, layer and world included (they were purple): on the pills,
  the effect badges, the choice cards and on `runs.html`.
- Built 2026-12-16 with my own choices, not discussed: title up to 20px, subtitles up to
  14px. The talk and event screens still show all effects as small badges.
- The debuff «Гость сверху» (questions from a higher floor for a few questions) was removed
  (owner, 2026-12-19): its price is not a fixed share of the question's price (+100% on
  floor 2, +15% on floor 6).

## Choices and the timer

- The answer time is 20 seconds (`ANSWER_TIME_MS`); 15 was tried and taken back (owner,
  2026-12-18).

- The timer bar is a neutral colour, the palette's `--muted` (beige), not green; from half
  the time left it turns yellow (`--gold`, at 35%) and is fully bright red from 20% left
  (owner, 2026-12-17/18: no green, through yellow, full red at 20%; the colours were my
  choice).

- Choices (topic for a train, trap curse, shop, path) happen before the next question
  starts, so the timer is not running then. (2026-12-16)

## Path choice

- There must be a path-choice mechanic: at some points the player picks one of several
  paths (sequences of segments). Not necessarily every round. (2026-12-16)

## Shop

- There will be a shop card where the player buys consumables (abilities such as
  `half`, `time`, `swap`) for gold. (2026-12-16)
- The shop mechanic must exist; where it sits is to be found by trying. (2026-12-16)
- Two kinds of things are priced (owner, 2026-12-19): **shop goods** have a fixed price
  that does not depend on the floor: a heart, a shield until the first error, a shield for
  one question, the bomb (50/50), the dice, +time. **Buffs and debuffs** are measured as a
  share of the question's price, so their price in hearts depends on the floor.
- Lives (a heart, «Щит бесконечный») and consumables (the bomb, the dice, «Щит +1», +time)
  are bought for the current run only (owner, 2026-12-19).
- **Built 2026-12-19:** a shop screen («Лавка») between floors, after the floor is won and
  before the next keeper's talk. It sells what the game can already give: a heart (1000),
  the dice (420), the bomb (320); price = value in hearts (`data/prices.js`) × 1000. A good
  the player cannot afford is greyed out. The hourglass costs 200: 0.2 heart set by hand
  (owner, 2026-12-19; the model has no time, and if nobody buys it, that is fine). It sets
  the time left to 20 s, even if the floor's timer was shorter (owner, 2026-12-19; before it
  added 10 s). Not sold
  yet: the two shields (not built). To test the shop, start a run with `?gold=5000`. Infinite hearts stay a debug cheat (owner).
- The shield («Щит», 350) is sold too since 2026-12-19.
- **Exchange rate: 1 heart = 1000 coins** (owner, 2026-12-19); `COINS_PER_HEART` in
  `data/prices.js`. Gold effects (Богач, Дырявый мешок) and shop prices are counted by it.
  **Gold income by the run model** (owner, 2026-12-19; before: as many coins as the floor
  number): a right answer gives 0.35 × the question's price × 1000 (`GOLD_TIMES`,
  `goldReward` in `script.js`), the price being the one the floor layout set for that
  question, effects included; on average 42 coins an answer on floor 1 … 154 on floor 10,
  420 … 1540 for a whole floor right. A right answer after the shield gives none.

## Consumables

- The torch (lifted the strongest debuff) was removed: not interesting (owner, 2026-12-17).
- 4 active consumables, in the slots where the hint buttons are now. Dice is one of them;
  the other three are not chosen yet. (2026-12-16)

- The hint panel (in the game and in the shop) is hidden while the run has had no hints;
  it shows from the first hint bought and stays when they run out; a hint with 0 charges
  is an empty slot without its icon (a raised shield keeps it until used) (owner,
  2026-12-19).
- Hearts go in rows of at most 5, up to 2 rows (owner, 2026-12-20: with 10 in one row they
  did not fit the top panel); with more than 10 one heart and the number of hearts left
  (owner; 3 rows up to 15 were tried the same day).
- Hearts and coins are our own SVG icons (`icons/heart.svg`, `heart-lost.svg`, `coin.svg`),
  not emoji (owner, 2026-12-20): in the top panel, the shop and on the hero screen.
- Hint order everywhere (the game, the shop's hint panel, the hero screen): the bomb, the
  dice, the hourglass, the shield (owner, 2026-12-20; the dice and the hourglass swapped).
- Hint buttons have flat colour icons, in the style of the bar's scales and pencil
  (owner, 2026-12-17): the dice for `swap`, a bomb for `half` (50/50), an hourglass for
  `time`. Files in `icons/` (`dice.svg`, `bomb.svg`, `hourglass.svg`), loaded as images
  (with `?v=`), so an edit of the file shows in the game (owner, 2026-12-17). One-colour icons in the text colour were tried first and read worse than
  the coloured scales and pencil (owner, 2026-12-17).

- Dice ("кубик", the `swap` ability): replaces the current question, or rerolls the two
  topics offered for a topic train. (2026-12-16)

- A passive consumable "second chance": it triggers by itself on a wrong answer. The
  heart is not lost and the player answers the same question again; a second wrong answer
  costs a heart. (2026-12-16)
- At most one shield per question: with two shields, a second wrong answer on the same
  question still costs a heart. (2026-12-16)
- Hearts and shields have separate indicators. (2026-12-16)
- Two kinds of shield only (owner, 2026-12-19): **«Щит +1»**, a consumable switched on by
  the player for one question, and **«Щит бесконечный»**, a kind of life: on at once and
  until the first error. A shield for 1–5 questions (the effect «Право на ошибку», duration [1, 5])
  is not one of them. In the code now (2026-12-19) the shield is that effect, and on an
  error it only takes the heart, with no second try.
- **Built 2026-12-19: the consumable «Щит»** (named so by the owner; «Щит +1» before), the
  4th hint button (`shield`, `icons/shield.svg`). The player raises it during a question
  (the button stays lit); a wrong answer then turns yellow and is dropped, the heart is not
  lost and the player answers again (a typed answer: the field flashes yellow and is
  cleared). The second answer is green or red as usual (owner, 2026-12-19). Right on the
  second try: no gold, the bar segment turns yellow (owner); in
  the question stats it counts as a miss (my choice). My choices, not discussed: the timer
  goes on (no restart); time running out is not saved, the shield is then lost; the dice
  after raising it spends the shield. Not on the mini-game (owner, 2026-12-19): with two
  options the second try is a sure win. Not on a typed answer either (owner, 2026-12-19): the button
  is inactive there. Sold in the shop for 350 (1 at the start for testing until 2026-12-19).
- On an error a shield gives a **second try** (owner, 2026-12-19): the heart is not lost,
  the chosen wrong option is removed and the player answers the same question again; a
  second error costs a heart. By the model (4 options, mix «норма»): the lasting shield is
  worth 0.54 heart on any floor, the shield for one question 0.35 (used on a question the
  player does not know); see the shield tables on `balance.html`.

## Topic trains

- A topic is given as a block of consecutive questions ("pick the topic of the next three
  questions"), not as scattered single questions. (2026-12-16)
- The player chooses from 2 topics. The topics can be rerolled with the dice: the same
  consumable that swaps a question (`swap` ability). (2026-12-16)
- Rough target: about 20–25% of questions in topic trains, about one train per floor
  (my estimate, not yet agreed). (2026-12-16)
- In the balance a topic train is worth 0 (owner, 2026-12-19): the player picks from 2
  topics, and both may be good or both bad for them, so its value cannot be counted.

## Mini-game: which came first

- Two events, the player says which was earlier. (2026-12-16)
- Probably only time is compared (not size, price…); the question is always
  «Что было раньше?» (owner, 2026-12-17, "наверное").
- Screen: under the question, two wide buttons, each the full width of the screen, one
  per event (owner, 2026-12-17). The hints panel stays under them (owner, 2026-12-17);
  which hints work there is not decided. In place of the one picture there are two, side
  by side: left and right, one per event (owner, 2026-12-17).
- Built 2026-12-17 (first version), question kind `compare`; for now the second question
  of floor 1 is always the mini-game (owner). My own choices, not discussed: the left
  picture goes with the top button; the usual timer runs; 50/50 is inactive (two
  options), +time and the dice (a new pair) work; after the answer each picture
  shows its event's year in a green or red pill at the bottom, over the picture (the
  year must not be added to the button: it made the layout jump; owner, 2026-12-17); right and wrong count like a question (gold, a heart), but the
  mini-game is not in the question stats. Pairs: within the gap window of the first
  event's year, from different topics where possible, never the same year, no event twice
  in a run.
- **Gap window** (owner, 2026-12-19; replaced the era steps 1–15 / 3–40 / 20–300): the
  smallest gap by the first event's year, straight lines between the points 2020 → 1 year,
  1980 → 5, 1900 → 10, 1800 → 50, 1600 → 100, 0 → 400 (1 after 2020; before 0 the last line
  goes on: −1000 → about 590); the largest gap is 3 times the smallest. `PAIR_MIN_GAP`,
  `PAIR_MAX_GAP_TIMES` in `script.js`. Why: the older the event, the rougher its date is
  known (the smallest gap is about 20% of its age), and the 20th century is remembered
  best (8–11%); ×3 keeps both hard and easier pairs, and every event has at least 3
  partners in the base (×5 gave many obvious pairs, ×2 only hard ones).
- **Well-known events on the first floors** (owner, 2026-12-19): both events of a pair need
  `knownBy` at least 40 on floor 1, 30 on floor 2, 25 on floor 3, 20 on floor 4, any after
  (`PAIR_MIN_KNOWN_BY`; the numbers are my choice). If no pair is found, the limit is
  lowered step by step. 47 of 635 events have 40 and more, 112 have 30.
  Its floor-bar icon is the scales (owner, 2026-12-17; ⏳ before), shown in the extended bar.
- Interest comes from a non-obvious answer, not the topic: events close in time from
  different areas, or a counter-intuitive order (fax before the telephone). Comparing
  the invention of cinema with the fall of Rome is boring. (2026-12-16)
- Planned two layers (not built yet): hand-written "surprise" pairs with a short comment
  after the answer, and auto pairs with an era-dependent gap window
  (after 1900: 1–15 years; 1700–1900: 3–40; before 1700: 20–300) from different areas.
  (2026-12-16)

## Sounds

- **Sounds from `sound/`** (owner, 2026-12-20): short WAV files, played with Web Audio (my
  choice: `<audio>` lags on the iPhone and plays one sound at a time; iOS starts the sound
  only after the first touch). Where each plays (my plan, approved by the owner):
  `answer_correct1`…`4` a right answer, one of the four at random (owner, 2026-12-20;
  one `answer_correct` before), `answer_wrong` a wrong one, `time_up` time ran out,
  `answer_wrong_second_chance` a wrong answer taken by the shield, `hurry_up` (1 s long) in a loop in the last 3 s of
  the timer; an answer or the end of the time stops it (owner, 2026-12-20), and so does the
  hourglass giving the time back, `victory` the
  card «Этаж N завершён» and a won run, `defeat` «Забег окончен», `level_up` every level
  reached on the hero screen, `click` every button but the answers (owner). A won run has
  the same sound as a won floor (owner). No sound setting (owner).
  `level_up` is an MP3 (owner, 2026-12-20); a sound in another format than WAV is listed in
  `SOUND_FORMATS` in `script.js`.

## Open questions

- Which surprise pairs to keep (40 samples were shown on 2026-12-16, no verdict yet).
- Auto-pair rules: topic mixing needs a test on real samples.
- How the mini-game fits into a run.
- Price of the mini-game: **0.4 heart on any floor** (owner, 2026-12-19), set by hand in
  `data/prices.js`. The model «right if both events are known, else a coin», (1 − k₁k₂) / 2,
  gave 0.48 over 3000 pairs: event `knownBy` («can name the decade») is low, median 15, so
  even easy pairs (the atomic bomb before the Moon landing) came out near a coin.
- Topic trains: always 3 questions or 2–5? Is a forced
  (unchosen) topic a debuff? Does a chosen topic raise difficulty?
- Trains: how to tell era from place when both are brown?
- Route display: maybe (not final) the route is shown as a top panel during all questions
  and shops. (2026-12-16)
- Path choice: how often? How many paths (2?) and how long? What differs between paths
  (difficulty, shop, special questions, trains, buffs/debuffs)? Is everything on a path
  visible in advance? How is a fork drawn on the bar?
- Shop: a segment on the bar in place of a question, or only between floors? Needs
  playtesting. How often? Prices and
  assortment (fixed or random)? Can it sell buffs too?
- Active consumables: which three join the dice? Likely a bomb that does 50/50 (the
  current `half`) (2026-12-16, not final). For the other two even the mechanics are open
  (candidates: the current `time`; a picture hint; an "audience poll"; a
  "topic" consumable that starts a topic train on demand, idea of 2026-12-16). Questions
  follow each other with no pause, so the topic consumable would be used during a
  question and replace it, like the dice; the topic choice comes before the new question
  starts.
- Second chance: is the chosen wrong option removed (surely yes)? Does the timer restart?
  Is gold paid for a correct second try? Is there a cap on shields held? Icon: leaning to
  just a shield, maybe called "щит" (2026-12-16, not final).
- Chest questions (idea, 2026-12-16): a special question marked as a chest; buffs come
  from it only if the player opens it (answers correctly). Is a chest harder than usual?
  Is the buff random or chosen? Is the chest visible on the route in advance?
- How other buffs/debuffs are shown on the bar. Proposed: a thin band under the covered
  segments with the effect icon at its start; not agreed. Its colours must not clash with
  the train frames (blue, brown, purple are taken).
- Typed answer: word forms are not handled on purpose; a form one letter off («Пушкина»)
  often passes as a typo, a longer one («Пушкиным») does not. Is that fine?
- Trains as frames or as strips under the segments (mockup of 2026-12-16 shows both)?
- The bar mockups still felt overloaded (2026-12-16). Should the bar show less: only
  grey/green/red, special icons and the current marker, with trains and effects shown in
  the question card instead?
- Progress bar: are special icons visible ahead of time or only on arrival? How is the
  current segment marked? What if a floor has too many segments for a phone width?
- Scouted question: how many pictures / categories / words are revealed? How often does
  this type come up? In the mixed kind, is the mix the same for both candidates?
