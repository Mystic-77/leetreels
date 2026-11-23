// Scenes: greedy algorithms + extra DP patterns (decode ways, word break,
// min path sum, coin ways, subset sum, interval DP, state-machine DP, tree DP).
const { P } = require('./concept-svgs');
const { W, C, svg, T, R, cap, line, row, tag } = P;
const K = require('./scene-kit');

// ------------------------------------------------------------------ greedy

function coinGreedy() {
  const coin = (v, hl) => v;
  void coin;
  const view = (greedy, opt, c, coins) => {
    let s = T(W / 2, 28, coins, { cls: 'sm', size: 14 });
    s += T(14, 70, 'greedy', { cls: 'idx', anchor: 'start', fill: C.orange }) + row(greedy.length ? greedy : [null], { x: 14, y: 76, w: 40, h: 36, gap: 4, size: 16, idx: false, hl: Object.fromEntries(greedy.map((_, i) => [i, C.orange])) });
    s += T(14, 138, 'optimal', { cls: 'idx', anchor: 'start', fill: C.green }) + row(opt.length ? opt : [null], { x: 14, y: 144, w: 40, h: 36, gap: 4, size: 16, idx: false, hl: Object.fromEntries(opt.map((_, i) => [i, C.green])) });
    return s + cap(c);
  };
  const g = [];
  return svg([
    view([], [], 'greedy: always grab the best-looking choice right now,\nnever reconsider. make 6 with the fewest coins', 'coins {1, 3, 4}   target 6'),
    view([4], [], 'largest coin ≤ 6 is 4 → take it (2 left)', 'coins {1, 3, 4}   target 6'),
    view([4, 1], [], 'largest coin ≤ 2 is 1 → take it (1 left)', 'coins {1, 3, 4}   target 6'),
    view([4, 1, 1], [], 'greedy answer: 4 + 1 + 1 = 3 coins', 'coins {1, 3, 4}   target 6'),
    view([4, 1, 1], [3, 3], 'but 3 + 3 uses only 2 coins! the locally best coin (4)\nruined the rest: greedy is NOT always right', 'coins {1, 3, 4}   target 6'),
    view([25, 10, 5, 1], [25, 10, 5, 1], 'for "canonical" systems like 1/5/10/25 greedy IS optimal.\nalways justify greedy (exchange argument) or use DP', 'coins {1, 5, 10, 25}   target 41'),
  ]);
  void g;
}

const IV = [['A', 1, 4], ['B', 3, 5], ['C', 0, 6], ['D', 5, 7], ['E', 8, 10], ['F', 9, 12]];
const ux = t => 24 + t * 26;

function ivBars(state, cur, lastEnd) {
  let s = '';
  IV.forEach(([n, a, b], i) => {
    const y = 24 + i * 26, st = state[i];
    const stroke = i === cur ? C.orange : st === 'pick' ? C.green : st === 'skip' ? C.red : C.stroke;
    s += R(ux(a), y, ux(b) - ux(a), 20, { rx: 6, fill: st === 'pick' ? C.doneFill : st === 'skip' ? C.ghost : C.cell, stroke, sw: i === cur || st ? 3 : 2 });
    s += T((ux(a) + ux(b)) / 2, y + 14, `${n} ${a}-${b}`, { cls: 'sm', size: 11, fill: st === 'skip' ? C.grey : null });
  });
  s += line(ux(0), 184, ux(12), 184, C.grey, 2);
  for (let t = 0; t <= 12; t += 2) s += T(ux(t), 198, t, { cls: 'idx' });
  if (lastEnd !== null) s += `<line x1='${ux(lastEnd)}' y1='16' x2='${ux(lastEnd)}' y2='184' stroke='${C.green}' stroke-width='2' stroke-dasharray='5 4'/>`;
  return s;
}

function intervalSchedule() {
  const state = {}, fr = [];
  let last = -Infinity;
  fr.push(ivBars(state, null, null) + cap('pick the MOST non-overlapping activities.\ngreedy rule: sort by END time, take whatever fits'));
  IV.forEach(([n, a, b], i) => {
    if (a >= last) {
      const prev = last;
      state[i] = 'pick'; last = b;
      fr.push(ivBars(state, i, last) + cap(`${prev === -Infinity ? `${n}: nothing taken yet` : `${n} starts at ${a} ≥ finish line ${prev}`} → TAKE it\nnew finish line: ${b}`));
    }
    else { state[i] = 'skip'; fr.push(ivBars(state, i, last) + cap(`${n} starts at ${a} < finish line ${last} → overlaps, SKIP`)); }
  });
  fr.push(ivBars(state, null, null) + cap('3 activities (A, D, E). finishing earliest leaves the\nmost room for the rest. O(n log n) for the sort'));
  return svg(fr);
}

function mergeIntervals() {
  const input = [[1, 3], [2, 6], [8, 10], [15, 18]];
  const x = t => 20 + t * 17.5;
  const out = [], fr = [];
  const view = (cur, c) => {
    let s = T(14, 18, 'sorted by start', { cls: 'idx', anchor: 'start' });
    input.forEach(([a, b], i) => {
      const y = 24 + i * 24;
      s += R(x(a), y, x(b) - x(a), 18, { rx: 6, stroke: i === cur ? C.orange : C.stroke, sw: i === cur ? 3 : 2 }) + T((x(a) + x(b)) / 2, y + 13, `${a}-${b}`, { cls: 'sm', size: 11 });
    });
    s += T(14, 142, 'merged result', { cls: 'idx', anchor: 'start', fill: C.green });
    out.forEach(([a, b]) => { s += R(x(a), 150, x(b) - x(a), 22, { rx: 6, fill: C.doneFill, stroke: C.green, sw: 3 }) + T((x(a) + x(b)) / 2, 165, `${a}-${b}`, { cls: 'sm', size: 12 }); });
    return s + cap(c);
  };
  fr.push(view(null, 'merge overlapping intervals: sort by start, then sweep\nand compare each one with the LAST merged interval'));
  input.forEach(([a, b], i) => {
    if (!out.length) { out.push([a, b]); fr.push(view(i, `start with ${a}-${b} as the current merged interval`)); }
    else {
      const last = out[out.length - 1];
      if (a <= last[1]) { const old = last.slice(); last[1] = Math.max(last[1], b); fr.push(view(i, `${a} ≤ ${old[1]} → overlap: extend ${old.join('-')} to ${last.join('-')}`)); }
      else { out.push([a, b]); fr.push(view(i, `${a} > ${last[1]} → gap: start a new interval ${a}-${b}`)); }
    }
  });
  fr.push(view(null, 'result: 1-6, 8-10, 15-18. one sort + one sweep: O(n log n)'));
  return svg(fr);
}

function meetingRooms() {
  const meets = [[0, 30], [5, 10], [15, 20], [25, 35]];
  const x = t => 24 + t * 8.8;
  const rooms = [], placed = [], fr = [];
  const view = (cur, c) => {
    let s = T(14, 22, 'rooms', { cls: 'idx', anchor: 'start' });
    for (let r = 0; r < Math.max(rooms.length, 1); r++) { s += line(x(0), 56 + r * 36 + 22, x(35), 56 + r * 36 + 22, '#3c474c', 1); s += T(8, 56 + r * 36 + 14, r + 1, { cls: 'idx' }); }
    placed.forEach(([a, b, r], i) => { s += R(x(a), 56 + r * 36, x(b) - x(a), 20, { rx: 6, fill: C.doneFill, stroke: i === cur ? C.orange : C.green, sw: 3 }) + T((x(a) + x(b)) / 2, 56 + r * 36 + 14, `${a}-${b}`, { cls: 'sm', size: 11 }); });
    s += K.chips('min-heap of room end times', [...rooms].sort((p, q) => p - q), 170, { w: 36 });
    return s + cap(c);
  };
  fr.push(view(null, 'fewest rooms for these meetings? sort by start and keep\na min-heap of when each room becomes free'));
  meets.forEach(([a, b]) => {
    const free = rooms.indexOf(Math.min(...rooms));
    if (rooms.length && rooms[free] <= a) { const old = rooms[free]; rooms[free] = b; placed.push([a, b, free]); fr.push(view(placed.length - 1, `meeting ${a}-${b}: earliest room frees at ${old} ≤ ${a} → REUSE room ${free + 1}`)); }
    else { rooms.push(b); placed.push([a, b, rooms.length - 1]); fr.push(view(placed.length - 1, rooms.length === 1 ? `meeting ${a}-${b}: no rooms yet → open room 1` : `meeting ${a}-${b}: earliest room frees at ${Math.min(...rooms.slice(0, -1))} > ${a} → open room ${rooms.length}`)); }
  });
  fr.push(view(null, `${rooms.length} rooms needed = the heap size at the end\nO(n log n): sort + heap operations`));
  return svg(fr);
}

function jumpGame() {
  const run = (a, intro) => {
    const out = [];
    const o = { y: 80, w: 46, h: 44, gap: 6, size: 18 };
    const view = (i, far, c, bad = false) => {
      const fill = {}; for (let k = 0; k <= Math.min(far, a.length - 1); k++) fill[k] = C.doneFill;
      return row(a, { ...o, fill, hl: i === null ? {} : { [i]: bad ? C.red : C.orange } }) + T(W / 2, 44, `farthest reachable index = ${far}`, { cls: 'sm', size: 14 }) + cap(c);
    };
    out.push(view(null, 0, intro));
    let far = 0;
    for (let i = 0; i < a.length; i++) {
      if (i > far) { out.push(view(i, far, `index ${i} is beyond the farthest reach (${far})\nstuck → cannot reach the end: false`, true)); return out; }
      far = Math.max(far, i + a[i]);
      out.push(view(i, far, `i=${i}: reach = max(${far === i + a[i] ? 'old' : far}, ${i}+${a[i]}) = ${far}${far >= a.length - 1 ? '\nreach covers the last index → true' : ''}`));
      if (far >= a.length - 1) return out;
    }
    return out;
  };
  return svg([...run([2, 3, 1, 1, 4], 'each value = max jump length. can we reach the last\nindex? track the farthest index reachable so far'), ...run([3, 2, 1, 0, 4], 'now [3,2,1,0,4]: every path gets stuck on the 0')]);
}

function jumpGame2() {
  const a = [2, 3, 1, 1, 4], n = a.length, fr = [];
  const lv = Array(n).fill(0);
  const o = { y: 80, w: 46, h: 44, gap: 6, size: 18 };
  const cols = ['#323c41', '#34464a', '#4a4036', '#3d3a4a'];
  const view = (i, far, end, jumps, c) => {
    const fill = {}; lv.forEach((l, k) => { if (l) fill[k] = cols[l]; });
    return row(a, { ...o, fill, hl: i === null ? {} : { [i]: C.orange } }) + T(W / 2, 44, `jumps = ${jumps}   current range ends at ${end}   farthest = ${far}`, { cls: 'sm', size: 12 }) + cap(c);
  };
  fr.push(view(null, 0, 0, 0, 'min jumps to the end: greedy BFS by layers.\neach jump covers a window; extend it as far as possible'));
  let jumps = 0, end = 0, far = 0;
  for (let i = 0; i < n - 1; i++) {
    far = Math.max(far, i + a[i]);
    let note = `i=${i}: farthest = ${far}`;
    if (i === end) { jumps++; for (let k = end + 1; k <= Math.min(far, n - 1); k++) lv[k] = jumps; end = far; note += `\nreached the end of this window → jump #${jumps}, next window ends at ${end}`; }
    fr.push(view(i, far, end, jumps, note));
  }
  fr.push(view(null, far, end, jumps, `answer ${jumps} jumps (0 → 1 → 4). each index is scanned\nonce: O(n), O(1) space`));
  return svg(fr);
}

function huffman() {
  const freq = [['a', 5], ['b', 9], ['c', 12], ['d', 13], ['e', 16], ['f', 45]];
  let pool = freq.map(([ch, f]) => ({ v: String(f), f, ch, ch2: ch, kids: [] }));
  const fr = [];
  const toTree = nodes => ({ v: '', ch: nodes.map(function mk(n) { return { v: n.v, ch: n.kids.map(mk), leaf: n.ch }; }) });
  const view = (c, heapShow, codes = null) => {
    const lay = K.layoutNary(toTree(pool), { top: -8, dy: 28, pad: 24 });
    const extra = {}; lay.forEach(r => { if (r.n.leaf) extra[r.id] = r.n.leaf; });
    let s = K.drawTree(lay, { hidden: new Set([0]), extra, r: 13, size: 12 });
    if (!codes) s += K.chips('min-heap (frequencies)', heapShow, 206, { w: 34, h: 22 });
    else s += codes.map((l, i) => T(W / 2, 196 + i * 13, l, { cls: 'sm', size: 11 })).join('');
    return s + cap(c);
  };
  const heap = () => [...pool].sort((x, y) => x.f - y.f).map(n => n.f);
  fr.push(view('Huffman coding: short codes for frequent letters.\nrepeatedly merge the two RAREST nodes (min-heap)', heap()));
  while (pool.length > 1) {
    pool.sort((x, y) => x.f - y.f);
    const [a, b] = pool;
    const m = { v: String(a.f + b.f), f: a.f + b.f, kids: [a, b] };
    pool = [m, ...pool.slice(2)];
    fr.push(view(`merge ${a.f} + ${b.f} → new node ${m.f}\n(it goes back into the heap)`, heap()));
  }
  const codes = {};
  (function walk(n, p) { if (!n.kids.length) { codes[n.ch] = p || '0'; return; } walk(n.kids[0], p + '0'); walk(n.kids[1], p + '1'); })(pool[0], '');
  const lines = [Object.entries(codes).slice(0, 3).map(([k, v]) => `${k}=${v}`).join('  '), Object.entries(codes).slice(3).map(([k, v]) => `${k}=${v}`).join('  ')];
  fr.push(view('left edge = 0, right = 1. frequent letters sit near\nthe root and get short codes. O(n log n)', [], lines));
  return svg(fr);
}

function fracKnapsack() {
  const items = [['A', 60, 10], ['B', 100, 20], ['C', 120, 30]], capW = 50;
  const x = u => 20 + u * 6.4;
  const cols = [C.green, C.aqua, C.orange];
  const take = [], fr = [];
  const view = (cur, total, used, c) => {
    let s = '';
    items.forEach(([n, v, w], i) => { s += T(14, 30 + i * 18, `${n}: $${v} / ${w}kg = $${(v / w).toFixed(1)} per kg`, { cls: 'sm', anchor: 'start', size: 12, fill: i === cur ? C.orange : null }); });
    s += T(14, 100, `bag capacity ${capW}kg`, { cls: 'idx', anchor: 'start' });
    s += R(x(0), 108, x(capW) - x(0), 30, { rx: 6, fill: C.bg });
    let u = 0;
    take.forEach(([i, wt]) => { s += R(x(u), 108, x(wt) - x(0), 30, { rx: 4, fill: cols[i] + '66', stroke: cols[i], sw: 2 }) + T(x(u) + (x(wt) - x(0)) / 2, 128, `${items[i][0]} ${wt}kg`, { cls: 'sm', size: 11 }); u += wt; });
    s += T(W / 2, 168, `value in bag = $${total}   (${used}/${capW}kg used)`, { cls: 'sm', size: 14, fill: C.green });
    return s + cap(c);
  };
  let total = 0, used = 0;
  fr.push(view(null, 0, 0, 'fractional knapsack: items can be split. greedy rule:\nsort by value per kg and take the best ratio first'));
  items.forEach(([n, v, w], i) => {
    const room = capW - used, wt = Math.min(w, room);
    take.push([i, wt]); total += v * wt / w; used += wt;
    fr.push(view(i, Math.round(total * 10) / 10, used, wt === w ? `take all of ${n} (${w}kg): +$${v}` : `only ${room}kg left → take ${wt}/${w} of ${n} (${Math.round(wt / w * 100)}%)\n+$${Math.round(v * wt / w)}`));
  });
  fr.push(view(null, Math.round(total), used, 'total $240. for 0/1 items (no splitting) this greedy\nfails — that needs DP (see Knapsack)'));
  return svg(fr);
}

// ---------------------------------------------------------- more DP patterns

function dpDecode() {
  const s = '226', dp = [1, 1], fr = [];
  const view = (upto, hl, c) => T(14, 36, 'string', { cls: 'idx', anchor: 'start' }) + row(s.split(''), { x: 62, y: 42, w: 44, h: 38, gap: 4, size: 18, idx: true })
    + T(14, 126, 'dp[i] = ways to decode the first i digits', { cls: 'idx', anchor: 'start' }) + row([0, 1, 2, 3].map(i => (i <= upto ? dp[i] : null)), { x: 14, y: 132, w: 44, h: 38, gap: 4, size: 18, hl }) + cap(c);
  fr.push(view(1, { 0: C.green, 1: C.green }, '"226": A=1 … Z=26. count decodings. base: dp[0] = 1 (empty),\ndp[1] = 1 (the single digit "2")'));
  for (let i = 2; i <= 3; i++) {
    const one = +s[i - 1], two = +s.slice(i - 2, i);
    let v = 0; const parts = [], hl = { [i]: C.green };
    if (one >= 1) { v += dp[i - 1]; parts.push(`"${s[i - 1]}" ok → +dp[${i - 1}]=${dp[i - 1]}`); hl[i - 1] = C.aqua; }
    if (two >= 10 && two <= 26) { v += dp[i - 2]; parts.push(`"${s.slice(i - 2, i)}" ok → +dp[${i - 2}]=${dp[i - 2]}`); hl[i - 2] = C.aqua; }
    dp[i] = v;
    fr.push(view(i, hl, `dp[${i}] = ${v}: ${parts.join(',  ')}`));
  }
  fr.push(view(3, { 3: C.green }, '3 ways: "BZ", "VF", "BBF". same recurrence shape as\nclimbing stairs, but each step is gated by validity'));
  return svg(fr);
}

function dpWordBreak() {
  const s = 'leetcode', dict = ['leet', 'code'], n = s.length, dp = [true], fr = [];
  const view = (upto, i, from, c) => {
    const hl = {}; if (i !== null) hl[i] = C.green; if (from !== null) hl[from] = C.aqua;
    return T(14, 34, `dict = {${dict.join(', ')}}`, { cls: 'sm', anchor: 'start', size: 12 }) + row(s.split(''), { x: 14, y: 44, w: 34, h: 34, gap: 4, size: 16, idx: false })
      + T(14, 112, 'dp[i] = can the first i letters be split into words?', { cls: 'idx', anchor: 'start' })
      + row(Array.from({ length: n + 1 }, (_, k) => (k <= upto ? (dp[k] ? 'T' : 'F') : null)), { x: 14, y: 118, w: 32, h: 32, gap: 3, size: 14, hl, idx: true }) + cap(c);
  };
  fr.push(view(0, 0, null, 'can "leetcode" be built from dictionary words?\ndp[0] = True (empty prefix)'));
  for (let i = 1; i <= n; i++) {
    let from = null;
    for (let j = 0; j < i; j++) if (dp[j] && dict.includes(s.slice(j, i))) { from = j; break; }
    dp[i] = from !== null;
    fr.push(view(i, i, from, from !== null ? `dp[${i}] = True: dp[${from}] is True and "${s.slice(from, i)}" is a word` : `dp[${i}] = False: no earlier True spot ends a word here`));
  }
  fr.push(view(n, n, null, 'dp[8] = True → "leetcode" = "leet" + "code".\nO(n² ) checks; a trie or length-limit speeds it up'));
  return svg(fr);
}

function dpMinPath() {
  const g = [[1, 3, 1], [1, 5, 1], [4, 2, 1]];
  const dp = Array.from({ length: 3 }, () => Array(3).fill(null));
  const fr = [];
  const view = (hl, c) => T(70, 22, 'cost', { cls: 'idx' }) + K.grid(g, { x0: 14, y0: 30, cs: 54, size: 18, hl: {} }) + T(268, 22, 'dp', { cls: 'idx' }) + K.grid(dp, { x0: 196, y0: 30, cs: 54, size: 18, hl }) + cap(c);
  fr.push(view({}, 'cheapest path top-left → bottom-right moving right/down.\ndp[r][c] = cost[r][c] + min(from above, from left)'));
  dp[0][0] = 1; for (let c = 1; c < 3; c++) dp[0][c] = dp[0][c - 1] + g[0][c]; for (let r = 1; r < 3; r++) dp[r][0] = dp[r - 1][0] + g[r][0];
  fr.push(view({}, 'first row and column can only come from one side:\nrunning sums'));
  for (let r = 1; r < 3; r++) for (let c = 1; c < 3; c++) {
    const up = dp[r - 1][c], left = dp[r][c - 1];
    dp[r][c] = g[r][c] + Math.min(up, left);
    fr.push(view({ [`${r},${c}`]: C.green, [`${r - 1},${c}`]: up <= left ? C.aqua : C.stroke, [`${r},${c - 1}`]: left <= up ? C.aqua : C.stroke }, `dp[${r}][${c}] = ${g[r][c]} + min(${up}, ${left}) = ${dp[r][c]}`));
  }
  fr.push(view({ '2,2': C.green }, `cheapest path costs ${dp[2][2]}  (1→3→1→1→1)\nO(rows × cols); same table works for obstacles/paths counts`));
  return svg(fr);
}

function dpCoinWays() {
  const coins = [1, 2, 5], amt = 5, dp = [1, 0, 0, 0, 0, 0], fr = [];
  const view = (hl, c, top) => T(W / 2, 40, top, { cls: 'sm', size: 14 }) + T(14, 94, 'dp[x] = number of ways to make x', { cls: 'idx', anchor: 'start' })
    + row(dp.slice(), { x: 14, y: 100, w: 50, h: 44, gap: 6, size: 18, hl }) + cap(c);
  fr.push(view({ 0: C.green }, 'count COMBINATIONS of coins {1, 2, 5} that make 5.\ndp[0] = 1 (the empty combination)', 'amount 5'));
  for (const c of coins) {
    const hl = {};
    for (let x = c; x <= amt; x++) { if (dp[x - c]) { dp[x] += dp[x - c]; hl[x] = C.green; } }
    fr.push(view(hl, `coin ${c}: for x ≥ ${c}: dp[x] += dp[x − ${c}]\nloop COINS on the outside → each combination counted once`, `after using coin ${c}`));
  }
  fr.push(view({ 5: C.green }, 'answer 4: 5, 2+2+1, 2+1+1+1, 1+1+1+1+1. putting the\namount loop outside would count 2+1 and 1+2 separately', 'final'));
  return svg(fr);
}

function dpSubsetSum() {
  const nums = [3, 4, 5, 2], target = 9, dp = Array(target + 1).fill(false), fr = [];
  dp[0] = true;
  const view = (hl, c, top) => T(W / 2, 40, top, { cls: 'sm', size: 14 }) + T(14, 94, 'dp[s] = can some subset add up to s?', { cls: 'idx', anchor: 'start' })
    + row(dp.map(v => (v ? 'T' : '')), { x: 14, y: 100, w: 30, h: 32, gap: 3, size: 14, hl, fill: Object.fromEntries(dp.map((v, i) => [i, v ? C.doneFill : undefined]).filter(a => a[1])) }) + cap(c);
  fr.push(view({ 0: C.green }, 'can a subset of {3, 4, 5, 2} sum to 9? track every\nreachable sum. start: sum 0 is reachable', 'target 9'));
  for (const x of nums) {
    const hl = {};
    for (let s = target; s >= x; s--) if (dp[s - x] && !dp[s]) { dp[s] = true; hl[s] = C.green; }
    fr.push(view(hl, `add ${x}: new reachable sums ${Object.keys(hl).join(', ') || '—'}\nloop s DOWNWARDS so each number is used at most once`, `after number ${x}`));
  }
  fr.push(view({ 9: C.green }, 'dp[9] = True (4 + 5). O(n × target). equal-partition is\nthe same problem with target = total / 2', 'final'));
  return svg(fr);
}

function dpPalSub() {
  const s = 'bbab', n = s.length;
  const dp = Array.from({ length: n }, () => Array(n).fill(null));
  const fr = [];
  const view = (hl, c) => K.grid(dp, { x0: 98, y0: 44, cs: 40, size: 16, hl, rowLab: s.split(''), colLab: s.split('') }) + T(W / 2, 24, 'dp[i][j] = longest palindromic subsequence of s[i..j]', { cls: 'idx' }) + cap(c);
  fr.push(view({}, 'palindromic SUBSEQUENCE of "bbab": interval DP,\nfill by increasing substring length'));
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  fr.push(view({}, 'length 1: every single letter is a palindrome (1)'));
  for (let len = 2; len <= n; len++) for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    let note, hl = { [`${i},${j}`]: C.green };
    if (s[i] === s[j]) { dp[i][j] = (len === 2 ? 0 : dp[i + 1][j - 1]) + 2; hl[`${i + 1},${j - 1}`] = len > 2 ? C.aqua : undefined; note = `'${s[i]}' = '${s[j]}' → ends match: inner + 2 = ${dp[i][j]}`; }
    else { dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]); hl[`${i + 1},${j}`] = C.aqua; hl[`${i},${j - 1}`] = C.aqua; note = `'${s[i]}' ≠ '${s[j]}' → max(drop left, drop right) = ${dp[i][j]}`; }
    fr.push(view(hl, `"${s.slice(i, j + 1)}": ${note}`));
  }
  fr.push(view({ [`0,${n - 1}`]: C.green }, `answer ${dp[0][n - 1]} ("bab" / "bbb"). O(n²) states, O(1) each.\nsame table shape solves matrix-chain, balloons`));
  return svg(fr);
}

function dpMatrixChain() {
  const p = [10, 30, 5, 60], n = 3;
  const dp = Array.from({ length: n }, () => Array(n).fill(null));
  const lab = ['A', 'B', 'C'];
  const fr = [];
  const view = (hl, c) => K.grid(dp, { x0: 90, y0: 56, cs: 54, size: 14, hl, rowLab: lab, colLab: lab }) + T(W / 2, 22, 'A: 10×30    B: 30×5    C: 5×60', { cls: 'sm', size: 13 }) + T(W / 2, 40, 'dp[i][j] = fewest scalar multiplications for i..j', { cls: 'idx' }) + cap(c);
  fr.push(view({}, 'matrix-chain multiplication: parenthesisation changes\nthe cost. try every split point k (interval DP)'));
  for (let i = 0; i < n; i++) dp[i][i] = 0;
  fr.push(view({}, 'a single matrix costs 0'));
  dp[0][1] = p[0] * p[1] * p[2]; fr.push(view({ '0,1': C.green }, `AB: 10·30·5 = ${dp[0][1]}`));
  dp[1][2] = p[1] * p[2] * p[3]; fr.push(view({ '1,2': C.green }, `BC: 30·5·60 = ${dp[1][2]}`));
  const c1 = dp[0][0] + dp[1][2] + p[0] * p[1] * p[3], c2 = dp[0][1] + dp[2][2] + p[0] * p[2] * p[3];
  dp[0][2] = Math.min(c1, c2);
  fr.push(view({ '0,2': C.green, '1,2': C.aqua, '0,1': C.aqua }, `ABC: split A|BC = 0+${dp[1][2]}+10·30·60 = ${c1}\nsplit AB|C = ${dp[0][1]}+0+10·5·60 = ${c2}  → min = ${dp[0][2]}`));
  fr.push(view({ '0,2': C.green }, '(AB)C = 4500 multiplications vs A(BC) = 27000.\nO(n³) time; only the cost table is needed'));
  return svg(fr);
}

function dpStocks() {
  const prices = [1, 2, 3, 0, 2], NEG = -Infinity;
  const hold = [], sold = [], rest = [], fr = [];
  hold[0] = -prices[0]; sold[0] = NEG; rest[0] = 0;
  for (let i = 1; i < prices.length; i++) {
    hold[i] = Math.max(hold[i - 1], rest[i - 1] - prices[i]);
    sold[i] = hold[i - 1] + prices[i];
    rest[i] = Math.max(rest[i - 1], sold[i - 1]);
  }
  const show = v => (v === NEG ? '—' : v);
  const view = (upto, hl, c) => {
    const cells = [hold, sold, rest].map(r => prices.map((_, i) => (i <= upto ? show(r[i]) : null)));
    return T(14, 22, 'prices', { cls: 'idx', anchor: 'start' }) + row(prices, { x: 78, y: 28, w: 46, h: 28, gap: 4, size: 14, idx: false })
      + K.grid(cells, { x0: 78, y0: 66, cs: 50, size: 15, hl, rowLab: ['hold', 'sold', 'rest'] }) + cap(c);
  };
  fr.push(view(-1, {}, 'buy/sell with a 1-day cooldown after selling. 3 states\nper day: hold, just sold, rest (no share)'));
  const notes = ['day 0: buy at 1 → hold = −1; resting = 0', 'hold = max(keep, rest − price); sold = hold + price; rest = max(rest, sold)', 'day 2 (price 3): sell now → sold = −1 + 3 = 2', 'day 3 (price 0): after the sale rest = 2, buy at 0 → hold = 1', 'day 4 (price 2): sell → sold = 1 + 2 = 3'];
  prices.forEach((_, i) => fr.push(view(i, { [`0,${i}`]: C.orange, [`1,${i}`]: C.orange, [`2,${i}`]: C.orange }, notes[i])));
  fr.push(view(4, { '1,4': C.green, '2,4': C.green }, `answer = max(sold, rest) on the last day = ${Math.max(sold[4], rest[4])}\n(buy 1 sell 2, cooldown, buy 0 sell 2). O(n) time`));
  return svg(fr);
}

function dpTreeRob() {
  const tree = { v: 3, l: { v: 2, r: { v: 3 } }, r: { v: 3, r: { v: 1 } } };
  const lay = K.layoutBinary(tree, { top: 34, dy: 46 });
  const idOf = n => lay.find(r => r.n === n).id;
  const extra = {}, fr = [];
  const view = (cur, c) => K.drawTree(lay, { extra, hl: cur === null ? {} : { [cur]: C.orange }, r: 17, size: 15 }) + cap(c);
  fr.push(view(null, 'rob a tree of houses, never two directly linked.\neach node returns (rob it, skip it), children first'));
  const go = n => {
    if (!n) return [0, 0];
    const [lr, ls] = go(n.l), [rr, rs] = go(n.r);
    const rob = n.v + ls + rs, skip = Math.max(lr, ls) + Math.max(rr, rs);
    extra[idOf(n)] = `(${rob},${skip})`;
    fr.push(view(idOf(n), `node ${n.v}: rob = ${n.v} + skip(children) = ${rob}\nskip = best of each child = ${skip}`));
    return [rob, skip];
  };
  const [r, s] = go(tree);
  fr.push(view(idOf(tree), `answer max(${r}, ${s}) = ${Math.max(r, s)} (3 + 3 + 1). O(n) — one visit per node\nthe pair is the DP state: "is the parent robbed?"`));
  return svg(fr);
}

module.exports = {
  coinGreedy, intervalSchedule, mergeIntervals, meetingRooms, jumpGame, jumpGame2, huffman, fracKnapsack,
  dpDecode, dpWordBreak, dpMinPath, dpCoinWays, dpSubsetSum, dpPalSub, dpMatrixChain, dpStocks, dpTreeRob,
};
