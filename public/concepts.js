// Interactive learning path for category=concept. Concepts carry their own
// placement in the overview card (section / order / icon), so adding a
// concept to the path is a data change only. Tap a node -> sheet -> the cards.

const SECTION_COLORS = ['#a7c080', '#7fbbb3', '#e69875', '#d699b6', '#dbbc7f'];
const WAVE = [0, 0.6, 1, 0.6, 0, -0.6, -1, -0.6]; // horizontal offsets, in units of the amplitude
const NODE = 84;
const ROW = 130;
const BANNER_H = 92;

// Not built yet: shown as locked nodes at the end of the path.
const COMING_SOON = {
  section: 'Coming soon',
  items: [
    { title: 'Dynamic Programming', icon: '🧩' },
    { title: 'Greedy', icon: '🪙' },
    { title: 'Graphs', icon: '🕸️' },
  ],
};

let sections = [];
let activeNode = null;

function overviewOf(item) {
  return item.cards.find(c => c.kind === 'overview') || {};
}

function firstSentence(text) {
  const m = String(text || '').match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : String(text || '')).trim();
}

function buildSections(items) {
  const withMeta = items.map(it => {
    const ov = overviewOf(it);
    return { item: it, section: ov.section || 'More', order: ov.order ?? 1e6, icon: ov.icon || '📚' };
  });
  withMeta.sort((a, b) => a.order - b.order || a.item.title.localeCompare(b.item.title));
  const map = new Map();
  withMeta.forEach(n => {
    if (!map.has(n.section)) map.set(n.section, []);
    map.get(n.section).push(n);
  });
  return [...map.entries()].map(([name, nodes], i) => ({ name, nodes, color: SECTION_COLORS[i % SECTION_COLORS.length] }));
}

function renderPath() {
  const host = document.getElementById('path');
  const width = Math.min(host.clientWidth || 360, 460);
  const cx = host.clientWidth / 2;
  const amp = Math.max(Math.min((width - NODE - 40) / 2, 90), 0);

  const all = sections.flatMap(s => s.nodes);
  const firstUnread = all.find(n => !n.item.state.read);

  let y = 8;
  const els = [];
  const segs = [];

  const place = (sec, locked) => {
    els.push(`<div class="path-banner" style="top:${y}px;--accent:${sec.color}">
      <span class="path-banner-name">${escapeHtml(sec.name)}</span>
      ${locked ? '' : `<span class="path-banner-count">${sec.nodes.filter(n => n.item.state.read).length}/${sec.nodes.length}</span>`}
    </div>`);
    y += BANNER_H;
    let prev = null;
    sec.nodes.forEach((n, k) => {
      const x = cx + WAVE[k % WAVE.length] * amp;
      const ny = y + NODE / 2;
      const done = !locked && n.item.state.read;
      const isNext = !locked && firstUnread === n;
      const cls = ['pnode', locked ? 'locked' : '', done ? 'done' : '', isNext ? 'next' : ''].filter(Boolean).join(' ');
      const idAttr = locked ? '' : `data-id="${escapeHtml(n.item.id)}"`;
      const title = locked ? n.title : n.item.title;
      els.push(`<button class="${cls}" ${idAttr} data-locked="${locked ? 1 : 0}" data-title="${escapeHtml(title)}" style="left:${x}px;top:${ny}px;--accent:${sec.color}">
        ${isNext ? `<span class="pnode-flag">${all.some(m => m.item.state.read) ? 'NEXT' : 'START'}</span>` : ''}
        <span class="pnode-disc"><span class="pnode-icon">${locked ? '🔒' : n.icon}</span>${done ? '<span class="pnode-check">✓</span>' : ''}</span>
        <span class="pnode-label">${escapeHtml(title)}</span>
      </button>`);
      if (prev) {
        const my = (prev.y + ny) / 2;
        segs.push(`<path d="M${prev.x},${prev.y} C${prev.x},${my} ${x},${my} ${x},${ny}" class="path-seg${prev.done ? ' lit' : ''}" style="--accent:${sec.color}"/>`);
      }
      prev = { x, y: ny, done };
      y += ROW;
    });
    y += 6;
  };

  sections.forEach(sec => place(sec, false));
  place({
    name: COMING_SOON.section,
    color: '#7a8478',
    nodes: COMING_SOON.items,
  }, true);

  host.style.height = `${y + 20}px`;
  host.innerHTML = `<svg class="path-lines" width="${host.clientWidth}" height="${y + 20}">${segs.join('')}</svg>${els.join('')}`;

  host.querySelectorAll('.pnode').forEach(btn => btn.addEventListener('click', () => openSheet(btn)));
}

function renderProgress() {
  const all = sections.flatMap(s => s.nodes);
  const done = all.filter(n => n.item.state.read).length;
  const el = document.getElementById('path-progress');
  el.hidden = false;
  el.innerHTML = `<div class="path-progress-bar"><span style="width:${all.length ? (done / all.length) * 100 : 0}%"></span></div>
    <span class="path-progress-text">${done} / ${all.length} read</span>`;
}

function openSheet(btn) {
  const sheet = document.getElementById('sheet');
  const backdrop = document.getElementById('sheet-backdrop');
  const locked = btn.dataset.locked === '1';
  activeNode = btn;
  const icon = btn.querySelector('.pnode-icon').textContent;
  let body;
  if (locked) {
    body = `<div class="sheet-icon">${icon}</div>
      <h2 class="sheet-title">${escapeHtml(btn.dataset.title)}</h2>
      <p class="sheet-blurb">Coming soon — this part of the path isn't built yet.</p>
      <button class="sheet-cta secondary" data-close>Got it</button>`;
  } else {
    const node = sections.flatMap(s => s.nodes).find(n => n.item.id === btn.dataset.id);
    const it = node.item;
    const ov = overviewOf(it);
    const solutions = it.cards.filter(c => c.kind === 'solution');
    const read = it.state.read;
    body = `<div class="sheet-icon">${node.icon}</div>
      <h2 class="sheet-title">${escapeHtml(it.title)}</h2>
      <div class="topics-row sheet-topics">${topicsHtml(it.topics)}</div>
      <p class="sheet-blurb">${escapeHtml(firstSentence(ov.description))}</p>
      <p class="sheet-meta">${it.cards.length} cards · ${solutions.length} animated walkthrough${solutions.length === 1 ? '' : 's'}${read ? ' · ✓ read' : ''}</p>
      <a class="sheet-cta" href="/feed.html?category=concept&item=${encodeURIComponent(it.id)}">${read ? 'Review cards →' : 'Open cards →'}</a>`;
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
  activeNode = null;
}

async function loadPath() {
  const res = await fetch('/api/questions?category=concept');
  const items = res.ok ? await res.json() : [];
  document.getElementById('path-empty').hidden = items.length > 0;
  sections = buildSections(items);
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
  resizeTimer = setTimeout(() => { if (sections.length) renderPath(); }, 120);
});
// Coming back from the feed (bfcache or not): refresh read state.
window.addEventListener('pageshow', e => { if (e.persisted) loadPath(); });

loadPath();
