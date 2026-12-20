'use strict';

// The floor generator: lays out a floor from its budget in hearts. Used by the game
// (script.js) and by runs.html. Needs data/levels.js, data/effects.js, data/prices.js and
// data/answer-mix.js.

// ---------- Helpers ----------

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randomInt([min, max]) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// A key of `weights` ({ key: weight }), drawn with those weights.
function weightedItem(weights) {
  let roll = Math.random() * Object.values(weights).reduce((sum, w) => sum + w, 0);
  for (const [key, weight] of Object.entries(weights)) {
    roll -= weight;
    if (roll < 0) return key;
  }
  return Object.keys(weights)[0];
}

// Category choices of a floor: [{ after, kind: 'topic', type, duration }], one or two.
// No other event comes in the first CHOICE_LENGTH[0] questions of a choice (indexes added to
// `taken`), and a choice is never right before the mini-game (`compareAt`): its categories are
// offered from the next question.
function placeChoices(questions, compareAt, taken, start = 1) {
  const min = CHOICE_LENGTH[0];
  const fits = (after, duration, others) => after >= start && after + duration <= questions && after !== compareAt
    && !Array.from({ length: min }, (_, k) => after + k).some((i) => taken.includes(i) || others.includes(i));
  const two = Math.random() < TWO_CHOICES_CHANCE;
  for (let tries = 0; two && tries < PLACE_TRIES; tries++) {
    const [first, second] = [randomInt(CHOICE_LENGTH), randomInt(CHOICE_LENGTH)];
    const a = randomInt([start, questions - min]);
    // The second starts inside the first and shares at least TWO_CHOICES_OVERLAP questions.
    const b = randomInt([a + 1, a + first - TWO_CHOICES_OVERLAP]);
    if (!fits(a, first, []) || b + second > questions || b === compareAt
      || Array.from({ length: min }, (_, k) => b + k).some((i) => taken.includes(i))) continue;
    const other = { ...CHOICE_TYPES };
    delete other.topic;
    const types = shuffle(['topic', weightedItem(other)]);
    for (let k = 0; k < min; k++) taken.push(a + k, b + k);
    return [
      { after: a, kind: 'topic', type: types[0], duration: first },
      { after: b, kind: 'topic', type: types[1], duration: second },
    ];
  }
  const free = [];
  for (let after = start; after <= questions - min; after++) if (fits(after, min, [])) free.push(after);
  if (!free.length) return [];
  const after = randomItem(free);
  for (let k = 0; k < min; k++) taken.push(after + k);
  const duration = Math.min(randomInt(CHOICE_LENGTH), questions - after);
  return [{ after, kind: 'topic', type: weightedItem(CHOICE_TYPES), duration }];
}

// ---------- Floor layout ----------
// Every floor's budget is raised by this much when it is laid out (owner, 2026-12-20: the
// floors felt too easy); the budgets in data/levels.js stay the run model's.
const BUDGET_TIMES = 1.25;

// The first questions of floor 1 are plain (owner, 2026-12-20): no special question, no
// curse, gift or choice before or over them, no peak.
const CALM_START = { 1: 3 };

// The floor's budget (data/levels.js) is the errors expected on it. It is spent on
// (owner, 2026-12-19):
// - one special question, the mini-game (a fixed price) or a typed answer;
// - a curse on every floor: two debuffs to choose from, one short and one long, of about the
//   same price;
// - a gift on some floors (a negative price): also two of different lengths;
// - the questions: each gets a price, and the price gives the knownBy of the question.
// A question's price is that of the norm mix of 4 options, NORM_ERROR × (1 − knownBy); an
// effect adds its share of the price of every question it covers (effectPriceShare).
const NORM_ERROR = ANSWER_MIX_ERROR[4][2];
const SPECIAL_KINDS = ['compare', 'typed'];
// A choice of two effects (a curse or a gift): two different lengths in `length`, the long one
// at least `gap` longer; a pair of lengths is drawn with the weight w(short) × w(long)
// (`weights` by length, 1 if not listed); the dearer offer (share × length) costs at most
// PRICE_RATIO times the cheaper.
// Curses: 3–10 questions (owner, 2026-12-19), 8–10 rare and mostly shorter (owner); the
// weights are my choice.
const CURSE = {
  kind: 'debuff',
  length: [3, 10],
  gap: 2,
  weights: { 3: 6, 4: 6, 5: 5, 6: 4, 7: 2, 8: 0.4, 9: 0.25, 10: 0.15 },
};
// Gifts: of different lengths too (owner, 2026-12-19); 2–6 questions, my choice.
const GIFT = { kind: 'buff', length: [2, 6], gap: 1, weights: {} };
const PRICE_RATIO = 1.25;
const GIFT_CHANCE = 0.5;
// A choice of a category for the next questions on every floor (owner, 2026-12-19; worth 0 in
// the balance). Usually a topic, sometimes a category of another type (owner); the weights
// are my choice.
const CHOICE_TYPES = { topic: 6, era: 1, place: 1, layer: 1, world: 1 };
const CHOICE_LENGTH = [3, 5]; // questions a category choice lasts (at least 3: owner, 2026-12-19)
// Sometimes two choices on a floor (owner, 2026-12-19: on about 3 floors of 10): then one is a
// topic and the other another type, and they share at least TWO_CHOICES_OVERLAP questions.
const TWO_CHOICES_CHANCE = 0.3;
const TWO_CHOICES_OVERLAP = 2;
const PLACE_TRIES = 100;
const HIDDEN_EVENT_CHANCE = 0.25; // shown as a yellow "?" until it happens
// Difficulty shape: weights of the question prices. Prices rise a little to the end of the
// floor (±RISE), PEAKS questions cost PEAK_WEIGHT times more, and the one after a peak is a
// rest (REST_WEIGHT).
const RISE = 0.15;
const PEAKS = 2;
const PEAK_WEIGHT = 2;
const REST_WEIGHT = 0.6;
const KNOWN_BY_RANGE = [1, 99];

// Every debuff or buff with a price share, at every power: { id, power, share }.
function pricedEffects(kind, answers) {
  return EFFECTS.filter((effect) => effect.kind === kind && effect.priceShare && effect.powerUnit !== 'category')
    .flatMap((effect) => {
      const powers = effect.power
        ? Array.from({ length: Math.floor((effect.power[1] - effect.power[0]) / (effect.powerStep ?? 1)) + 1 },
          (_, i) => effect.power[0] + i * (effect.powerStep ?? 1))
        : [undefined];
      return powers.map((power) => ({ id: effect.id, power, share: effectPriceShare(effect, power ?? 1, answers) }));
    });
}

// Two effects of a kind (CURSE or GIFT) of about the same price, a short and a long one,
// at most `longest` questions. Lengths with no such pair of effects are drawn again.
function rollChoice(spec, longest, answers) {
  const effects = pricedEffects(spec.kind, answers).filter((e) => (spec.kind === 'debuff' ? e.share > 0 : e.share < 0));
  const [min, max] = [spec.length[0], Math.min(spec.length[1], longest)];
  const weight = (length) => spec.weights[length] ?? 1;
  const lengths = [];
  for (let short = min; short + spec.gap <= max; short++) {
    for (let long = short + spec.gap; long <= max; long++) {
      // A weighted random order (Efraimidis–Spirakis keys).
      lengths.push({ short, long, key: Math.random() ** (1 / (weight(short) * weight(long))) });
    }
  }
  lengths.sort((x, y) => y.key - x.key);
  for (const { short, long } of lengths) {
    const pairs = effects.flatMap((a) => effects.filter((b) => b.id !== a.id).map((b) => [a, b]))
      .filter(([a, b]) => {
        const ratio = (a.share * short) / (b.share * long);
        return ratio <= PRICE_RATIO && ratio >= 1 / PRICE_RATIO;
      });
    if (!pairs.length) continue;
    const [a, b] = randomItem(pairs);
    return shuffle([
      { id: a.id, power: a.power, duration: short, share: a.share },
      { id: b.id, power: b.power, duration: long, share: b.share },
    ]);
  }
  return undefined;
}

// A random index in [min, max] not yet taken.
function freeIndex(min, max, taken) {
  const free = [];
  for (let i = min; i <= max; i++) if (!taken.includes(i)) free.push(i);
  return free.length ? randomItem(free) : undefined;
}

// Prices of the questions with these weights, so that Σ price × factor = money; every price
// stays within [low, high] (a price at a limit is fixed there and the rest is spread again).
function spreadPrices(weights, factors, money, low, high) {
  const prices = weights.map(() => undefined);
  for (let pass = 0; pass < weights.length; pass++) {
    const free = weights.map((w, i) => i).filter((i) => prices[i] === undefined);
    if (!free.length) break;
    const fixed = prices.reduce((sum, p, i) => sum + (p === undefined ? 0 : p * factors[i]), 0);
    const scale = (money - fixed) / free.reduce((sum, i) => sum + weights[i] * factors[i], 0);
    const out = free.filter((i) => weights[i] * scale > high || weights[i] * scale < low);
    if (!out.length) {
      for (const i of free) prices[i] = weights[i] * scale;
      break;
    }
    for (const i of out) prices[i] = clamp(weights[i] * scale, low, high);
  }
  return prices.map((p) => p ?? low);
}

// { questions, events: [{ after, kind, hidden, offers? }], kinds, knownBy, budget, prices,
//   peaks } for a floor (1–10); answers: the usual number of answer options.
function makeFloorLayout(floor, answers = 4, giftAllowed = true) {
  const level = LEVELS[floor - 1];
  const questions = randomInt(level.questions);
  const calm = CALM_START[floor] ?? 0; // the first questions with nothing special

  // The special question: one per floor, never the first.
  const kinds = Array(questions).fill('regular');
  const special = randomInt([Math.max(1, calm), questions - 1]);
  kinds[special] = randomItem(SPECIAL_KINDS);

  // Events: `after` questions; at most one event at a place.
  const events = [];
  const taken = [];
  // The curse may come before the first question; it never runs past the floor's end.
  const offers = rollChoice(CURSE, questions - calm, answers);
  const curseAt = freeIndex(calm, questions - Math.max(...offers.map((o) => o.duration)), taken);
  taken.push(curseAt);
  events.push({ after: curseAt, kind: 'curse', offers });
  events.push(...placeChoices(questions, kinds[special] === 'compare' ? special : undefined, taken,
    Math.max(1, calm)));
  if (floor < LEVELS.length && giftAllowed && Math.random() < GIFT_CHANCE) {
    const gift = rollChoice(GIFT, questions - Math.max(1, calm), answers);
    const after = gift && freeIndex(Math.max(1, calm), questions - Math.max(...gift.map((o) => o.duration)), taken);
    if (after !== undefined) {
      taken.push(after);
      events.push({ after, kind: 'gift', offers: gift });
    }
  }
  events.sort((a, b) => a.after - b.after);
  for (const event of events) event.hidden = Math.random() < HIDDEN_EVENT_CHANCE;

  // The expected share added to every question by the events: the two offers of a curse or
  // a gift cost about the same, so the mean of both.
  const shares = Array(questions).fill(0);
  for (const event of events) {
    if (!event.offers) continue;
    const cover = (offer, weight) => {
      for (let i = event.after; i < Math.min(questions, event.after + offer.duration); i++) {
        if (kinds[i] === 'regular') shares[i] += offer.share * weight;
      }
    };
    for (const offer of event.offers) cover(offer, 1 / event.offers.length);
  }

  // The shape: a small rise to the end, peaks (one in each half), a rest after a peak.
  const weights = kinds.map((_, i) => 1 + RISE * (2 * i / Math.max(1, questions - 1) - 1));
  const regular = (i) => kinds[i] === 'regular' && i > 0 && i >= calm;
  const half = Math.ceil(questions / 2);
  const peaks = [];
  for (let p = 0; p < PEAKS; p++) {
    const [from, to] = PEAKS === 1 ? [1, questions - 1]
      : [Math.floor((p * questions) / PEAKS), Math.floor(((p + 1) * questions) / PEAKS) - 1];
    const options = [];
    for (let i = Math.max(1, from); i <= to; i++) {
      if (regular(i) && !peaks.some((q) => Math.abs(q - i) < 2)) options.push(i);
    }
    if (options.length) peaks.push(randomItem(options));
  }
  for (const i of peaks) {
    weights[i] *= PEAK_WEIGHT;
    if (i + 1 < questions && kinds[i + 1] === 'regular' && !peaks.includes(i + 1)) weights[i + 1] *= REST_WEIGHT;
  }

  // Spend the budget. A question's price p gives knownBy 1 − p / NORM_ERROR; the typed
  // answer costs p / NORM_ERROR (no guessing), the mini-game a fixed price.
  const comparePrice = APPROVED_PRICES.find((p) => p.id === 'compare').hearts;
  const factors = kinds.map((kind, i) => (kind === 'typed' ? 1 / NORM_ERROR : 1 + shares[i]));
  const priced = kinds.map((kind, i) => i).filter((i) => kinds[i] !== 'compare');
  const budget = level.budget * BUDGET_TIMES;
  const money = budget - kinds.filter((k) => k === 'compare').length * comparePrice;
  const [lowKnown, highKnown] = KNOWN_BY_RANGE;
  const spread = spreadPrices(priced.map((i) => weights[i]), priced.map((i) => factors[i]),
    Math.max(0, money), NORM_ERROR * (1 - highKnown / 100), NORM_ERROR * (1 - lowKnown / 100));
  const prices = Array(questions).fill(comparePrice);
  priced.forEach((i, j) => { prices[i] = spread[j] * factors[i]; });
  const knownBy = kinds.map((kind, i) => (kind === 'compare' ? undefined
    : Math.round(100 * (1 - spread[priced.indexOf(i)] / NORM_ERROR))));

  return { questions, events, kinds, knownBy, budget, prices, peaks };
}
