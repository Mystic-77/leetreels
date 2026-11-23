// Scenes: binary trees, BST, tries, segment tree, red-black, B / B+ trees,
// DFS and BFS (graphs, grids, level order).
const { P } = require('./concept-svgs');
const { W, C, svg, T, R, cap, line, arrow, row } = P;
const K = require('./scene-kit');

// ------------------------------------------------------------- BST basics

const bstInsert = (n, v) => (!n ? { v } : v < n.v ? { ...n, l: bstInsert(n.l, v) } : { ...n, r: bstInsert(n.r, v) });
const SAMPLE = [8, 3, 10, 1, 6, 14, 4, 7, 13].reduce(bstInsert, null);
const LAY = () => K.layoutBinary(SAMPLE, { top: 26, dy: 44 });
const idOf = (lay, n) => lay.find(r => r.n === n).id;

function traversal(kind) {
  const lay = LAY(), out = [], seen = {}, fr = [];
  const names = { pre: 'preorder: root → left → right', in: 'inorder: left → root → right', post: 'postorder: left → right → root' };
  const view = (cur, c) => {
    const fill = {}; Object.keys(seen).forEach(k => { fill[k] = C.doneFill; });
    return K.drawTree(lay, { fill, hl: cur === null ? {} : { [cur]: C.orange }, r: 15 }) + K.chips('visit order', out, 196, { w: 31, gap: 3 }) + cap(c);
  };
  fr.push(view(null, names[kind] + '\nrecursion visits the node at a different moment'));
  const visit = n => { const id = idOf(lay, n); seen[id] = 1; out.push(n.v); fr.push(view(id, `visit ${n.v}`)); };
  (function go(n) {
    if (!n) return;
    if (kind === 'pre') visit(n);
    go(n.l);
    if (kind === 'in') visit(n);
    go(n.r);
    if (kind === 'post') visit(n);
  })(SAMPLE);
  const note = { pre: 'copy a tree / serialize it: the root always comes first', in: 'on a BST, inorder gives the values SORTED', post: 'delete a tree / compute sizes: children before the parent' }[kind];
  fr.push(view(null, `${out.join(' ')}\n${note}`));
  return svg(fr);
}
const treePreorder = () => traversal('pre');
const treeInorder = () => traversal('in');
const treePostorder = () => traversal('post');

function treeHeight() {
  const lay = LAY(), fr = [], extra = {};
  const view = (cur, c) => K.drawTree(lay, { extra, hl: cur === null ? {} : { [cur]: C.orange } }) + cap(c);
  fr.push(view(null, 'height(node) = 1 + max(height(left), height(right))\nan empty subtree has height 0. solve children first'));
  const h = n => {
    if (!n) return 0;
    const hl = h(n.l), hr = h(n.r), v = 1 + Math.max(hl, hr);
    const id = idOf(lay, n);
    extra[id] = v;
    fr.push(view(id, `${n.v}: 1 + max(${hl}, ${hr}) = ${v}`));
    return v;
  };
  const total = h(SAMPLE);
  fr.push(view(null, `height = ${total}. every node visited once → O(n)\nsame postorder shape gives diameter, balance…`));
  return svg(fr);
}

function bstSearch() {
  const lay = LAY(), fr = [];
  const run = (target, intro) => {
    const path = [];
    let n = SAMPLE;
    fr.push(K.drawTree(lay, {}) + cap(intro));
    while (n) {
      const id = idOf(lay, n); path.push(id);
      const hl = {}; path.forEach(p => { hl[p] = C.aqua; }); hl[id] = n.v === target ? C.green : C.orange;
      if (n.v === target) { fr.push(K.drawTree(lay, { hl }) + cap(`${target} = ${n.v} → found!`)); return; }
      fr.push(K.drawTree(lay, { hl }) + cap(`${target} ${target < n.v ? '<' : '>'} ${n.v} → go ${target < n.v ? 'left' : 'right'}`));
      n = target < n.v ? n.l : n.r;
    }
    const hl = {}; path.forEach(p => { hl[p] = C.aqua; });
    fr.push(K.drawTree(lay, { hl }) + cap(`reached an empty spot → ${target} is not in the tree`));
  };
  run(7, 'BST rule: left subtree < node < right subtree\nsearch for 7: discard half the tree at every step');
  run(5, 'now search for 5 (not in the tree)');
  fr.push(K.drawTree(lay, {}) + cap('O(h): O(log n) if balanced, O(n) if it degenerates\ninto a chain (sorted inserts) — hence AVL / red-black'));
  return svg(fr);
}

function bstInsertScene() {
  const lay = LAY(), fr = [];
  const path = [];
  let n = SAMPLE;
  fr.push(K.drawTree(lay, {}) + cap('insert 5: search for where it WOULD be,\nthen attach a new leaf there'));
  while (n) {
    const id = idOf(lay, n); path.push(id);
    const hl = {}; path.forEach(p => { hl[p] = C.aqua; }); hl[id] = C.orange;
    fr.push(K.drawTree(lay, { hl }) + cap(`5 ${5 < n.v ? '<' : '>'} ${n.v} → go ${5 < n.v ? 'left' : 'right'}${(5 < n.v ? n.l : n.r) ? '' : ' → empty spot!'}`));
    n = 5 < n.v ? n.l : n.r;
  }
  const t2 = bstInsert(SAMPLE, 5), lay2 = K.layoutBinary(t2, { top: 26, dy: 44 });
  const nid = lay2.find(r => r.v === 5).id;
  fr.push(K.drawTree(lay2, { hl: { [nid]: C.green } }) + cap('attach 5 as the right child of 4. no rebalancing here:\nexisting nodes never move. O(h)'));
  return svg(fr);
}

function bstDeleteScene() {
  const del = (n, v) => {
    if (!n) return null;
    if (v < n.v) return { ...n, l: del(n.l, v) };
    if (v > n.v) return { ...n, r: del(n.r, v) };
    if (!n.l) return n.r;
    if (!n.r) return n.l;
    let s = n.r; while (s.l) s = s.l;
    return { v: s.v, l: n.l, r: del(n.r, s.v) };
  };
  const lay = LAY(), fr = [];
  const id = v => lay.find(r => r.v === v).id;
  fr.push(K.drawTree(lay, {}) + cap('delete 3 (it has two children). three cases:\nleaf → remove; one child → splice; two children → ?'));
  fr.push(K.drawTree(lay, { hl: { [id(3)]: C.red } }) + cap('target: 3. two children, so we cannot just unlink it'));
  fr.push(K.drawTree(lay, { hl: { [id(3)]: C.red, [id(6)]: C.aqua, [id(4)]: C.green } }) + cap('find the inorder successor: go right once (6),\nthen left as far as possible → 4 (next bigger value)'));
  const copy = JSON.parse(JSON.stringify(SAMPLE)); copy.l.v = 4;
  const lay3 = K.layoutBinary(copy, { top: 26, dy: 44 });
  const old4 = lay3.filter(r => r.v === 4)[1];
  fr.push(K.drawTree(lay3, { hl: { [lay3.find(r => r.v === 4).id]: C.green, [old4.id]: C.red }, dim: { [old4.id]: true } }) + cap('copy 4 into the target node, then delete the original 4\n(a leaf: the easy case)'));
  const t2 = del(SAMPLE, 3), lay2 = K.layoutBinary(t2, { top: 26, dy: 44 });
  fr.push(K.drawTree(lay2, { hl: { [lay2.find(r => r.v === 4).id]: C.green } }) + cap('BST property intact. O(h) time'));
  return svg(fr);
}

// ----------------------------------------------------------------- tries

function trieFull(words) {
  const root = { v: '*', ch: [], end: false };
  words.forEach(w => { let n = root; for (const ch of w) { let c = n.ch.find(x => x.v === ch); if (!c) { c = { v: ch, ch: [], end: false }; n.ch.push(c); } n = c; } n.end = true; });
  const sortRec = n => { n.ch.sort((a, b) => a.v.localeCompare(b.v)); n.ch.forEach(sortRec); };
  sortRec(root);
  return root;
}

function trieKeys(lay) {
  const key = {};
  lay.forEach(r => { key[r.id] = r.parent === null ? '' : key[r.parent] + r.v; });
  return key;
}

function trieInsert() {
  const words = ['cat', 'car', 'dog'];
  const lay = K.layoutNary(trieFull(words), { top: 34, dy: 50 }), key = trieKeys(lay);
  const present = new Set(['']), ends = new Set(), fr = [];
  const view = (hlKeys, c) => {
    const hidden = new Set(lay.filter(r => !present.has(key[r.id])).map(r => r.id));
    const hl = {}; Object.entries(hlKeys).forEach(([k, col]) => { const r = lay.find(x => key[x.id] === k); if (r) hl[r.id] = col; });
    const ring = new Set(lay.filter(r => ends.has(key[r.id])).map(r => r.id));
    return K.drawTree(lay, { hidden, hl, ring, r: 16 }) + cap(c);
  };
  fr.push(view({}, 'trie (prefix tree): one letter per edge, shared\nprefixes share a path. ring = a word ends here'));
  words.forEach(w => {
    for (let i = 1; i <= w.length; i++) {
      const k = w.slice(0, i), existed = present.has(k);
      present.add(k);
      const hl = {}; hl[k] = existed ? C.aqua : C.green;
      if (i === w.length) { ends.add(k); }
      fr.push(view(hl, `insert "${w}": '${w[i - 1]}' ${existed ? 'already exists → follow it' : 'is new → create a node'}${i === w.length ? '\nmark the last node as a word end' : ''}`));
    }
  });
  fr.push(view({}, '"cat" and "car" share the path c → a. insert/search\ncost O(word length), however many words exist'));
  return svg(fr);
}

function trieSearch() {
  const words = ['cat', 'car', 'dog'];
  const lay = K.layoutNary(trieFull(words), { top: 34, dy: 50 }), key = trieKeys(lay);
  const ring = new Set(lay.filter(r => words.includes(key[r.id])).map(r => r.id));
  const fr = [];
  const view = (keys, c, col = C.orange, last = null, lastCol = C.green) => {
    const hl = {};
    keys.forEach(k => { const r = lay.find(x => key[x.id] === k); if (r) hl[r.id] = col; });
    if (last !== null) { const r = lay.find(x => key[x.id] === last); if (r) hl[r.id] = lastCol; }
    return K.drawTree(lay, { hl, ring, r: 16 }) + cap(c);
  };
  fr.push(view([], 'trie holds: cat, car, dog\nsearch walks one letter at a time'));
  fr.push(view(['c'], 'search "car": c ✓'));
  fr.push(view(['c', 'ca'], 'search "car": a ✓'));
  fr.push(view(['c', 'ca'], 'search "car": r ✓ and it is marked as a word end\n→ "car" exists', C.orange, 'car'));
  fr.push(view(['c'], 'startsWith "ca": c ✓, a ✓ → prefix exists\n(no need for a word-end mark)', C.aqua, 'ca'));
  fr.push(view(['c'], 'search "ca": the path exists but "ca" is not marked\nas a word end → False', C.orange, 'ca', C.red));
  fr.push(view(['c'], 'search "cow": c ✓, but "c" has no child \'o\' → False', C.orange, 'c', C.red));
  fr.push(view([], 'autocomplete = walk to the prefix, then list everything below it'));
  return svg(fr);
}

// ---------------------------------------------------------- segment tree

function segBuild(a, lo, hi) {
  const n = { lo, hi };
  if (lo === hi) { n.v = a[lo]; return n; }
  const m = (lo + hi) >> 1;
  n.l = segBuild(a, lo, m); n.r = segBuild(a, m + 1, hi);
  n.v = n.l.v + n.r.v;
  return n;
}

const SEG_A = [2, 5, 1, 4, 9, 3];

function segLayout(root) {
  const lay = K.layoutBinary(root, { top: 22, dy: 38, pad: 20 });
  lay.forEach(r => { r.v = r.n.v; });
  return lay;
}
const segArray = (a, hl = {}, fill = {}) => T(14, 196, 'array', { cls: 'idx', anchor: 'start' }) + row(a, { x: 48, y: 200, w: 40, h: 26, gap: 4, size: 13, idx: false, hl, fill });

function segBuildScene() {
  const root = segBuild(SEG_A, 0, 5), lay = segLayout(root);
  const height = n => (n.l ? 1 + Math.max(height(n.l), height(n.r)) : 0);
  const hts = lay.map(r => height(r.n));
  const fr = [];
  const view = (upto, c) => {
    const hidden = new Set(lay.filter((r, i) => hts[i] > upto).map(r => r.id));
    const hl = {}; lay.forEach((r, i) => { if (hts[i] === upto) hl[r.id] = C.green; });
    return K.drawTree(lay, { hidden, hl, r: 14, size: 12 }) + segArray(SEG_A) + cap(c);
  };
  fr.push(T(W / 2, 100, 'each node stores the SUM of a range of the array', { cls: 'sm' }) + segArray(SEG_A) + cap('segment tree: a binary tree over index ranges.\nleaves = single elements'));
  fr.push(view(0, 'leaves hold the array elements'));
  fr.push(view(1, 'each parent = left sum + right sum  (2+5, 4+9…)'));
  fr.push(view(2, 'keep combining upward'));
  fr.push(view(3, 'root = sum of everything (24). built in O(n),\nstored in about 2n nodes'));
  return svg(fr);
}

function segQueryScene() {
  const root = segBuild(SEG_A, 0, 5), lay = segLayout(root);
  const ql = 1, qr = 4, fr = [], taken = new Set(), skipped = new Set();
  let total = 0;
  const qHl = {}; for (let i = ql; i <= qr; i++) qHl[i] = C.aqua;
  const view = (cur, col, c) => {
    const fill = {}; taken.forEach(id => { fill[id] = C.doneFill; });
    const dim = {}; skipped.forEach(id => { dim[id] = true; });
    const hl = {}; taken.forEach(id => { hl[id] = C.green; }); if (cur !== null) hl[cur] = col;
    return K.drawTree(lay, { hl, fill, dim, r: 14, size: 12 }) + segArray(SEG_A, qHl) + cap(c);
  };
  fr.push(view(null, null, `query sum of arr[${ql}..${qr}] = 5+1+4+9\nsplit the range into a few whole nodes: O(log n)`));
  (function q(n) {
    const id = idOf(lay, n);
    if (n.hi < ql || n.lo > qr) { skipped.add(id); fr.push(view(id, C.red, `[${n.lo},${n.hi}] is outside the query → skip`)); return; }
    if (ql <= n.lo && n.hi <= qr) { taken.add(id); total += n.v; fr.push(view(id, C.green, `[${n.lo},${n.hi}] is fully inside → take its sum ${n.v}\nrunning total = ${total}`)); return; }
    fr.push(view(id, C.orange, `[${n.lo},${n.hi}] partly overlaps → look at both halves`));
    q(n.l); q(n.r);
  })(root);
  fr.push(view(null, null, `answer ${total}. only a handful of nodes touched,\nnot all ${qr - ql + 1} elements → O(log n) per query`));
  return svg(fr);
}

function segUpdateScene() {
  const root = segBuild(SEG_A, 0, 5), lay = segLayout(root);
  const idx = 2, newVal = 6, a = SEG_A.slice();
  const fr = [];
  const path = [];
  (function find(n) { path.push(n); if (n.lo === n.hi) return; find(idx <= n.l.hi ? n.l : n.r); })(root);
  const view = (hlNodes, c, upd = {}) => {
    lay.forEach(r => { r.v = r.n.v; });
    const hl = {}; hlNodes.forEach(n => { hl[idOf(lay, n)] = upd[idOf(lay, n)] || C.orange; });
    return K.drawTree(lay, { hl, r: 14, size: 12 }) + segArray(a, { [idx]: C.orange }) + cap(c);
  };
  fr.push(view([], `update arr[${idx}] from 1 to ${newVal}:\nonly the nodes whose range contains index ${idx} change`));
  fr.push(view(path, `walk down to the leaf: ${path.map(n => `[${n.lo},${n.hi}]`).join(' → ')}`));
  const delta = newVal - a[idx];
  a[idx] = newVal;
  for (let i = path.length - 1; i >= 0; i--) {
    path[i].v += delta;
    fr.push(view(path.slice(i), i === path.length - 1 ? `leaf becomes ${newVal}` : `[${path[i].lo},${path[i].hi}] sum += ${delta} → ${path[i].v}`));
  }
  fr.push(view([], `done: ${path.length} nodes fixed, the rest untouched\nO(log n) update (a plain prefix-sum array would be O(n))`));
  return svg(fr);
}

// -------------------------------------------------------- red-black tree

function rbInsertScene() {
  let root = null;
  const fr = [];
  const snap = (c, hlNode) => {
    const lay = K.layoutBinary(root, { top: 30, dy: 52 });
    const fill = {}, hl = {};
    lay.forEach(rec => {
      const n = rec.n;
      fill[rec.id] = n.c === 'R' ? '#5b3439' : '#1f2528';
      hl[rec.id] = n === hlNode ? C.yellow : (n.c === 'R' ? C.red : '#8a958c');
    });
    fr.push(K.drawTree(lay, { fill, hl, r: 17, size: 15 }) + cap(c));
  };
  const rotL = x => { const y = x.r; x.r = y.l; if (y.l) y.l.p = x; y.p = x.p; if (!x.p) root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; };
  const rotR = x => { const y = x.l; x.l = y.r; if (y.r) y.r.p = x; y.p = x.p; if (!x.p) root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; };
  const fix = z => {
    while (z.p && z.p.c === 'R') {
      const g = z.p.p, left = z.p === g.l, u = left ? g.r : g.l;
      if (u && u.c === 'R') {
        z.p.c = 'B'; u.c = 'B'; g.c = 'R';
        snap('parent AND uncle are red → recolor them black,\npush red up to the grandparent', g);
        z = g;
      } else {
        if (left ? z === z.p.r : z === z.p.l) {
          z = z.p;
          left ? rotL(z) : rotR(z);
          snap(`inner (triangle) case: rotate ${z.v} to straighten\nit into a line`, z);
        }
        const gg = z.p.p;
        z.p.c = 'B'; gg.c = 'R';
        left ? rotR(gg) : rotL(gg);
        snap('line case: rotate the grandparent, parent turns\nblack, old grandparent red', z.p);
      }
    }
    if (root.c === 'R') { root.c = 'B'; snap('the root is always black', root); }
  };
  const insert = v => {
    const z = { v, c: 'R', l: null, r: null, p: null };
    let y = null, x = root;
    while (x) { y = x; x = v < x.v ? x.l : x.r; }
    z.p = y;
    if (!y) root = z; else if (v < y.v) y.l = z; else y.r = z;
    snap(`insert ${v}: new nodes start RED${y && y.c === 'R' ? '\nred under red breaks the rules → fix' : ''}`, z);
    fix(z);
  };
  [10, 20, 30, 15, 12].forEach(insert);
  snap('rules: root black, no red-red, equal blacks on every\npath → height ≤ 2·log₂(n+1), always balanced');
  return svg(fr);
}

function tri(x, y, label) {
  return `<polygon points='${x},${y} ${x - 22},${y + 34} ${x + 22},${y + 34}' fill='${C.cell}' stroke='${C.stroke}' stroke-width='2'/>` + T(x, y + 28, label, { cls: 'sm', size: 14 });
}
function node(x, y, label, col = C.stroke) {
  return `<circle cx='${x}' cy='${y}' r='17' fill='${C.cell}' stroke='${col}' stroke-width='3'/>` + T(x, y + 5.5, label, { cls: 'val', size: 15 });
}
function rotationScene() {
  const before = line(150, 54, 100, 112, C.stroke, 2) + line(150, 54, 210, 112, C.stroke, 2) + line(100, 112, 100, 140, C.stroke, 2) + line(210, 112, 180, 140, C.stroke, 2) + line(210, 112, 250, 140, C.stroke, 2)
    + node(150, 50, 'x', C.orange) + node(210, 110, 'y', C.aqua) + tri(100, 140, 'α') + tri(180, 144, 'β') + tri(252, 144, 'γ');
  const after = line(180, 54, 130, 112, C.stroke, 2) + line(180, 54, 240, 112, C.stroke, 2) + line(130, 112, 90, 140, C.stroke, 2) + line(130, 112, 170, 140, C.stroke, 2) + line(240, 112, 240, 140, C.stroke, 2)
    + node(180, 50, 'y', C.aqua) + node(130, 110, 'x', C.orange) + tri(90, 144, 'α') + tri(172, 144, 'β') + tri(240, 144, 'γ');
  const mid = before.replace(/stroke='#445055' stroke-width='2'/g, "stroke='#445055' stroke-width='2'") + curve2();
  function curve2() { return T(W / 2, 22, 'rotate left at x', { cls: 'lbl', fill: C.yellow }); }
  return svg([
    before + cap('rotation: a local re-shape that keeps the BST order\nα < x < β < y < γ, but moves y above x'),
    mid + cap('left-rotate x: y moves up, x becomes y\'s left child,\nand y\'s old left subtree β is handed to x'),
    after + cap('same inorder order α x β y γ, but the shape changed.\nO(1) work: three pointer updates. (right-rotate = mirror)'),
  ]);
}

// ----------------------------------------------------------------- B-tree

function bDraw(root, hlSet = new Set(), redSet = new Set(), plus = false) {
  if (!root.keys.length) return '';
  const conv = n => ({ v: n.keys, ch: n.ch.map(conv), raw: n });
  const lay = K.layoutNary(conv(root), { top: 40, dy: 70, pad: 54 });
  const bw = k => k.length * 24 + 10;
  let s = '';
  lay.forEach(r => { if (r.parent !== null) { const p = lay[r.parent]; s += line(p.x, p.y + 14, r.x, r.y - 14, '#56636a', 2); } });
  lay.forEach(r => {
    const keys = r.v, w = bw(keys), x = r.x - w / 2, y = r.y - 14;
    const col = redSet.has(r.n.raw) ? C.red : hlSet.has(r.n.raw) ? C.orange : C.stroke;
    s += R(x, y, w, 28, { rx: 6, stroke: col, sw: col === C.stroke ? 2 : 3 });
    keys.forEach((k, i) => { s += T(x + 5 + i * 24 + 12, y + 19, k, { cls: 'val', size: 14 }); if (i > 0) s += line(x + 5 + i * 24, y + 4, x + 5 + i * 24, y + 24, C.stroke, 1.5); });
  });
  void plus;
  return s;
}

function bTreeScene() {
  const MAX = 3;
  let root = { keys: [], ch: [] };
  const fr = [];
  const snap = (c, hl = [], red = []) => fr.push(bDraw(root, new Set(hl), new Set(red)) + cap(c));
  const ins = (node, k) => {
    if (!node.ch.length) { node.keys.push(k); node.keys.sort((a, b) => a - b); }
    else {
      let i = 0; while (i < node.keys.length && k > node.keys[i]) i++;
      const sp = ins(node.ch[i], k);
      if (!sp) return null;
      node.keys.splice(i, 0, sp.mid); node.ch.splice(i + 1, 0, sp.right);
    }
    if (node.keys.length > MAX) {
      snap(`node overflows (more than ${MAX} keys) → split around the median`, [], [node]);
      const m = node.keys.length >> 1, mid = node.keys[m];
      const right = { keys: node.keys.slice(m + 1), ch: node.ch.splice(m + 1) };
      node.keys = node.keys.slice(0, m);
      return { mid, right };
    }
    return null;
  };
  const insert = k => {
    const sp = ins(root, k);
    if (sp) { root = { keys: [sp.mid], ch: [root, sp.right] }; snap(`insert ${k}: split done, median ${sp.mid} moves up`, [root]); }
    else snap(`insert ${k}: fits in its leaf`);
  };
  snap('B-tree (max 3 keys/node): k keys → k+1 children,\nall leaves at the same depth');
  [10, 20, 30, 40, 50, 60, 70, 25, 5].forEach(insert);
  snap('splits push keys up, so the tree grows from the ROOT\n→ always balanced. high fan-out = few disk reads');
  return svg(fr);
}

function bPlusDraw(leaves, seps, o = {}) {
  const { hlLeaf = {}, hlKey = {}, rootHl = false, redLeaf = {} } = o;
  const n = leaves.length, ly = 150, ry = 50;
  const lw = k => k.length * 24 + 10;
  const total = leaves.reduce((s, l) => s + lw(l), 0) + (n - 1) * 26;
  let x = (W - total) / 2;
  const pos = [];
  let s = '';
  leaves.forEach(l => { pos.push(x + lw(l) / 2); x += lw(l) + 26; });
  const rw = lw(seps), rx = W / 2 - rw / 2;
  leaves.forEach((l, i) => { s += line(W / 2, ry + 14, pos[i], ly - 14, '#56636a', 2); });
  s += R(rx, ry - 14, rw, 28, { rx: 6, stroke: rootHl ? C.orange : C.stroke, sw: rootHl ? 3 : 2 });
  seps.forEach((k, i) => { s += T(rx + 5 + i * 24 + 12, ry + 5, k, { cls: 'val', size: 14, fill: hlKey[`s${i}`] ? C.green : null }); });
  leaves.forEach((l, i) => {
    const w = lw(l), lx = pos[i] - w / 2, col = redLeaf[i] ? C.red : hlLeaf[i] || C.stroke;
    s += R(lx, ly - 14, w, 28, { rx: 6, stroke: col, sw: col === C.stroke ? 2 : 3 });
    l.forEach((k, j) => { s += T(lx + 5 + j * 24 + 12, ly + 5, k, { cls: 'val', size: 14, fill: hlKey[`${i}.${j}`] ? C.green : null }); });
    if (i < n - 1) s += arrow(lx + w + 1, ly, pos[i + 1] - lw(leaves[i + 1]) / 2 - 1, ly, C.aqua, 2);
  });
  s += T(14, ly + 38, 'leaf links →', { cls: 'idx', anchor: 'start', fill: C.aqua });
  return s;
}

function bPlusScene() {
  const leaves = [[5, 10, 15], [20, 25], [30, 40, 50]], seps = [20, 30];
  return svg([
    bPlusDraw(leaves, seps) + cap('B+ tree: ALL keys live in the leaves; internal nodes\nonly hold signposts. leaves are linked in order'),
    bPlusDraw(leaves, seps, { rootHl: true }) + cap('search 25: 25 ≥ 20 and < 30 → middle child'),
    bPlusDraw(leaves, seps, { rootHl: true, hlLeaf: { 1: C.orange }, hlKey: { '1.1': 1 } }) + cap('25 found in a leaf. every lookup ends at a leaf\n(same depth) → predictable cost'),
    bPlusDraw(leaves, seps, { hlLeaf: { 0: C.orange }, hlKey: { '0.1': 1, '0.2': 1 } }) + cap('range scan 10..40: descend once to the leaf with 10,\nthen just follow the leaf links…'),
    bPlusDraw(leaves, seps, { hlLeaf: { 0: C.green, 1: C.green, 2: C.green }, hlKey: { '0.1': 1, '0.2': 1, '1.0': 1, '1.1': 1, '2.0': 1, '2.1': 1 } }) + cap('10 15 20 25 30 40 collected; stop at 50 > 40.\nno climbing back: ideal for DB range queries'),
  ]);
}

function bPlusInsertScene() {
  const seps0 = [20, 30];
  return svg([
    bPlusDraw([[5, 10, 15], [20, 25], [30, 40, 50]], seps0) + cap('insert 45 (leaves hold at most 3 keys)\nsearch finds the last leaf [30, 40, 50]'),
    bPlusDraw([[5, 10, 15], [20, 25], [30, 40, 45, 50]], seps0, { redLeaf: { 2: 1 } }) + cap('the leaf overflows with 4 keys → split it in two'),
    bPlusDraw([[5, 10, 15], [20, 25], [30, 40], [45, 50]], [20, 30, 45], { hlLeaf: { 3: C.green }, hlKey: { s2: 1 }, rootHl: true }) + cap('COPY the first key of the new leaf (45) up into the parent.\nit stays in the leaf too (B-tree would move it up)'),
    bPlusDraw([[5, 10, 15], [20, 25], [30, 40], [45, 50]], [20, 30, 45]) + cap('all data still in the leaves, linked in order.\nan overflowing parent would split the same way'),
  ]);
}

// ------------------------------------------------------------ DFS and BFS

const G7N = [{ id: 'A', x: 180, y: 30 }, { id: 'B', x: 90, y: 78 }, { id: 'C', x: 270, y: 78 }, { id: 'D', x: 50, y: 130 }, { id: 'E', x: 130, y: 130 }, { id: 'F', x: 230, y: 130 }, { id: 'G', x: 310, y: 130 }];
const G7E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['C', 'G'], ['E', 'F']].map(([a, b]) => ({ a, b }));
const adj7 = () => { const m = {}; G7N.forEach(n => { m[n.id] = []; }); G7E.forEach(e => { m[e.a].push(e.b); m[e.b].push(e.a); }); Object.values(m).forEach(a => a.sort()); return m; };
const eidx = (a, b) => G7E.findIndex(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));

function dfsGraph() {
  const adj = adj7(), seen = new Set(), order = [], path = [], tree = {}, fr = [];
  const view = (cur, c) => {
    const fill = {}; seen.forEach(n => { fill[n] = C.doneFill; });
    return K.gview(G7N, G7E, { fill, hl: cur ? { [cur]: C.orange } : {}, edgeHl: tree, showW: false })
      + K.chips('recursion stack (current path)', path, 164, {}) + K.chips('visit order', order, 204, {}) + cap(c);
  };
  fr.push(view(null, 'DFS: go as deep as possible, then backtrack\nneighbours are tried in alphabetical order'));
  (function dfs(u, from) {
    seen.add(u); order.push(u); path.push(u);
    if (from) tree[eidx(from, u)] = C.green;
    fr.push(view(u, from ? `visit ${u} (reached from ${from})` : `start at ${u}`));
    for (const v of adj[u]) if (!seen.has(v)) dfs(v, u);
    path.pop();
    if (path.length) fr.push(view(path[path.length - 1], `${u} has no unvisited neighbours → backtrack to ${path[path.length - 1]}`));
  })('A', null);
  fr.push(view(null, `order: ${order.join('→')}\nevery vertex and edge handled once → O(V + E)`));
  return svg(fr);
}

function bfsGraph() {
  const adj = adj7(), dist = { A: 0 }, order = [], queue = ['A'], tree = {}, fr = [];
  const view = (cur, c) => {
    const fill = {}; order.forEach(n => { fill[n] = C.doneFill; });
    const over = {}; Object.entries(dist).forEach(([k, v]) => { over[k] = v; });
    return K.gview(G7N, G7E, { fill, hl: cur ? { [cur]: C.orange } : {}, edgeHl: tree, over, showW: false })
      + K.chips('queue (front → back)', queue, 164, {}) + K.chips('visit order', order, 204, {}) + cap(c);
  };
  fr.push(view(null, 'BFS: explore level by level using a queue\nnumbers above nodes = distance from A'));
  while (queue.length) {
    const u = queue.shift(); order.push(u);
    const added = [];
    for (const v of adj[u]) if (!(v in dist)) { dist[v] = dist[u] + 1; queue.push(v); tree[eidx(u, v)] = C.green; added.push(v); }
    fr.push(view(u, `dequeue ${u}${added.length ? ` → enqueue ${added.join(', ')} (dist ${dist[u] + 1})` : ' → no new neighbours'}`));
  }
  fr.push(view(null, 'BFS reaches every node by the fewest edges, so the\ndistances are shortest paths in an unweighted graph. O(V+E)'));
  return svg(fr);
}

function dfsIslands() {
  const g = [[1, 1, 0, 0, 0], [1, 0, 0, 1, 0], [0, 0, 1, 1, 0], [0, 0, 0, 0, 1], [1, 0, 0, 1, 1]];
  const cols = [C.green, C.aqua, C.orange, C.purple, C.yellow], colors = {};
  const fr = [];
  const view = (hl, c) => {
    const cells = g.map(r => r.map(v => (v ? '1' : '')));
    const fill = {}; g.forEach((r, i) => r.forEach((v, j) => { fill[`${i},${j}`] = colors[`${i},${j}`] ? colors[`${i},${j}`] + '55' : (v ? '#46564a' : C.bg); }));
    return K.grid(cells, { cs: 40, y0: 24, fill, hl, size: 14 }) + cap(c);
  };
  fr.push(view({}, 'count islands: groups of connected 1s (land)\nscan every cell; each unseen land cell starts an island'));
  let count = 0;
  const seen = new Set();
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    if (!g[i][j] || seen.has(`${i},${j}`)) continue;
    const col = cols[count % cols.length]; count++;
    fr.push(view({ [`${i},${j}`]: C.red }, `new land at (${i},${j}) → island #${count}\nflood-fill it with DFS`));
    let size = 0;
    (function go(r, c) {
      if (r < 0 || c < 0 || r > 4 || c > 4 || !g[r][c] || seen.has(`${r},${c}`)) return;
      seen.add(`${r},${c}`); colors[`${r},${c}`] = col; size++;
      go(r + 1, c); go(r - 1, c); go(r, c + 1); go(r, c - 1);
    })(i, j);
    fr.push(view({}, `DFS marked ${size} connected cell${size === 1 ? '' : 's'} as visited`));
  }
  fr.push(view({}, `${count} islands. each cell visited once → O(R × C)\nthe same flood-fill solves paint-bucket…`));
  return svg(fr);
}

function bfsMaze() {
  const maze = ['S.#..', '..#..', '.#..#', '...#.', '#...E'].map(s => s.split(''));
  const dist = Array.from({ length: 5 }, () => Array(5).fill(null));
  const fr = [];
  const view = (front, c) => {
    const cells = maze.map((r, i) => r.map((ch, j) => (ch === '#' ? '#' : dist[i][j] !== null ? dist[i][j] : (ch === 'E' ? 'E' : ''))));
    const fill = {}, hl = {};
    maze.forEach((r, i) => r.forEach((ch, j) => { if (ch === '#') fill[`${i},${j}`] = '#232a2e'; else if (dist[i][j] !== null) fill[`${i},${j}`] = C.doneFill; }));
    front.forEach(([i, j]) => { hl[`${i},${j}`] = C.orange; });
    return K.grid(cells, { cs: 40, y0: 24, fill, hl, size: 15, dim: Object.fromEntries(maze.flatMap((r, i) => r.map((ch, j) => [`${i},${j}`, ch === '#']))) }) + cap(c);
  };
  fr.push(view([], 'shortest path S → E in a maze (# = wall)\nBFS spreads outward one step at a time'));
  dist[0][0] = 0;
  let front = [[0, 0]], d = 0;
  fr.push(view(front, 'distance 0: the start cell'));
  while (front.length) {
    const nxt = [];
    for (const [r, c] of front) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr > 4 || nc > 4 || maze[nr][nc] === '#' || dist[nr][nc] !== null) continue;
      dist[nr][nc] = d + 1; nxt.push([nr, nc]);
    }
    d++;
    if (nxt.length) fr.push(view(nxt, nxt.some(([r, c]) => maze[r][c] === 'E') ? `distance ${d}: reached E!\nshortest path length = ${d}` : `distance ${d}: ${nxt.length} new cell${nxt.length === 1 ? '' : 's'} (the frontier)`));
    if (nxt.some(([r, c]) => maze[r][c] === 'E')) break;
    front = nxt;
  }
  fr.push(view([], 'the first time BFS touches E is the shortest route\nO(rows × cols); weighted edges need Dijkstra instead'));
  return svg(fr);
}

function bfsLevelOrder() {
  const lay = LAY(), fr = [];
  const levels = [[SAMPLE]];
  while (true) { const nx = levels[levels.length - 1].flatMap(n => [n.l, n.r].filter(Boolean)); if (!nx.length) break; levels.push(nx); }
  const outLines = k => levels.slice(0, k).map((lv, i) => T(14, 192 + i * 13, `level ${i}: [${lv.map(n => n.v).join(', ')}]`, { cls: 'sm', anchor: 'start', size: 11 })).join('');
  fr.push(K.drawTree(lay, {}) + cap('level-order traversal: BFS on a tree\nprocess the queue one whole level at a time'));
  levels.forEach((lv, k) => {
    const hl = {}; lv.forEach(n => { hl[idOf(lay, n)] = C.orange; });
    const fill = {}; levels.slice(0, k).forEach(l => l.forEach(n => { fill[idOf(lay, n)] = C.doneFill; }));
    fr.push(K.drawTree(lay, { hl, fill }) + outLines(k + 1) + cap(`level ${k}: take the ${lv.length} node${lv.length === 1 ? '' : 's'} now in the queue,\nenqueue their children for the next level`));
  });
  fr.push(K.drawTree(lay, {}) + outLines(levels.length) + cap('result grouped by depth. O(n) time, O(width) queue\nused for right-side view, zig-zag order, min depth…'));
  return svg(fr);
}

module.exports = {
  treePreorder, treeInorder, treePostorder, treeHeight, bstSearch, bstInsertScene, bstDeleteScene,
  trieInsert, trieSearch, segBuildScene, segQueryScene, segUpdateScene,
  rbInsertScene, rotationScene, bTreeScene, bPlusScene, bPlusInsertScene,
  dfsGraph, bfsGraph, dfsIslands, bfsMaze, bfsLevelOrder,
};
