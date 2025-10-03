const http = require('http');

const options = {
  hostname: 'localhost',
  port: process.env.PORT || 8000,
  path: '/',
  method: 'GET',
  timeout: 5000
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const hasTitle = /<title>\s*Synthetic-People.ai/i.test(data) || /<h1 class="hero__title">/i.test(data);
    if (res.statusCode === 200 && hasTitle) {
      console.log('SMOKE TEST: PASS - homepage returned and contains expected content');
      process.exit(0);
    } else {
      console.error('SMOKE TEST: FAIL - unexpected response');
      console.error('Status:', res.statusCode);
      process.exit(2);
    }
  });
});

req.on('error', (err) => {
  console.error('SMOKE TEST: FAIL - could not connect to server:', err.message);
  process.exit(3);
});

req.on('timeout', () => {
  console.error('SMOKE TEST: FAIL - request timed out');
  req.destroy();
  process.exit(4);
});

req.end();
