'use strict';

// Prices agreed with the owner, in hearts: how many errors a thing saves (or costs) on
// average. Only agreed values go here; proposals stay in docs/design.md until accepted.
// Shown on balance.html, together with the effects priced as a share of the question's
// price (priceShare in data/effects.js, computed by effectPriceShare in data/answer-mix.js).
// group: 'lives' (hearts, shields), 'goods' (hints) or 'questions' (price of a question kind).
// id: what is bought in the shop (SHOP_GOODS in script.js); a good the game cannot give yet
// is not sold.
const APPROVED_PRICES = [
  // The unit.
  { id: 'heart', group: 'lives', name: 'Сердце', hearts: 1 },
  // On from the start until the first error, which it turns into a second try; 4 options
  // (owner, 2026-12-19).
  { id: 'shieldForever', group: 'lives', name: 'Щит бесконечный', hearts: 0.54 },
  // On a question the player does not know, 4 options (owner, 2026-12-18).
  { id: 'half', group: 'goods', name: 'Бомба (50/50)', hearts: 0.32 },
  // On a question the player does not know, knownBy 65 (owner, 2026-12-18).
  { id: 'swap', group: 'goods', name: 'Кубик', hearts: 0.42 },
  // Switched on by the player for one question: a second try on an error; on a question the
  // player does not know, 4 options (owner, 2026-12-19).
  // The hourglass: the time left becomes 20 s (owner, 2026-12-19): the model has no time;
  // with 20 s and no time pressure it saves almost nothing, so the price is set by hand. If
  // nobody buys it, that is fine.
  { id: 'time', group: 'goods', name: 'Снова 20 секунд', hearts: 0.2 },
  { id: 'shield', group: 'goods', name: 'Щит', hearts: 0.35 },
  // The mini-game «Что было раньше?» on any floor (owner, 2026-12-19): the model «right if
  // both events are known, else a coin» gave 0.48 (event knownBy is low), which is too hard
  // for pairs like the atomic bomb and the Moon landing; set by hand.
  { id: 'compare', group: 'questions', name: 'Что было раньше', hearts: 0.4 },
];

// The exchange rate: 1 heart = 1000 coins (owner, 2026-12-19).
const COINS_PER_HEART = 1000;
