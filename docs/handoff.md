# Handoff notes

Where the work stands, for the next session (written 2026-12-16, moving from the cloud
session to Claude on the PC). Design decisions themselves are in `docs/design.md`; working
rules are in `CLAUDE.md`. Scripts for the data are in `tools/` (see `tools/README.md`).

## How the owner works

- Talks in Russian, short messages. Answer in Russian, briefly; "покороче" means shorter.
- Thinks out loud about design: record each decision in `docs/design.md` right away, put
  "наверное", "как вариант", "не точно" items under Open questions, not as decisions.
- Likes to see options side by side: for UI, a mockup or a screenshot of the real game with
  the variants injected, then a short recommendation and one question.
- Tables of numbers: show the current number, and a change as a green "+N" or red "−N"
  (coloured text, no icons).
- Never commit on your own; commit and push only on «комит и пуш» (one command, one commit).
  The owner works on `main`.
- A Stop hook keeps asking to commit and push. Do not answer it with «Сам не коммичу, жду
  «куш»» or a list of what is uncommitted: the owner does not want that line (2026-12-17).
  If the last message asked a question, just repeat the question; otherwise say nothing more.
- In a brainstorm, answer very briefly: one point at a time, wait for the owner's OK
  (2026-12-17).

## Done in the last session

- Questions: thin topics expanded (money, food, animals, celebrities) and a base-wide check
  fixed (duplicates, options over 28 chars, sound-alike options). About 6800 questions.
- Events base for "which came first": `data/events/events.js`, 635 events, not wired in.
- `CLAUDE.md` and `docs/design.md` created.
- Floor progress bar simplified: only the floor's questions (grey / green / red segments);
  the event marks between questions were removed. Events still happen, they are just not
  shown ahead.

## Design discussion in progress (details in docs/design.md)

- Bar: kept minimal. Mockups tried: difficulty shades (too motley), one tone with coloured
  emoji-like icons for special questions, train frames vs strips. The owner felt the bar
  was overloaded; decision so far: the bar shows only the questions.
- Train (topic) titles: shown as a title instead of on the bar. Candidates: large at the
  top right of the keeper (stacked when 2–3), or one line above the picture. The counter
  of questions left always sits right of the name. Not above the question text.
  My recommendation was "above the picture"; the owner has not chosen yet.
- Buffs/debuffs on the question screen: place not chosen (top right of the keeper, where
  they are now, or near the timer). Not on the consumable row.
- Consumables: 4 active slots (dice = `swap` is one; bomb 50/50 likely), passive shield
  ("second chance"), shop (place to be found by trying).

## Possible next work (not requested yet)

- Small topics: superstitions, religion, cosmonautics, century21.
- Scan for too many questions of one template.
- Review the 40 sample "surprise" pairs for the mini-game; test auto-pair rules.
- Flag questions suitable for the typed answer.

## Game screen layout (for mockups)

Top row: the floor keeper (a character, e.g. the dog) on the left, then hearts / gold /
floor, then active effects on the right (big icons with a glow and a counter). Below:
the floor bar, the picture (from Pixabay), the timer bar, the question, 4 answers, and the
row of consumable buttons at the bottom. Category icons exist for every category
(`data/categories.js`, `categories/*.png`). Test effects with the URL parameter
`?effects=rich:2:3,topic:history:3`.
