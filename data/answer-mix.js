'use strict';

// Which wrong answers a question shows, by plausibility level:
// 1 absurd, 2 sensible, 3 tricky (every question has 3 wrong answers per level).
// Key: total number of answer options (correct one included).
// Columns: bias −2 (Полное простодушие), −1 (Простодушие), 0 (no effect), +1 (Коварство), +2 (Полное коварство).
// Each string lists the levels of the wrong answers; order does not matter.
const ANSWER_MIX = {
  2: ['1', '2', '3', '3', '3'],
  3: ['11', '21', '32', '33', '33'],
  4: ['111', '211', '321', '332', '333'],
  5: ['2111', '2221', '3321', '3322', '3332'],
  6: ['22111', '32211', '33221', '33222', '33322'],
  7: ['222111', '322211', '333221', '333222', '333222'],
  8: ['3222111', '3322111', '3332211', '3332221', '3332221'],
};
