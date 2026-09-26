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

const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const VALID_KINDS = ['question', 'solution'];

function rowToQuestion(row, cardRows) {
  return {
    id: row.id,
    title: row.title,
    difficulty: row.difficulty,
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

function loadQuestions() {
  const questions = db.prepare('SELECT * FROM questions ORDER BY created_at DESC').all();
  const cardStmt = db.prepare('SELECT * FROM cards WHERE question_id = ? ORDER BY position ASC');
  return questions.map(q => rowToQuestion(q, cardStmt.all(q.id)));
}

app.get('/api/questions', (req, res) => {
  res.json(loadQuestions());
});

app.post('/api/questions', (req, res) => {
  const { title, difficulty, topics, cards } = req.body;

  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'title is required' });
  }
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return res.status(400).json({ error: 'difficulty must be Easy, Medium, or Hard' });
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({ error: 'at least one card is required' });
  }
  if (cards[0].kind !== 'question') {
    return res.status(400).json({ error: 'first card must be kind "question"' });
  }
  for (const c of cards) {
    if (!VALID_KINDS.includes(c.kind)) {
      return res.status(400).json({ error: `invalid card kind: ${c.kind}` });
    }
  }

  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const topicsList = Array.isArray(topics) ? topics.slice(0, 10).map(t => String(t).slice(0, 30)) : [];

  const insertQuestion = db.prepare(
    'INSERT INTO questions (id, title, difficulty, topics, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const insertCard = db.prepare(
    'INSERT INTO cards (id, question_id, kind, position, data) VALUES (?, ?, ?, ?, ?)'
  );

  insertQuestion.run(id, String(title).slice(0, 200), difficulty, JSON.stringify(topicsList), createdAt);
  cards.forEach((c, i) => {
    const { kind, ...data } = c;
    insertCard.run(crypto.randomUUID(), id, kind, i, JSON.stringify(data));
  });

  const cardStmt = db.prepare('SELECT * FROM cards WHERE question_id = ? ORDER BY position ASC');
  const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  res.status(201).json(rowToQuestion(row, cardStmt.all(id)));
});

app.delete('/api/questions/:id', (req, res) => {
  const row = db.prepare('SELECT id FROM questions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not found' });
  db.prepare('DELETE FROM cards WHERE question_id = ?').run(req.params.id);
  db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`leetreels running at http://localhost:${PORT}`);
});
