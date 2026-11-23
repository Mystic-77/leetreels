const express = require('express');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4477;
const DEV = process.env.NODE_ENV !== 'production';

app.use(express.json({ limit: '2mb' }));

if (DEV) {
  // Dev-only: SSE channel that tells connected browsers to reload whenever
  // a file under public/ changes. Injected into HTML responses below.
  const sseClients = new Set();
  const LIVERELOAD_SCRIPT = `<script>
    new EventSource('/__livereload').onmessage = () => location.reload();
  </script>`;

  app.get('/__livereload', (req, res) => {
    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.flushHeaders();
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
  });

  const publicDir = path.join(__dirname, 'public');
  let debounce = null;
  fs.watch(publicDir, { recursive: true }, () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      sseClients.forEach(res => res.write('data: reload\n\n'));
    }, 100);
  });

  app.use((req, res, next) => {
    if (!req.path.endsWith('.html') && req.path !== '/') return next();
    const file = path.join(publicDir, req.path === '/' ? 'index.html' : req.path);
    fs.readFile(file, 'utf8', (err, html) => {
      if (err) return next();
      res.type('html').send(html.replace('</body>', `${LIVERELOAD_SCRIPT}</body>`));
    });
  });

  console.log('Dev mode: live-reload enabled on file changes under public/');
}

app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
}));

// ---- Auth: username + password, cookie sessions ----
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'lr_session';

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 64);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

function verifyPassword(password, stored) {
  if (!stored) return false;
  const [saltHex, keyHex] = stored.split(':');
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

function readCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(sha256(token), userId, Date.now() + SESSION_TTL_MS);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !DEV,
    maxAge: SESSION_TTL_MS,
  });
}

function publicUser(u) {
  return { id: u.id, username: u.username, displayName: u.display_name, createdAt: u.created_at };
}

// Attaches req.user (or null) for every request.
app.use((req, res, next) => {
  req.user = null;
  const token = readCookie(req, COOKIE_NAME);
  if (token) {
    req.user = db.prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    ).get(sha256(token), Date.now()) || null;
  }
  next();
});

app.post('/api/auth/register', (req, res) => {
  const { username, password, displayName } = req.body || {};
  if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ error: 'username must be 3-20 letters, numbers or underscores' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) {
    return res.status(400).json({ error: 'password must be at least 8 characters' });
  }
  const name = (typeof displayName === 'string' && displayName.trim()) || username;
  const id = crypto.randomUUID();
  try {
    db.prepare(
      'INSERT INTO users (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(id, username, name.slice(0, 50), hashPassword(password), Date.now());
  } catch (e) {
    if (/UNIQUE/.test(e.message)) return res.status(409).json({ error: 'username is taken' });
    throw e;
  }
  startSession(res, id);
  res.status(201).json(publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id)));
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = typeof username === 'string'
    ? db.prepare('SELECT * FROM users WHERE username = ?').get(username)
    : null;
  if (typeof password !== 'string' || !user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'wrong username or password' });
  }
  startSession(res, user.id);
  res.json(publicUser(user));
});

app.post('/api/auth/logout', (req, res) => {
  const token = readCookie(req, COOKIE_NAME);
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  res.clearCookie(COOKIE_NAME);
  res.status(204).end();
});

app.get('/api/me', (req, res) => {
  res.json(req.user ? publicUser(req.user) : null);
});

app.patch('/api/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'sign in first' });
  const name = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
  if (!name) return res.status(400).json({ error: 'display name is required' });
  db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(name.slice(0, 50), req.user.id);
  res.json(publicUser({ ...req.user, display_name: name.slice(0, 50) }));
});

// Clean out expired sessions on startup.
db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());

// Extend this list to add a new content category. No other code needs to
// change -- the frontend renders whatever cards a category's items have,
// dispatched purely by card `kind`.
const VALID_CATEGORIES = ['dsa-question', 'concept', 'system-design', 'lld', 'paper'];
const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const VALID_KINDS = ['question', 'overview', 'solution'];
const FIRST_CARD_KIND_BY_CATEGORY = {
  'dsa-question': 'question',
  concept: 'overview',
  'system-design': 'overview',
  lld: 'overview',
  paper: 'overview',
};

function rowToItem(row, cardRows) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    difficulty: row.difficulty || null,
    topics: JSON.parse(row.topics),
    createdAt: row.created_at,
    cards: cardRows.map(c => ({
      id: c.id,
      kind: c.kind,
      position: c.position,
      ...JSON.parse(c.data),
    })),
  };
}

function loadItems() {
  const items = db.prepare('SELECT * FROM items ORDER BY created_at DESC').all();
  const cardStmt = db.prepare('SELECT * FROM cards WHERE item_id = ? ORDER BY position ASC');
  return items.map(q => rowToItem(q, cardStmt.all(q.id)));
}

const STATE_FILTERS = ['saved', 'liked', 'read', 'unread'];

function loadStates(userId) {
  const map = new Map();
  if (!userId) return map;
  for (const r of db.prepare('SELECT * FROM user_item_state WHERE user_id = ?').all(userId)) {
    map.set(r.item_id, { liked: !!r.liked, saved: !!r.saved, read: !!r.read });
  }
  return map;
}

app.get('/api/questions', (req, res) => {
  const { category, limit, offset, filter, id, summary } = req.query;
  const states = loadStates(req.user?.id);
  const stateOf = (id) => states.get(id) || { liked: false, saved: false, read: false };

  let filtered = loadItems();
  if (category) filtered = filtered.filter(i => i.category === category);
  if (id) {
    // comma-separated ids; results come back in the order given
    const ids = String(id).split(',');
    filtered = ids.map(x => filtered.find(i => i.id === x)).filter(Boolean);
  }
  if (STATE_FILTERS.includes(filter)) {
    if (!req.user) return res.status(401).json({ error: 'sign in first' });
    filtered = filtered.filter(i => {
      const st = stateOf(i.id);
      return filter === 'unread' ? !st.read : st[filter];
    });
  }
  if (limit) {
    const off = Math.max(parseInt(offset) || 0, 0);
    const lim = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
    filtered = filtered.slice(off, off + lim);
  }
  // summary=1: metadata only (no SVGs / long text) for list pages like the
  // home screen and concept path, which would otherwise download every card.
  const slim = i => ({
    ...i,
    cards: i.cards.map(c => (c.kind === 'overview'
      ? { id: c.id, kind: c.kind, position: c.position, section: c.section, order: c.order, icon: c.icon, description: c.description }
      : { id: c.id, kind: c.kind, position: c.position, title: c.title })),
  });
  res.json(filtered.map(i => ({ ...(summary ? slim(i) : i), state: stateOf(i.id) })));
});

// Set any of { liked, saved, read } (booleans) for the signed-in user.
app.put('/api/questions/:id/state', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'sign in first' });
  if (!db.prepare('SELECT 1 FROM items WHERE id = ?').get(req.params.id)) {
    return res.status(404).json({ error: 'not found' });
  }
  const cur = loadStates(req.user.id).get(req.params.id) || { liked: false, saved: false, read: false };
  for (const k of ['liked', 'saved', 'read']) {
    if (typeof req.body?.[k] === 'boolean') cur[k] = req.body[k];
  }
  db.prepare(
    `INSERT INTO user_item_state (user_id, item_id, liked, saved, read, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, item_id) DO UPDATE SET
       liked = excluded.liked, saved = excluded.saved, read = excluded.read, updated_at = excluded.updated_at`
  ).run(req.user.id, req.params.id, +cur.liked, +cur.saved, +cur.read, Date.now());
  res.json(cur);
});

app.post('/api/questions', (req, res) => {
  const { title, category, difficulty, topics, cards } = req.body;

  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'title is required' });
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` });
  }
  if (category === 'dsa-question' && !VALID_DIFFICULTIES.includes(difficulty)) {
    return res.status(400).json({ error: 'difficulty must be Easy, Medium, or Hard for dsa-question' });
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({ error: 'at least one card is required' });
  }
  const expectedFirstKind = FIRST_CARD_KIND_BY_CATEGORY[category];
  if (cards[0].kind !== expectedFirstKind) {
    return res.status(400).json({ error: `first card for category "${category}" must be kind "${expectedFirstKind}"` });
  }
  for (const c of cards) {
    if (!VALID_KINDS.includes(c.kind)) {
      return res.status(400).json({ error: `invalid card kind: ${c.kind}` });
    }
  }

  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const topicsList = Array.isArray(topics) ? topics.slice(0, 10).map(t => String(t).slice(0, 30)) : [];
  const difficultyValue = category === 'dsa-question' ? difficulty : null;

  const insertItem = db.prepare(
    'INSERT INTO items (id, title, category, difficulty, topics, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertCard = db.prepare(
    'INSERT INTO cards (id, item_id, kind, position, data) VALUES (?, ?, ?, ?, ?)'
  );

  insertItem.run(id, String(title).slice(0, 200), category, difficultyValue, JSON.stringify(topicsList), createdAt);
  cards.forEach((c, i) => {
    const { kind, ...data } = c;
    insertCard.run(crypto.randomUUID(), id, kind, i, JSON.stringify(data));
  });

  const cardStmt = db.prepare('SELECT * FROM cards WHERE item_id = ? ORDER BY position ASC');
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  res.status(201).json(rowToItem(row, cardStmt.all(id)));
});

app.delete('/api/questions/:id', (req, res) => {
  const row = db.prepare('SELECT id FROM items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not found' });
  db.prepare('DELETE FROM cards WHERE item_id = ?').run(req.params.id);
  db.prepare('DELETE FROM items WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`leetreels running at http://localhost:${PORT}`);
});
