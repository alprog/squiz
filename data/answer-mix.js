'use strict';

// Which wrong answers a question shows, by plausibility level:
// 1 absurd, 2 sensible, 3 tricky (every question has 3 wrong answers per level).
// Key: total number of answer options (correct one included).
// Columns: bias −2 (Полное простодушие: нелепые), −1 (Простодушие: без хитрых), 0 (no effect:
// норма), +1 (Коварство: без нелепых), +2 (Полное коварство: хитрые).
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
