const CATEGORY_ICONS = {
  'dsa-question': '🧩',
  concept: '📚',
  'system-design': '🏗️',
  lld: '🧱',
  paper: '📄',
};

// Categories with a bespoke landing page instead of the plain feed.
const CATEGORY_HREF = { concept: '/concepts.html' };

async function loadHome() {
  const grid = document.getElementById('category-grid');
  const res = await fetch('/api/questions?summary=1');
  const items = await res.json();

  const counts = {};
  items.forEach(i => { counts[i.category] = (counts[i.category] || 0) + 1; });

  const categories = CATEGORY_ORDER.filter(c => counts[c] > 0);

  if (!categories.length) {
    grid.innerHTML = `<p class="home-empty">Nothing added yet. <a href="/admin.html">Add your first item →</a></p>`;
    return;
  }

  grid.innerHTML = categories.map(cat => `
    <a class="category-tile" href="${CATEGORY_HREF[cat] || `/feed.html?category=${encodeURIComponent(cat)}`}">
      <span class="category-icon">${CATEGORY_ICONS[cat] || '•'}</span>
      <span class="category-name">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</span>
      <span class="category-count">${counts[cat]} item${counts[cat] === 1 ? '' : 's'}</span>
    </a>
  `).join('');
}

loadHome();
