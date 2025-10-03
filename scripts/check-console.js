const puppeteer = require('puppeteer');
const urls = [
  '/',
  '/dashboard',
  '/persona-builder',
  '/survey-builder',
  '/survey-results'
];

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  const results = [];

  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    results.push({ level: type, text });
  });

  page.on('pageerror', err => {
    results.push({ level: 'pageerror', text: err.toString() });
  });

  // navigate to each URL and collect console messages
  for (const path of urls) {
    const full = `http://localhost:9000${path}`;
    results.push({ level: 'info', text: `--- Visiting ${full} ---` });
    try {
      const resp = await page.goto(full, { waitUntil: 'networkidle2', timeout: 10000 });
      if (!resp || !resp.ok()) {
        results.push({ level: 'error', text: `HTTP ${resp ? resp.status() : 'NO RESPONSE'} when loading ${full}` });
        continue;
      }
  // wait a moment for async scripts (use a compatible delay)
  await new Promise(res => setTimeout(res, 500));
    } catch (err) {
      results.push({ level: 'error', text: `Navigation error for ${full}: ${err.message}` });
    }
  }

  await browser.close();

  // summarize
  const errors = results.filter(r => r.level === 'error' || r.level === 'pageerror' || r.level === 'assert');
  console.log('CONSOLE CHECK RESULTS:\n');
  results.forEach(r => {
    console.log(`[${r.level}] ${r.text}`);
  });

  console.log('\nSUMMARY:');
  if (errors.length === 0) {
    console.log('No errors or uncaught exceptions detected in the pages visited.');
    process.exit(0);
  } else {
    console.log(`${errors.length} errors/pageerrors found.`);
    errors.forEach(e => console.log(`[${e.level}] ${e.text}`));
    process.exit(2);
  }
})();
