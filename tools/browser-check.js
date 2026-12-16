// Loads the game in a headless browser and counts questions; reports page errors.
// Usage: serve the repo on port 8123 first (python3 -m http.server 8123), then node tools/browser-check.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/pixabay/, r => r.abort());
  await p.goto('http://localhost:8123/'); await p.waitForTimeout(500);
  console.log('packs', await p.evaluate(() => Object.values(QUESTIONS).flat().length));
  console.log('errors', errs); await b.close();
})();
