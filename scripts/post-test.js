const http = require('http');

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const options = {
      hostname: 'localhost',
      port: 9000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw || '{}');
          resolve({ status: res.statusCode, body: parsed });
        } catch (err) {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function getJson(path) {
  return new Promise((resolve, reject) => {
    http.get({ hostname: 'localhost', port: 9000, path }, (res) => {
      let raw = '';
      res.on('data', d => raw += d);
      res.on('end', () => {
        try {
          resolve(JSON.parse(raw || '{}'));
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  const persona = { name: 'Automated Test Persona', demographics: { age: '25-34' } };
  const survey = { title: 'Automated Test Survey', description: 'Test' };

  try {
    const pResp = await postJson('/api/personas', persona);
    console.log('POST /api/personas status:', pResp.status);
    console.log('Persona saved id:', pResp.body && pResp.body.id);

    const sResp = await postJson('/api/surveys', survey);
    console.log('POST /api/surveys status:', sResp.status);
    console.log('Survey saved id:', sResp.body && sResp.body.id);

    const data = await getJson('/api/data');
    console.log('Data now contains personas:', (data.personas || []).length, 'surveys:', (data.surveys || []).length);
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  }
}

run();
