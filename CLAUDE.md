# squiz

A roguelike quiz game in plain HTML/CSS/JS, hosted on GitHub Pages.
Content (questions, events, UI text) is in Russian; code and comments are in English.

## Working rules

- Never commit or push on your own. The owner commits; commit only on an explicit command
  («комит и пуш», «закомить»), and one command covers one commit.
  «куш» is short for «комит и пуш» and means exactly the same, version step included.
  «мажорный куш» / «мажорный комит и пуш»: the same, but raise the middle number by one
  and set the last to 0 (v0.1.4 → v0.2.0).
- On every «комит и пуш», raise the last number of the version shown on the main menu by
  one (`index.html`, `.version`: v0.1.1 → v0.1.2 → v0.1.3 …) and include it in that commit.
  The version is three numbers since 2026-12-17; v0.8 is followed by v0.1.1.
  In the same step, put the new version into every local file address in `index.html`
  (`style.css?v=0.1.2`, `script.js?v=0.1.2`, `data/...js?v=0.1.2`), so Safari and the iPhone
  Home Screen app do not keep old cached files (GitHub Pages caches every file).
  After the push, tell the owner which version was pushed (e.g. "запушена v0.1.2").
- When asked a question, just answer it. Don't start changing things.
- Before a larger change to a topic or mechanic, show the current state and a plan, and wait for OK.
- Keep design decisions in `docs/design.md` (imported below). Record a decision there as soon
  as it is made, with the date and the reason. Don't record guesses as decisions: unsure items
  go to "Open questions".
- Don't change the question-selection code unless asked.

## Question content rules

- Pixabay `tags` are English and taken from the question, never from the answer.
- Every option (correct and wrong) is at most 28 characters.
- No wrong option may be correct or a synonym of the answer.
- No sound-alike wrong options (they are an indirect hint).
- Using the answer in the question, or mentioning another question's answer, is fine.
- The same answer for different questions is fine if the facts differ. Only the same fact
  (even reworded or reversed) is a duplicate.
- Wrong options: level 1 absurd, level 2 sensible, level 3 tricky; three each.
- Culture layer (high / folk / mass / geek) only where culture applies; never list `foreign`.
- Avoid sensitive Russian politics after 2000.
- Never add a question listed in `docs/rejected-questions.md` (in any wording); when the
  owner removes a question for good, add it there.
- Delete questions only for strong reasons: duplicates, objectively bad questions, too many
  of the same template. Never just for being hard.

## Where things are

- `docs/handoff.md`: where the work stands and how the owner likes to work. Read it at the
  start of a session.
- `tools/`: scripts for checking and adding questions and events (`tools/README.md`).

@docs/design.md
