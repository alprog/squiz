# Tools

Small Node scripts for working on the question and event data. Run them from the repo root.

## Question drafts

New questions are written as draft lines, one per question:

```
knownBy|categories|question|tags|correct|w1;w1;w1|w2;w2;w2|w3;w3;w3
```

Example: `90|animals,real|Кто ходит боком?|crab,beach|Краб|Белка;Слон;Жираф|Омар;Креветка;Рак|Лангуст;Мечехвост;Паук`

The first category is the topic (file name). Tags are English and taken from the question.

| Script | What it does |
|---|---|
| `node tools/check-draft.js draft.txt` | Checks the draft format: 8 fields, 3 options per level, 9 distinct wrong options, none equal to the answer, options ≤ 28 chars, English tags. Prints counts by knownBy and topic. |
| `node tools/similar.js draft.txt \| grep -A1 -E '^(1.00\|0.[6-9])'` | Finds existing questions most similar to each draft line (reworded duplicates). |
| `node tools/answers.js Краб Омар ...` | For each answer: existing questions with the same answer (`=`) or naming it (`~`). |
| `node tools/add-questions.js <topic> draft.txt [fix.js]` | Merges draft lines into `data/questions/<topic>.js`, sorted by knownBy, keeping `typed` and `alt`. For history give the era file (`history-ancient` …): its draft lines start with `history` and include the era. An optional fix module edits the list first: `module.exports = (qs) => { ...; return qs; }` (pass an empty draft to only apply a fix). |

## Whole base

| Script | What it does |
|---|---|
| `node tools/check-all.js report.txt` | Base-wide check: long options, broken structure, repeated options, wrong options containing the answer, tags, repeated questions, same answer with a similar question. Most `contains` and `sameAnsSim` hits are false positives (numbers, Е/Ё, honest traps): read them. |
| `node tools/browser-check.js` | Loads the game in headless Chromium (Playwright), prints the question count and page errors. Serve the repo first: `python3 -m http.server 8123`. |

## Events

| Script | What it does |
|---|---|
| `node tools/add-events.js drafts...` | Appends events to `data/events/events.js`. Draft line: `year\|month\|knownBy\|topics\|place\|event\|tags` (month 0 = unknown, place may be empty). Era is set from the year; duplicates of the event text are an error; the file is sorted by year and month. |
