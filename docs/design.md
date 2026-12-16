# Design notes

Decisions about the game, so they are not lost between sessions. Newest details may be added
to any section; each decision carries the date it was made.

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

## Run

- Runs are generated dynamically: balance question difficulty and vary categories. (2026-12-16)
- Error budget under consideration: a successful run is 10 rounds × 10 questions = 100;
  about 15 errors allowed (1 in 7), maybe more. The average run is shorter. (2026-12-16)
- Rough math: P(correct) ≈ k + (100 − k)/4 for k = knownBy and 4 options. An 85% success
  rate needs an average knownBy of about 80. Error cost per question: 90 → 0.075,
  70 → 0.22, 50 → 0.375. (2026-12-16)

## Data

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

New look (2026-12-16):
- Made of segments, one per question, all of the same width and height.
- Tall enough to fit an icon in the middle of a segment. The icon marks special
  questions (special question types).
- The bar is desaturated; answered segments fill green (correct) or red (wrong).
- Red/green alone is enough: the game is made for family, colour-blind support is not a goal.
- An unanswered segment is one of several shades of grey by the question's difficulty;
  after the answer it fills with the matching shade of green or red. Brightness/saturation
  tells the level. (2026-12-16)
- A topic "train" (a run of consecutive questions from one topic) has a blue frame around
  its segments. (2026-12-16)
- Trains can be by other category kinds too; the frame colour tells the kind:
  topic blue, era/place brown, culture layer/world purple. (2026-12-16)
- Trains may overlap in theory (a question can be in two trains at once). (2026-12-16)
- Overlapping trains are drawn as nested frames: the second frame sits inside the first,
  a couple of pixels in. (2026-12-16)

## Topic trains

- A topic is given as a block of consecutive questions ("pick the topic of the next three
  questions"), not as scattered single questions. (2026-12-16)
- The player chooses from 2 topics. The topics can be rerolled with the dice: the same
  consumable that swaps a question (`swap` ability). (2026-12-16)
- Rough target: about 20–25% of questions in topic trains, about one train per floor
  (my estimate, not yet agreed). (2026-12-16)

## Mini-game: which came first

- Two events, the player says which was earlier. (2026-12-16)
- Interest comes from a non-obvious answer, not the topic: events close in time from
  different areas, or a counter-intuitive order (fax before the telephone). Comparing
  the invention of cinema with the fall of Rome is boring. (2026-12-16)
- Planned two layers (not built yet): hand-written "surprise" pairs with a short comment
  after the answer, and auto pairs with an era-dependent gap window
  (after 1900: 1–15 years; 1700–1900: 3–40; before 1700: 20–300) from different areas.
  (2026-12-16)

## Open questions

- Which surprise pairs to keep (40 samples were shown on 2026-12-16, no verdict yet).
- Auto-pair rules: gap windows and topic mixing need a test on real samples.
- How the mini-game fits into a run.
- Topic trains: always 3 questions or 2–5? Is a forced
  (unchosen) topic a debuff? Does a chosen topic raise difficulty?
- Trains: how to tell era from place when both are brown?
- How other buffs/debuffs are shown on the bar. Proposed: a thin band under the covered
  segments with the effect icon at its start; not agreed. Its colours must not clash with
  the train frames (blue, brown, purple are taken).
- Typed answer: how strictly to match (case, ё/е, typos, word forms); whether to accept
  alternative spellings listed in the data; how the flag is named.
- Progress bar: are special icons visible ahead of time or only on arrival? How is the
  current segment marked? What if a floor has too many segments for a phone width? What
  replaces the current event marks between questions?
- Scouted question: how many pictures / categories / words are revealed? How often does
  this type come up? In the mixed kind, is the mix the same for both candidates?
