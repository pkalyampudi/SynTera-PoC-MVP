const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8000;
const DATA_FILE = path.join(__dirname, 'data.json');
const SQLITE_FILE = path.join(__dirname, 'personas.db');
const SESSIONS_FILE = path.join(__dirname, 'sessions.json');

// SQLite setup
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(SQLITE_FILE);

function initDb() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS personas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      age_range TEXT,
      gender TEXT,
      country TEXT,
      income TEXT,
      education TEXT,
      occupation TEXT,
      raw_json TEXT
    )`);
  });
}

initDb();

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Ensure data file exists
function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = { personas: [], surveys: [] };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (err) {
    console.error('Error reading data file:', err);
    return { personas: [], surveys: [] };
  }
}

// Sessions file helpers
function readSessions() {
  try {
    if (!fs.existsSync(SESSIONS_FILE)) {
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify({ sessions: {} }, null, 2));
      return { sessions: {} };
    }
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf8');
    return JSON.parse(raw || '{"sessions":{}}');
  } catch (err) {
    console.error('Error reading sessions file:', err);
    return { sessions: {} };
  }
}

function writeSessions(obj) {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(obj, null, 2));
  } catch (err) {
    console.error('Error writing sessions file:', err);
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing data file:', err);
  }
}

// API: Get all data
app.get('/api/data', (req, res) => {
  const data = readData();
  res.json(data);
});

// API: List personas from SQLite with optional query params
app.get('/api/personas', (req, res) => {
  const { country, gender, age_range } = req.query;
  const conditions = [];
  const params = [];
  if (country) { conditions.push('country = ?'); params.push(country); }
  if (gender) { conditions.push('gender = ?'); params.push(gender); }
  if (age_range) { conditions.push('age_range = ?'); params.push(age_range); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  db.all(`SELECT id, name, age_range, gender, country, income, education, occupation, raw_json FROM personas ${where} LIMIT 100`, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    // parse raw_json if present
    const result = rows.map(r => ({ ...r, data: r.raw_json ? JSON.parse(r.raw_json) : null }));
    res.json(result);
  });
});

// API: Import personas (CSV or JSON array)
app.post('/api/personas/import', (req, res) => {
  const payload = req.body; // expect { type: 'csv'|'json', data: '...' } or array
  if (Array.isArray(payload)) {
    // array of persona objects
    const stmt = db.prepare(`INSERT INTO personas (name, age_range, gender, country, income, education, occupation, raw_json) VALUES (?,?,?,?,?,?,?,?)`);
    db.serialize(() => {
      payload.forEach(p => {
        stmt.run(p.name || '', p.age_range || '', p.gender || '', p.country || '', p.income || '', p.education || '', p.occupation || '', JSON.stringify(p));
      });
      stmt.finalize(err => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ imported: payload.length });
      });
    });
  } else if (payload && payload.type === 'csv' && payload.data) {
    // simple CSV parse (assumes header row)
    const lines = payload.data.split(/\r?\n/).filter(Boolean);
    const headers = lines.shift().split(',').map(h => h.trim());
    const rows = lines.map(line => {
      const vals = line.split(',').map(v => v.trim());
      const obj = {};
      headers.forEach((h, i) => obj[h] = vals[i] || '');
      return obj;
    });
    // reuse array import path
    req.body = rows;
    app.handle(req, res);
  } else {
    res.status(400).json({ error: 'Invalid import payload' });
  }
});

// API: Simple chat endpoint - lightweight heuristic-based assistant
function heuristicReplies(message, persona_ids) {
  return new Promise((resolve, reject) => {
    const lower = (message || '').toLowerCase();
    const replies = [];
    if (lower.includes('ice cream')) {
      replies.push({ text: 'Great — where are you planning to open the ice cream shop? (city / neighborhood)' });
      replies.push({ text: 'What customer age groups are you targeting? (e.g., families, students, seniors)' });
      replies.push({ text: 'Do you want to test this with existing personas or build a new questionnaire?' });
    } else {
      replies.push({ text: `Interesting: "${message}" — can you say more about the product or the audience?` });
    }

    if (Array.isArray(persona_ids) && persona_ids.length) {
      const placeholders = persona_ids.map(() => '?').join(',');
      db.all(`SELECT id, name, raw_json FROM personas WHERE id IN (${placeholders})`, persona_ids, (err, rows) => {
        if (err) return reject(err);
        const personaSamples = rows.map(r => ({ id: r.id, name: r.name, data: r.raw_json ? JSON.parse(r.raw_json) : null }));
        replies.unshift({ text: `Using ${personaSamples.length} selected personas to inform suggestions.`, personas: personaSamples });
        resolve(replies);
      });
    } else {
      resolve(replies);
    }
  });
}

app.post('/api/chat', async (req, res) => {
  const { message, persona_ids } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Missing message' });
  try {
    const replies = await heuristicReplies(message, persona_ids);
    res.json({ replies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: LLM-powered chat (SyntBot). Falls back to heuristic if OPENAI_API_KEY not set.
app.post('/api/llm-chat', async (req, res) => {
  const { message, persona_ids, session_id } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Missing message' });
  // record user message to session if session_id provided
  if (session_id) {
    try {
      const sessionsObj = readSessions();
      const sess = sessionsObj.sessions[session_id] || { id: session_id, messages: [] };
      sess.messages.push({ role: 'user', content: message, ts: Date.now() });
      sessionsObj.sessions[session_id] = sess;
      writeSessions(sessionsObj);
    } catch (e) { console.error('Failed to append session user message', e); }
  }
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.OPENAI_APIKEY || null;
  if (!OPENAI_API_KEY) {
    // fallback to heuristic
    try {
      const replies = await heuristicReplies(message, persona_ids);
      // save assistant replies into session
      if (session_id) {
        try {
          const sessionsObj = readSessions();
          const sess = sessionsObj.sessions[session_id] || { id: session_id, messages: [] };
          replies.forEach(r => sess.messages.push({ role: 'assistant', content: r.text, ts: Date.now() }));
          sessionsObj.sessions[session_id] = sess;
          writeSessions(sessionsObj);
        } catch (e) { console.error('Failed to append session assistant message', e); }
      }
      return res.json({ replies, fallback: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // build context including selected personas
  let personaContext = '';
  if (Array.isArray(persona_ids) && persona_ids.length) {
    try {
      const placeholders = persona_ids.map(() => '?').join(',');
      const rows = await new Promise((resolve, reject) => db.all(`SELECT raw_json FROM personas WHERE id IN (${placeholders})`, persona_ids, (err, rows) => err ? reject(err) : resolve(rows)));
      const parsed = rows.map(r => (r.raw_json ? JSON.parse(r.raw_json) : {}));
      personaContext = parsed.slice(0,5).map(p => JSON.stringify(p)).join('\n');
    } catch (err) {
      console.error('Failed to load persona context:', err);
    }
  }

  // Call OpenAI Chat Completion
  try {
    const systemPrompt = `You are SyntBot, a helpful research assistant that helps users design surveys and pick target demographics. Be concise, ask clarifying questions, and when personas are provided, reference them.`;
    const messages = [{ role: 'system', content: systemPrompt }];
    if (personaContext) messages.push({ role: 'system', content: `Persona context:\n${personaContext}` });
    // include session history if available
    if (session_id) {
      try {
        const sessionsObj = readSessions();
        const sess = sessionsObj.sessions[session_id];
        if (sess && Array.isArray(sess.messages)) {
          sess.messages.slice(-50).forEach(m => messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }));
        }
      } catch (e) { console.error('Failed to include session history', e); }
    }
    messages.push({ role: 'user', content: message });

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-3.5-turbo', messages, max_tokens: 600, temperature: 0.7 })
    });
    if (!resp.ok) {
      const text = await resp.text();
      console.error('OpenAI error', resp.status, text);
      // fallback
      const replies = await heuristicReplies(message, persona_ids);
      return res.json({ replies, llm_error: text });
    }
    const data = await resp.json();
    const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content ? data.choices[0].message.content : '';
    // persist assistant reply in session
    if (session_id) {
      try {
        const sessionsObj = readSessions();
        const sess = sessionsObj.sessions[session_id] || { id: session_id, messages: [] };
        sess.messages.push({ role: 'assistant', content, ts: Date.now() });
        sessionsObj.sessions[session_id] = sess;
        writeSessions(sessionsObj);
      } catch (e) { console.error('Failed to save assistant reply to session', e); }
    }
    return res.json({ replies: [{ text: content }], model: 'openai' });
  } catch (err) {
    console.error('LLM request failed', err);
    try {
      const replies = await heuristicReplies(message, persona_ids);
      if (session_id) {
        try {
          const sessionsObj = readSessions();
          const sess = sessionsObj.sessions[session_id] || { id: session_id, messages: [] };
          replies.forEach(r => sess.messages.push({ role: 'assistant', content: r.text, ts: Date.now() }));
          sessionsObj.sessions[session_id] = sess;
          writeSessions(sessionsObj);
        } catch (e) { console.error('Failed to append fallback replies to session', e); }
      }
      return res.json({ replies, fallback: true });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }
});

// Sessions endpoints
app.post('/api/sessions', (req, res) => {
  const id = String(Date.now()) + '-' + Math.floor(Math.random() * 10000);
  const sessionsObj = readSessions();
  sessionsObj.sessions[id] = { id, messages: [] };
  writeSessions(sessionsObj);
  res.json({ id });
});

app.get('/api/sessions/:id', (req, res) => {
  const sessionsObj = readSessions();
  const s = sessionsObj.sessions[req.params.id];
  if (!s) return res.status(404).json({ error: 'Session not found' });
  res.json(s);
});

app.post('/api/sessions/:id/messages', (req, res) => {
  const { role, content } = req.body || {};
  if (!role || !content) return res.status(400).json({ error: 'Missing role or content' });
  const sessionsObj = readSessions();
  const s = sessionsObj.sessions[req.params.id] || { id: req.params.id, messages: [] };
  s.messages.push({ role, content, ts: Date.now() });
  sessionsObj.sessions[req.params.id] = s;
  writeSessions(sessionsObj);
  res.json({ ok: true });
});

// API: Add persona
app.post('/api/personas', (req, res) => {
  const data = readData();
  const persona = req.body;
  if (!persona || !persona.name) {
    return res.status(400).json({ error: 'Invalid persona' });
  }
  persona.id = Date.now();
  persona.created_at = new Date();
  data.personas.push(persona);
  writeData(data);
  res.status(201).json(persona);
});

// API: Add survey
app.post('/api/surveys', (req, res) => {
  const data = readData();
  const survey = req.body;
  if (!survey || !survey.title) {
    return res.status(400).json({ error: 'Invalid survey' });
  }
  survey.id = Date.now();
  survey.created_at = new Date();
  survey.responses = survey.responses || 0;
  data.surveys.push(survey);
  writeData(data);
  res.status(201).json(survey);
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Synthetic-People MVP running at http://localhost:${PORT}`);
});
