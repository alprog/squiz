'use strict';

// Pixabay API key. It is visible to anyone who opens the page.
const PIXABAY_KEY = '59180638-467b747d807c9e1e31d1c5dbb';
const PIXABAY_URL = 'https://pixabay.com/api/';

const START_LIVES = 3;
const QUESTIONS_PER_FLOOR = 5;
const ANSWER_TIME_MS = 20000;
const LOW_TIME_MS = 5000;
const EXTRA_TIME_MS = 10000;
const NEXT_DELAY_CORRECT_MS = 1200;
const NEXT_DELAY_WRONG_MS = 2200;
const START_ABILITIES = { half: 2, time: 1, skip: 1, hint: 1 };

// Placeholder enemy lines; later they can be per character.
const PHRASES = {
  ask: ['Ну-ка, ответь!', 'Посмотрим, что ты знаешь.', 'Этот вопрос тебе не по зубам!', 'Думай быстрее!'],
  correct: ['Хм, повезло.', 'Неплохо…', 'Ладно, засчитано.', 'Ты что, подглядывал?'],
  wrong: ['Ха! Мимо!', 'Я так и знал!', 'Подучи историю!', 'Не угадал!'],
  timeout: ['Время вышло!', 'Тик-так, опоздал!'],
};

// Number of answer options, 2–8. Can be overridden for testing: ?answers=8
const ANSWER_COUNT = Math.min(8, Math.max(2,
  Number(new URLSearchParams(location.search).get('answers')) || 4));

const el = {
  lives: document.getElementById('lives'),
  gold: document.getElementById('gold'),
  enemyImage: document.getElementById('enemy-image'),
  enemyName: document.getElementById('enemy-name'),
  enemyTitle: document.getElementById('enemy-title'),
  enemyProgress: document.getElementById('enemy-progress'),
  enemySpeech: document.getElementById('enemy-speech'),
  picture: document.getElementById('picture'),
  timer: document.getElementById('timer'),
  question: document.getElementById('question'),
  answers: document.getElementById('answers'),
  abilities: document.querySelectorAll('.ability'),
  gameOver: document.getElementById('game-over'),
  gameOverText: document.getElementById('game-over-text'),
  restart: document.getElementById('restart'),
};

const allQuestions = Object.values(window.QUESTIONS).flat();

let state;
let current = null; // { question, answered, deadline, roundId }
let roundId = 0;
let timerFrame = 0;
let nextTimeout = 0;

// ---------- Helpers ----------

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

// With 4 answers: one wrong answer from each plausibility level.
// Otherwise: random wrong answers from all levels.
function pickAnswers(question) {
  const wrongCount = ANSWER_COUNT - 1;
  const wrong = wrongCount === 3
    ? [1, 2, 3].map((level) => randomItem(question.wrong[level]))
    : shuffle(Object.values(question.wrong).flat()).slice(0, wrongCount);
  return shuffle([question.correct, ...wrong]);
}

function pickQuestion(floor) {
  const fresh = allQuestions.filter((q) => q.difficulty === floor && !state.used.has(q));
  const pool = fresh.length ? fresh : allQuestions.filter((q) => q.difficulty === floor);
  const question = randomItem(pool);
  state.used.add(question);
  return question;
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
  // webformatURL is up to 640px; the _340 variant is 340px tall, enough for the small picture.
  return randomItem(data.hits).webformatURL.replace('_640', '_340');
}

// Searches by all tags first, then falls back to the first tag alone.
async function findPhotoByTags(tags) {
  const url = await searchPhoto(tags.join(' '));
  if (url || tags.length === 1) return url;
  return searchPhoto(tags[0]);
}

async function showPhoto(tags, id) {
  el.picture.removeAttribute('src');
  el.picture.alt = tags.join(', ');
  try {
    const url = await findPhotoByTags(tags);
    if (url && id === roundId) {
      el.picture.src = url;
    }
  } catch (error) {
    console.error(error);
  }
}

// ---------- Rendering ----------

function renderHud() {
  el.lives.textContent = '❤️'.repeat(state.lives) + '🖤'.repeat(START_LIVES - state.lives);
  el.gold.textContent = state.gold;
}

function renderEnemy() {
  const level = LEVELS[state.floor - 1];
  el.enemyImage.src = level.image;
  el.enemyName.textContent = level.character;
  el.enemyTitle.textContent = `${level.name} · этаж ${state.floor} · ${state.progress}/${QUESTIONS_PER_FLOOR}`;
  el.enemyProgress.style.width = `${(state.progress / QUESTIONS_PER_FLOOR) * 100}%`;
}

function say(kind) {
  el.enemySpeech.textContent = randomItem(PHRASES[kind]);
  el.enemySpeech.classList.remove('pop');
  void el.enemySpeech.offsetWidth; // restart the animation
  el.enemySpeech.classList.add('pop');
}

function renderAbilities() {
  for (const button of el.abilities) {
    const count = state.abilities[button.dataset.ability];
    button.querySelector('.ability-count').textContent = count;
    button.disabled = !current || current.answered || count === 0;
  }
}

// ---------- Timer ----------

function tick() {
  const left = current.deadline - Date.now();
  el.timer.style.width = `${Math.max(0, left / ANSWER_TIME_MS) * 100}%`;
  el.timer.classList.toggle('low', left < LOW_TIME_MS);
  if (left <= 0) {
    finishRound(null);
    return;
  }
  timerFrame = requestAnimationFrame(tick);
}

function stopTimer() {
  cancelAnimationFrame(timerFrame);
}

// ---------- Game flow ----------

function startRun() {
  state = {
    lives: START_LIVES,
    gold: 0,
    floor: 1,
    progress: 0,
    abilities: { ...START_ABILITIES },
    used: new Set(),
  };
  el.gameOver.hidden = true;
  nextQuestion();
}

function nextQuestion() {
  clearTimeout(nextTimeout);
  stopTimer();
  roundId++;

  const question = pickQuestion(state.floor);
  current = { question, answered: false, deadline: Date.now() + ANSWER_TIME_MS, roundId };

  el.question.textContent = question.question;
  el.answers.classList.toggle('many', ANSWER_COUNT > 4);
  el.answers.replaceChildren(...pickAnswers(question).map((text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => finishRound(button));
    return button;
  }));

  showPhoto(question.tags, roundId);
  renderHud();
  renderEnemy();
  renderAbilities();
  say('ask');
  tick();
}

// button is null when time ran out.
function finishRound(button) {
  if (current.answered) return;
  current.answered = true;
  stopTimer();

  const { question } = current;
  const isCorrect = button !== null && button.textContent === question.correct;

  for (const other of el.answers.children) {
    other.disabled = true;
    if (other.textContent === question.correct) {
      other.classList.add('correct');
    }
  }
  if (button && !isCorrect) {
    button.classList.add('wrong');
  }

  say(isCorrect ? 'correct' : button ? 'wrong' : 'timeout');

  if (isCorrect) {
    state.gold += state.floor;
    state.progress++;
  } else {
    state.lives--;
  }

  renderHud();
  renderEnemy();
  renderAbilities();

  nextTimeout = setTimeout(afterRound, isCorrect ? NEXT_DELAY_CORRECT_MS : NEXT_DELAY_WRONG_MS);
}

function afterRound() {
  if (state.lives <= 0) {
    endRun(false);
    return;
  }
  if (state.progress >= QUESTIONS_PER_FLOOR) {
    if (state.floor === LEVELS.length) {
      endRun(true);
      return;
    }
    state.floor++;
    state.progress = 0;
  }
  nextQuestion();
}

function endRun(won) {
  const level = LEVELS[state.floor - 1];
  el.gameOver.querySelector('h2').textContent = won ? 'Победа!' : 'Игра окончена';
  el.gameOverText.textContent = won
    ? `Вы прошли все этажи и собрали ${state.gold} 🪙`
    : `Вас остановил ${level.character.toLowerCase()} на этаже ${state.floor}. Золото: ${state.gold} 🪙`;
  el.gameOver.hidden = false;
}

// ---------- Abilities ----------

function wrongButtons() {
  return [...el.answers.children].filter(
    (b) => b.textContent !== current.question.correct && !b.classList.contains('removed'));
}

const ABILITIES = {
  // Removes half of the remaining wrong answers.
  half() {
    const wrong = shuffle(wrongButtons());
    wrong.slice(0, Math.ceil(wrong.length / 2)).forEach((b) => b.classList.add('removed'));
  },
  time() {
    current.deadline += EXTRA_TIME_MS;
  },
  skip() {
    nextQuestion();
  },
  // Removes one wrong answer.
  hint() {
    const wrong = wrongButtons();
    if (wrong.length) randomItem(wrong).classList.add('removed');
  },
};

for (const button of el.abilities) {
  button.addEventListener('click', () => {
    const name = button.dataset.ability;
    if (!current || current.answered || state.abilities[name] === 0) return;
    state.abilities[name]--;
    ABILITIES[name]();
    renderAbilities();
  });
}

el.restart.addEventListener('click', startRun);

startRun();
