'use strict';

// Pixabay API key. It is visible to anyone who opens the page.
const PIXABAY_KEY = '59180638-467b747d807c9e1e31d1c5dbb';
const PIXABAY_URL = 'https://pixabay.com/api/';

// A new profile starts runs with 1 heart and no hints (owner, 2026-12-19, the run model on
// floors.html); its level adds more (see Profiles).
const START_LIVES = 1;
// Debug cheat (owner): with ?infinite in the address a wrong answer costs no heart and the
// run never ends by errors; the top panel shows one heart and ∞.
const INFINITE_LIVES = new URLSearchParams(location.search).has('infinite');
const ANSWER_TIME_MS = 20000;
// The timer bar stays a neutral colour (the palette's --muted) until this share of the time
// is left, then turns yellow (the palette's --gold) and is fully bright red from
// TIMER_RED_SHARE on.
const TIMER_WARN_SHARE = 0.5;
const TIMER_RED_SHARE = 0.2;
const TIMER_COLOURS = [
  [185, 166, 143], // --muted #b9a68f, at half the time
  [255, 210, 122], // --gold #ffd27a, halfway between
  [255, 32, 32], // bright red, from TIMER_RED_SHARE on
];
// The hourglass sets the time left to this, even if the floor's timer was shorter (owner,
// 2026-12-19; before it added 10 s).
const HOURGLASS_TIME_MS = 20000;
const NEXT_DELAY_CORRECT_MS = 1200;
const NEXT_DELAY_WRONG_MS = 2200;
// No hints for a new profile (owner, 2026-12-19); they are bought in the shop between floors
// and come with player levels («начальный уровень», 3 hearts and one of each hint, at level 3).
const START_ABILITIES = { half: 0, time: 0, swap: 0, shield: 0 };
// Before profiles (2026-12-19) the stats and record were kept under these keys.
const RECORD_KEY = 'squiz.record';
const STATS_KEY = 'squiz.stats';
const PROFILES_KEY = 'squiz.profiles';
const SETTINGS_KEY = 'squiz.settings';
const MIN_ANSWERS = 2;
const MAX_ANSWERS = 8;
const params = new URLSearchParams(location.search);
// Number of answer options, 2–8. Can be overridden for testing: ?answers=8
const ANSWER_COUNT = clamp(Number(params.get('answers')) || 4, MIN_ANSWERS, MAX_ANSWERS);
// Effects granted at the start of a run, for testing: ?effects=rich:2:3,thimblerig:2,topic:history:5
// (id:power:duration; missing numbers are random within the ranges in data/effects.js).
const START_EFFECTS = params.get('effects');
// In-game speech bubble, name and title of the character; hidden by default: ?speech
const SHOW_ENEMY_SPEECH = params.has('speech');
// Version from this script's address (script.js?v=0.3.8), added to pictures set from code so
// a cached old file is not shown.
const ASSET_VERSION = new URL(document.currentScript.src).searchParams.get('v') ?? '';
// Gold at the start of a run, for testing the shop: ?gold=5000
const START_GOLD = Math.max(0, Number(params.get('gold')) || 0);
// Debug panel in the menu to start a run from any floor: ?debug
const DEBUG = params.has('debug');
// The hero screen's «Чит +1» button, only with ?cheat in the address (owner, 2026-12-20)
const CHEAT = params.has('cheat');

// ---------- Sounds ----------
// Short WAV (and MP3) files in sound/ (owner, 2026-12-20), played with Web Audio: an <audio> element
// lags on the iPhone and plays one sound at a time. iOS starts the sound only after the
// first touch, so the context is resumed on the first press. No sound setting (owner).
// A right answer plays one of answer_correct1…4 at random (owner, 2026-12-20).
const CORRECT_SOUNDS = ['answer_correct1', 'answer_correct2', 'answer_correct3', 'answer_correct4'];
const WRONG_SOUNDS = ['answer_wrong1', 'answer_wrong2', 'answer_wrong3'];
const SOUND_NAMES = [...CORRECT_SOUNDS, ...WRONG_SOUNDS, 'answer_wrong_second_chance', 'click',
  'bonus', 'bonus-select', 'bomb', 'curse', 'defeat', 'dice', 'equip', 'hurry_up', 'level_up',
  'purchase', 'select', 'shield', 'time', 'time_up', 'victory'];
// Sounds that are not WAV files, by name: the file's extension.
const SOUND_FORMATS = {
  level_up: 'mp3', answer_wrong_second_chance: 'mp3', bonus: 'mp3', 'bonus-select': 'mp3',
  bomb: 'mp3', curse: 'mp3', defeat: 'mp3', dice: 'mp3', equip: 'mp3', purchase: 'mp3',
  select: 'mp3', shield: 'mp3', time: 'mp3',
};
// hurry_up (1 s) loops while this much time is left; an answer or the end of the time
// stops it (owner, 2026-12-20).
const HURRY_UP_MS = 3000;
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audio = AudioContextClass ? new AudioContextClass() : null;
const soundBuffers = {};
if (audio) {
  for (const name of SOUND_NAMES) {
    fetch(`sound/${name}.${SOUND_FORMATS[name] ?? 'wav'}?v=${ASSET_VERSION}`)
      .then((response) => response.arrayBuffer())
      .then((data) => new Promise((resolve, reject) => audio.decodeAudioData(data, resolve, reject)))
      .then((buffer) => { soundBuffers[name] = buffer; })
      .catch((error) => console.warn(`Sound ${name} not loaded:`, error));
  }
  // Browsers let the sound start only inside a user gesture; which events count differs
  // (a touch counts on pointerup / touchend, a mouse on pointerdown / mousedown), so all.
  const unlock = () => {
    if (audio.state !== 'running') audio.resume().catch(() => {});
  };
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'keydown', 'click']) {
    document.addEventListener(type, unlock, true);
  }
}

// Plays a sound, once or in a loop; returns its source node (to stop it) or null.
function playSound(name, loop = false) {
  const buffer = soundBuffers[name];
  if (!audio || !buffer) return null;
  // Not running yet (resume() is still on its way): the sound starts when it is.
  if (audio.state !== 'running') audio.resume().catch(() => {});
  const source = audio.createBufferSource();
  source.buffer = buffer;
  if (settings && settings.sound === false) return null;
  source.loop = loop;
  source.connect(audio.destination);
  source.start();
  return source;
}

let hurrySound = null;
function stopHurry() {
  if (hurrySound) {
    try { hurrySound.stop(); } catch { /* already ended */ }
  }
  hurrySound = null;
}

// A click on any button but an answer (answers sound right or wrong).
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled || button.closest('#answers') || button.id === 'typed-send') return;
  playSound('click');
}, true);

const el = {
  screens: {
    menu: document.getElementById('menu-screen'),
    talk: document.getElementById('talk-screen'),
    game: document.getElementById('game-screen'),
    event: document.getElementById('event-screen'),
    shop: document.getElementById('shop-screen'),
    stats: document.getElementById('stats-screen'),
    settings: document.getElementById('settings-screen'),
    hero: document.getElementById('hero-screen'),
    create: document.getElementById('create-screen'),
    profiles: document.getElementById('profiles-screen'),
  },
  menuProfiles: document.getElementById('menu-profiles'),
  profilesList: document.getElementById('profiles-list'),
  profilesNew: document.getElementById('profiles-new'),
  profilesBack: document.getElementById('profiles-back'),
  newGame: document.getElementById('new-game'),
  createAvatars: document.getElementById('create-avatars'),
  createForm: document.getElementById('create-form'),
  createName: document.getElementById('create-name'),
  createDone: document.getElementById('create-done'),
  heroPortrait: document.getElementById('hero-portrait'),
  menuCover: document.getElementById('menu-cover'),
  menuProfile: document.getElementById('menu-profile'),
  menuProfileName: document.getElementById('menu-profile-name'),
  menuProfileLevel: document.getElementById('menu-profile-level'),
  heroName: document.getElementById('hero-name'),
  heroLevel: document.getElementById('hero-level'),
  heroXpFill: document.getElementById('hero-xp-fill'),
  heroXpText: document.getElementById('hero-xp-text'),
  heroStart: document.getElementById('hero-start'),
  heroBack: document.getElementById('hero-back'),
  heroStats: document.getElementById('hero-stats'),
  soundToggle: document.getElementById('sound-toggle'),
  heroCheat: document.getElementById('hero-cheat'),
  heroLives: document.getElementById('hero-lives'),
  heroHints: document.getElementById('hero-hints'),
  heroRuns: document.getElementById('hero-runs'),
  heroFloor: document.getElementById('hero-floor'),
  settingsBack: document.getElementById('settings-back'),
  settingBar: document.getElementById('setting-bar'),
  settingPanel: document.getElementById('setting-panel'),
  topPanel: document.getElementById('top-panel'),
  exit: document.getElementById('exit'),
  shields: document.getElementById('shields'),
  statsBody: document.getElementById('stats-body'),
  statsBack: document.getElementById('stats-back'),
  statsReset: document.getElementById('stats-reset'),
  resetConfirm: document.getElementById('reset-confirm'),
  resetYes: document.getElementById('reset-yes'),
  resetNo: document.getElementById('reset-no'),
  eventTitle: document.getElementById('event-title'),
  eventText: document.getElementById('event-text'),
  eventOptions: document.getElementById('event-options'),
  shopGold: document.getElementById('shop-gold'),
  shopGoods: document.getElementById('shop-goods'),
  shopNext: document.getElementById('shop-next'),
  shopAbilities: document.getElementById('shop-abilities'),
  play: document.getElementById('play'),
  menuPlayRow: document.getElementById('menu-play-row'),
  debug: document.getElementById('debug'),
  debugFloor: document.getElementById('debug-floor'),
  debugStart: document.getElementById('debug-start'),
  talkFloor: document.getElementById('talk-floor'),
  talkImage: document.getElementById('talk-image'),
  talkName: document.getElementById('talk-name'),
  talkSpeech: document.getElementById('talk-speech'),
  talkReplies: document.getElementById('talk-replies'),
  cardTitle: document.getElementById('card-title'),
  cardSubtitle: document.getElementById('card-subtitle'),
  cardText: document.getElementById('card-text'),
  lives: document.querySelectorAll('.lives'),
  gold: document.querySelectorAll('#gold'),
  hudFloor: document.querySelectorAll('.hud-floor'),
  hudKeeper: document.querySelectorAll('.hud-keeper'),
  enemyImage: document.getElementById('enemy-image'),
  enemyName: document.getElementById('enemy-name'),
  enemyTitle: document.getElementById('enemy-title'),
  enemyProgress: document.getElementById('enemy-progress'),
  enemySpeech: document.getElementById('enemy-speech'),
  picture: document.getElementById('picture'),
  pairPictures: [document.getElementById('pair-picture-0'), document.getElementById('pair-picture-1')],
  pairYears: document.querySelectorAll('.pair-year'),
  trainBadges: document.getElementById('train-badges'),
  middlePanel: document.querySelector('.middle-panel'),
  timer: document.getElementById('timer'),
  question: document.getElementById('question'),
  answers: document.getElementById('answers'),
  kindBlocks: document.querySelectorAll('#game-screen [data-kind]'),
  typedForm: document.getElementById('typed-form'),
  typedInput: document.getElementById('typed-input'),
  typedSend: document.getElementById('typed-send'),
  abilities: document.querySelectorAll('.ability'),
  abilityPanel: document.querySelector('#game-screen .abilities'),
  effects: document.querySelectorAll('.effects'),
  gameOver: document.getElementById('game-over'),
  gameOverText: document.getElementById('game-over-text'),
  newRecord: document.getElementById('new-record'),
  restart: document.getElementById('restart'),
  toMenu: document.getElementById('to-menu'),
};

// The floor for questions known by `knownBy`% of adults: the level whose own knownBy is closest,
// the easier one on a tie.
function levelForKnownBy(knownBy) {
  let best = LEVELS[0];
  for (const level of LEVELS) {
    if (Math.abs(level.knownBy - knownBy) < Math.abs(best.knownBy - knownBy)) best = level;
  }
  return best.level;
}

// Every question (data/questions/<topic>.js, keyed by its main topic; history is split
// by era into data/questions/history-<era>.js), tagged with the floor it suits.
const allQuestions = Object.entries(window.QUESTIONS).flatMap(([topic, questions]) => questions.map((q) => {
  if (q.categories[0] !== topic) throw new Error(`Question in ${topic}.js has another main topic: ${q.question}`);
  if (!Number.isFinite(q.knownBy)) throw new Error(`No knownBy in question: ${q.question}`);
  return { ...q, difficulty: levelForKnownBy(q.knownBy) };
}));
const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((category) => [category.id, category]));

// For every category id, the ids it stands for: itself and, for a group, all its members at any depth.
const CATEGORY_MEMBERS = {};
function collectMembers(id, path = []) {
  if (CATEGORY_MEMBERS[id]) return CATEGORY_MEMBERS[id];
  const category = CATEGORY_BY_ID[id];
  if (path.includes(id)) throw new Error(`Category group cycle: ${[...path, id].join(' > ')}`);
  const ids = new Set([id]);
  for (const member of category.members ?? []) {
    if (CATEGORY_BY_ID[member]?.type !== category.type) {
      throw new Error(`Group ${id} has a member of another type or unknown: ${member}`);
    }
    for (const inner of collectMembers(member, [...path, id])) ids.add(inner);
  }
  return (CATEGORY_MEMBERS[id] = ids);
}
for (const category of CATEGORIES) collectMembers(category.id);

// True if the question is in the category or, for a group, in any of its members.
function inCategory(question, id) {
  return question.categories.some((own) => CATEGORY_MEMBERS[id].has(own));
}

// Ids of the topics (categories of type 'topic', groups not included) that have questions,
// in the order of data/categories.js.
const QUESTION_TOPICS = CATEGORIES.filter((category) => category.type === 'topic' && !category.members)
  .map((category) => category.id)
  .filter((id) => allQuestions.some((q) => q.categories.includes(id)));
for (const q of allQuestions) {
  const unknown = q.categories.find((id) => !CATEGORY_BY_ID[id]);
  if (unknown) throw new Error(`Unknown category ${unknown} in question: ${q.question}`);
  const group = q.categories.find((id) => CATEGORY_BY_ID[id].members);
  if (group) throw new Error(`A question lists the group ${group}: ${q.question}`);
  const missing = CATEGORY_TYPES.find((type) => type.required
    && !q.categories.some((id) => CATEGORY_BY_ID[id].type === type.id));
  if (missing) throw new Error(`No category of type ${missing.id} in question: ${q.question}`);
}

let state;
let current = null; // { question, answered, deadline, roundId }
let roundId = 0;
let timerFrame = 0;
let nextTimeout = 0;
let lastPhrase = '';
// The next question, picked ahead so its photo downloads in the background:
// { speaker: level of the asking character, category: locked category or undefined,
//   question, photo: Promise of a loaded image URL or null }.
let pending = null;
// Level of the character on screen: the floor's own one.
let speaker = 1;
// Portrait of the speaker after an answer ('win' / 'lose' image), or null for the default one.
let moodImage = null;

// Helpers (clamp, randomInt, randomItem, shuffle) are in floor-layout.js.

// ---------- Wrong answers ----------
// Levels of the wrong answers come from the table in data/answer-mix.js.

// bias: -2 as absurd as possible … 0 no effect … 2 as tricky as possible.
function answerMix(count, bias) {
  return [...ANSWER_MIX[count][bias + 2]].map(Number);
}

function pickAnswers(question, count, bias) {
  const levels = answerMix(count, bias);
  const wrong = [1, 2, 3].flatMap((level) =>
    shuffle(question.wrong[level]).slice(0, levels.filter((l) => l === level).length));
  return shuffle([question.correct, ...wrong]);
}

// How far a question's knownBy may be from the wanted one: the window widens step by step
// until it holds a few questions not asked in this run (2026-12-19).
const KNOWN_BY_WINDOWS = [2, 4, 7, 12, 20, 100];
const MIN_CANDIDATES = 3;

// knownBy: the wanted knownBy (the floor layout sets it for every question).
// categories: the running trains, oldest first: questions in all of them; if there are none,
// in the newest one alone; if none again, any.
// avoid: no questions of these categories, if that leaves any.
// typed: only questions marked for a typed answer (typed: true), if there are any.
function pickQuestion(knownBy, categories = [], avoid = [], typed = false) {
  const typedOnly = typed ? allQuestions.filter((q) => q.typed) : [];
  const base = typedOnly.length ? typedOnly : allQuestions;
  const allowed = base.filter((q) => !avoid.some((id) => inCategory(q, id)));
  const from = allowed.length ? allowed : base;
  const inAll = from.filter((q) => categories.every((id) => inCategory(q, id)));
  const inNewest = categories.length ? from.filter((q) => inCategory(q, categories.at(-1))) : [];
  const candidates = inAll.length ? inAll : inNewest.length ? inNewest : base;
  // Prefer questions not asked in this run, and among them ones never asked before.
  let pool = candidates;
  for (const window of KNOWN_BY_WINDOWS) {
    const near = candidates.filter((q) => Math.abs(q.knownBy - knownBy) <= window);
    const fresh = near.filter((q) => !state.used.has(q));
    const unseen = fresh.filter((q) => !wasAsked(q));
    pool = unseen.length >= MIN_CANDIDATES ? unseen : fresh.length >= MIN_CANDIDATES ? fresh : null;
    if (pool) break;
  }
  pool ??= candidates;
  const question = randomItem(pool);
  state.used.add(question);
  return question;
}

// ---------- Effects ----------
// Active buffs and debuffs (data/effects.js) live in state.effects as
// { id, power, left }, where left is the number of questions still affected.

const EFFECT_BY_ID = Object.fromEntries(EFFECTS.map((effect) => [effect.id, effect]));

// Adds an effect; power and duration default to random values within its ranges
// (a random category with questions for a category effect).
// The same effect again replaces the old one; category effects (trains) of different
// categories run side by side.
function addEffect(id, power, duration) {
  const rolled = rollEffect(id, power, duration);
  const byCategory = EFFECT_BY_ID[id].powerUnit === 'category';
  state.effects = state.effects.filter((active) => active.id !== id || (byCategory && active.power !== rolled.power));
  state.effects.push({ id, power: rolled.power, left: rolled.duration });
  renderEffects();
}

// Picks the strength and duration of an effect without applying it: { id, power, duration }.
function rollEffect(id, power, duration) {
  const effect = EFFECT_BY_ID[id];
  if (!effect) throw new Error(`Unknown effect: ${id}`);
  if (effect.powerUnit === 'category') {
    power ??= randomItem(QUESTION_TOPICS);
    if (!CATEGORY_BY_ID[power] || !allQuestions.some((q) => inCategory(q, power))) {
      throw new Error(`No questions in category: ${power}`);
    }
  } else if (effect.power) {
    const [min, max] = effect.power;
    const step = effect.powerStep ?? 1;
    power ??= min + step * randomInt([0, Math.floor((max - min) / step)]);
  } else {
    power = undefined;
  }
  return { id, power, duration: duration ?? randomInt(effect.duration) };
}

// The active effect with this id, if it still covers the question `ahead` questions from now.
function activeEffect(id, ahead = 0) {
  return state.effects.find((active) => active.id === id && active.left > ahead);
}

function effectPower(id, ahead = 0) {
  return activeEffect(id, ahead)?.power ?? 0;
}

// One question has passed: shorten every effect and drop the finished ones.
function tickEffects() {
  for (const active of state.effects) active.left--;
  state.effects = state.effects.filter((active) => active.left > 0);
}

// Level of the character asking: the floor's own one. (The visitor from a higher floor
// was removed, owner, 2026-12-19.)
function speakerLevel() {
  return state.floor;
}

function answerCount() {
  return clamp(ANSWER_COUNT + effectPower('thimblerig') - effectPower('zoom'), MIN_ANSWERS, MAX_ANSWERS);
}

function answerBias() {
  const bias = (activeEffect('verySmart') ? 2 : 0) + (activeEffect('smart') ? 1 : 0)
    - (activeEffect('veryDump') ? 2 : 0) - (activeEffect('dump') ? 1 : 0);
  return clamp(bias, -2, 2);
}

function answerTime() {
  return ANSWER_TIME_MS + (effectPower('moreTime') - effectPower('lessTime')) * 1000;
}

// Gold for a right answer: the question's price in hearts (its expected errors, set by the
// floor layout, effects included) × 1000 × GOLD_TIMES (owner, 2026-12-19, the run model on
// floors.html: 42 coins on floor 1 … 154 on floor 10 on average). Богач multiplies it,
// Дырявый мешок divides it. XP is the same amount (player levels are not built yet).
const GOLD_TIMES = 0.35;
function goldReward(index) {
  const price = state.layout.prices[index] ?? 0;
  const gold = Math.round(GOLD_TIMES * price * COINS_PER_HEART) * Math.max(1, effectPower('rich'));
  return Math.floor(gold / Math.max(1, effectPower('poor')));
}

function describePower(effect, power) {
  switch (effect.powerUnit) {
    case 'multiplier': return `×${power}`;
    case 'divisor': return `÷${power}`;
    case 'seconds': return `${effect.kind === 'buff' ? '+' : '−'}${power} с`;
    case 'options': return `${effect.kind === 'buff' ? '−' : '+'}${power} вар.`;
    case 'percent': return `${power}%`;
    case 'category': return CATEGORY_BY_ID[power]?.name ?? power;
    default: return '';
  }
}

// CSS class for the outline colour: buff (green), debuff (red), topic (blue) or other (brown).
// A category effect: 'topic' (blue) for a topic, 'other' (brown) for another category type.
function effectStyle(effect, power) {
  if (effect.powerUnit !== 'category') return effect.kind;
  return CATEGORY_BY_ID[power]?.type === 'topic' ? 'topic' : 'other';
}

// Topics (category effects, the trains) are shown as pills on the question's picture.
function isTopicEffect(active) {
  return EFFECT_BY_ID[active.id].powerUnit === 'category';
}

// The running trains as pills, one under another, coloured by category type (as the train
// frames on the bar). No count of questions left: it is in the tooltip only.
function renderTrainBadges(topics) {
  el.trainBadges.replaceChildren(...topics.map((active) => {
    const effect = EFFECT_BY_ID[active.id];
    const category = CATEGORY_BY_ID[active.power];
    const badge = document.createElement('span');
    badge.className = `train-badge fx-${category?.type ?? 'topic'}`;
    badge.textContent = category?.name ?? effect.name;
    badge.title = `${effect.name}: ${effect.description} Осталось вопросов: ${active.left}`;
    return badge;
  }));
}

// Running effects are shown only as the train pills on the picture (owner, 2026-12-20): no
// badges in the top panel, nor on the talk and choice screens.
function renderEffects() {
  renderTrainBadges(state.effects.filter(isTopicEffect));
  el.effects.forEach((node) => node.replaceChildren());
}

// ---------- Profiles ----------
// Kept in the browser under PROFILES_KEY: { current: id, list: [profile] }. A profile:
// { id, name, character: one of CHARACTERS (its pictures are images/players/<character>_NN.png),
//   level, xp: the player level and all XP earned (a right answer gives as much XP as gold),
//   lives, abilities: the hearts and hints a run starts with (they grow with the level),
//   stats: see Stats below,
//   record: the best run, { gold, floor, won }, or null }.
// With no profile saved, the first one is made from the stats and record kept before
// profiles (STATS_KEY, RECORD_KEY), if there are any; those old keys are left as they were.
// Otherwise there is no profile (current: null) until the player makes one (owner, 2026-12-19).

// XP to reach level 2 and level 3 (owner, 2026-12-19, the run model on floors.html).
const LEVEL_XP = [500, 3000];
// Each later level costs this × n XP, n = 1, 2, 3 … for levels 4, 5, 6 …
const LATE_LEVEL_XP = 12000;
// Levels 2 and 3 give +1 heart and +2 hints each, so level 3 is «начальный уровень» (3 hearts
// and one of each hint); each later level gives +1 heart and +1 hint (owner, 2026-12-19).
// Given automatically for now (owner); which hints, and their order later on, is my choice:
// the dearest first.
const LEVEL_HINTS = { 2: ['swap', 'half'], 3: ['shield', 'time'] };
const LATE_LEVEL_HINTS = ['swap', 'shield', 'half', 'time'];

// The player's characters; each has a picture for levels 1–10 (images/players/billy_01.png …),
// level 10 and above share the last one (owner, 2026-12-19).
const CHARACTERS = ['billy', 'johny', 'rita', 'sara'];
const PORTRAIT_STAGES = 10;
// The rank in the level line on the hero screen, by level; the last one from there on
// (owner, 2026-12-19).
const HERO_TITLES = ['Новичок', 'Ученик', 'Любитель', 'Бывалый', 'Знаток', 'Эрудит', 'Эксперт',
  'Ветеран', 'Мастер', 'Магистр'];
// The hints on the hero screen, in the game's order.
const HERO_HINTS = [['half', 'images/icons/bomb.svg'], ['swap', 'images/icons/dice.svg'],
  ['time', 'images/icons/hourglass.svg'], ['shield', 'images/icons/shield.svg']];

function portraitSrc(profile) {
  const stage = String(Math.min(profile.level, PORTRAIT_STAGES)).padStart(2, '0');
  return `images/players/${profile.character}_${stage}.png?v=${ASSET_VERSION}`;
}

function newStats() {
  return { runs: 0, wins: 0, questions: {}, levels: {}, categories: {} };
}

function newProfile(name, character = CHARACTERS[0]) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    character,
    level: 1,
    xp: 0,
    lives: START_LIVES,
    abilities: { ...START_ABILITIES },
    stats: newStats(),
    record: null,
  };
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null; // broken or unavailable storage
  }
}

function loadProfiles() {
  const saved = readJson(PROFILES_KEY);
  if (saved?.list?.length) {
    for (const profile of saved.list) {
      profile.stats = { ...newStats(), ...profile.stats };
      profile.abilities = { ...START_ABILITIES, ...profile.abilities };
      if (!CHARACTERS.includes(profile.character)) profile.character = CHARACTERS[0];
    }
    if (!saved.list.some((profile) => profile.id === saved.current)) saved.current = saved.list[0].id;
    return saved;
  }
  // Every profile deleted: the old keys are not taken again.
  if (saved) return { current: null, list: [] };
  const oldStats = readJson(STATS_KEY);
  const oldRecord = readJson(RECORD_KEY);
  if (!oldStats && !oldRecord) return { current: null, list: [] };
  const first = newProfile('Игрок');
  first.stats = { ...newStats(), ...oldStats };
  first.record = oldRecord;
  return { current: first.id, list: [first] };
}

const profiles = loadProfiles();
saveProfiles();

function saveProfiles() {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (error) {
    console.error(error);
  }
}

// null while there is no profile.
function currentProfile() {
  return profiles.list.find((profile) => profile.id === profiles.current) ?? null;
}

// Makes the profile the current one.
function chooseProfile(profile) {
  profiles.current = profile.id;
  stats = profile.stats;
  saveProfiles();
}

// Forgets the profile; if it was the current one, the first left becomes current.
function deleteProfile(profile) {
  profiles.list = profiles.list.filter((other) => other !== profile);
  if (profiles.current === profile.id) profiles.current = profiles.list[0]?.id ?? null;
  stats = currentProfile()?.stats ?? newStats();
  saveProfiles();
}

// Makes a profile and makes it the current one.
function addProfile(name, character) {
  const profile = newProfile(name, character);
  profiles.list.push(profile);
  profiles.current = profile.id;
  stats = profile.stats;
  saveProfiles();
  return profile;
}

// XP needed to go from level − 1 to level.
function levelCost(level) {
  return level <= 3 ? LEVEL_XP[level - 2] : LATE_LEVEL_XP * (level - 3);
}

// Total XP at which the level is reached.
function levelXp(level) {
  let total = 0;
  for (let n = 2; n <= level; n++) total += levelCost(n);
  return total;
}

// Adds XP to the current profile; every level reached adds its heart and hints at once,
// for the next run.
function gainXp(amount) {
  const profile = currentProfile();
  profile.xp += amount;
  while (profile.xp >= levelXp(profile.level + 1)) {
    profile.level++;
    levelUp(profile);
  }
  saveProfiles();
}

// A level's reward: a heart and its hints, added to `kit` ({ lives, abilities }).
function levelUp(kit) {
  kit.lives++;
  const hints = LEVEL_HINTS[kit.level] ?? [LATE_LEVEL_HINTS[(kit.level - 4) % LATE_LEVEL_HINTS.length]];
  for (const hint of hints) kit.abilities[hint] = (kit.abilities[hint] ?? 0) + 1;
}

// ---------- Record ----------

// The profile's best run: { gold, floor, won }.
function loadRecord() {
  return currentProfile().record;
}

// Saves the run if it beats the record (more gold wins). Returns true for a new record.
function saveRecord(run) {
  const record = loadRecord();
  if (run.gold === 0 || (record && record.gold >= run.gold)) return false;
  currentProfile().record = run;
  saveProfiles();
  return true;
}

// ---------- Stats ----------
// The current profile's, across runs:
// { runs, wins,
//   questions: { [hash of the question text]: [asked, correct] },
//   levels: { [difficulty]: [asked, correct] },
//   categories: { [category or group id]: [asked, correct] },
//   maxFloor, seenScenes }.

let stats = currentProfile()?.stats ?? newStats();

// Forgets the current profile's stats and record (its level, XP, hearts and hints stay).
function resetProgress() {
  const profile = currentProfile();
  profile.stats = newStats();
  profile.record = null;
  stats = profile.stats;
  saveProfiles();
}

function saveStats() {
  saveProfiles();
}

// FNV-1a: a short stable id of a question that survives reordering the question files.
function hashText(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

const QUESTION_HASH = new Map(allQuestions.map((q) => [q, hashText(q.question)]));

// True if the question was asked in any run so far.
function wasAsked(question) {
  return Boolean(stats.questions[QUESTION_HASH.get(question)]);
}

function countAnswer(table, key, isCorrect) {
  const entry = table[key] ?? (table[key] = [0, 0]);
  entry[0]++;
  if (isCorrect) entry[1]++;
}

function recordAnswer(question, isCorrect) {
  countAnswer(stats.questions, QUESTION_HASH.get(question), isCorrect);
  countAnswer(stats.levels, question.difficulty, isCorrect);
  for (const { id } of CATEGORIES) {
    if (inCategory(question, id)) countAnswer(stats.categories, id, isCorrect);
  }
  saveStats();
}

// ---------- Screens ----------

function showScreen(name) {
  for (const [key, screen] of Object.entries(el.screens)) {
    screen.hidden = key !== name;
  }
}

// Stops everything that belongs to the current question.
function leaveRound() {
  clearTimeout(nextTimeout);
  stopTimer();
  roundId++;
  current = null;
}

// With no profile the menu has only «Новая игра».
function showMenu() {
  leaveRound();
  const profile = currentProfile();
  const hasProfile = Boolean(profile);
  el.menuProfile.hidden = !hasProfile;
  if (hasProfile) {
    el.menuProfileName.textContent = profile.name;
    el.menuProfileLevel.textContent = `Уровень ${profile.level}`;
  }
  el.menuPlayRow.hidden = !hasProfile;
  el.newGame.hidden = hasProfile;
  showScreen('menu');
  placeMenuProfile();
}

// The name and level sit in the middle of the free space between the cover picture (drawn
// smaller than its box, object-fit: contain) and «Продолжить»; with too little space, right
// above the button, over the picture's edge.
function placeMenuProfile() {
  if (el.menuProfile.hidden) return;
  const cover = el.menuCover;
  const box = cover.getBoundingClientRect();
  if (!cover.naturalWidth || !box.height) return;
  const scale = Math.min(box.width / cover.naturalWidth, box.height / cover.naturalHeight);
  const pictureBottom = box.top + (box.height + cover.naturalHeight * scale) / 2;
  const buttonTop = el.menuProfile.getBoundingClientRect().top;
  const text = el.menuProfile.firstElementChild;
  const bottom = (buttonTop - pictureBottom - text.offsetHeight) / 2;
  text.style.bottom = `${Math.max(4, bottom)}px`;
}

// ---------- New character ----------
// The four avatars in a row (their level 1 pictures), each as wide as its sprite; choosing
// one shows the name field.

let chosenCharacter = null;

// One row per profile: portrait, name, level; a tap makes it current (framed in gold), and
// «Выбрать» opens the hero screen.
function showProfiles() {
  const current = currentProfile();
  el.profilesList.replaceChildren(...profiles.list.map((profile) => {
    const row = document.createElement('div');
    row.className = 'profiles-row';
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'profiles-pick';
    pick.classList.toggle('current', profile === current);
    const img = document.createElement('img');
    img.src = portraitSrc(profile);
    img.alt = '';
    const text = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'profiles-row-name';
    name.textContent = profile.name;
    const level = document.createElement('div');
    level.className = 'profiles-row-level';
    level.textContent = `Уровень ${profile.level}`;
    text.append(name, level);
    pick.append(img, text);
    pick.addEventListener('click', () => {
      chooseProfile(profile);
      showProfiles();
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'profiles-delete';
    const trash = document.createElement('img');
    trash.src = `images/icons/trash.svg?v=${ASSET_VERSION}`;
    trash.alt = '';
    remove.append(trash);
    remove.setAttribute('aria-label', `Удалить ${profile.name}`);
    remove.title = 'Удалить';
    remove.addEventListener('click', () => {
      if (!confirm(`Удалить персонажа «${profile.name}»? Его уровень и статистика пропадут.`)) return;
      deleteProfile(profile);
      if (profiles.list.length) showProfiles();
      else showMenu();
    });
    row.append(pick, remove);
    return row;
  }));
  showScreen('profiles');
}

function showCreate() {
  chosenCharacter = null;
  el.createAvatars.replaceChildren(...CHARACTERS.map((character) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'create-avatar';
    button.dataset.character = character;
    const img = document.createElement('img');
    // Each tile is as wide as its sprite: the row's width is shared by the sprites' widths
    img.addEventListener('load', () => {
      button.style.flexGrow = img.naturalWidth / img.naturalHeight;
    });
    img.src = portraitSrc({ character, level: 1 });
    img.alt = '';
    button.append(img);
    button.addEventListener('click', () => chooseCharacter(character));
    return button;
  }));
  el.createForm.hidden = true;
  el.createName.value = '';
  el.createDone.disabled = true;
  el.createDone.hidden = true;
  showScreen('create');
}

function chooseCharacter(character) {
  chosenCharacter = character;
  for (const button of el.createAvatars.children) {
    button.classList.toggle('chosen', button.dataset.character === character);
  }
  el.createForm.hidden = false;
}

// ---------- Hero screen ----------
// The player's character before a run: portrait, name, level and XP towards the next level.

// The hero screen. The profile keeps what the screen showed last (`heroShown`); if the XP
// has grown since (answers count at once, even in a run left early or after a reload), the
// screen opens with the old values and the bar and the XP number run to the new ones, and on
// every level reached the level, rank, portrait, hearts and hints change (owner, 2026-12-20).
let heroAnimation = 0; // a timeout, then an animation frame
function stopHeroAnimation() {
  clearTimeout(heroAnimation);
  cancelAnimationFrame(heroAnimation);
}
const HERO_ANIMATION_DELAY_MS = 400; // my numbers
const HERO_ANIMATION_MS = 1200; // per level of progress, at least one

function showHero() {
  stopHeroAnimation();
  el.heroPortrait.classList.remove('level-up');
  const profile = currentProfile();
  const before = profile.heroShown;
  profile.heroShown = { xp: profile.xp, level: profile.level, lives: profile.lives, abilities: { ...profile.abilities } };
  saveProfiles();
  if (!before || before.xp >= profile.xp || before.level > profile.level) {
    renderHero(profile);
    showScreen('hero');
    return;
  }
  // Progress as a number: the level plus the share of the way to the next one.
  const progress = (xp, level) => level + (xp - levelXp(level)) / levelCost(level + 1);
  const start = progress(before.xp, before.level);
  const end = progress(profile.xp, profile.level);
  const view = { ...profile, ...before, abilities: { ...before.abilities } };
  renderHero(view, false);
  showScreen('hero');
  const duration = HERO_ANIMATION_MS * Math.max(1, end - start);
  let began;
  const frame = (now) => {
    began ??= now;
    const t = Math.min(1, (now - began) / duration);
    const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; // ease in and out
    const at = start + (end - start) * eased;
    const level = Math.min(profile.level, Math.floor(at));
    if (level > view.level) {
      while (view.level < level) {
        view.level++;
        levelUp(view);
      }
      playSound('level_up');
      el.heroPortrait.classList.remove('level-up');
      void el.heroPortrait.offsetWidth; // restart the animation
      el.heroPortrait.classList.add('level-up');
    }
    view.xp = t === 1 ? profile.xp : Math.round(levelXp(level) + (at - level) * levelCost(level + 1));
    if (t === 1) Object.assign(view, profile.heroShown, { abilities: { ...profile.abilities } });
    renderHero(view, false);
    if (t < 1) heroAnimation = requestAnimationFrame(frame);
  };
  heroAnimation = setTimeout(() => { heroAnimation = requestAnimationFrame(frame); }, HERO_ANIMATION_DELAY_MS);
}

// Fills the hero screen from `profile` (the profile, or the view of an animation, which
// moves the bar itself, so `smooth` is off).
function renderHero(profile, smooth = true) {
  const from = levelXp(profile.level);
  const need = levelCost(profile.level + 1);
  const have = profile.xp - from;
  el.heroXpFill.classList.toggle('instant', !smooth);
  const src = portraitSrc(profile);
  if (!el.heroPortrait.src.endsWith(src)) el.heroPortrait.src = src;
  el.heroPortrait.alt = profile.name;
  el.heroName.textContent = profile.name;
  const title = HERO_TITLES[Math.min(profile.level, HERO_TITLES.length) - 1];
  const rank = document.createElement('span');
  rank.className = 'hero-rank';
  rank.textContent = title;
  el.heroLevel.replaceChildren(`Уровень ${profile.level} · `, rank);
  el.heroXpFill.style.width = `${Math.min(100, (have / need) * 100)}%`;
  el.heroXpText.textContent = `${have} / ${need} XP`;
  // Always show individual hearts, with at most five in each row.
  el.heroLives.replaceChildren(...Array.from({ length: profile.lives }, () => iconImage('heart')));
  el.heroHints.replaceChildren(...HERO_HINTS.map(([name, icon]) => {
    const hint = document.createElement('span');
    hint.className = 'hero-hint';
    const count = profile.abilities[name] ?? 0;
    hint.classList.toggle('none', count === 0);
    const img = document.createElement('img');
    img.src = `${icon}?v=${ASSET_VERSION}`;
    img.alt = '';
    hint.append(img, String(count));
    return hint;
  }));
  el.heroRuns.textContent = profile.stats.runs;
  el.heroFloor.textContent = profile.stats.maxFloor || '—';
}

// ---------- Settings ----------
// Kept in the browser apart from the record and stats, so resetting those keeps them.
// bar: the floor progress bar, 'normal' or 'extended' (taller, with special icons).
// panel: the layout of the game's top panel, 1 to PANEL_LAYOUTS (see .top-panel-N in style.css).

const PANEL_LAYOUTS = 3;
const DEFAULT_SETTINGS = { bar: 'normal', panel: 1, sound: true };

function loadSettings() {
  let saved;
  try {
    saved = { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
  // A layout that no longer exists falls back to the default
  if (!(saved.panel >= 1 && saved.panel <= PANEL_LAYOUTS)) saved.panel = DEFAULT_SETTINGS.panel;
  return saved;
}

const settings = loadSettings();

function changeSetting(key, value) {
  settings[key] = value;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Private mode or full storage: the setting lasts until the page is closed.
  }
  applySettings();
}

function applySettings() {
  el.enemyProgress.classList.toggle('extended', settings.bar === 'extended');
  for (const button of el.settingBar.querySelectorAll('button')) {
    button.classList.toggle('chosen', button.dataset.value === settings.bar);
  }
  for (let n = 1; n <= PANEL_LAYOUTS; n++) el.topPanel.classList.toggle(`top-panel-${n}`, n === settings.panel);
  for (const button of el.settingPanel.querySelectorAll('button')) {
    button.classList.toggle('chosen', Number(button.dataset.value) === settings.panel);
  }
  el.soundToggle.classList.toggle('muted', !settings.sound);
  el.soundToggle.setAttribute('aria-pressed', String(!settings.sound));
  el.soundToggle.setAttribute('aria-label', settings.sound ? 'Выключить звук' : 'Включить звук');
}

function showSettings() {
  applySettings();
  showScreen('settings');
}

function toggleBarMode() {
  changeSetting('bar', settings.bar === 'extended' ? 'normal' : 'extended');
}

function nextPanelLayout() {
  changeSetting('panel', (settings.panel % PANEL_LAYOUTS) + 1);
}

el.soundToggle.addEventListener('click', () => changeSetting('sound', !settings.sound));

// ---------- Stats screen ----------

function showStats() {
  el.statsBody.replaceChildren(...renderStats());
  el.statsBody.scrollTop = 0;
  showScreen('stats');
}

// Summary tiles, then a table for levels and one for each category type.
function renderStats() {
  const asked = Object.values(stats.questions);
  const answers = asked.reduce((sum, [n]) => sum + n, 0);
  const correct = asked.reduce((sum, [, n]) => sum + n, 0);
  const summary = document.createElement('div');
  summary.className = 'stats-summary';
  summary.append(
    statTile('Забегов', stats.runs),
    statTile('Побед', stats.wins),
    statTile('Уровень', currentProfile().level),
    statTile('Опыт', `${currentProfile().xp}/${levelXp(currentProfile().level + 1)}`),
    statTile('Вопросов', `${asked.length}/${allQuestions.length}`),
    statTile('Верно', answers ? `${percent(correct, answers)}%` : '—'),
  );

  const levelRows = LEVELS.map((level, i) => ({
    name: `${i + 1}. ${level.character}`,
    icon: level.icon,
    entry: stats.levels[i + 1],
    questions: allQuestions.filter((q) => q.difficulty === i + 1),
  }));
  const typeTables = CATEGORY_TYPES.map((type) => statTable(type.name, categoryTree(type)
    .map(({ category, depth }) => ({
      name: category.name,
      icon: category.icon,
      depth,
      group: Boolean(category.members),
      entry: stats.categories[category.id],
      questions: allQuestions.filter((q) => inCategory(q, category.id)),
    }))
    .filter((row) => row.questions.length)));
  const legend = document.createElement('p');
  legend.className = 'stats-legend';
  legend.textContent = 'Встречено вопросов из всех и доля верных ответов.';
  return [summary, legend, statTable('Уровни', levelRows), ...typeTables];
}

// The categories of a type as a tree, flattened: each group is followed by its members,
// one level deeper. A category that belongs to no group is at depth 0. [{ category, depth }].
function categoryTree(type) {
  const grouped = new Set(type.categories.flatMap((category) => category.members ?? []));
  const visit = (category, depth) => [{ category, depth },
    ...(category.members ?? []).flatMap((id) => visit(CATEGORY_BY_ID[id], depth + 1))];
  return type.categories.filter((category) => !grouped.has(category.id))
    .flatMap((category) => visit(CATEGORY_BY_ID[category.id], 0));
}

function statTile(label, value) {
  const tile = document.createElement('div');
  tile.className = 'stats-tile';
  const number = document.createElement('div');
  number.className = 'stats-tile-value';
  number.textContent = value;
  const caption = document.createElement('div');
  caption.className = 'stats-tile-label';
  caption.textContent = label;
  tile.append(number, caption);
  return tile;
}

// rows: [{ name, icon?, depth?, group?, entry: [asked, correct] or undefined, questions }].
// Each row shows how many of its questions were met, and the share of right answers.
function statTable(title, rows) {
  const section = document.createElement('section');
  section.className = 'stats-section';
  const heading = document.createElement('h3');
  heading.textContent = title;
  section.append(heading);
  for (const { name, icon, depth = 0, group = false, entry, questions } of rows) {
    const [asked, correct] = entry ?? [0, 0];
    const seen = questions.filter(wasAsked).length;
    const row = document.createElement('div');
    row.className = 'stats-row';
    const label = document.createElement('div');
    label.className = group ? 'stats-name group' : 'stats-name';
    label.style.paddingLeft = `${depth * 1.25}rem`;
    if (icon) {
      const img = document.createElement('img');
      img.src = icon;
      img.alt = '';
      img.onerror = () => { img.style.visibility = 'hidden'; }; // keep the column aligned
      label.append(img);
    }
    label.append(name);
    const seenText = document.createElement('div');
    seenText.className = 'stats-seen';
    seenText.textContent = `${seen}/${questions.length}`;
    const bar = document.createElement('div');
    bar.className = 'stats-bar';
    const fill = document.createElement('div');
    fill.style.width = `${asked ? percent(correct, asked) : 0}%`;
    bar.append(fill);
    const rate = document.createElement('div');
    rate.className = 'stats-rate';
    rate.textContent = asked ? `${percent(correct, asked)}%` : '—';
    rate.title = `${correct} из ${asked}`;
    row.append(label, seenText, bar, rate);
    section.append(row);
  }
  return section;
}

function percent(part, whole) {
  return Math.round((part / whole) * 100);
}

// Meeting with the floor's character before the fight.
// Arriving at a floor: its scene (greeting) plays, then the floor starts.
function showTalk() {
  leaveRound();
  dropPending();
  prepareQuestion();
  speaker = state.floor;
  renderHud();
  renderEffects();
  const level = LEVELS[state.floor - 1];
  showFloorCard(`Этаж ${state.floor}`, level.character, 'Начать', startFloor);
  // The pictures of the cards after this floor: the next keeper, or the victory cards.
  preloadImages(state.floor < LEVELS.length ? [LEVELS[state.floor].image] : VICTORY_CARDS.map((card) => card.image));
  // The rank grows when a floor is reached for the first time.
  if (state.floor > playerRank()) {
    stats.maxFloor = state.floor;
    saveStats();
  }
}

// A floor card on the talk screen (owner, 2026-12-19, in place of the keepers' scenes): a
// big title, an optional subtitle, the floor's keeper, one button that calls done.
// `text` and `level` are for the lore card: a paragraph under the picture, another keeper.
function showFloorCard(title, subtitle, buttonText, done, { text, level = LEVELS[state.floor - 1], image = level.image } = {}) {
  el.screens.talk.classList.add('card');
  el.cardTitle.textContent = title;
  el.cardTitle.hidden = false;
  el.cardSubtitle.textContent = subtitle ?? '';
  el.cardSubtitle.hidden = !subtitle;
  // A new picture stays hidden until it is loaded: otherwise the old one shows for a moment
  // (owner, 2026-12-20).
  if (el.talkImage.getAttribute('src') !== image) {
    el.talkImage.style.visibility = 'hidden';
    el.talkImage.src = image;
    el.talkImage.decode().catch(() => {}).finally(() => {
      if (el.talkImage.getAttribute('src') === image) el.talkImage.style.visibility = '';
    });
  }
  el.talkImage.alt = level.character;
  el.cardText.textContent = text ?? '';
  el.cardText.hidden = !text;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = buttonText;
  button.addEventListener('click', done);
  el.talkReplies.replaceChildren(button);
  showScreen('talk');
}

// ---------- Story scenes (see data/scenes.js) ----------

// The player's rank: the highest floor ever reached.
function playerRank() {
  return stats.maxFloor ?? 0;
}

function pickScene(when, floor) {
  const rank = playerRank();
  const seen = stats.seenScenes ?? [];
  const fits = SCENES.filter((scene) => scene.when === when
    && (scene.floor === undefined || scene.floor === floor)
    && (scene.minRank === undefined || rank >= scene.minRank)
    && (scene.maxRank === undefined || rank <= scene.maxRank));
  const fresh = fits.find((scene) => scene.once && !seen.includes(scene.id));
  if (fresh) return fresh;
  const repeatable = fits.filter((scene) => !scene.once);
  return repeatable.length ? randomItem(repeatable) : null;
}

// Plays the scene for this moment on the talk screen, line by line, then calls done.
// With no fitting scene, calls done right away.
function playScene(when, floor, done) {
  const scene = pickScene(when, floor);
  if (!scene) {
    done();
    return;
  }
  showSceneLine(scene, 0, () => {
    if (scene.once) {
      stats.seenScenes = [...(stats.seenScenes ?? []), scene.id];
      saveStats();
    }
    done();
  });
}

function showSceneLine(scene, index, done) {
  const line = scene.lines[index];
  const level = LEVELS[line.who - 1];
  const mood = line.mood ?? 'default';
  const last = index === scene.lines.length - 1;
  el.screens.talk.classList.remove('card');
  el.cardTitle.hidden = true;
  el.cardSubtitle.hidden = true;
  el.cardText.hidden = true;
  el.talkFloor.textContent = scene.title ?? LEVELS[state.floor - 1].name;
  el.talkImage.src = mood === 'default' ? level.image : randomItem(moodPictures(level, mood));
  el.talkImage.alt = level.character;
  el.talkName.textContent = level.character;
  el.talkSpeech.textContent = line.text;
  el.talkReplies.replaceChildren(...(line.replies ?? ['Дальше']).map((text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => (last ? done() : showSceneLine(scene, index + 1, done)));
    return button;
  }));
  showScreen('talk');
}

function startFloor() {
  // An event before the floor's first question (a curse that covers the whole floor).
  const event = state.layout.events.find((e) => e.after === state.progress && !e.done);
  if (event) {
    showEvent(event);
    return;
  }
  showScreen('game');
  nextQuestion();
}

// ---------- Photo ----------

async function searchPhoto(query) {
  const params = new URLSearchParams({
    key: PIXABAY_KEY,
    q: query,
    image_type: 'photo',
    per_page: '10',
    safesearch: 'true',
  });
  const response = await fetch(`${PIXABAY_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Pixabay HTTP ${response.status}`);
  }
  const data = await response.json();
  if (!data.hits.length) return null;
  return randomItem(data.hits).webformatURL;
}

// Searches by all tags first, then falls back to the first tag alone.
async function findPhotoByTags(tags) {
  const url = await searchPhoto(tags.join(' '));
  if (url || tags.length === 1) return url;
  return searchPhoto(tags[0]);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(src);
    image.onerror = reject;
    image.src = src;
  });
}

// Finds a photo for the tags and downloads it into the browser cache.
// Resolves to the URL of the loaded image, or null if there is none.
async function preloadPhoto(tags) {
  try {
    const url = await findPhotoByTags(tags);
    if (!url) return null;
    // webformatURL is up to 640px wide; the _480 variant is 480px tall and sharper for our picture.
    // If that size is missing, fall back to the original URL.
    try {
      return await loadImage(url.replace('_640', '_480'));
    } catch {
      return await loadImage(url);
    }
  } catch (error) {
    console.error(error);
    return null;
  }
}

// Picks a question `ahead` questions from now and starts downloading its photo.
function prepareQuestion(ahead = 0) {
  pending = makePending(ahead, activeTopics(ahead));
}

// The categories of the trains that cover the question `ahead` questions from now, oldest first.
function activeTopics(ahead = 0) {
  return state.effects.filter((active) => active.id === 'topic' && active.left > ahead).map((active) => active.power);
}

// Picks a question (of the categories, if given; none of the avoided ones, if possible)
// and starts downloading its photo.
function makePending(ahead, categories = [], avoid) {
  const speakerAt = speakerLevel();
  const kind = questionKind(ahead);
  if (kind === 'compare') {
    const pair = pickEventPair();
    return { speaker: speakerAt, categories, kind, pair, photos: Promise.all(pair.map((event) => preloadPhoto(event.tags))) };
  }
  const knownBy = plannedKnownBy(ahead);
  const question = pickQuestion(knownBy, categories, avoid, kind === 'typed');
  return { speaker: speakerAt, categories, kind, knownBy, question, photo: preloadPhoto(question.tags) };
}

// The knownBy the floor layout wants for the question `ahead` questions from now.
function plannedKnownBy(ahead = 0) {
  return state.layout?.knownBy[state.progress + ahead] ?? LEVELS[state.floor - 1].knownBy;
}

// ---------- Question kinds ----------
// regular: choose one of the options against the timer; typed: type the answer, no timer;
// compare: the "which came first" mini-game, two events against the timer.
// The floor layout sets the kind of each question (layout.kinds).

// The kind of the question `ahead` questions from now.
function questionKind(ahead = 0) {
  return state.layout?.kinds[state.progress + ahead] ?? 'regular';
}

// The game screen shows only the blocks of this kind (data-kind lists kinds, space-separated).
function setQuestionKind(kind) {
  el.screens.game.dataset.kind = kind;
  for (const block of el.kindBlocks) block.hidden = !block.dataset.kind.split(' ').includes(kind);
}

// ---------- Mini-game: which came first ----------

const ALL_EVENTS = window.EVENTS ?? [];
const COMPARE_QUESTION = 'Что было раньше?';

// Smallest gap in years between the two events, by the year of the first one (owner,
// 2026-12-19): straight lines between these points; after the last year 1, before the
// first one the last line goes on. The older the event, the rougher its date is known;
// the 20th century is remembered best.
const PAIR_MIN_GAP = [[2020, 1], [1980, 5], [1900, 10], [1800, 50], [1600, 100], [0, 400]];
// The largest gap is this many times the smallest one (owner, 2026-12-19).
const PAIR_MAX_GAP_TIMES = 3;

function pairMinGap(year) {
  const points = PAIR_MIN_GAP;
  if (year >= points[0][0]) return points[0][1];
  let i = points.findIndex(([pointYear]) => year >= pointYear) - 1;
  if (i < 0) i = points.length - 2; // older than the last point: go on along the last line
  const [[y1, g1], [y2, g2]] = [points[i], points[i + 1]];
  return g1 + (g2 - g1) * (y1 - year) / (y1 - y2);
}

// How far apart in years the two events may be, by the year of the first one: close
// enough to be a real question, never the same year.
function pairGap(year) {
  const min = Math.max(1, Math.round(pairMinGap(year)));
  return [min, min * PAIR_MAX_GAP_TIMES];
}

function eventTopic(event) {
  return event.categories.find((id) => CATEGORY_BY_ID[id]?.type === 'topic');
}

// Smallest event knownBy for the mini-game by floor (owner, 2026-12-19: well-known events on
// the first floors; the numbers are my choice): floor 1 → 40, 2 → 30, 3 → 25, 4 → 20, then any.
// Events with knownBy 40 and more: 47 of 635; 30: 112; 20: 298.
const PAIR_MIN_KNOWN_BY = [40, 30, 25, 20];

// Two events of different years, in random order: within the gap window of the first one,
// known enough for the floor and from different topics where possible; events not shown in
// this run first. If no pair is found, the knownBy limit is lowered step by step.
function pickEventPair() {
  const fresh = ALL_EVENTS.filter((event) => !state.usedEvents.has(event));
  const base = fresh.length >= 2 ? fresh : ALL_EVENTS;
  const floorLimit = PAIR_MIN_KNOWN_BY[state.floor - 1] ?? 0;
  const limits = [...PAIR_MIN_KNOWN_BY.filter((limit) => limit <= floorLimit), 0];
  let pair = null;
  for (const limit of limits) {
    const pool = base.filter((event) => event.knownBy >= limit);
    if (pool.length < 2) continue;
    for (let tries = 0; tries < 50 && !pair; tries++) {
      const first = randomItem(pool);
      const [min, max] = pairGap(first.year);
      const near = pool.filter((event) => {
        const gap = Math.abs(event.year - first.year);
        return gap >= min && gap <= max;
      });
      const otherTopic = near.filter((event) => eventTopic(event) !== eventTopic(first));
      const choices = otherTopic.length ? otherTopic : near;
      if (choices.length) pair = [first, randomItem(choices)];
    }
    if (pair) break;
  }
  if (!pair) {
    const first = randomItem(base);
    pair = [first, randomItem(base.filter((event) => event.year !== first.year))];
  }
  pair.forEach((event) => state.usedEvents.add(event));
  return shuffle(pair);
}

function formatYear(year) {
  return year < 0 ? `${-year} г. до н. э.` : `${year} г.`;
}

// The floor bar's icon for a question kind (shown in the extended bar): our own SVG
// pictures in images/icons/, so they look the same on every device (emoji differ by system)
const KIND_ICONS = { compare: 'images/icons/scales.svg', typed: 'images/icons/pencil.svg' };

// Typed answer: the answer or one of its alternatives (alt), in any letter case; ё and э
// count as е, й as и. A typo is forgiven: up to 4 letters none, 5–8 letters one edit,
// 9 and more two (an edit replaces, inserts, deletes a letter or swaps two neighbours).
// A typo is not forgiven when the typed word is any option in the base (a right or a wrong
// option of any question): that is another word, not a typo.
function normalizeTyped(text) {
  return text.trim().toLowerCase().replace(/[ёэ]/g, 'е').replaceAll('й', 'и');
}

function rightAnswers(question) {
  return [question.correct, ...(question.alt ?? [])];
}

// Every option in the base, right and wrong, normalized: words that must not count as typos.
let allOptionWords = null;
function optionWords() {
  allOptionWords ??= new Set(allQuestions
    .flatMap((q) => [...rightAnswers(q), ...Object.values(q.wrong ?? {}).flat()])
    .map(normalizeTyped));
  return allOptionWords;
}

// Edit distance: how many letters to replace, insert, delete or swap with a neighbour
// to turn a into b.
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function typoLimit(word) {
  if (word.length <= 4) return 0;
  return word.length <= 8 ? 1 : 2;
}

// 'exact', 'typo' or null (wrong).
function checkTyped(text, question) {
  const answer = normalizeTyped(text);
  const rights = rightAnswers(question).map(normalizeTyped);
  if (rights.includes(answer)) return 'exact';
  if (optionWords().has(answer)) return null;
  return rights.some((right) => editDistance(answer, right) <= typoLimit(right)) ? 'typo' : null;
}

// Forgets the prepared question and returns it to the pool.
function dropPending() {
  if (!pending) return;
  releasePending(pending);
  pending = null;
}

function releasePending(prepared) {
  if (prepared.question) state.used.delete(prepared.question);
  prepared.pair?.forEach((event) => state.usedEvents.delete(event));
}

// ---------- Rendering ----------

// A small SVG icon in a line of text: heart, heart-lost, coin (images/icons/<name>.svg; our own
// pictures, not emoji, owner, 2026-12-20).
function iconImage(name) {
  const img = document.createElement('img');
  img.className = 'inline-icon';
  img.src = `images/icons/${name}.svg?v=${ASSET_VERSION}`;
  img.alt = '';
  return img;
}

const MAX_DRAWN_HEARTS = 10;

function renderHud() {
  // Up to 10 hearts are drawn, in rows of 5; with more, one heart and the number (owner,
  // 2026-12-20).
  const total = Math.max(state.lives, state.maxLives);
  const hearts = () => (INFINITE_LIVES ? [iconImage('heart'), '∞']
    : total > MAX_DRAWN_HEARTS ? [iconImage('heart'), ` ${state.lives}`]
      : [...Array(state.lives).fill('heart'), ...Array(Math.max(0, state.maxLives - state.lives)).fill('heart-lost')]
        .map(iconImage));
  el.lives.forEach((node) => node.classList.toggle('lives-number', INFINITE_LIVES || total > MAX_DRAWN_HEARTS));
  el.lives.forEach((node) => { node.replaceChildren(...hearts()); });
  // Shields ("second chance") are not in the game yet; state.shields is set by hand to test
  el.shields.textContent = '🛡️'.repeat(state.shields ?? 0);
  el.gold.forEach((node) => { node.textContent = state.gold; });
  el.hudFloor.forEach((node) => { node.textContent = `Этаж ${state.floor}`; });
  el.hudKeeper.forEach((node) => { node.textContent = LEVELS[state.floor - 1].character; });
}

// Picture for a mood: level.moods lists variants ('win' can have several), otherwise
// the default picture's name with '_default' swapped for '_win' or '_lose'.
function moodPictures(level, mood) {
  return level.moods?.[mood] ?? [level.image.replace('_default', `_${mood}`)];
}

// Loads pictures ahead, so they show at once when needed (owner, 2026-12-20).
function preloadImages(sources) {
  for (const src of sources) new Image().src = src;
}

// Loads the speaker's mood pictures ahead, so the swap after an answer does not flicker
// (and the floor's end card has its picture ready).
function preloadMoods(level) {
  preloadImages([...moodPictures(level, 'win'), ...moodPictures(level, 'lose')]);
}

function renderEnemy() {
  const level = LEVELS[speaker - 1];
  el.enemyImage.src = moodImage ?? level.image;
  preloadMoods(level);
  el.enemyName.textContent = level.character;
  const where = speaker === state.floor ? `этаж ${state.floor}` : `гость на этаже ${state.floor}`;
  const total = state.layout.questions;
  el.enemyTitle.textContent = `${level.name} · ${where} · ${state.progress}/${total}`;
  renderFloorBar();
}

// One segment per question of the floor, green for a right answer and red for a wrong one.
// Events between questions are not marked: the bar shows only the floor's questions.
// Special icons (layout.icons[i], an image path) are shown only in the extended bar.
function renderFloorBar() {
  const { layout } = state;
  if (el.enemyProgress.dataset.layout !== String(layout.id)) {
    el.enemyProgress.dataset.layout = layout.id;
    const parts = [];
    for (let i = 1; i <= layout.questions; i++) {
      const segment = document.createElement('span');
      segment.className = 'segment';
      parts.push(segment);
    }
    el.enemyProgress.replaceChildren(...parts);
  }
  el.enemyProgress.querySelectorAll('.segment').forEach((segment, i) => {
    segment.classList.toggle('right', state.results[i] === true);
    segment.classList.toggle('saved', state.results[i] === 'saved');
    segment.classList.toggle('wrong', state.results[i] === false);
    const src = layout.icons[i];
    let icon = segment.querySelector('.segment-icon');
    if (!src) {
      icon?.remove();
      return;
    }
    if (!icon) {
      icon = document.createElement('img');
      icon.className = 'segment-icon';
      icon.alt = '';
      segment.append(icon);
    }
    if (icon.getAttribute('src') !== src) icon.src = src;
  });
}

// Shows a line of the floor's character (see phrases in data/levels.js), never the same line twice in a row.
function say(kind) {
  const lines = LEVELS[speaker - 1].phrases[kind];
  const fresh = lines.filter((line) => line !== lastPhrase);
  lastPhrase = randomItem(fresh.length ? fresh : lines);
  el.enemySpeech.textContent = lastPhrase;
  el.enemySpeech.classList.remove('pop');
  void el.enemySpeech.offsetWidth; // restart the animation
  el.enemySpeech.classList.add('pop');
}

// The hint panels are hidden until the run's first hint (none at the start: hidden; the
// first one bought: shown), then stay even with no hints left (owner, 2026-12-19).
function updateHintPanels() {
  if (Object.values(state.abilities).some((count) => count > 0)) state.hadHints = true;
  el.abilityPanel.classList.toggle('unseen', !state.hadHints);
  el.shopAbilities.classList.toggle('unseen', !state.hadHints);
}

function renderAbilities() {
  updateHintPanels();
  for (const button of el.abilities) {
    const name = button.dataset.ability;
    const count = state.abilities[name];
    // The number of charges is shown only when there are several.
    button.querySelector('.ability-count').textContent = count > 1 ? count : '';
    // No charges left: an empty slot, without the icon (owner, 2026-12-19); a raised shield
    // keeps its icon until it is used or the question ends.
    const raised = name === 'shield' && Boolean(current?.shielded) && !current.answered;
    button.querySelector('.ability-icon').hidden = count === 0 && !raised;
    // A typed answer has no options to halve and no timer to extend, and the shield does not
    // work there (owner, 2026-12-19); the mini-game's two options cannot be halved, and a
    // shield there would make the second try a sure win.
    const useless = (current?.kind === 'typed' && (name === 'half' || name === 'time' || name === 'shield'))
    || (current?.kind === 'compare' && (name === 'half' || name === 'shield'));
    // The shield is raised once per question and stays lit until it is used.
    const shieldUp = name === 'shield' && (current?.shielded || current?.retried);
    button.disabled = !current || current.answered || count === 0 || useless || shieldUp;
    button.classList.toggle('active', name === 'shield' && Boolean(current?.shielded) && !current.answered);
  }
}

// ---------- Timer ----------

function tick() {
  const left = current.deadline - Date.now();
  renderTimer(clamp(left / current.time, 0, 1));
  // The last seconds tick; the hourglass gives the time back and stops them.
  if (left > 0 && left <= HURRY_UP_MS && !hurrySound) hurrySound = playSound('hurry_up', true);
  else if (left > HURRY_UP_MS && hurrySound) stopHurry();
  if (left <= 0) {
    finishRound(null);
    return;
  }
  timerFrame = requestAnimationFrame(tick);
}

// share: part of the time left, 1 … 0. The bar shrinks from both ends towards the centre.
function renderTimer(share) {
  el.timer.style.width = `${share * 100}%`;
  // 0 calm … 1 red, along the colour stops
  const calm = clamp((share - TIMER_RED_SHARE) / (TIMER_WARN_SHARE - TIMER_RED_SHARE), 0, 1);
  const warn = (1 - calm) * (TIMER_COLOURS.length - 1);
  const step = Math.min(Math.floor(warn), TIMER_COLOURS.length - 2);
  const from = TIMER_COLOURS[step];
  const to = TIMER_COLOURS[step + 1];
  const rgb = from.map((value, i) => Math.round(value + (to[i] - value) * (warn - step)));
  el.timer.style.background = `rgb(${rgb.join(', ')})`;
}

function stopTimer() {
  cancelAnimationFrame(timerFrame);
  stopHurry();
}

// ---------- Game flow ----------

// floor: where the run begins; above 1 only from the debug panel (the prologue is skipped then).
function startRun(floor = 1) {
  state = {
    lives: currentProfile().lives,
    maxLives: currentProfile().lives, // the black hearts show the ones lost
    gold: START_GOLD,
    floor,
    startFloor: floor, // for «Заново»
    progress: 0,
    results: [], // true / false for each answered question of the floor
    abilities: { ...currentProfile().abilities },
    effects: [],
    eventCount: 0,
    hadHints: false, // the hint panels show from the first hint of the run on
    used: new Set(),
    usedEvents: new Set(), // events shown in the mini-game in this run
  };
  state.giftFloors = new Set(shuffle(Array.from({ length: LEVELS.length - 1 }, (_, i) => i + 1)).slice(0, 6));
  state.layout = floorLayout();
  pending = null;
  const firstRun = !stats.runs && floor === 1;
  stats.runs++;
  saveStats();
  for (const entry of START_EFFECTS ? START_EFFECTS.split(',') : []) {
    const [id, power, duration] = entry.split(':');
    const value = power === '' || power === undefined ? undefined : isNaN(power) ? power : Number(power);
    addEffect(id, value, duration ? Number(duration) : undefined);
  }
  el.gameOver.hidden = true;
  if (firstRun) showLore();
  else showTalk();
}

// Before a character's very first run: who waits at the top and how to get there
// (owner, 2026-12-19).
const LORE = 'Злой Слон кошмарит всё королевство: насылает бури, пугает жителей и смеётся с вершины ' +
  'своей башни. Он сидит на десятом этаже, а путь наверх преграждают девять заколдованных дверей. ' +
  'Над снятием чар трудятся девять королевских мудрецов, но им нужна твоя помощь. ' +
  'Отвечай на вопросы, чтобы проходить этажи и победить злого Слона.';

// Two final cards after every won run: the beaten Elephant, then the Owl (owner, 2026-12-20).
const VICTORY_CARDS = [
  {
    title: 'Слон повержен',
    floor: 10,
    image: 'images/characters/10_win2.png',
    text: 'Злой Слон побеждён и лишился своей силы. ' +
      'Бури утихли, а жители королевства снова выходят на улицы.',
  },
  {
    title: 'Вы прошли игру',
    floor: 8,
    image: 'images/characters/08_win.png',
    text: 'Профессор Сова и девять королевских мудрецов благодарят тебя. ' +
      'Вы полностью прошли игру.',
  },
];

function showVictory(done, index = 0) {
  const card = VICTORY_CARDS[index];
  const next = index + 1 < VICTORY_CARDS.length ? () => showVictory(done, index + 1) : done;
  showFloorCard(card.title, null, 'Дальше', next,
    { text: card.text, image: card.image, level: LEVELS[card.floor - 1] });
}

function showLore() {
  preloadImages([LEVELS[0].image]); // the next card's keeper
  showFloorCard('Башня Слона', null, 'В путь', showTalk, { text: LORE, level: LEVELS[LEVELS.length - 1] });
}

// Shows the prepared question at once; its photo appears whenever it arrives (the frame
// shimmers until then). Then prepares the next question in the background.
// The typed field is never focused by the game, only by a tap on it (owner, 2026-12-19).
function nextQuestion() {
  clearTimeout(nextTimeout);
  stopTimer();
  const id = ++roundId;
  current = null;
  moodImage = null;

  if (!pending || pending.speaker !== speakerLevel() || pending.categories.join() !== activeTopics().join()
    || pending.kind !== questionKind() || (pending.question && pending.knownBy !== plannedKnownBy())) {
    dropPending();
    prepareQuestion();
  }
  const { question, photo, kind, pair, photos } = pending;
  speaker = pending.speaker;
  pending = null;

  setQuestionKind(kind);
  el.middlePanel.classList.add('loading');
  if (kind === 'compare') {
    showPair(pair, photos, id);
  } else {
    showQuestion(question, photo, kind, id);
  }
  renderTimer(1);
  renderHud();
  renderEffects();
  renderEnemy();

  const time = answerTime();
  current = { question, pair, kind, answered: false, time, deadline: Date.now() + time, roundId: id };
  prepareQuestion(1);
  renderAbilities();
  say('ask');
  if (kind !== 'typed') tick();
}

// The mini-game: the question, a wide button and a picture per event (the left picture
// goes with the top button).
function showPair(pair, photos, id) {
  el.question.textContent = COMPARE_QUESTION;
  const earliest = Math.min(...pair.map((event) => event.year));
  const buttons = pair.map((event) => {
    return answerButton(event.event, event.year === earliest);
  });
  el.answers.classList.remove('many');
  el.answers.classList.add('pair');
  el.answers.replaceChildren(...buttons);
  pair.forEach((event, i) => {
    // The year shows on the event's picture after the answer (revealYears)
    el.pairYears[i].hidden = true;
    el.pairYears[i].textContent = formatYear(event.year);
    el.pairYears[i].className = `pair-year ${event.year === earliest ? 'correct' : 'wrong'}`;
    el.pairPictures[i].removeAttribute('src');
    el.pairPictures[i].alt = event.tags.join(', ');
  });
  photos.then((urls) => {
    if (id !== roundId) return;
    urls.forEach((url, i) => { if (url) el.pairPictures[i].src = url; });
    el.middlePanel.classList.remove('loading');
  });
}

function showQuestion(question, photo, kind, id) {
  el.question.textContent = question.question;
  el.answers.classList.remove('pair');
  if (kind === 'typed') {
    el.typedInput.value = '';
    el.typedInput.disabled = false;
    el.typedInput.classList.remove('correct', 'wrong');
    el.typedSend.disabled = false;
  }
  const count = answerCount();
  let texts = pickAnswers(question, count, answerBias());
  // Подвох: an extra "no correct answer" option; sometimes the correct answer is swapped
  // for one more wrong one, and then that option is the right choice (NO_CORRECT_CHANCE).
  const trick = activeEffect('noAnswer');
  const noCorrect = Boolean(trick) && Math.random() < NO_CORRECT_CHANCE;
  if (noCorrect) {
    const spare = shuffle(Object.values(question.wrong).flat().filter((text) => !texts.includes(text)));
    texts = texts.map((text) => (text === question.correct ? spare[0] : text));
  }
  const buttons = texts.map((text) => answerButton(text, text === question.correct));
  if (trick) {
    const none = answerButton(NO_CORRECT_TEXT, noCorrect);
    none.classList.add('no-correct');
    buttons.push(none);
  }
  el.answers.classList.toggle('many', buttons.length > 4);
  el.answers.replaceChildren(...buttons);
  el.picture.removeAttribute('src');
  el.picture.alt = question.tags.join(', ');

  photo.then((url) => {
    if (id !== roundId) return;
    if (url) el.picture.src = url;
    el.middlePanel.classList.remove('loading');
  });
}

// button is null when time ran out.
const NO_CORRECT_TEXT = 'Нет правильного ответа';
const NO_CORRECT_CHANCE = 0.25; // Подвох: chance that «Нет правильного ответа» is right

// right: whether choosing this button is the correct answer.
function answerButton(text, right) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.dataset.right = right ? 'yes' : 'no';
  button.addEventListener('click', () => finishRound(button));
  return button;
}

function isRight(button) {
  return button.dataset.right === 'yes';
}

function finishRound(button) {
  if (current.answered) return;
  // A wrong choice under the shield: it turns yellow (a miss that cost nothing) and is
  // dropped, the player tries again; the timer goes on. Time running out is not saved.
  if (button && !isRight(button) && current.shielded) {
    useShield();
    playSound('answer_wrong_second_chance');
    button.classList.add('saved');
    button.disabled = true;
    return;
  }
  current.answered = true;
  stopTimer();

  const isCorrect = button !== null && isRight(button);

  for (const other of el.answers.children) {
    other.disabled = true;
    if (isRight(other)) {
      other.classList.add('correct');
    }
  }
  if (button && !isCorrect) {
    button.classList.add('wrong');
  }
  if (current.kind === 'compare') el.pairYears.forEach((year) => { year.hidden = false; });
  scoreRound(isCorrect, isCorrect ? 'correct' : button ? 'wrong' : 'timeout');
}

// A typed answer was sent.
function finishTyped(text) {
  if (!current || current.answered) return;
  const result = checkTyped(text, current.question);
  const isCorrect = result !== null;
  // A wrong answer under the shield: the field flashes yellow and is cleared for a second try.
  if (!isCorrect && current.shielded) {
    useShield();
    playSound('answer_wrong_second_chance');
    el.typedInput.value = '';
    el.typedInput.classList.add('saved');
    current.flash = setTimeout(() => el.typedInput.classList.remove('saved'), 600);
    return;
  }
  current.answered = true;
  // A typo counts, and the field then shows the right spelling; a wrong answer stays as
  // typed (the right answer is not shown).
  if (result === 'typo') el.typedInput.value = current.question.correct;
  el.typedInput.disabled = true;
  el.typedSend.disabled = true;
  clearTimeout(current.flash);
  el.typedInput.classList.remove('saved');
  el.typedInput.classList.add(isCorrect ? 'correct' : 'wrong');
  scoreRound(isCorrect, isCorrect ? 'correct' : 'wrong');
}

// The answer is in: the keeper's reaction, gold or a lost heart, then the next step.
// reaction: 'correct', 'wrong' or 'timeout'.
function scoreRound(isCorrect, reaction) {
  const { question } = current;
  playSound({ correct: randomItem(CORRECT_SOUNDS), wrong: randomItem(WRONG_SOUNDS), timeout: 'time_up' }[reaction]);
  say(reaction);
  moodImage = randomItem(moodPictures(LEVELS[speaker - 1], isCorrect ? 'win' : 'lose'));

  // Right on the second try under the shield: yellow on the bar, no gold, and a miss in the
  // question stats (the first answer was wrong).
  const saved = isCorrect && current.retried;
  state.progress++;
  state.results.push(saved ? 'saved' : isCorrect);
  if (question) recordAnswer(question, isCorrect && !saved); // the mini-game is not in the question stats
  if (saved) {
    // no gold
  } else if (isCorrect) {
    const reward = goldReward(state.progress - 1); // progress already counts this question
    state.gold += reward;
    gainXp(reward); // as much XP as gold
  } else if (activeEffect('shield')) {
    // The shield takes the hit and breaks.
    state.effects = state.effects.filter((active) => active.id !== 'shield');
  } else if (!INFINITE_LIVES) {
    state.lives--;
  }
  tickEffects();

  renderHud();
  renderEffects();
  renderEnemy();
  renderAbilities();

  nextTimeout = setTimeout(afterRound, isCorrect ? NEXT_DELAY_CORRECT_MS : NEXT_DELAY_WRONG_MS);
}

function afterRound() {
  if (state.lives <= 0) {
    endRun(false);
    return;
  }
  const { layout } = state;
  if (state.progress >= layout.questions) {
    if (state.floor === LEVELS.length) {
      endRun(true);
      return;
    }
    playSound('victory');
    showFloorCard(`Этаж ${state.floor} завершён`, null, 'Дальше', () => {
      state.floor++;
      state.progress = 0;
      state.results = [];
      state.layout = floorLayout();
      showShop(showTalk);
    }, { image: randomItem(moodPictures(LEVELS[state.floor - 1], 'win')) }); // the keeper glad
    return;
  }
  const event = layout.events.find((e) => e.after === state.progress && !e.done);
  if (event) {
    showEvent(event);
    return;
  }
  nextQuestion();
}

// ---------- Shop ----------

// What the shop can give, by id in data/prices.js; goods not listed here are not sold yet.
// icon: a picture path or a text symbol.
const SHOP_GOODS = {
  heart: { icon: 'images/icons/heart.svg', name: 'Сердце', buy: () => { state.lives++; } },
  half: {
    icon: 'images/icons/bomb.svg', name: 'Бомба', description: 'Убирает половину неверных вариантов',
    buy: () => { state.abilities.half++; },
  },
  swap: {
    icon: 'images/icons/dice.svg', name: 'Кубик', description: 'Заменяет вопрос на новый',
    buy: () => { state.abilities.swap++; },
  },
  time: {
    icon: 'images/icons/hourglass.svg', name: 'Часы', description: 'Перезапускает таймер с начала',
    buy: () => { state.abilities.time++; },
  },
  shield: {
    icon: 'images/icons/shield.svg', name: 'Щит', description: 'Даёт право на ошибку (вторая попытка)',
    buy: () => { state.abilities.shield++; },
  },
};

function shopPrice(good) {
  return Math.round(good.hearts * COINS_PER_HEART);
}

// The shop between floors: lives and consumables for this run, then done().
function showShop(done) {
  leaveRound();
  renderHud();
  renderShop();
  el.shopNext.onclick = done;
  showScreen('shop');
}

// The hints the player holds, in the order of the game's hint panel, with their counts.
function renderShopAbilities() {
  updateHintPanels();
  el.shopAbilities.replaceChildren(...[...el.abilities].map((button) => {
    const count = state.abilities[button.dataset.ability] ?? 0;
    const item = document.createElement('span');
    item.className = `ability${count ? '' : ' none'}`;
    item.title = button.title;
    if (count) {
      const icon = button.querySelector('.ability-icon').cloneNode();
      icon.hidden = false;
      const number = document.createElement('span');
      number.className = 'ability-count';
      number.textContent = count;
      item.append(icon, number);
    }
    return item;
  }));
}

function renderShop() {
  el.shopGold.textContent = state.gold;
  renderShopAbilities();
  // Keep the requested item order in the shop.
  const goods = APPROVED_PRICES.filter((good) => SHOP_GOODS[good.id])
    .sort((a, b) => Object.keys(SHOP_GOODS).indexOf(a.id) - Object.keys(SHOP_GOODS).indexOf(b.id));
  el.shopGoods.replaceChildren(...goods.map((good) => {
    const shop = SHOP_GOODS[good.id];
    const price = shopPrice(good);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shop-good';
    button.disabled = state.gold < price;

    const icon = document.createElement('span');
    icon.className = 'shop-good-icon';
    if (shop.icon.includes('/')) {
      const img = document.createElement('img');
      img.src = `${shop.icon}?v=${ASSET_VERSION}`;
      img.alt = '';
      icon.append(img);
    } else {
      icon.textContent = shop.icon;
    }
    const name = document.createElement('span');
    name.className = 'shop-good-name';
    name.textContent = shop.name;
    const details = document.createElement('span');
    details.className = 'shop-good-details';
    details.append(name);
    if (shop.description) {
      const description = document.createElement('span');
      description.className = 'shop-good-description';
      description.textContent = shop.description;
      details.append(description);
    }
    const cost = document.createElement('span');
    cost.className = 'shop-good-price';
    cost.replaceChildren(`${price} `, iconImage('coin'));
    button.append(icon, details, cost);

    button.addEventListener('click', () => {
      if (state.gold < price) return;
      state.gold -= price;
      shop.buy();
      playSound('purchase');
      renderHud();
      renderShop();
    });
    return button;
  }));
}

// An event in the middle of a floor: the player picks one of its offers;
// the prepared question is kept, so the floor continues without a wait.
function showEvent(event) {
  leaveRound();
  state.eventCount++;
  event.done = true;
  const offers = eventOffers(event); // may change event.type (see categoryOffers)
  const { title } = event.kind === 'topic' ? CHOICE_TEXTS[event.type] : EVENT_KINDS[event.kind];
  const text = event.kind === 'gift'
    ? `${LEVELS[state.floor - 1].character} готовит тебе подарок. Выбери, как упростить игру.`
    : event.kind === 'topic' ? CHOICE_TEXTS[event.type].text : EVENT_KINDS[event.kind].text;
  el.eventTitle.textContent = title;
  el.eventText.textContent = text;
  el.eventOptions.replaceChildren(...offers.map((offer) => renderOffer(offer, offers, event.kind)));
  playSound(event.kind === 'gift' ? 'bonus' : event.kind === 'curse' ? 'curse' : 'select');
  renderHud();
  renderEffects();
  showScreen('event');
}

// ---------- Events ----------
// Each floor is laid out when it starts from its budget in hearts (see makeFloorLayout).

const EVENT_KINDS = {
  curse: { title: 'Подлянка', text: 'Злой Слон усложняет игру. Выбери меньшее из зол.' },
  gift: { title: 'Подарок' },
};
// The choice of a category, by the category type the floor layout drew (CHOICE_TYPES in
// floor-layout.js); the event kind is 'topic' for all of them.
const CHOICE_TEXTS = {
  topic: { title: 'Своя тема', text: 'Выбери тему следующих вопросов.' },
  era: { title: 'Своё время', text: 'Выбери время следующих вопросов.' },
  place: { title: 'Своё место', text: 'Выбери место следующих вопросов.' },
  layer: { title: 'Свой пласт', text: 'Выбери пласт культуры следующих вопросов.' },
  world: { title: 'Свой мир', text: 'Выбери мир следующих вопросов.' },
};
const CATEGORY_TRIES = 8; // questions rolled per offer to find a category not offered yet
const OFFERS_PER_EVENT = 2; // a left and a right card
// A choice may offer a group (Естественные науки, Искусство…) in place of the question's own
// category (owner, 2026-12-20): with this chance one of the groups it is in (my number).
const GROUP_OFFER_CHANCE = 0.3;

// The groups a category is in, at any depth.
function groupsOf(id) {
  return CATEGORIES.filter((group) => group.members && group.id !== id && CATEGORY_MEMBERS[group.id].has(id))
    .map((group) => group.id);
}

// True if one category stands for the other (the same, or a group and its member).
function overlaps(a, b) {
  return CATEGORY_MEMBERS[a].has(b) || CATEGORY_MEMBERS[b].has(a);
}

// ---------- Floor layout ----------
// makeFloorLayout (floor-layout.js) builds the floor from its budget; the game adds an id and
// the bar icons.

let layoutId = 0;

function floorLayout() {
  const layout = makeFloorLayout(state.floor, ANSWER_COUNT, state.giftFloors.has(state.floor));
  layout.id = ++layoutId;
  // icons: special icons (image paths) by question index, for special question kinds
  layout.icons = layout.kinds.map((kind) => KIND_ICONS[kind]);
  if (DEBUG) {
    const { kinds, knownBy, prices, events } = layout;
    console.info(`Floor ${state.floor}: budget ${layout.budget}, spent ${prices.reduce((s, p) => s + p, 0).toFixed(2)}`,
      kinds.map((kind, i) => `${kind === 'regular' ? '' : `${kind} `}${knownBy[i] ?? ''} (${prices[i].toFixed(3)})`),
      events.map((e) => `${e.kind} after ${e.after}${e.offers ? `: ${e.offers.map((o) => `${o.id}${o.power ? ` ${o.power}` : ''} ×${o.duration}`).join(' / ')}` : ''}`));
  }
  return layout;
}

// The effects an event offers to choose from: [{ id, power, duration, prepared? }].
function eventOffers(event) {
  if (event.kind !== 'topic') return event.offers;
  // If there are not two categories of that type among the questions near the wanted knownBy
  // (and in the running train), another type is tried; a topic last.
  const others = shuffle(Object.keys(CHOICE_TEXTS).filter((type) => type !== 'topic' && type !== event.type));
  for (const type of [event.type ?? 'topic', ...others, 'topic']) {
    const offers = categoryOffers(type, event.duration ?? CHOICE_LENGTH[0]);
    if (offers.length >= OFFERS_PER_EVENT) {
      event.type = type;
      return offers;
    }
    for (const offer of offers) releasePending(offer.prepared);
  }
  return [];
}

// Offers of categories of this type (topic, era, place, layer, world) for the next `duration`
// questions (the floor layout sets it). First the next questions are rolled, each in the
// running trains and without the categories of the ones before, then their categories of
// the type are offered. The chosen question is asked next (its photo is already loading),
// the others go back.
function categoryOffers(type, duration) {
  const running = activeTopics();
  const offers = [];
  const taken = [];
  for (let tries = 0; offers.length < OFFERS_PER_EVENT && tries < CATEGORY_TRIES * OFFERS_PER_EVENT; tries++) {
    const prepared = makePending(0, running, taken);
    let category = prepared.question?.categories.find((id) => CATEGORY_BY_ID[id].type === type);
    const groups = category ? groupsOf(category) : [];
    if (groups.length && Math.random() < GROUP_OFFER_CHANCE) category = randomItem(groups);
    if (!category || [...taken, ...running].some((id) => overlaps(id, category))) {
      // no category of that type, or one offered already (or its group, or a member of it)
      releasePending(prepared);
      continue;
    }
    taken.push(category);
    prepared.categories = [...running, category];
    offers.push({ ...rollEffect('topic', category, duration), prepared });
  }
  return offers;
}

function renderOffer(offer, offers, kind) {
  const effect = EFFECT_BY_ID[offer.id];
  const category = effect.powerUnit === 'category' ? CATEGORY_BY_ID[offer.power] : null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `event-option ${effectStyle(effect, offer.power)}`;

  const icon = document.createElement('img');
  icon.src = category?.logo ?? effect.icon; // the large painted picture, not the SVG icon
  icon.alt = '';
  const name = document.createElement('span');
  name.className = 'event-option-name';
  const power = category ? '' : describePower(effect, offer.power);
  name.textContent = category ? category.name : `${effect.name}${power ? ` ${power}` : ''}`;
  const details = document.createElement('span');
  details.className = 'event-option-details';
  details.textContent = category ? category.description : effect.description;
  const duration = document.createElement('span');
  duration.className = 'event-option-duration';
  duration.textContent = `${offer.duration} ${plural(offer.duration, 'вопрос', 'вопроса', 'вопросов')}`;
  button.append(icon, name, details, duration);

  button.addEventListener('click', () => {
    playSound(kind === 'gift' ? 'bonus-select' : 'equip');
    addEffect(offer.id, offer.power, offer.duration);
    if (offer.prepared) {
      dropPending();
      pending = offer.prepared;
      for (const other of offers) {
        if (other !== offer && other.prepared) releasePending(other.prepared);
      }
    }
    startFloor();
  });
  return button;
}

function plural(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function endRun(won) {
  leaveRound();
  if (won) {
    stats.wins++;
    saveStats();
  }
  el.newRecord.hidden = !saveRecord({ gold: state.gold, floor: state.floor, won });
  // After the last card the hero screen, with no result box (owner, 2026-12-20).
  const done = showHero;
  playSound(won ? 'victory' : 'defeat');
  if (won) showVictory(done);
  // The keeper of the floor where the run ended, in its 'lose' mood (owner, 2026-12-20)
  else showFloorCard('Забег окончен', null, 'Дальше', done, { image: randomItem(moodPictures(LEVELS[state.floor - 1], 'lose')) });
}

function showGameOver(won, level) {
  showScreen('game');
  el.gameOver.querySelector('h2').textContent = won ? 'Победа!' : 'Игра окончена';
  el.gameOverText.textContent = won
    ? `Вы прошли все этажи и собрали ${state.gold} 🪙`
    : `День окончен на этаже ${state.floor} (${level.character}). Золото: ${state.gold} 🪙`;
  el.gameOver.hidden = false;
}

// ---------- Abilities ----------

function wrongButtons() {
  return [...el.answers.children].filter((b) => !isRight(b) && !b.classList.contains('removed') && !b.disabled);
}

// The raised shield takes a wrong answer: once per question.
function useShield() {
  current.shielded = false;
  current.retried = true;
  renderAbilities();
}

const ABILITIES = {
  // Removes half of the remaining wrong answers.
  half() {
    const wrong = shuffle(wrongButtons());
    wrong.slice(0, Math.ceil(wrong.length / 2)).forEach((b) => b.classList.add('removed'));
  },
  // Sets the time left to 20 s; the bar starts full again.
  time() {
    current.deadline = Date.now() + HOURGLASS_TIME_MS;
    current.time = HOURGLASS_TIME_MS;
  },
  // Replaces the question with another one; the floor does not move on.
  swap() {
    nextQuestion();
  },
  // Raised for this question: a wrong answer gives a second try instead of costing a heart.
  // A swapped question starts without it (the charge is spent).
  shield() {
    current.shielded = true;
  },
};

for (const button of el.abilities) {
  button.addEventListener('click', () => {
    const name = button.dataset.ability;
    if (!current || current.answered || state.abilities[name] === 0) return;
    state.abilities[name]--;
    playSound({ time: 'time', shield: 'shield', half: 'bomb', swap: 'dice' }[name]);
    ABILITIES[name]();
    renderAbilities();
  });
}

el.play.addEventListener('click', showHero);
el.newGame.addEventListener('click', showCreate);
el.menuCover.addEventListener('load', placeMenuProfile);
window.addEventListener('resize', placeMenuProfile);

// «Создать» shows only once a name is typed and the keyboard is closed (the field has lost
// focus) (owner, 2026-12-19).
function updateCreateDone() {
  const ready = Boolean(el.createName.value.trim());
  el.createDone.disabled = !ready;
  el.createDone.hidden = !ready || document.activeElement === el.createName;
}
el.createName.addEventListener('input', updateCreateDone);
el.createName.addEventListener('focus', updateCreateDone);
el.createName.addEventListener('blur', updateCreateDone);
el.createForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = el.createName.value.trim();
  if (!name || !chosenCharacter) return;
  addProfile(name, chosenCharacter);
  showHero();
});
el.menuProfiles.addEventListener('click', showProfiles);
el.profilesNew.addEventListener('click', showCreate);
el.profilesBack.addEventListener('click', showHero);
el.heroStart.addEventListener('click', () => startRun());
el.heroBack.addEventListener('click', showMenu);
el.heroStats.addEventListener('click', showStats);
// Cheat: XP up to the next level, so its heart and hints come too.
el.heroCheat.hidden = !CHEAT;
el.heroCheat.addEventListener('click', () => {
  const profile = currentProfile();
  gainXp(levelXp(profile.level + 1) - profile.xp);
  showHero();
});

el.screens.game.classList.toggle('quiet', !SHOW_ENEMY_SPEECH);

if (DEBUG) {
  el.debugFloor.replaceChildren(...LEVELS.map((level) => new Option(`${level.level}. ${level.character}`, level.level)));
  el.debugStart.addEventListener('click', () => startRun(Number(el.debugFloor.value)));
  el.debug.hidden = false;
}
el.settingsBack.addEventListener('click', showMenu);
el.settingBar.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) changeSetting('bar', button.dataset.value);
});
el.settingPanel.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) changeSetting('panel', Number(button.dataset.value));
});
el.exit.addEventListener('click', () => {
  if (confirm('Выйти в меню? Забег закончится.')) showMenu();
});
// On a computer F switches the bar mode and G the top panel layout; event.code is the
// key itself, so they also work with the Russian layout (where they type А and П).
const KEY_ACTIONS = { KeyF: toggleBarMode, KeyG: nextPanelLayout };
// No pinch zoom: iOS Safari ignores user-scalable=no, but obeys a cancelled gesture event
for (const type of ['gesturestart', 'gesturechange']) {
  document.addEventListener(type, (event) => event.preventDefault(), { passive: false });
}

document.addEventListener('keydown', (event) => {
  const action = KEY_ACTIONS[event.code];
  if (!action || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  action();
});
applySettings();
el.statsBack.addEventListener('click', showHero); // opened from the hero screen
el.statsReset.addEventListener('click', () => {
  el.resetConfirm.hidden = false;
});
el.resetNo.addEventListener('click', () => {
  el.resetConfirm.hidden = true;
});
el.resetYes.addEventListener('click', () => {
  el.resetConfirm.hidden = true;
  resetProgress();
  showStats();
});
el.typedForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (current?.kind === 'typed' && el.typedInput.value.trim()) finishTyped(el.typedInput.value);
});
el.restart.addEventListener('click', () => startRun(state.startFloor));
el.toMenu.addEventListener('click', () => {
  el.gameOver.hidden = true;
  showMenu();
});

showMenu();
