const form = document.getElementById('reel-form');
const msg = document.getElementById('form-msg');
const list = document.getElementById('reel-list');
const examplesList = document.getElementById('examples-list');
const solutionsList = document.getElementById('solutions-list');
const exampleTpl = document.getElementById('example-template');
const solutionTpl = document.getElementById('solution-template');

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

  const examples = [...examplesList.querySelectorAll('.example-row')].map(row => ({
    input: row.querySelector('.ex-input').value.trim(),
    output: row.querySelector('.ex-output').value.trim(),
    explanation: row.querySelector('.ex-explanation').value.trim(),
  })).filter(ex => ex.input || ex.output);

  const constraints = form.constraints.value.split('\n').map(s => s.trim()).filter(Boolean);

  const solutionCards = [...solutionsList.querySelectorAll('.solution-block')].map(block => ({
    kind: 'solution',
    title: block.querySelector('.sol-title').value.trim(),
    explanation: block.querySelector('.sol-explanation').value.trim(),
    pseudocode: block.querySelector('.sol-pseudocode').value.trim(),
    svg: block.querySelector('.sol-svg').value.trim(),
  })).filter(s => s.title || s.explanation || s.pseudocode || s.svg);

  const body = {
    title: form.title.value.trim(),
    difficulty: form.difficulty.value,
    topics: form.topics.value.split(',').map(t => t.trim()).filter(Boolean),
    cards: [
      {
        kind: 'question',
        description: form.description.value.trim(),
        examples,
        constraints,
        quickApproach: form.quickApproach.value.trim(),
      },
      ...solutionCards,
    ],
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
  const questions = await res.json();
  list.innerHTML = questions.map(q => `
    <li>
      <span>${escapeHtml(q.title)} · ${q.difficulty} · ${q.cards.length} card${q.cards.length === 1 ? '' : 's'}</span>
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
