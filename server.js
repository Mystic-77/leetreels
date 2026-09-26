const express = require('express');
const path = require('path');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4477;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
}));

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

app.get('/api/questions', (req, res) => {
  const { category } = req.query;
  const items = loadItems();
  res.json(category ? items.filter(i => i.category === category) : items);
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
