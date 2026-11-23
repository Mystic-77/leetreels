const SCENE_INTERVAL_MS = 1400;
const NARRATION_ENABLED = false; // caveman-speak audio -- off for now, revisit later
const PAGE_SIZE = 10;
const PREFETCH_FROM_END = 3; // load the next page when reel #7 of 10 comes into view

function headerHtml(q) {
  const badge = q.difficulty
    ? `<span class="badge ${q.difficulty}">${q.difficulty}</span>`
    : `<span class="badge category">${escapeHtml(CATEGORY_LABELS[q.category] || q.category)}</span>`;
  return `
    <div class="qcard-header">
      <div class="qcard-title-row">
        <h2 class="qcard-title">${escapeHtml(q.title)}</h2>
        ${badge}
      </div>
      <div class="topics-row">${topicsHtml(q.topics)}</div>
    </div>
  `;
}

// Card renderers, dispatched generically by `kind`. Adding a new kind only
// needs a new entry here (+ a tab label below) -- item data itself never
// requires frontend changes to add more items, categories, or solution cards.
const CARD_RENDERERS = {
  question(card, q) {
    const examples = (card.examples || []).map(ex => `
      <div class="example-box">
        <div class="ex-line"><b>Input:</b> ${escapeHtml(ex.input)}</div>
        <div class="ex-line"><b>Output:</b> ${escapeHtml(ex.output)}</div>
        ${ex.explanation ? `<div class="ex-line"><b>Why:</b> ${escapeHtml(ex.explanation)}</div>` : ''}
      </div>
    `).join('');

    const constraints = (card.constraints || []).map(c => `<li>${escapeHtml(c)}</li>`).join('');

    return `
      ${headerHtml(q)}
      <div class="qcard-body">
        ${card.description ? `<p class="desc">${escapeHtml(card.description)}</p>` : ''}
        ${examples ? `<div class="sec-label">Examples</div>${examples}` : ''}
        ${constraints ? `<div class="sec-label">Constraints</div><ul class="constraints-list">${constraints}</ul>` : ''}
      </div>
      ${card.quickApproach ? `
        <div class="qcard-footer quick-approach">
          <span class="qa-label">Quick approach</span>
          <p>${escapeHtml(card.quickApproach)}</p>
        </div>
      ` : ''}
    `;
  },

  overview(card, q) {
    const keyPoints = (card.keyPoints || []).map(k => `<li>${escapeHtml(k)}</li>`).join('');

    return `
      ${headerHtml(q)}
      <div class="qcard-body">
        ${card.description ? `<p class="desc">${escapeHtml(card.description)}</p>` : ''}
        ${keyPoints ? `<div class="sec-label">Key points</div><ul class="constraints-list">${keyPoints}</ul>` : ''}
      </div>
      ${card.takeaway ? `
        <div class="qcard-footer quick-approach">
          <span class="qa-label">Takeaway</span>
          <p>${escapeHtml(card.takeaway)}</p>
        </div>
      ` : ''}
    `;
  },

  solution(card) {
    return `
      <div class="qcard-header">
        <div class="qcard-title-row">
          <h2 class="qcard-title">${escapeHtml(card.title || 'Solution')}</h2>
        </div>
      </div>
      <div class="qcard-body">
        ${card.svg ? `
          <div class="sol-stage" ${NARRATION_ENABLED && card.narrationAudio ? `data-narration='${JSON.stringify(card.narrationAudio)}'` : ''}>
            ${card.svg}
            <div class="sol-controls">
              <button class="ctrl-btn prev-btn" aria-label="previous step">⏮</button>
              <button class="ctrl-btn play-pause" aria-label="play or pause">⏸</button>
              <button class="ctrl-btn next-btn" aria-label="next step">⏭</button>
              ${NARRATION_ENABLED && card.narrationAudio ? `<button class="ctrl-btn narration-toggle" aria-label="toggle caveman narration" aria-pressed="true">🔊</button>` : ''}
            </div>
          </div>
        ` : ''}
        ${card.explanation ? `<p class="sol-explanation">${escapeHtml(card.explanation)}</p>` : ''}
        ${card.pseudocode ? `<div class="sec-label">Pseudocode</div><pre class="pseudocode">${escapeHtml(card.pseudocode)}</pre>` : ''}
      </div>
    `;
  },
};

function tabLabel(card, idx) {
  if (card.kind === 'question') return 'Question';
  if (card.kind === 'overview') return 'Overview';
  if (card.kind === 'solution') return card.title ? card.title.split(' — ')[0] : `Solution ${idx}`;
  return card.kind;
}

function renderReel(q) {
  const tabs = q.cards.map((card, i) =>
    `<button class="tab" data-idx="${i}">${escapeHtml(tabLabel(card, i))}</button>`
  ).join('');

  const cards = q.cards.map((card) => {
    const renderer = CARD_RENDERERS[card.kind];
    const body = renderer ? renderer(card, q) : `<div class="qcard-body"><p class="desc">Unsupported card type: ${escapeHtml(card.kind)}</p></div>`;
    return `<div class="qcard" data-kind="${escapeHtml(card.kind)}">${body}</div>`;
  }).join('');

  return `
    <section class="reel" data-id="${escapeHtml(q.id)}" data-read="${q.state.read}">
      <div class="qcard-shell">
        <div class="qcard-tabs">${tabs}</div>
        <div class="qcard-row">${cards}</div>
        <div class="reel-actions">
          <button class="act-btn" data-act="saved" aria-label="save for later" aria-pressed="${q.state.saved}">🔖</button>
          <button class="act-btn" data-act="read" aria-label="mark as read" aria-pressed="${q.state.read}">✓</button>
        </div>
      </div>
    </section>
  `;
}

let feedCategory = null;
let feedFilter = null;
let feedItem = null;
const itemState = new Map(); // id -> { saved, read }
let me = null;
let feedOffset = 0;
let feedLoading = false;
let feedDone = false;

async function loadFeed() {
  const feed = document.getElementById('feed');
  const empty = document.getElementById('empty');
  feedCategory = new URLSearchParams(location.search).get('category');
  feedFilter = new URLSearchParams(location.search).get('filter');
  feedItem = new URLSearchParams(location.search).get('item');
  feedOffset = 0;
  feedDone = false;
  try { me = await api('/api/me'); } catch (e) { me = null; }

  const titleEl = document.getElementById('feed-title');
  if (titleEl) {
    titleEl.textContent = (feedFilter ? feedFilter + ' · ' : '') + (feedCategory ? (CATEGORY_LABELS[feedCategory] || feedCategory) : 'All');
    if (feedItem && feedCategory === 'concept') {
      titleEl.innerHTML = '<a class="back-link" href="/concepts.html">← path</a>';
    }
  }

  feed.innerHTML = '';
  empty.hidden = true;

  const gotAny = await loadNextPage();
  if (!gotAny) {
    empty.hidden = false;
    return;
  }
}

async function loadNextPage() {
  if (feedLoading || feedDone) return false;
  feedLoading = true;

  const feed = document.getElementById('feed');
  const params = new URLSearchParams({ limit: PAGE_SIZE, offset: feedOffset });
  if (feedCategory) params.set('category', feedCategory);
  if (feedFilter) params.set('filter', feedFilter);
  if (feedItem) params.set('id', feedItem);

  const res = await fetch(`/api/questions?${params}`);
  if (!res.ok) { feedLoading = false; feedDone = true; return false; }
  const questions = await res.json();
  questions.forEach(q => itemState.set(q.id, q.state));

  feedOffset += questions.length;
  if (questions.length < PAGE_SIZE) feedDone = true;

  if (questions.length) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = questions.map(renderReel).join('');
    const newShells = [...wrapper.children];
    newShells.forEach(el => feed.appendChild(el));
    setupShells(newShells);
    setupSceneControls(newShells);
    setupActions(newShells);
    watchForPrefetch(newShells);
  }

  feedLoading = false;
  return questions.length > 0;
}

// When the reel PREFETCH_FROM_END from the end of this page scrolls into
// view, fetch the next page so it's ready before the user runs out.
function watchForPrefetch(reels) {
  if (feedDone) return;
  const trigger = reels[Math.max(reels.length - PREFETCH_FROM_END, 0)];
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(e => e.isIntersecting)) return;
    observer.disconnect();
    loadNextPage();
  }, { root: document.getElementById('feed'), threshold: 0.5 });
  observer.observe(trigger);
}

async function setState(id, patch, reel) {
  if (!me) {
    location.href = `/login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
    return;
  }
  const prev = itemState.get(id);
  const next = { ...prev, ...patch };
  itemState.set(id, next);
  paintActions(reel, next);
  try {
    itemState.set(id, await api(`/api/questions/${id}/state`, 'PUT', patch));
  } catch (e) {
    itemState.set(id, prev);
    paintActions(reel, prev);
  }
}

function paintActions(reel, st) {
  reel.dataset.read = String(!!st.read);
  reel.querySelectorAll('.act-btn').forEach(b => b.setAttribute('aria-pressed', String(!!st[b.dataset.act])));
}

function setupActions(reels) {
  reels.forEach(reel => {
    const id = reel.dataset.id;
    reel.querySelectorAll('.act-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.act;
        setState(id, { [key]: !itemState.get(id)[key] }, reel);
      });
    });

    // Double-tap anywhere on the card to mark it read (never un-reads; use the ✓ button for that).
    const shell = reel.querySelector('.qcard-shell');
    let lastTap = 0, lastX = 0, lastY = 0;
    shell.addEventListener('pointerup', (e) => {
      if (e.target.closest('button, a, .sol-controls')) return;
      const now = Date.now();
      if (now - lastTap < 300 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 40) {
        lastTap = 0;
        burstCheck(shell, e);
        if (!itemState.get(id).read) setState(id, { read: true }, reel);
      } else {
        lastTap = now; lastX = e.clientX; lastY = e.clientY;
      }
    });
  });
}

function burstCheck(shell, e) {
  const rect = shell.getBoundingClientRect();
  const burst = document.createElement('div');
  burst.className = 'check-burst';
  burst.textContent = '✓';
  burst.style.left = `${e.clientX - rect.left}px`;
  burst.style.top = `${e.clientY - rect.top}px`;
  shell.appendChild(burst);
  burst.addEventListener('animationend', () => burst.remove());
}

function setupShells(scope) {
  const shells = scope
    ? scope.flatMap(el => [...el.querySelectorAll('.qcard-shell')])
    : [...document.querySelectorAll('.qcard-shell')];
  shells.forEach(shell => {
    const tabs = [...shell.querySelectorAll('.qcard-tabs button')];
    const row = shell.querySelector('.qcard-row');
    const cards = [...shell.querySelectorAll('.qcard')];

    function setActive(idx) {
      tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        cards[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
          setActive(cards.indexOf(entry.target));
        }
      });
    }, { root: row, threshold: 0.5 });

    cards.forEach(c => observer.observe(c));
    setActive(0);
  });
}

function setupSceneControls(scope) {
  const cards = scope
    ? scope.flatMap(el => [...el.querySelectorAll('.qcard[data-kind="solution"]')])
    : [...document.querySelectorAll('.qcard[data-kind="solution"]')];
  cards.forEach(card => {
    const stage = card.querySelector('.sol-stage');
    const svg = card.querySelector('.sol-stage svg');
    const playPause = card.querySelector('.play-pause');
    const prev = card.querySelector('.prev-btn');
    const next = card.querySelector('.next-btn');
    const narrationToggle = card.querySelector('.narration-toggle');
    if (!svg || !playPause) return;

    const sceneEls = [...svg.querySelectorAll('[data-scene]')];
    const numScenes = sceneEls.length
      ? new Set(sceneEls.map(el => el.dataset.scene)).size
      : 0;

    const narrationUrls = stage.dataset.narration ? JSON.parse(stage.dataset.narration) : null;
    let narrationOn = !!narrationUrls;
    let narrationAudio = narrationUrls ? new Audio() : null;

    let current = 0;
    let timer = null;

    function show(idx) {
      if (!numScenes) return;
      current = ((idx % numScenes) + numScenes) % numScenes;
      sceneEls.forEach(el => {
        el.style.display = (el.dataset.scene === String(current)) ? '' : 'none';
      });
      if (narrationOn && narrationUrls && narrationUrls[current]) {
        narrationAudio.pause();
        narrationAudio.src = narrationUrls[current];
        narrationAudio.currentTime = 0;
        narrationAudio.play().catch(() => {});
      }
    }

    if (narrationToggle) {
      narrationToggle.addEventListener('click', () => {
        narrationOn = !narrationOn;
        narrationToggle.textContent = narrationOn ? '🔊' : '🔇';
        narrationToggle.setAttribute('aria-pressed', String(narrationOn));
        if (!narrationOn) narrationAudio.pause();
      });
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => show(current + 1), SCENE_INTERVAL_MS);
      playPause.textContent = '⏸';
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
      playPause.textContent = '▶';
    }

    show(0);
    if (numScenes > 1) startAuto();
    else playPause.textContent = '▶';

    playPause.addEventListener('click', () => {
      if (timer) stopAuto(); else startAuto();
    });

    prev.addEventListener('click', () => { stopAuto(); show(current - 1); });
    next.addEventListener('click', () => { stopAuto(); show(current + 1); });
  });
}

loadFeed();
