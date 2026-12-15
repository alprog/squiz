'use strict';

// Buffs and debuffs that last for several questions.
// kind: 'buff' or 'debuff'.
// duration: [min, max] number of questions the effect lasts.
// power: [min, max] strength of the effect, in the unit described by powerUnit;
//   absent when the effect has no strength (strength variants are separate effects,
//   e.g. smart / very_smart).
// powerStep: optional; the power is then min, min + step, … up to max.
//   With powerUnit 'category' the power is a category id (data/categories.js) instead of a number.
// Balance comes from the pair (power, duration): a strong effect for a short time
// versus a weak one for long.
const EFFECTS = [
  // Plausibility of the wrong answers (levels 1–3 in the question files); the exact mix
  // for every number of answers is in data/answer-mix.js.
  {
    id: 'dump',
    kind: 'buff',
    name: 'Простодушие',
    description: 'Неверные варианты проще обычного.',
    icon: 'icons/dump.png',
    duration: [1, 5],
  },
  {
    id: 'veryDump',
    kind: 'buff',
    name: 'Полное простодушие',
    description: 'Неверные варианты часто нелепые.',
    icon: 'icons/very_dump.png',
    duration: [1, 5],
  },
  {
    id: 'smart',
    kind: 'debuff',
    name: 'Коварство',
    description: 'Неверные варианты коварнее обычного.',
    icon: 'icons/smart.png',
    duration: [1, 5],
  },
  {
    id: 'verySmart',
    kind: 'debuff',
    name: 'Полное коварство',
    description: 'Неверные варианты максимально коварные.',
    icon: 'icons/very_smart.png',
    duration: [1, 5],
  },

  // Gold for a correct answer.
  {
    id: 'rich',
    kind: 'buff',
    name: 'Богач',
    description: 'Золото за верный ответ умножается.',
    icon: 'icons/rich.png',
    duration: [1, 5],
    power: [2, 3],
    powerUnit: 'multiplier',
  },
  {
    id: 'poor',
    kind: 'debuff',
    name: 'Дырявый мешок',
    description: 'Золото за верный ответ делится.',
    icon: 'icons/poor.png',
    duration: [1, 5],
    power: [2, 3],
    powerUnit: 'divisor',
  },

  // Number of answer options.
  {
    id: 'thimblerig',
    kind: 'debuff',
    name: 'Напёрстки',
    description: 'Добавляются лишние неверные варианты.',
    icon: 'icons/thimblerig.png',
    duration: [1, 5],
    power: [2, 4],
    powerStep: 2, // +2 or +4: the answers grid stays even
    powerUnit: 'options',
  },
  {
    id: 'zoom',
    kind: 'buff',
    name: 'Лупа',
    description: 'Часть неверных вариантов убирается.',
    icon: 'icons/zoom.png',
    duration: [1, 5],
    power: [1, 2],
    powerUnit: 'options',
  },

  // An extra answer "no correct answer"; sometimes the correct one is really left out.
  {
    id: 'noAnswer',
    kind: 'debuff',
    name: 'Подвох',
    description: 'Есть вариант «Нет правильного ответа», и иногда он верный.',
    icon: 'icons/joker.png',
    duration: [1, 5],
    power: [25, 50],
    powerStep: 25,
    powerUnit: 'percent', // chance that the correct answer is left out
  },

  // Answer timer.
  {
    id: 'moreTime',
    kind: 'buff',
    name: 'Не спеши',
    description: 'Больше времени на ответ.',
    icon: 'icons/buff.png',
    duration: [1, 5],
    power: [1, 5],
    powerUnit: 'seconds',
  },
  {
    id: 'lessTime',
    kind: 'debuff',
    name: 'Спешка',
    description: 'Меньше времени на ответ.',
    icon: 'icons/debuff.png',
    duration: [1, 5],
    power: [1, 5],
    powerUnit: 'seconds',
  },

  // A creature from a higher floor takes over: questions come from its level
  // and it speaks its own phrases. The level is kept within 1–10.
  {
    id: 'visitor',
    kind: 'debuff',
    name: 'Гость сверху',
    description: 'На несколько вопросов приходит существо с более высокого этажа.',
    icon: 'icons/debuff.png',
    duration: [1, 5],
    power: [1, 9],
    powerUnit: 'floors',
  },

  // Question categories.
  {
    id: 'topic',
    kind: 'buff',
    name: 'Своя тема',
    description: 'Вопросы только из одной категории.',
    icon: 'icons/buff.png',
    duration: [1, 5],
    powerUnit: 'category',
  },

  // Lives.
  {
    id: 'shield',
    kind: 'buff',
    name: 'Право на ошибку',
    description: 'Первая ошибка не отнимает жизнь, после неё щит рушится.',
    icon: 'icons/buff.png',
    duration: [1, 5],
  },
];
