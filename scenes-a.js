// Scenes: recursion, backtracking, divide & conquer, array patterns, DP.
// Every frame is produced by simulating the algorithm.
const { P } = require('./concept-svgs');
const { W, C, svg, T, R, cap, line, curve, tag, row, rowX, stackView } = P;
const K = require('./scene-kit');

// ------------------------------------------------------------- recursion

function recFactorial() {
  const n = 4, S = [], fr = [];
  const view = (hl, c) => stackView(S, { hl, bottom: 226, sh: 36, slots: 5, sw: 150, topLabel: false }) + cap(c);
  fr.push(view({}, 'recursion: a function calls itself on a smaller\nproblem. every pending call waits on the stack'));
  for (let k = n; k >= 1; k--) {
    S.push(`fact(${k})`);
    fr.push(view({ [S.length - 1]: k === 1 ? C.green : C.orange }, k === 1 ? 'fact(1) is the BASE CASE: returns 1, no more calls' : `fact(${k}) needs fact(${k - 1}) first → new frame`));
  }
  let val = 1;
  for (let k = 1; k <= n; k++) {
    if (k > 1) val *= k;
    S[S.length - 1] = `fact(${k}) = ${val}`;
    fr.push(view({ [S.length - 1]: C.red }, k === 1 ? 'return 1 → pop the frame' : `${k} × fact(${k - 1}) = ${val} → return and pop`));
    S.pop();
  }
  fr.push(view({}, 'answer 24. depth n → O(n) stack space\nno base case = endless calls = stack overflow'));
  return svg(fr);
}

function fibNode(n) { return { v: 'f' + n, l: n > 1 ? fibNode(n - 1) : null, r: n > 1 ? fibNode(n - 2) : null }; }

function recFibTree() {
  const nodes = K.layoutBinary(fibNode(4), { top: 34, dy: 46 });
  const fr = [];
  for (let k = 0; k < nodes.length; k++) {
    const hidden = new Set(nodes.filter(n => n.id > k).map(n => n.id));
    fr.push(K.drawTree(nodes, { hidden, hl: { [k]: C.orange }, size: 13 }) + cap(k === 0 ? 'fib(n) = fib(n-1) + fib(n-2). trace the calls\nfor fib(4) in the order they happen' : `call ${nodes[k].v}${nodes[k].v === 'f1' || nodes[k].v === 'f0' ? ' → base case, returns immediately' : ' → splits into two more calls'}`));
  }
  const dup = {}; nodes.forEach(n => { if (n.v === 'f2') dup[n.id] = C.red; else if (n.v === 'f1') dup[n.id] = C.yellow; });
  fr.push(K.drawTree(nodes, { hl: dup, size: 13 }) + cap('fib(2) is solved twice, fib(1) three times!\nnaive recursion is O(2ⁿ) — memoization fixes this'));
  return svg(fr);
}

function btSubsets() {
  const nums = [1, 2, 3], res = [], path = [], fr = [];
  const fmt = a => '[' + a.join(',') + ']';
  const view = c => {
    const fill = {};
    nums.forEach((v, i) => { if (path.includes(v)) fill[i] = C.doneFill; });
    let s = T(14, 24, 'nums', { cls: 'idx', anchor: 'start' }) + row(nums, { x: 14, y: 30, w: 36, h: 32, gap: 4, size: 15, idx: false, fill });
    s += T(14, 88, 'path (current choices)', { cls: 'idx', anchor: 'start' }) + row(path.length ? path : [null], { x: 14, y: 94, w: 36, h: 32, gap: 4, size: 15, idx: false });
    s += T(14, 152, 'saved subsets', { cls: 'idx', anchor: 'start' });
    res.forEach((r, i) => {
      const x = 14 + (i % 4) * 86, y = 158 + Math.floor(i / 4) * 34;
      s += R(x, y, 80, 28, { rx: 6, stroke: i === res.length - 1 ? C.green : C.stroke, sw: i === res.length - 1 ? 3 : 2 }) + T(x + 40, y + 19, fmt(r), { cls: 'val', size: 12 });
    });
    return s + cap(c);
  };
  fr.push(view('backtracking = try a choice, recurse, then UNDO it\ngoal: list every subset of [1, 2, 3]'));
  (function go(start) {
    res.push([...path]);
    fr.push(view(`${fmt(path)} is a valid subset → save a copy`));
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      go(i + 1);
      const u = path.pop();
      fr.push(view(`undo ${u} (backtrack) → path is ${fmt(path)}`));
    }
  })(0);
  fr.push(view('2ⁿ = 8 subsets found. choose → explore → un-choose\nis the template for permutations, combos, sudoku…'));
  return svg(fr);
}

function btQueens() {
  const N = 4, cols = [], fr = [];
  const view = (c, redRow = null) => {
    const cells = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, cc) => (cols[r] === cc ? 'Q' : '')));
    const fill = {}, hl = {};
    for (let r = 0; r < N; r++) for (let cc = 0; cc < N; cc++) fill[`${r},${cc}`] = (r + cc) % 2 ? C.ghost : C.cell;
    cols.forEach((cc, r) => { hl[`${r},${cc}`] = C.green; });
    if (redRow !== null) for (let cc = 0; cc < N; cc++) hl[`${redRow},${cc}`] = C.red;
    return K.grid(cells, { cs: 46, y0: 22, size: 22, fill, hl }) + cap(c);
  };
  const safe = (r, c) => cols.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr);
  fr.push(view('place 4 queens so none attack each other\nrow by row: place, recurse, undo on dead ends'));
  (function solve(r) {
    if (r === N) { fr.push(view('all 4 queens placed safely → solution found!')); return true; }
    const ok = [...Array(N).keys()].filter(c => safe(r, c));
    if (!ok.length) { fr.push(view(`row ${r}: every square is attacked → dead end\nbacktrack: undo the previous queen`, r)); return false; }
    for (const c of ok) {
      cols.push(c);
      fr.push(view(`row ${r}: column ${c} is safe → place a queen`));
      if (solve(r + 1)) return true;
      cols.pop();
    }
    return false;
  })(0);
  return svg(fr);
}

// ------------------------------------------------------ divide & conquer

function dcMax() {
  const a = [3, 8, 2, 9, 4, 7, 1, 6];
  const level = (k, results) => {
    const n = 2 ** k, len = a.length / n, w = 336 / n, y = 22 + k * 52;
    let s = '';
    for (let j = 0; j < n; j++) {
      const seg = a.slice(j * len, (j + 1) * len), x = 12 + j * w + 3;
      s += R(x, y, w - 6, 34, { rx: 8 }) + T(x + (w - 6) / 2, y + 22, seg.join(' '), { cls: 'sm', size: k === 3 ? 15 : 12 });
      if (results) s += T(x + (w - 6) / 2, y + 47, `max ${Math.max(...seg)}`, { cls: 'lbl', fill: C.green });
    }
    return s;
  };
  const frame = (shown, resFrom, c) => {
    let s = '';
    for (let k = 0; k <= shown; k++) s += level(k, k >= resFrom && k < 3);
    return s + cap(c);
  };
  return svg([
    frame(0, 9, 'find the max by divide & conquer\nDIVIDE: split the array in half'),
    frame(1, 9, 'keep splitting each half…'),
    frame(2, 9, '…and again'),
    frame(3, 9, 'single elements are the BASE CASE: max is itself'),
    frame(3, 2, 'COMBINE: max of each pair of answers'),
    frame(3, 1, 'combine again: max of two halves'),
    frame(3, 0, 'answer = 9. T(n) = 2T(n/2) + O(1) → O(n) overall\nthe same split/solve/combine shape powers merge sort'),
  ]);
}

function dcPower() {
  const calls = [10, 5, 2, 1, 0], fr = [];
  const res = [1024, 32, 4, 2, 1];
  const how = ['pow(2,5)²', '2·pow(2,2)²', 'pow(2,1)²', '2·pow(2,0)²', 'base case'];
  const view = (shown, done, c) => {
    let s = T(40, 20, 'call', { cls: 'idx', anchor: 'start' }) + T(214, 20, 'result', { cls: 'idx', anchor: 'start' });
    for (let i = 0; i < shown; i++) {
      const y = 28 + i * 38, isDone = i >= calls.length - done;
      s += R(40 + i * 6, y, 150 - i * 6, 30, { stroke: isDone ? C.green : C.orange, sw: 3 }) + T(40 + i * 6 + (150 - i * 6) / 2, y + 20, `pow(2,${calls[i]})`, { cls: 'sm', size: 13 });
      if (isDone) s += T(214, y + 20, `= ${how[i]} = ${res[i]}`, { cls: 'sm', anchor: 'start', size: 12, fill: C.green });
    }
    return s + cap(c);
  };
  for (let i = 1; i <= 5; i++) fr.push(view(i, 0, i === 1 ? '2^10: halve the exponent each call\neven n → pow(x,n/2)²,  odd n → x·pow(x,n//2)²' : `n=${calls[i - 1]} → ${calls[i - 1] === 0 ? 'base case: x⁰ = 1' : 'recurse on n//2'}`));
  for (let d = 1; d <= 5; d++) fr.push(view(5, d, `back up: pow(2,${calls[5 - d]}) = ${res[5 - d]}`));
  fr.push(view(5, 5, 'only 5 calls for exponent 10 → O(log n)\nvs 10 multiplications for the naive loop'));
  return svg(fr);
}

// --------------------------------------------------------- array patterns

function twoPointersSum() {
  const a = [1, 2, 4, 6, 8, 11, 15], target = 10, fr = [];
  const o = { y: 90, w: 42, h: 44, gap: 4, size: 16 };
  const view = (l, r, hl, top, c) => row(a, { ...o, hl }) + tag(rowX(l, 7, 42, 4) + 21, 90, 'L', C.aqua) + tag(rowX(r, 7, 42, 4) + 21, 90 + 44 + 18, 'R', C.orange, 'up')
    + T(W / 2, 44, top, { cls: 'sm', size: 14 }) + cap(c);
  fr.push(view(0, 6, {}, `target = ${target}`, 'sorted array: one pointer at each end\nsum too big → move R left; too small → move L right'));
  let l = 0, r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    if (s === target) { fr.push(view(l, r, { [l]: C.green, [r]: C.green }, `${a[l]} + ${a[r]} = ${s}`, `${a[l]} + ${a[r]} = ${target} ✓ found the pair\none pass, O(n) time, O(1) space`)); break; }
    if (s > target) { fr.push(view(l, r, { [l]: C.aqua, [r]: C.red }, `${a[l]} + ${a[r]} = ${s}`, `${s} > ${target}: too big → the right value is too large, R--`)); r--; }
    else { fr.push(view(l, r, { [l]: C.red, [r]: C.orange }, `${a[l]} + ${a[r]} = ${s}`, `${s} < ${target}: too small → the left value is too small, L++`)); l++; }
  }
  return svg(fr);
}

function fastSlow() {
  const a = [1, 1, 2, 2, 2, 3], fr = [];
  const o = { y: 90, w: 44, h: 44, gap: 6, size: 18 };
  const view = (slow, fast, c) => {
    const fill = {}; for (let i = 0; i <= slow; i++) fill[i] = C.doneFill;
    return row(a, { ...o, fill, hl: { [fast]: C.orange } }) + tag(rowX(slow, 6) + 22, 90, 'slow', C.green) + (fast !== slow ? tag(rowX(fast, 6) + 22, 90 + 44 + 18, 'fast', C.orange, 'up') : '') + cap(c);
  };
  let slow = 0;
  fr.push(view(0, 0, 'remove duplicates in place: slow marks the end of\nthe unique prefix, fast scans ahead'));
  for (let fast = 1; fast < a.length; fast++) {
    if (a[fast] !== a[slow]) { slow++; a[slow] = a[fast]; fr.push(view(slow, fast, `${a[fast]} is new → slow++, copy it to a[${slow}]`)); }
    else fr.push(view(slow, fast, `${a[fast]} equals a[slow] → skip`));
  }
  fr.push(view(slow, slow, `unique prefix = first ${slow + 1} elements: [1, 2, 3]\none pass, O(n) time, O(1) space`));
  return svg(fr);
}

function slidingFixed() {
  const a = [2, 1, 5, 1, 3, 2], k = 3, fr = [];
  const o = { y: 80, w: 46, h: 44, gap: 6, size: 18 };
  const win = (i, col) => R(rowX(i, 6, 46, 6) - 4, 74, k * 46 + (k - 1) * 6 + 8, 56, { fill: 'none', stroke: col, sw: 3, rx: 12 });
  const view = (i, sum, best, bi, c, col = C.aqua) => row(a, o) + win(i, col) + T(W / 2, 44, `window sum = ${sum}    best = ${best}`, { cls: 'sm', size: 14 }) + cap(c);
  let sum = a.slice(0, k).reduce((x, y) => x + y, 0), best = sum, bi = 0;
  fr.push(view(0, sum, best, bi, `max sum of any ${k} consecutive numbers\nstart with the first window: ${a.slice(0, k).join('+')} = ${sum}`));
  for (let i = 1; i + k <= a.length; i++) {
    const add = a[i + k - 1], rem = a[i - 1];
    sum += add - rem;
    if (sum > best) { best = sum; bi = i; }
    fr.push(view(i, sum, best, bi, `slide: add ${add}, drop ${rem} → ${sum}\n(O(1) update, no re-adding the window)`));
  }
  fr.push(row(a, o) + win(bi, C.green) + T(W / 2, 44, `best = ${best}`, { cls: 'sm', size: 14 }) + cap(`best window is [${a.slice(bi, bi + k).join(', ')}] = ${best}\nO(n) instead of O(n·k)`));
  return svg(fr);
}

function slidingVariable() {
  const s = 'abcabcb', fr = [];
  const w = 40, gap = 4, y = 70;
  const view = (l, r, set, best, rHl, c) => {
    let out = row(s.split(''), { y, w, h: 40, gap, size: 18, hl: rHl });
    if (r >= l) out += R(rowX(l, 7, w, gap) - 4, y - 5, (r - l + 1) * w + (r - l) * gap + 8, 50, { fill: 'none', stroke: C.aqua, sw: 3, rx: 11 });
    out += T(W / 2, 40, `longest so far = ${best}`, { cls: 'sm', size: 14 });
    out += K.chips('chars in window', [...set], 150, { w: 34 });
    return out + cap(c);
  };
  let l = 0, best = 0;
  const set = new Set();
  fr.push(view(0, -1, set, 0, {}, 'longest substring with no repeated character\nwindow [L..R] grows right, shrinks left on a repeat'));
  for (let r = 0; r < s.length; r++) {
    while (set.has(s[r])) {
      fr.push(view(l, r - 1, set, best, { [r]: C.red }, `'${s[r]}' is already in the window → drop '${s[l]}' from the left`));
      set.delete(s[l]); l++;
    }
    set.add(s[r]);
    best = Math.max(best, r - l + 1);
    fr.push(view(l, r, set, best, { [r]: C.green }, `add '${s[r]}' → window "${s.slice(l, r + 1)}" (length ${r - l + 1})`));
  }
  fr.push(view(l, s.length - 1, set, best, {}, `answer ${best} ("abc"). L and R only move forward\n→ each char enters and leaves once: O(n)`));
  return svg(fr);
}

function prefixSum() {
  const a = [3, 1, 4, 1, 5, 9], p = [0], fr = [];
  const ao = { x: 62, y: 44, w: 44, h: 38, gap: 4, size: 16 };
  const po = { x: 14, y: 124, w: 44, h: 38, gap: 4, size: 16 };
  const view = (done, hlA, hlP, c, fillA = {}) => {
    const vals = Array.from({ length: 7 }, (_, i) => (i <= done ? p[i] : null));
    return T(62, 38, 'arr', { cls: 'idx', anchor: 'start' }) + row(a, { ...ao, hl: hlA, fill: fillA })
      + T(14, 118, 'prefix: p[i] = sum of the first i numbers', { cls: 'idx', anchor: 'start' }) + row(vals, { ...po, hl: hlP }) + cap(c);
  };
  for (let i = 0; i < a.length; i++) p.push(p[i] + a[i]);
  let out = [view(0, {}, {}, 'prefix sums turn range sums into subtraction\np[0] = 0, then p[i+1] = p[i] + arr[i]')];
  for (let i = 0; i < a.length; i++) out.push(view(i + 1, { [i]: C.orange }, { [i + 1]: C.green }, `p[${i + 1}] = p[${i}] + arr[${i}] = ${p[i]} + ${a[i]} = ${p[i + 1]}`));
  out.push(view(6, {}, { 5: C.green, 2: C.red }, 'sum of arr[2..4] = p[5] − p[2] = 14 − 4 = 10', { 2: C.doneFill, 3: C.doneFill, 4: C.doneFill }));
  out.push(view(6, {}, {}, 'check: 4 + 1 + 5 = 10 ✓\nO(n) to build, then every range sum is O(1)', { 2: C.doneFill, 3: C.doneFill, 4: C.doneFill }));
  return svg(out);
}

function kadane() {
  const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4], fr = [];
  const o = { x: 15, y: 60, w: 34, h: 40, gap: 3, size: 15 };
  let cur = 0, best = -Infinity, s = 0, bl = 0, br = 0;
  const view = (i, c) => {
    const fill = {}, hl = {};
    for (let k = bl; k <= br && best > -Infinity; k++) fill[k] = C.doneFill;
    if (i !== null) { for (let k = s; k <= i; k++) hl[k] = C.orange; }
    return row(a, { ...o, fill, hl }) + T(W / 2, 40, i === null ? 'max sum of a contiguous subarray' : `cur = ${cur}    best = ${best}`, { cls: 'sm', size: 14 }) + cap(c);
  };
  fr.push(view(null, 'Kadane: at each element either extend the running\nsubarray or start fresh — whichever is bigger'));
  a.forEach((x, i) => {
    let note;
    if (i === 0 || cur < 0) { s = i; cur = x; note = i === 0 ? `start with ${x}` : `running sum was negative → restart at ${x}`; }
    else { note = `extend: ${cur} + ${x} = ${cur + x}`; cur += x; }
    if (cur > best) { best = cur; bl = s; br = i; note += '  (new best)'; }
    fr.push(view(i, note));
  });
  fr.push(view(null, `answer ${best}: subarray [${a.slice(bl, br + 1).join(', ')}]\none pass, O(n) time, O(1) space`));
  return svg(fr);
}

// ------------------------------------------------------------------- DP

function memoTree(n, memo, ev) {
  if (memo.has(n)) { const node = { v: 'f' + n, hit: true }; ev.push(node); return node; }
  const node = { v: 'f' + n }; ev.push(node);
  if (n <= 1) { memo.set(n, n); return node; }
  node.l = memoTree(n - 1, memo, ev);
  node.r = memoTree(n - 2, memo, ev);
  memo.set(n, memo.get(n - 1) + memo.get(n - 2));
  return node;
}

function dpMemo() {
  const memo = new Map(), ev = [];
  const root = memoTree(5, new Map(), []);
  void root;
  // re-run to record the memo state after each call (calls are in preorder)
  const m2 = new Map(), snaps = [], calls = [];
  const tree = (function go(n) {
    const hit = m2.has(n);
    const node = { v: 'f' + n, hit };
    calls.push(node);
    snaps.push(new Map(m2));
    if (hit) return node;
    if (n <= 1) { m2.set(n, n); return node; }
    node.l = go(n - 1); node.r = go(n - 2);
    m2.set(n, m2.get(n - 1) + m2.get(n - 2));
    return node;
  })(5);
  void memo; void ev;
  const nodes = K.layoutBinary(tree, { top: 20, dy: 33 });
  const fr = [];
  const memoRow = (mm, hlN) => {
    const vals = [0, 1, 2, 3, 4, 5].map(i => (mm.has(i) ? mm.get(i) : null));
    return T(14, 188, 'memo[n]', { cls: 'idx', anchor: 'start' }) + row(vals, { x: 14, y: 194, w: 40, h: 30, gap: 4, size: 14, idx: false, hl: hlN !== undefined ? { [hlN]: C.aqua } : {} });
  };
  nodes.forEach((nd, k) => {
    const hidden = new Set(nodes.filter(x => x.id > k).map(x => x.id));
    const hit = nd.n.hit;
    const num = +nd.v.slice(1);
    fr.push(K.drawTree(nodes, { hidden, hl: { [k]: hit ? C.aqua : C.orange }, fill: hit ? { [k]: C.doneFill } : {}, size: 12, dim: hit ? { [k]: true } : {} })
      + memoRow(snaps[k], hit ? num : undefined)
      + cap(k === 0 ? 'memoization: cache each answer the first time\nso every subproblem is solved only once' : hit ? `${nd.v} is already in memo → return it, no recursion` : `compute ${nd.v}${num <= 1 ? ' (base case)' : ''}`));
  });
  fr.push(K.drawTree(nodes, { size: 12 }) + memoRow(m2) + cap('9 calls instead of 15 for fib(5); in general O(n)\ntop-down DP = plain recursion + a cache'));
  return svg(fr);
}

function dpStairs() {
  const n = 6, dp = [1, 1], fr = [];
  for (let i = 2; i <= n; i++) dp.push(dp[i - 1] + dp[i - 2]);
  const o = { y: 120, w: 44, h: 44, gap: 4, size: 17 };
  const cx = i => rowX(i, n + 1, 44, 4) + 22;
  const view = (upto, cur, c) => {
    const vals = dp.map((v, i) => (i <= upto ? v : null));
    let s = row(vals, { ...o, hl: cur !== null ? { [cur]: C.green, [cur - 1]: C.aqua, [cur - 2]: C.aqua } : {} });
    if (cur !== null && cur >= 2) s += curve(cx(cur - 1), 118, (cx(cur - 1) + cx(cur)) / 2, 80, cx(cur), 117, C.aqua, 2) + curve(cx(cur - 2), 118, (cx(cur - 2) + cx(cur)) / 2, 62, cx(cur) - 4, 117, C.aqua, 2);
    return s + T(W / 2, 30, 'dp[i] = ways to reach step i (1 or 2 steps at a time)', { cls: 'sm', size: 12 }) + cap(c);
  };
  fr.push(view(1, null, 'tabulation: fill a table bottom-up, no recursion\nbase cases: dp[0] = 1, dp[1] = 1'));
  for (let i = 2; i <= n; i++) fr.push(view(i, i, `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}\n(arrive from step ${i - 1} or from step ${i - 2})`));
  fr.push(view(n, null, `answer dp[${n}] = ${dp[n]}. O(n) time\nonly the last two cells matter → O(1) space possible`));
  return svg(fr);
}

function dpRob() {
  const a = [2, 7, 9, 3, 1], dp = [], fr = [];
  const ao = { y: 50, w: 50, h: 40, gap: 6, size: 17 }, dpo = { y: 140, w: 50, h: 40, gap: 6, size: 17 };
  const view = (upto, hlA, hlD, c) => T(14, 44, 'money in each house', { cls: 'idx', anchor: 'start' }) + row(a, { ...ao, hl: hlA })
    + T(14, 134, 'dp[i] = best loot using houses 0..i', { cls: 'idx', anchor: 'start' }) + row(a.map((_, i) => (i <= upto ? dp[i] : null)), { ...dpo, hl: hlD }) + cap(c);
  dp[0] = a[0]; dp[1] = Math.max(a[0], a[1]);
  for (let i = 2; i < a.length; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + a[i]);
  fr.push(view(-1, {}, {}, 'rob houses, but never two adjacent ones\ndp[i] = max(skip i: dp[i-1], rob i: dp[i-2] + a[i])'));
  fr.push(view(0, { 0: C.green }, { 0: C.green }, 'dp[0] = 2: just take the first house'));
  fr.push(view(1, { 1: C.green }, { 1: C.green }, 'dp[1] = max(2, 7) = 7: only one of the first two'));
  for (let i = 2; i < a.length; i++) {
    const skip = dp[i - 1], rob = dp[i - 2] + a[i];
    const robbed = rob > skip;
    fr.push(view(i, robbed ? { [i]: C.green } : {}, robbed ? { [i]: C.green, [i - 2]: C.aqua } : { [i]: C.green, [i - 1]: C.aqua },
      `dp[${i}] = max(skip: ${skip}, rob: ${dp[i - 2]}+${a[i]} = ${rob}) = ${dp[i]}\n${robbed ? 'robbing house ' + i + ' wins' : 'skipping house ' + i + ' wins'}`));
  }
  fr.push(view(4, {}, { 4: C.green }, 'answer 12 (houses 2, 9, 1). O(n) time\nthe same take-it-or-leave-it shape recurs everywhere'));
  return svg(fr);
}

function dpCoin() {
  const coins = [1, 3, 4], amt = 6, dp = [0], fr = [];
  const o = { y: 100, w: 42, h: 42, gap: 4, size: 16 };
  const view = (upto, hl, c) => T(W / 2, 40, `coins = [${coins.join(', ')}]   amount = ${amt}`, { cls: 'sm', size: 14 })
    + T(14, 94, 'dp[i] = fewest coins to make amount i', { cls: 'idx', anchor: 'start' })
    + row(Array.from({ length: amt + 1 }, (_, i) => (i <= upto ? dp[i] : null)), { ...o, hl }) + cap(c);
  fr.push(view(0, { 0: C.green }, 'dp[0] = 0 (zero coins make zero)\nfor each amount try every coin and keep the best'));
  for (let i = 1; i <= amt; i++) {
    const cand = coins.filter(c => c <= i).map(c => ({ c, v: dp[i - c] + 1 }));
    dp[i] = Math.min(...cand.map(x => x.v));
    const hl = { [i]: C.green };
    cand.filter(x => x.v === dp[i]).forEach(x => { hl[i - x.c] = C.aqua; });
    fr.push(view(i, hl, `dp[${i}] = min(${cand.map(x => `dp[${i - x.c}]+1`).join(', ')}) = ${dp[i]}\nbest last coin: ${cand.find(x => x.v === dp[i]).c}`));
  }
  fr.push(view(amt, { [amt]: C.green }, `answer dp[6] = ${dp[amt]} (3 + 3). greedy would pick 4+1+1 = 3 coins!\nO(amount × coins) time`));
  return svg(fr);
}

function dpLIS() {
  const a = [10, 9, 2, 5, 3, 7, 101, 18], dp = [], fr = [];
  const o = { w: 38, h: 38, gap: 4, size: 14 };
  const view = (upto, hlA, hlD, c) => T(14, 34, 'nums', { cls: 'idx', anchor: 'start' }) + row(a, { ...o, y: 40, hl: hlA })
    + T(14, 124, 'dp[i] = longest increasing subsequence ending at i', { cls: 'idx', anchor: 'start' }) + row(a.map((_, i) => (i <= upto ? dp[i] : null)), { ...o, y: 130, hl: hlD, idx: false }) + cap(c);
  fr.push(view(-1, {}, {}, 'longest increasing subsequence (not contiguous)\ndp[i] = 1 + best dp[j] over earlier j with a[j] < a[i]'));
  a.forEach((x, i) => {
    let best = 0, bj = -1;
    for (let j = 0; j < i; j++) if (a[j] < x && dp[j] > best) { best = dp[j]; bj = j; }
    dp[i] = best + 1;
    const hlA = { [i]: C.orange }; if (bj >= 0) hlA[bj] = C.aqua;
    fr.push(view(i, hlA, { [i]: C.green }, bj >= 0 ? `${x} extends the chain ending at ${a[bj]} (dp=${best})\ndp[${i}] = ${dp[i]}` : `no smaller value before ${x} → starts a new chain\ndp[${i}] = 1`));
  });
  fr.push(view(a.length - 1, {}, Object.fromEntries(dp.map((v, i) => [i, v === Math.max(...dp) ? C.green : undefined]).filter(x => x[1])), `answer = max(dp) = ${Math.max(...dp)} (e.g. 2, 3, 7, 18)\nO(n²) here; O(n log n) with binary search + tails`));
  return svg(fr);
}

function dpGrid() {
  const R_ = 3, C_ = 4;
  const dp = Array.from({ length: R_ }, () => Array(C_).fill(null));
  for (let c = 0; c < C_; c++) dp[0][c] = 1;
  for (let r = 0; r < R_; r++) dp[r][0] = 1;
  const g = (hl, c) => K.grid(dp.map(r => r.map(v => v)), { cs: 54, y0: 38, size: 20, hl }) + cap(c);
  const fr = [];
  const base = dp.map(r => r.slice());
  fr.push(K.grid(Array.from({ length: R_ }, () => Array(C_).fill(null)), { cs: 54, y0: 38 }) + cap('unique paths from top-left to bottom-right,\nmoving only right or down'));
  fr.push(K.grid(base.map((r, ri) => r.map((v, ci) => (ri === 0 || ci === 0 ? v : null))), { cs: 54, y0: 38, size: 20 }) + cap('first row and first column have exactly 1 path'));
  for (let r = 1; r < R_; r++) for (let c = 1; c < C_; c++) {
    dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    fr.push(K.grid(dp.map((row_, ri) => row_.map((v, ci) => (ri === 0 || ci === 0 || ri < r || (ri === r && ci <= c) ? v : null))), { cs: 54, y0: 38, size: 20, hl: { [`${r},${c}`]: C.green, [`${r - 1},${c}`]: C.aqua, [`${r},${c - 1}`]: C.aqua } })
      + cap(`paths(${r},${c}) = from above + from left\n= ${dp[r - 1][c]} + ${dp[r][c - 1]} = ${dp[r][c]}`));
  }
  fr.push(K.grid(dp, { cs: 54, y0: 38, size: 20, hl: { [`${R_ - 1},${C_ - 1}`]: C.green } }) + cap(`answer ${dp[R_ - 1][C_ - 1]} paths. O(rows × cols) time\nevery cell depends only on two neighbours`));
  void g;
  return svg(fr);
}

function twoStringTable(sa, sb, fillCell, initCell, finalNote, traceFn) {
  const nr = sa.length + 1, nc = sb.length + 1;
  const dp = Array.from({ length: nr }, () => Array(nc).fill(null));
  const fr = [];
  const rowLab = ['', ...sa.split('')], colLab = ['', ...sb.split('')];
  const view = (hl, fill, c) => K.grid(dp, { cs: 40, y0: 30, size: 15, hl, fill, rowLab, colLab }) + cap(c);
  const cs = (nc * 40);
  void cs;
  fr.push(view({}, {}, finalNote.intro));
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (i === 0 || j === 0) dp[i][j] = initCell(i, j);
  fr.push(view({}, {}, finalNote.init));
  for (let i = 1; i < nr; i++) for (let j = 1; j < nc; j++) {
    const { v, hl, note } = fillCell(dp, i, j);
    dp[i][j] = v;
    fr.push(view({ [`${i},${j}`]: C.green, ...hl }, {}, note));
  }
  const path = traceFn(dp);
  const fill = {}; path.forEach(k => { fill[k] = C.doneFill; });
  fr.push(view({ [`${nr - 1},${nc - 1}`]: C.green }, fill, finalNote.done(dp)));
  return svg(fr);
}

function dpLCS() {
  const a = 'ABCD', b = 'ACD';
  return twoStringTable(a, b,
    (dp, i, j) => {
      if (a[i - 1] === b[j - 1]) return { v: dp[i - 1][j - 1] + 1, hl: { [`${i - 1},${j - 1}`]: C.aqua }, note: `'${a[i - 1]}' = '${b[j - 1]}' → match: diagonal + 1 = ${dp[i - 1][j - 1] + 1}` };
      const v = Math.max(dp[i - 1][j], dp[i][j - 1]);
      return { v, hl: { [`${i - 1},${j}`]: C.aqua, [`${i},${j - 1}`]: C.aqua }, note: `'${a[i - 1]}' ≠ '${b[j - 1]}' → max(up ${dp[i - 1][j]}, left ${dp[i][j - 1]}) = ${v}` };
    },
    () => 0,
    {
      intro: 'longest common subsequence of "ABCD" and "ACD"\ndp[i][j] = LCS of the first i and first j letters',
      init: 'an empty prefix has LCS 0: first row and column are 0',
      done: dp => `LCS length = ${dp[a.length][b.length]} ("ACD")\nO(m × n) time and space`,
    },
    dp => { const out = []; let i = a.length, j = b.length; while (i > 0 && j > 0) { out.push(`${i},${j}`); if (a[i - 1] === b[j - 1]) { i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; } return out; });
}

function dpEdit() {
  const a = 'cat', b = 'cut';
  return twoStringTable(a, b,
    (dp, i, j) => {
      if (a[i - 1] === b[j - 1]) return { v: dp[i - 1][j - 1], hl: { [`${i - 1},${j - 1}`]: C.aqua }, note: `'${a[i - 1]}' = '${b[j - 1]}' → free: copy the diagonal (${dp[i - 1][j - 1]})` };
      const d = dp[i - 1][j - 1], u = dp[i - 1][j], l = dp[i][j - 1], v = 1 + Math.min(d, u, l);
      return { v, hl: { [`${i - 1},${j - 1}`]: C.aqua, [`${i - 1},${j}`]: C.aqua, [`${i},${j - 1}`]: C.aqua }, note: `'${a[i - 1]}' ≠ '${b[j - 1]}' → 1 + min(replace ${d}, delete ${u}, insert ${l}) = ${v}` };
    },
    (i, j) => (i === 0 ? j : i),
    {
      intro: 'edit distance "cat" → "cut": insert, delete, replace\ndp[i][j] = edits for the first i → first j letters',
      init: 'turning a prefix into "" costs its length (all deletes),\nand "" into a prefix costs its length (all inserts)',
      done: dp => `edit distance = ${dp[a.length][b.length]} (replace 'a' with 'u')\nO(m × n) time`,
    },
    dp => { const out = []; let i = a.length, j = b.length; while (i > 0 && j > 0) { out.push(`${i},${j}`); if (a[i - 1] === b[j - 1] || dp[i][j] === dp[i - 1][j - 1] + 1) { i--; j--; } else if (dp[i][j] === dp[i - 1][j] + 1) i--; else j--; } return out; });
}

function dpKnap() {
  const items = [['A', 1, 15], ['B', 3, 20], ['C', 4, 30]], cap_ = 4;
  const nr = items.length + 1, nc = cap_ + 1;
  const dp = Array.from({ length: nr }, () => Array(nc).fill(null));
  for (let j = 0; j < nc; j++) dp[0][j] = 0;
  for (let i = 0; i < nr; i++) dp[i][0] = 0;
  const rowLab = ['–', ...items.map(x => x[0])], colLab = [...Array(nc).keys()];
  const view = (hl, fill, c) => K.grid(dp, { cs: 44, y0: 54, size: 16, hl, fill, rowLab, colLab }) + T(W / 2, 22, 'A(1kg, $15)  B(3kg, $20)  C(4kg, $30)   bag = 4kg', { cls: 'sm', size: 11 }) + cap(c);
  const fr = [];
  const blank = dp.map(r => r.map(() => null));
  fr.push(K.grid(blank, { cs: 44, y0: 54, rowLab, colLab }) + T(W / 2, 22, 'A(1kg, $15)  B(3kg, $20)  C(4kg, $30)   bag = 4kg', { cls: 'sm', size: 11 }) + cap('0/1 knapsack: each item once. dp[i][w] = best value\nusing the first i items with capacity w'));
  fr.push(view({}, {}, 'no items or no capacity → value 0'));
  for (let i = 1; i < nr; i++) for (let w = 1; w < nc; w++) {
    const [name, wt, val] = items[i - 1];
    const skip = dp[i - 1][w];
    if (wt > w) { dp[i][w] = skip; fr.push(view({ [`${i},${w}`]: C.green, [`${i - 1},${w}`]: C.aqua }, {}, `${name} (${wt}kg) is too heavy for ${w}kg → skip: ${skip}`)); }
    else {
      const take = val + dp[i - 1][w - wt];
      dp[i][w] = Math.max(skip, take);
      fr.push(view({ [`${i},${w}`]: C.green, [`${i - 1},${w}`]: C.aqua, [`${i - 1},${w - wt}`]: C.aqua }, {}, `${name}: max(skip ${skip}, take ${val}+${dp[i - 1][w - wt]} = ${take}) = ${dp[i][w]}`));
    }
  }
  fr.push(view({ [`${nr - 1},${nc - 1}`]: C.green }, {}, `answer ${dp[nr - 1][nc - 1]} (A + B). O(items × capacity)\nfor unbounded items, loop capacity forward over one row`));
  return svg(fr);
}

module.exports = {
  recFactorial, recFibTree, btSubsets, btQueens, dcMax, dcPower,
  twoPointersSum, fastSlow, slidingFixed, slidingVariable, prefixSum, kadane,
  dpMemo, dpStairs, dpRob, dpCoin, dpLIS, dpGrid, dpLCS, dpEdit, dpKnap,
};
