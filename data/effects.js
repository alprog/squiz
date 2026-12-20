'use strict';

// Buffs and debuffs that last for several questions.
// kind: 'buff' or 'debuff'.
// duration: [min, max] number of questions the effect lasts.
// power: [min, max] strength of the effect, in the unit described by powerUnit;
//   absent when the effect has no strength (strength variants are separate effects,
//   e.g. smart / very_smart).
// powerStep: optional; the power is then min, min + step, … up to max.
//   With powerUnit 'category' the power is a topic id (data/categories.js) instead of a number.
// Balance comes from the pair (power, duration): a strong effect for a short time
// versus a weak one for long.
// priceShare: only on effects whose price is a fixed share of the question's price, the
//   same on every floor (owner, 2026-12-19); used to build floors and equal choices of a
//   debuff / a gift. { bias: n }: the answer mix column shifts by n (data/answer-mix.js);
//   { options: n }: n options more per point of power; { fixed: x }: always x.
//   effectPriceShare() in data/answer-mix.js turns it into a share (+0.15 = +15%).
//   Effects without it are priced in other ways (gold, time, hearts) or not at all.
const EFFECTS = [
  // Plausibility of the wrong answers (levels 1–3 in the question files); the exact mix
  // for every number of answers is in data/answer-mix.js.
  {
    id: 'dump',
    kind: 'buff',
    name: 'Без хитрых',
    description: 'Среди неверных вариантов нет хитрых.',
    icon: 'images/buffs/dump.png',
    duration: [1, 5],
    priceShare: { bias: -1 },
  },
  {
    id: 'veryDump',
    kind: 'buff',
    name: 'Нелепые',
    description: 'Все неверные варианты нелепые.',
    icon: 'images/buffs/very_dump.png',
    duration: [1, 5],
    priceShare: { bias: -2 },
  },
  {
    id: 'smart',
    kind: 'debuff',
    name: 'Без нелепых',
    description: 'Среди неверных вариантов нет нелепых.',
    icon: 'images/buffs/smart.png',
    duration: [1, 5],
    priceShare: { bias: 1 },
  },
  {
    id: 'verySmart',
    kind: 'debuff',
    name: 'Хитрые',
    description: 'Все неверные варианты хитрые.',
    icon: 'images/buffs/very_smart.png',
    duration: [1, 5],
    priceShare: { bias: 2 },
  },

  // Gold for a correct answer.
  {
    id: 'rich',
    kind: 'buff',
    name: 'Богач',
    description: 'Золото и опыт за верный ответ умножаются.',
    icon: 'images/buffs/rich.png',
    duration: [1, 5],
    power: [2, 3],
    powerUnit: 'multiplier',
  },
  {
    id: 'poor',
    kind: 'debuff',
    name: 'Дырявый мешок',
    description: 'Золото и опыт за верный ответ делятся.',
    icon: 'images/buffs/poor.png',
    duration: [1, 5],
    power: [2, 3],
    powerUnit: 'divisor',
  },

  // Number of answer options.
  {
    id: 'thimblerig',
    kind: 'debuff',
    name: 'Варианты',
    description: 'К ответам добавляются неверные варианты.',
    icon: 'images/buffs/thimblerig.png',
    duration: [1, 5],
    power: [1, 4], // +1…+4 (owner, 2026-12-19; was +2 or +4); an odd last button spans the row
    powerUnit: 'options',
    priceShare: { options: 1 },
  },
  {
    id: 'zoom',
    kind: 'buff',
    name: 'Варианты',
    description: 'Из ответов убираются неверные варианты.',
    icon: 'images/buffs/zoom.png',
    duration: [1, 5],
    power: [1, 2],
    powerUnit: 'options',
    priceShare: { options: -1 },
  },

  // An extra answer "no correct answer"; sometimes the correct one is really left out.
  {
    id: 'noAnswer',
    kind: 'debuff',
    name: 'Подвох',
    description: 'Добавлен вариант «Нет правильного ответа». Примерно в каждом четвёртом вопросе верный именно он.',
    icon: 'images/buffs/joker.png',
    duration: [1, 5],
    // No power: the extra option is the right one with a fixed chance, NO_CORRECT_CHANCE
    // in script.js (25%, owner, 2026-12-19).
    // +20% of the question's price (owner, 2026-12-19): the discard model gives +13% for
    // those who do not know; doubt of those who know (1 in 10 misses when there is no right
    // answer) adds about 7% at knownBy 65. Set by hand, not computed.
    priceShare: { fixed: 0.2 },
  },

  // Answer timer.
  {
    id: 'moreTime',
    kind: 'buff',
    name: 'Не спеши',
    description: 'Таймер на ответ длиннее.',
    icon: 'images/buffs/add_time.png',
    duration: [1, 5],
    // Always +5 s (owner, 2026-12-19; was 1–5). −3% of the question's price, set by hand: the
    // model has no time, and with 20 s there is no time pressure.
    power: [5, 5],
    priceShare: { fixed: -0.03 },
    powerUnit: 'seconds',
  },
  {
    id: 'lessTime',
    kind: 'debuff',
    name: 'Спешка',
    description: 'Таймер на ответ короче.',
    icon: 'images/buffs/remove_time.png',
    duration: [1, 5],
    // Always −5 s (owner, 2026-12-19; was 1–5). +10% of the question's price, set by hand: at
    // 15 s only hard questions run short of time.
    power: [5, 5],
    priceShare: { fixed: 0.1 },
    powerUnit: 'seconds',
  },

  // Question categories.
  {
    id: 'topic',
    kind: 'buff',
    name: 'Своя тема',
    description: 'Вопросы только из выбранной категории.',
    icon: 'images/icons/categories/literature.svg',
    duration: [3, 5], // at least 3 (owner, 2026-12-19); the floor layout sets it (CHOICE_LENGTH)
    powerUnit: 'category',
    // Worth 0: the two topics offered may both be good or both bad for the player.
    priceShare: { fixed: 0 },
  },

  // Lives.
  {
    id: 'shield',
    kind: 'buff',
    name: 'Право на ошибку',
    description: 'Первая ошибка не отнимает сердце, но ломает щит.',
    icon: 'images/icons/shield.svg',
    duration: [1, 5],
  },
];
