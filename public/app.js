const SCENE_INTERVAL_MS = 1400;

const TAG_PALETTE = [
  { c: '#e67e80', bg: 'rgba(230,126,128,0.15)' },
  { c: '#e69875', bg: 'rgba(230,152,117,0.15)' },
  { c: '#dbbc7f', bg: 'rgba(219,188,127,0.15)' },
  { c: '#a7c080', bg: 'rgba(167,192,128,0.15)' },
  { c: '#83c092', bg: 'rgba(131,192,146,0.15)' },
  { c: '#7fbbb3', bg: 'rgba(127,187,179,0.15)' },
  { c: '#d699b6', bg: 'rgba(214,153,182,0.15)' },
];

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function tagColor(tag) {
  return TAG_PALETTE[hashStr(tag) % TAG_PALETTE.length];
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

function topicsHtml(topics) {
  return (topics || []).map(t => {
    const { c, bg } = tagColor(t);
    return `<span class="tag" style="color:${c};background:${bg}">#${escapeHtml(t)}</span>`;
  }).join('');
}

const CATEGORY_LABELS = {
  'dsa-question': 'DSA',
  concept: 'Concept',
  'system-design': 'System Design',
  lld: 'LLD',
  paper: 'Paper',
};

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
          <div class="sol-stage">
            ${card.svg}
            <div class="sol-controls">
              <button class="ctrl-btn prev-btn" aria-label="previous step">⏮</button>
              <button class="ctrl-btn play-pause" aria-label="play or pause">⏸</button>
              <button class="ctrl-btn next-btn" aria-label="next step">⏭</button>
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
    <section class="reel">
      <div class="qcard-shell">
        <div class="qcard-tabs">${tabs}</div>
        <div class="qcard-row">${cards}</div>
      </div>
    </section>
  `;
}

async function loadFeed() {
  const feed = document.getElementById('feed');
  const empty = document.getElementById('empty');
  const res = await fetch('/api/questions');
  const questions = await res.json();

  if (!questions.length) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  feed.innerHTML = questions.map(renderReel).join('');
  setupShells();
  setupSceneControls();
}

function setupShells() {
  document.querySelectorAll('.qcard-shell').forEach(shell => {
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

function setupSceneControls() {
  document.querySelectorAll('.qcard[data-kind="solution"]').forEach(card => {
    const svg = card.querySelector('.sol-stage svg');
    const playPause = card.querySelector('.play-pause');
    const prev = card.querySelector('.prev-btn');
    const next = card.querySelector('.next-btn');
    if (!svg || !playPause) return;

    const sceneEls = [...svg.querySelectorAll('[data-scene]')];
    const numScenes = sceneEls.length
      ? new Set(sceneEls.map(el => el.dataset.scene)).size
      : 0;

    let current = 0;
    let timer = null;

    function show(idx) {
      if (!numScenes) return;
      current = ((idx % numScenes) + numScenes) % numScenes;
      sceneEls.forEach(el => {
        el.style.display = (el.dataset.scene === String(current)) ? '' : 'none';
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
