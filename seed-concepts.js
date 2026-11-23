// Idempotent upsert of the DSA concepts in concepts-dsa.js.
//
//   node seed-concepts.js
//
// Matches existing items by (category='concept', title). Existing items keep
// their id (so user read/saved state survives) and get their cards rewritten;
// new ones are inserted. Concepts seeded earlier by seed.js only get their
// path metadata (section/order/icon) patched onto the overview card.
const crypto = require('crypto');
const db = require('./db');
const { CONCEPTS, EXISTING_PATH_META } = require('./concepts-dsa');

const findItem = db.prepare("SELECT id FROM items WHERE category = 'concept' AND title = ?");
const insertItem = db.prepare('INSERT INTO items (id, title, category, difficulty, topics, created_at) VALUES (?, ?, ?, ?, ?, ?)');
const updateTopics = db.prepare('UPDATE items SET topics = ? WHERE id = ?');
const deleteCards = db.prepare('DELETE FROM cards WHERE item_id = ?');
const insertCard = db.prepare('INSERT INTO cards (id, item_id, kind, position, data) VALUES (?, ?, ?, ?, ?)');
const overviewCard = db.prepare("SELECT id, data FROM cards WHERE item_id = ? AND kind = 'overview'");
const setCardData = db.prepare('UPDATE cards SET data = ? WHERE id = ?');

let inserted = 0, updated = 0, patched = 0;
const base = Date.now();

db.exec('BEGIN');
try {
  CONCEPTS.forEach((c, i) => {
    let row = findItem.get(c.title);
    let id;
    if (row) {
      id = row.id;
      updateTopics.run(JSON.stringify(c.topics), id);
      deleteCards.run(id);
      updated++;
    } else {
      id = crypto.randomUUID();
      insertItem.run(id, c.title, 'concept', null, JSON.stringify(c.topics), base + i);
      inserted++;
    }
    insertCard.run(crypto.randomUUID(), id, 'overview', 0, JSON.stringify({
      description: c.description,
      keyPoints: c.keyPoints,
      takeaway: c.takeaway,
      section: c.section,
      order: c.order,
      icon: c.icon,
    }));
    c.solutions.forEach((s, j) => {
      insertCard.run(crypto.randomUUID(), id, 'solution', j + 1, JSON.stringify({
        title: s.title, explanation: s.explanation, pseudocode: s.pseudocode, svg: s.svg,
      }));
    });
  });

  for (const [title, meta] of Object.entries(EXISTING_PATH_META)) {
    const row = findItem.get(title);
    if (!row) continue;
    const card = overviewCard.get(row.id);
    if (!card) continue;
    setCardData.run(JSON.stringify({ ...JSON.parse(card.data), ...meta }), card.id);
    patched++;
  }
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
console.log(`concepts: ${inserted} inserted, ${updated} updated, ${patched} path-patched`);
