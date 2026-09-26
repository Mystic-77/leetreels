const form = document.getElementById('reel-form');
const msg = document.getElementById('form-msg');
const list = document.getElementById('reel-list');
const examplesList = document.getElementById('examples-list');
const solutionsList = document.getElementById('solutions-list');
const exampleTpl = document.getElementById('example-template');
const solutionTpl = document.getElementById('solution-template');
const categorySelect = document.getElementById('category-select');
const difficultyField = document.getElementById('difficulty-field');
const dsaFields = document.getElementById('dsa-fields');
const overviewFields = document.getElementById('overview-fields');

function syncCategoryFields() {
  const isDsa = categorySelect.value === 'dsa-question';
  difficultyField.hidden = !isDsa;
  dsaFields.hidden = !isDsa;
  overviewFields.hidden = isDsa;
}
categorySelect.addEventListener('change', syncCategoryFields);
syncCategoryFields();

function addExample() {
  const node = exampleTpl.content.cloneNode(true);
  node.querySelector('.remove-btn').addEventListener('click', (e) => {
    e.target.closest('.example-row').remove();
  });
  examplesList.appendChild(node);
}

function addSolution() {
  const node = solutionTpl.content.cloneNode(true);
  node.querySelector('.remove-btn').addEventListener('click', (e) => {
    e.target.closest('.solution-block').remove();
  });
  solutionsList.appendChild(node);
}

document.getElementById('add-example').addEventListener('click', addExample);
document.getElementById('add-solution').addEventListener('click', addSolution);
addExample();
addSolution();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = 'form-msg';

  const category = form.category.value;
  const isDsa = category === 'dsa-question';

  const solutionCards = [...solutionsList.querySelectorAll('.solution-block')].map(block => ({
    kind: 'solution',
    title: block.querySelector('.sol-title').value.trim(),
    explanation: block.querySelector('.sol-explanation').value.trim(),
    pseudocode: block.querySelector('.sol-pseudocode').value.trim(),
    svg: block.querySelector('.sol-svg').value.trim(),
  })).filter(s => s.title || s.explanation || s.pseudocode || s.svg);

  let firstCard;
  if (isDsa) {
    const examples = [...examplesList.querySelectorAll('.example-row')].map(row => ({
      input: row.querySelector('.ex-input').value.trim(),
      output: row.querySelector('.ex-output').value.trim(),
      explanation: row.querySelector('.ex-explanation').value.trim(),
    })).filter(ex => ex.input || ex.output);

    const constraints = form.constraints.value.split('\n').map(s => s.trim()).filter(Boolean);

    firstCard = {
      kind: 'question',
      description: form.description.value.trim(),
      examples,
      constraints,
      quickApproach: form.quickApproach.value.trim(),
    };
  } else {
    const keyPoints = form.keyPoints.value.split('\n').map(s => s.trim()).filter(Boolean);

    firstCard = {
      kind: 'overview',
      description: form.ovDescription.value.trim(),
      keyPoints,
      takeaway: form.takeaway.value.trim(),
    };
  }

  const body = {
    title: form.title.value.trim(),
    category,
    difficulty: isDsa ? form.difficulty.value : undefined,
    topics: form.topics.value.split(',').map(t => t.trim()).filter(Boolean),
    cards: [firstCard, ...solutionCards],
  };

  const res = await fetch('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (res.ok) {
    msg.textContent = 'posted!';
    msg.classList.add('ok');
    form.reset();
    syncCategoryFields();
    examplesList.innerHTML = '';
    solutionsList.innerHTML = '';
    addExample();
    addSolution();
    loadList();
  } else {
    const err = await res.json().catch(() => ({}));
    msg.textContent = err.error || 'something went wrong';
    msg.classList.add('err');
  }
});

async function loadList() {
  const res = await fetch('/api/questions');
  const items = await res.json();
  list.innerHTML = items.map(q => `
    <li>
      <span>${escapeHtml(q.title)} · ${q.difficulty || q.category} · ${q.cards.length} card${q.cards.length === 1 ? '' : 's'}</span>
      <button data-id="${q.id}">delete</button>
    </li>
  `).join('');
}

list.addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  await fetch(`/api/questions/${id}`, { method: 'DELETE' });
  loadList();
});

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadList();
