'use strict';

// Pixabay API key. It is visible to anyone who opens the page.
const PIXABAY_KEY = '59180638-467b747d807c9e1e31d1c5dbb';
const PIXABAY_URL = 'https://pixabay.com/api/';

const form = document.getElementById('search-form');
const queryInput = document.getElementById('query');
const statusEl = document.getElementById('status');
const resultImg = document.getElementById('result');

// Returns the first Pixabay photo for the given English keywords, or null.
async function findPhoto(query) {
  const params = new URLSearchParams({
    key: PIXABAY_KEY,
    q: query,
    image_type: 'photo',
    per_page: '3', // API minimum
    safesearch: 'true',
  });
  const response = await fetch(`${PIXABAY_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Pixabay HTTP ${response.status}`);
  }
  const data = await response.json();
  return data.hits[0] ?? null;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (!query) return;

  statusEl.textContent = 'Ищу…';
  resultImg.hidden = true;

  try {
    const photo = await findPhoto(query);
    if (!photo) {
      statusEl.textContent = 'Ничего не найдено';
      return;
    }
    resultImg.src = photo.webformatURL;
    resultImg.alt = photo.tags;
    resultImg.hidden = false;
    statusEl.textContent = '';
  } catch (error) {
    statusEl.textContent = `Ошибка: ${error.message}`;
  }
});
