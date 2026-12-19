'use strict';

// Which wrong answers a question shows, by plausibility level:
// 1 absurd, 2 sensible, 3 tricky (every question has 3 wrong answers per level).
// Key: total number of answer options (correct one included).
// Columns: bias −2 (effect «Нелепые»), −1 («Без хитрых»), 0 (no effect: норма),
// +1 («Без нелепых»), +2 («Хитрые»).
// Each string lists the levels of the wrong answers; order does not matter.
// Table by the owner (2026-12-19, corrected the same day). Where two cells of a row are
// equal, that effect changes nothing at that number of options (each level has only 3
// wrong answers).
const ANSWER_MIX = {
  2: ['1', '2', '2', '2', '3'],
  3: ['11', '12', '13', '23', '33'],
  4: ['111', '122', '123', '223', '333'],
  5: ['1112', '1222', '1223', '2223', '2333'],
  6: ['11122', '11222', '12223', '22333', '22333'],
  7: ['111222', '111222', '112233', '222333', '222333'],
  8: ['1112223', '1112223', '1122233', '1222333', '1222333'],
};

// Balance model: a player who does not know the answer first throws out each wrong option
// with this chance by its level, then guesses among the rest (the correct one is never
// thrown out). Edit these to change the balance; ANSWER_MIX_ERROR is recomputed on load.
const DISCARD_CHANCE = { 1: 0.75, 2: 0.25, 3: 0 };

// Chance that a player who does not know the answer picks a wrong one, for a mix string.
// Sum over how many options of each level stay (binomial), of P / options on screen.
function guessError(mix) {
  const counts = [1, 2, 3].map((level) => [...mix].filter((l) => Number(l) === level).length);
  const keepChances = (level) => {
    const n = counts[level - 1];
    const keep = 1 - DISCARD_CHANCE[level];
    const choose = (k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
    return Array.from({ length: n + 1 }, (_, k) => choose(k) * keep ** k * (1 - keep) ** (n - k));
  };
  const [p1, p2, p3] = [1, 2, 3].map(keepChances);
  let guess = 0;
  p1.forEach((pa, a) => p2.forEach((pb, b) => p3.forEach((pc, c) => {
    guess += pa * pb * pc / (1 + a + b + c);
  })));
  return 1 - guess;
}

// Same shape as ANSWER_MIX: the guess error of every cell.
const ANSWER_MIX_ERROR = Object.fromEntries(Object.entries(ANSWER_MIX)
  .map(([count, row]) => [count, row.map(guessError)]));

// Share of the question's price that an effect adds (+0.15 = +15%; a buff is negative),
// for an effect with priceShare (data/effects.js) at this power, on a question with
// `count` options and no other effect. Only those who do not know the answer are hit, so
// the share is the same on every floor. undefined for an effect without priceShare.
function effectPriceShare(effect, power = 1, count = 4) {
  const share = effect.priceShare;
  if (!share) return undefined;
  if (share.fixed !== undefined) return share.fixed;
  const base = ANSWER_MIX_ERROR[count][2];
  if (share.bias !== undefined) {
    const column = Math.min(4, Math.max(0, 2 + share.bias));
    return ANSWER_MIX_ERROR[count][column] / base - 1;
  }
  const options = Math.min(8, Math.max(2, count + share.options * power));
  return ANSWER_MIX_ERROR[options][2] / base - 1;
}
