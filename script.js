'use strict';

// Pixabay API key. It is visible to anyone who opens the page.
const PIXABAY_KEY = '59180638-467b747d807c9e1e31d1c5dbb';
const PIXABAY_URL = 'https://pixabay.com/api/';

const ANSWER_COUNT = 4;

const levelEl = document.getElementById('level');
const pictureEl = document.getElementById('picture');
const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const nextButton = document.getElementById('next');

const allQuestions = Object.values(window.QUESTIONS).flat();

// Incremented on every new question so a late photo response is ignored.
let roundId = 0;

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

// Correct answer plus random wrong answers from all plausibility levels.
function pickAnswers(question) {
  const wrong = shuffle(Object.values(question.wrong).flat()).slice(0, ANSWER_COUNT - 1);
  return shuffle([question.correct, ...wrong]);
}

// Returns the URL of a random photo among the top results, or null.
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
  return data.hits.length ? randomItem(data.hits).webformatURL : null;
}

// Searches by all tags first, then falls back to the first tag alone.
async function findPhotoByTags(tags) {
  const url = await searchPhoto(tags.join(' '));
  if (url || tags.length === 1) return url;
  return searchPhoto(tags[0]);
}

async function showPhoto(tags, id) {
  pictureEl.removeAttribute('src');
  try {
    const url = await findPhotoByTags(tags);
    if (url && id === roundId) {
      pictureEl.src = url;
    }
  } catch (error) {
    console.error(error);
  }
}

function onAnswer(button, question) {
  for (const other of answersEl.children) {
    other.disabled = true;
    if (other.textContent === question.correct) {
      other.classList.add('correct');
    }
  }
  if (button.textContent !== question.correct) {
    button.classList.add('wrong');
  }
  nextButton.hidden = false;
}

function showQuestion() {
  roundId++;
  const question = randomItem(allQuestions);
  const level = LEVELS.find((l) => l.level === question.difficulty);

  levelEl.textContent = `Сложность ${level.level} · ${level.name}`;
  questionEl.textContent = question.question;
  pictureEl.alt = question.tags.join(', ');
  showPhoto(question.tags, roundId);

  answersEl.replaceChildren(...pickAnswers(question).map((text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => onAnswer(button, question));
    return button;
  }));
  nextButton.hidden = true;
}

nextButton.addEventListener('click', showQuestion);

showQuestion();
