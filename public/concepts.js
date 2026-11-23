// Interactive learning path for category=concept. One circle per TOPIC
// (a section in the overview card data): tapping it opens a sheet and then a
// feed of every concept reel in that topic. Placement (section / order / icon)
// lives in the data, so adding a concept or topic needs no frontend change.

const COLORS = ['#a7c080', '#7fbbb3', '#e69875', '#d699b6', '#dbbc7f'];
const WAVE = [0, 0.6, 1, 0.6, 0, -0.6, -1, -0.6];
const NODE = 84;
const ROW = 136;

// Not built yet: shown as locked circles at the end of the path.
const COMING_SOON = [
  { name: 'Dynamic Programming', icon: '🧩' },
  { name: 'Greedy', icon: '🪙' },
  { name: 'Graphs', icon: '🕸️' },
];

let topics = [];

const overviewOf = item => item.cards.find(c => c.kind === 'overview') || {};

function buildTopics(items) {
  const rows = items.map(item => {
    const ov = overviewOf(item);
    return { item, section: ov.section || 'More', order: ov.order ?? 1e6, icon: ov.icon || '📚' };
  }).sort((a, b) => a.order - b.order || a.item.title.localeCompare(b.item.title));
  const map = new Map();
  rows.forEach(r => {
    if (!map.has(r.section)) map.set(r.section, { name: r.section, icon: r.icon, items: [] });
    map.get(r.section).items.push(r.item);
  });
  return [...map.values()].map((t, i) => ({ ...t, color: COLORS[i % COLORS.length] }));
}

const readCount = t => t.items.filter(i => i.state.read).length;
const isDone = t => readCount(t) === t.items.length;

function renderPath() {
  const host = document.getElementById('path');
  const cx = host.clientWidth / 2;
  const amp = Math.max(Math.min((host.clientWidth - NODE - 40) / 2, 90), 0);
  const next = topics.find(t => !isDone(t));
  const anyRead = topics.some(t => readCount(t) > 0);

  const nodes = [
    ...topics.map(t => ({ ...t, locked: false })),
    ...COMING_SOON.map(c => ({ ...c, items: [], color: '#7a8478', locked: true })),
  ];

  let y = 40;
  const els = [], segs = [];
  let prev = null;
  nodes.forEach((n, k) => {
    const x = cx + WAVE[k % WAVE.length] * amp;
    const ny = y + NODE / 2;
    const done = !n.locked && isDone(n);
    const isNext = !n.locked && next && next.name === n.name;
    const cls = ['pnode', n.locked ? 'locked' : '', done ? 'done' : '', isNext ? 'next' : ''].filter(Boolean).join(' ');
    const partial = !n.locked && !done && readCount(n) > 0 ? `<span class="pnode-count">${readCount(n)}/${n.items.length}</span>` : '';
    els.push(`<button class="${cls}" data-k="${k}" style="left:${x}px;top:${ny}px;--accent:${n.color}">
      ${isNext ? `<span class="pnode-flag">${anyRead ? 'NEXT' : 'START'}</span>` : ''}
      <span class="pnode-disc"><span class="pnode-icon">${n.locked ? '🔒' : n.icon}</span>${done ? '<span class="pnode-check">✓</span>' : partial}</span>
      <span class="pnode-label">${escapeHtml(n.name)}</span>
    </button>`);
    if (prev) {
      const my = (prev.y + ny) / 2;
      segs.push(`<path d="M${prev.x},${prev.y} C${prev.x},${my} ${x},${my} ${x},${ny}" class="path-seg${prev.done ? ' lit' : ''}" style="--accent:${prev.color}"/>`);
    }
    prev = { x, y: ny, done, color: n.color };
    y += ROW;
  });

  host.style.height = `${y}px`;
  host.innerHTML = `<svg class="path-lines" width="${host.clientWidth}" height="${y}">${segs.join('')}</svg>${els.join('')}`;
  host.querySelectorAll('.pnode').forEach(btn => btn.addEventListener('click', () => openSheet(nodes[+btn.dataset.k])));
}

function renderProgress() {
  const all = topics.flatMap(t => t.items);
  const done = all.filter(i => i.state.read).length;
  const el = document.getElementById('path-progress');
  el.hidden = false;
  el.innerHTML = `<div class="path-progress-bar"><span style="width:${all.length ? (done / all.length) * 100 : 0}%"></span></div>
    <span class="path-progress-text">${done} / ${all.length} read</span>`;
}

function openSheet(n) {
  const sheet = document.getElementById('sheet');
  const backdrop = document.getElementById('sheet-backdrop');
  let body;
  if (n.locked) {
    body = `<div class="sheet-icon">🔒</div>
      <h2 class="sheet-title">${escapeHtml(n.name)}</h2>
      <p class="sheet-blurb">Coming soon — this part of the path isn't built yet.</p>
      <button class="sheet-cta secondary" data-close>Got it</button>`;
  } else {
    const list = n.items.map(i => `<li class="${i.state.read ? 'read' : ''}"><span class="sheet-li-mark">${i.state.read ? '✓' : '•'}</span>${escapeHtml(i.title)}</li>`).join('');
    const ids = n.items.map(i => i.id).join(',');
    const done = isDone(n);
    // start at the first unread reel when resuming a partly-read topic
    body = `<div class="sheet-icon">${n.icon}</div>
      <h2 class="sheet-title">${escapeHtml(n.name)}</h2>
      <p class="sheet-meta">${n.items.length} concept reel${n.items.length === 1 ? '' : 's'} · ${readCount(n)} read</p>
      <ul class="sheet-list">${list}</ul>
      <a class="sheet-cta" href="/feed.html?category=concept&item=${encodeURIComponent(ids)}">${done ? 'Review reels →' : readCount(n) ? 'Continue →' : 'Start →'}</a>`;
  }
  sheet.innerHTML = `<div class="sheet-handle"></div>${body}`;
  sheet.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeSheet));
  backdrop.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => { sheet.classList.add('open'); backdrop.classList.add('open'); });
}

function closeSheet() {
  const sheet = document.getElementById('sheet');
  const backdrop = document.getElementById('sheet-backdrop');
  sheet.classList.remove('open');
  backdrop.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  setTimeout(() => { if (!sheet.classList.contains('open')) backdrop.hidden = true; }, 250);
}

async function loadPath() {
  const res = await fetch('/api/questions?category=concept');
  const items = res.ok ? await res.json() : [];
  document.getElementById('path-empty').hidden = items.length > 0;
  topics = buildTopics(items);
  if (!items.length) return;
  renderProgress();
  renderPath();
  const next = document.querySelector('.pnode.next');
  if (next && !sessionStorage.getItem('path-scrolled')) {
    sessionStorage.setItem('path-scrolled', '1');
    next.scrollIntoView({ block: 'center' });
  }
}

document.getElementById('sheet-backdrop').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (topics.length) renderPath(); }, 120);
});
window.addEventListener('pageshow', e => { if (e.persisted) loadPath(); });

loadPath();
