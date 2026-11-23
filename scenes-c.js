// Scenes: graph basics, topological sort, cycles/bipartite, SCC, shortest
// paths (Dijkstra, Bellman-Ford, Floyd-Warshall, A*), MST + Union-Find,
// string matching (Rabin-Karp, KMP, Z) and convex hull.
const { P } = require('./concept-svgs');
const { W, C, svg, T, R, cap, line, row, rowX } = P;
const K = require('./scene-kit');

const E = (a, b, w, dir = false) => ({ a, b, w, dir });
const INF = '∞';

// ------------------------------------------------------------ graph basics

function graphBasics() {
  const N = [{ id: '0', x: 40, y: 60 }, { id: '1', x: 120, y: 30 }, { id: '2', x: 120, y: 110 }, { id: '3', x: 40, y: 130 }];
  const edges = [E('0', '1'), E('0', '2'), E('1', '2'), E('2', '3')];
  const g = gview => K.gview(N, edges, { showW: false, ...gview });
  const adj = { 0: [1, 2], 1: [0, 2], 2: [0, 1, 3], 3: [2] };
  const mat = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (adj[i].includes(j) ? 1 : 0)));
  const matHl = {}; mat.forEach((r, i) => r.forEach((v, j) => { if (v) matHl[`${i},${j}`] = C.aqua; }));
  return svg([
    g({}) + cap('a graph: vertices (circles) joined by edges (lines).\nhere 4 vertices and 4 undirected edges'),
    g({}) + K.grid(mat, { x0: 196, y0: 54, cs: 32, size: 14, hl: matHl, rowLab: [0, 1, 2, 3], colLab: [0, 1, 2, 3] }) + T(260, 30, 'adjacency matrix', { cls: 'lbl', fill: C.yellow })
      + cap('adjacency MATRIX: cell [i][j] = 1 if edge i–j.\nO(1) edge check, but O(V²) space'),
    g({}) + T(256, 30, 'adjacency list', { cls: 'lbl', fill: C.yellow }) + [0, 1, 2, 3].map(i => R(188, 38 + i * 34, 136, 28, { rx: 6 }) + T(196, 58 + i * 34, `${i} → [${adj[i].join(', ')}]`, { cls: 'sm', anchor: 'start', size: 15 })).join('')
      + cap('adjacency LIST: each vertex stores its neighbours.\nO(V + E) space → the default for sparse graphs'),
    g({}) + K.grid(mat, { x0: 196, y0: 54, cs: 32, size: 14, hl: { '2,3': C.green, '3,2': C.green }, rowLab: [0, 1, 2, 3], colLab: [0, 1, 2, 3] })
      + cap('undirected edge 2–3 appears twice (3,2 and 2,3);\ndirected graphs store only one direction'),
  ]);
}

// ------------------------------------------------------- topological sort

function topoSort() {
  const N = [{ id: '5', x: 60, y: 30 }, { id: '4', x: 300, y: 30 }, { id: '2', x: 60, y: 116 }, { id: '0', x: 180, y: 70 }, { id: '3', x: 180, y: 126 }, { id: '1', x: 300, y: 116 }];
  const edges = [['5', '2'], ['5', '0'], ['4', '0'], ['4', '1'], ['2', '3'], ['3', '1']].map(([a, b]) => E(a, b, undefined, true));
  const indeg = Object.fromEntries(N.map(n => [n.id, 0])), adj = Object.fromEntries(N.map(n => [n.id, []]));
  edges.forEach(e => { indeg[e.b]++; adj[e.a].push(e.b); });
  const queue = N.filter(n => indeg[n.id] === 0).map(n => n.id), order = [], gone = {}, fr = [];
  const view = (cur, c, newly = []) => {
    const fill = {}; order.forEach(n => { fill[n] = C.doneFill; });
    const over = {}; N.forEach(n => { if (!order.includes(n.id)) over[n.id] = indeg[n.id]; });
    const hl = cur ? { [cur]: C.orange } : {}; newly.forEach(n => { hl[n] = C.green; });
    return K.gview(N, edges, { fill, hl, over, edgeDim: gone, showW: false }) + K.chips('queue (indegree 0)', queue, 160, {}) + K.chips('topological order', order, 200, {}) + cap(c);
  };
  fr.push(view(null, 'order tasks so every prerequisite comes first (a DAG)\nnumbers = indegree (how many edges still point in)'));
  while (queue.length) {
    const u = queue.shift(); order.push(u);
    const freed = [];
    adj[u].forEach(v => { indeg[v]--; gone[edges.findIndex(e => e.a === u && e.b === v)] = true; if (indeg[v] === 0) { queue.push(v); freed.push(v); } });
    fr.push(view(u, `take ${u}, delete its outgoing edges${freed.length ? `\n${freed.join(', ')} now ha${freed.length > 1 ? 've' : 's'} indegree 0 → enqueue` : ''}`, freed));
  }
  fr.push(view(null, `order: ${order.join(' ')} — all ${N.length} placed, so no cycle\nleftover vertices would mean a cycle. O(V + E)`));
  return svg(fr);
}

// ----------------------------------------------- cycles and bipartite check

function cycleDirected() {
  const N = [{ id: 'A', x: 50, y: 80 }, { id: 'B', x: 140, y: 36 }, { id: 'C', x: 250, y: 36 }, { id: 'D', x: 250, y: 124 }, { id: 'E', x: 140, y: 124 }];
  const edges = [E('A', 'B', undefined, true), E('B', 'C', undefined, true), E('C', 'D', undefined, true), E('D', 'B', undefined, true), E('A', 'E', undefined, true)];
  const adj = {}; N.forEach(n => { adj[n.id] = []; }); edges.forEach(e => adj[e.a].push(e.b));
  const state = {}, fr = [];
  const view = (cur, c, eh = {}) => {
    const fill = {}, hl = {};
    Object.entries(state).forEach(([k, v]) => { fill[k] = v === 1 ? '#5a5638' : C.doneFill; hl[k] = v === 1 ? C.yellow : C.green; });
    if (cur) hl[cur] = C.orange;
    return K.gview(N, edges, { fill, hl, edgeHl: eh, showW: false }) + T(14, 186, '■ yellow = on the current DFS path (gray)', { cls: 'idx', anchor: 'start', fill: C.yellow })
      + T(14, 200, '■ green = fully explored (black)', { cls: 'idx', anchor: 'start', fill: C.green }) + cap(c);
  };
  fr.push(view(null, 'detect a cycle in a DIRECTED graph with DFS colors:\nwhite = new, gray = on the path, black = finished'));
  let cyc = false;
  (function dfs(u) {
    state[u] = 1;
    fr.push(view(u, `enter ${u}: mark it gray (on the current path)`));
    for (const v of adj[u]) {
      if (cyc) return;
      if (state[v] === 1) { cyc = true; fr.push(view(v, `${u} → ${v}: ${v} is GRAY, already on our path!\nback edge → a cycle exists`, { [edges.findIndex(e => e.a === u && e.b === v)]: C.red })); return; }
      if (!state[v]) dfs(v);
    }
    if (!cyc) { state[u] = 2; fr.push(view(u, `${u} fully explored → mark it black`)); }
  })('A');
  fr.push(view(null, 'reaching a gray vertex = cycle (B → C → D → B).\nreaching a black one is fine. O(V + E)'));
  return svg(fr);
}

function bipartiteScene(n, label, okText) {
  const cx = 180, cy = 92, rad = 64;
  const N = Array.from({ length: n }, (_, i) => ({ id: String(i), x: Math.round(cx + rad * 1.6 * Math.sin(2 * Math.PI * i / n)), y: Math.round(cy - rad * Math.cos(2 * Math.PI * i / n)) }));
  const edges = Array.from({ length: n }, (_, i) => E(String(i), String((i + 1) % n)));
  const adj = Object.fromEntries(N.map(x => [x.id, []])); edges.forEach(e => { adj[e.a].push(e.b); adj[e.b].push(e.a); });
  const color = {}, fr = [];
  const view = (c, cur = null, bad = null) => {
    const fill = {}, hl = {};
    Object.entries(color).forEach(([k, v]) => { fill[k] = v ? '#5b4a3a' : '#46564a'; hl[k] = v ? C.orange : C.green; });
    if (cur) hl[cur] = C.yellow;
    const eh = {}; if (bad !== null) eh[bad] = C.red;
    return K.gview(N, edges, { fill, hl, edgeHl: eh, showW: false, r: 17 }) + cap(c);
  };
  fr.push(view(label));
  color['0'] = 0;
  fr.push(view('start: give vertex 0 the first colour (green)', '0'));
  const q = ['0'];
  let bad = false;
  while (q.length && !bad) {
    const u = q.shift();
    for (const v of adj[u]) {
      if (!(v in color)) { color[v] = 1 - color[u]; q.push(v); fr.push(view(`neighbour ${v} of ${u} gets the OPPOSITE colour`, v)); }
      else if (color[v] === color[u]) { bad = true; fr.push(view(`${u} and ${v} are adjacent but have the SAME colour!\nan odd cycle → cannot 2-colour`, u, edges.findIndex(e => (e.a === u && e.b === v) || (e.a === v && e.b === u)))); break; }
    }
  }
  if (!bad) fr.push(view(okText));
  return svg(fr);
}
const bipartiteYes = () => bipartiteScene(6, '2-colouring a graph = split it into two groups with\nno edge inside a group (bipartite). BFS alternates colours', 'every edge joins green to orange → bipartite ✓\nO(V + E). exactly the graphs with no odd cycle');
const bipartiteNo = () => bipartiteScene(5, 'now a 5-cycle: colour with BFS, alternating\nand watch the last edge', '');

// ------------------------------------------------------------------- SCC

const SCC_N = [{ id: 'A', x: 50, y: 40 }, { id: 'B', x: 140, y: 40 }, { id: 'C', x: 95, y: 118 }, { id: 'D', x: 230, y: 60 }, { id: 'E', x: 300, y: 100 }, { id: 'F', x: 300, y: 28 }];
const SCC_E = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'E'], ['E', 'D'], ['E', 'F']];

function sccPass1() {
  const edges = SCC_E.map(([a, b]) => E(a, b, undefined, true));
  const adj = {}; SCC_N.forEach(n => { adj[n.id] = []; }); SCC_E.forEach(([a, b]) => adj[a].push(b));
  const seen = new Set(), finish = [], fr = [];
  const view = (cur, c) => {
    const fill = {}; finish.forEach(n => { fill[n] = C.doneFill; }); seen.forEach(n => { if (!fill[n]) fill[n] = '#5a5638'; });
    return K.gview(SCC_N, edges, { fill, hl: cur ? { [cur]: C.orange } : {}, showW: false }) + K.chips('finish order', finish, 196, {}) + cap(c);
  };
  fr.push(view(null, 'strongly connected components (SCC): groups where\nevery vertex can reach every other. Kosaraju, pass 1'));
  (function dfs(u) {
    seen.add(u);
    fr.push(view(u, `DFS enters ${u}`));
    adj[u].forEach(v => { if (!seen.has(v)) dfs(v); });
    finish.push(u);
    fr.push(view(u, `${u} is finished → append to the finish order`));
  })('A');
  fr.push(view(null, `finish order: ${finish.join(' ')}\nlast finished (A) sits in a "source" component. next: pass 2`));
  return svg(fr);
}

function sccPass2() {
  const rev = SCC_E.map(([a, b]) => [b, a]);
  const edges = rev.map(([a, b]) => E(a, b, undefined, true));
  const adj = {}; SCC_N.forEach(n => { adj[n.id] = []; }); rev.forEach(([a, b]) => adj[a].push(b));
  const order = ['A', 'B', 'D', 'E', 'F', 'C'];
  const cols = [C.green, C.orange, C.aqua, C.purple], comp = {}, fr = [];
  const view = (cur, c) => {
    const fill = {}, hl = {};
    Object.entries(comp).forEach(([k, v]) => { fill[k] = cols[v] + '44'; hl[k] = cols[v]; });
    if (cur) hl[cur] = C.yellow;
    return K.gview(SCC_N, edges, { fill, hl, showW: false }) + cap(c);
  };
  fr.push(view(null, 'pass 2: REVERSE every edge, then run DFS from the\nvertices in reverse finish order (A, B, D, E, F, C)'));
  let k = 0;
  for (const s of order) {
    if (s in comp) continue;
    const members = [];
    (function dfs(u) { comp[u] = k; members.push(u); adj[u].forEach(v => { if (!(v in comp)) dfs(v); }); })(s);
    fr.push(view(s, `DFS from ${s} on the reversed graph reaches ${members.join(', ')}\n→ one SCC: {${members.join(', ')}}`));
    k++;
  }
  fr.push(view(null, `${k} components: {A,B,C}, {D,E}, {F}.\ntwo DFS passes → O(V + E) (Tarjan does it in one)`));
  return svg(fr);
}

// ----------------------------------------------------------- shortest paths

const DJ_N = [{ id: 'A', x: 40, y: 95 }, { id: 'B', x: 110, y: 35 }, { id: 'C', x: 110, y: 155 }, { id: 'D', x: 220, y: 35 }, { id: 'E', x: 310, y: 95 }, { id: 'F', x: 220, y: 155 }];
const DJ_E = [E('A', 'B', 7), E('A', 'C', 9), E('A', 'F', 14), E('B', 'C', 10), E('B', 'D', 15), E('C', 'D', 11), E('C', 'F', 2), E('D', 'E', 6), E('E', 'F', 9)];

function dijkstra() {
  const adj = {}; DJ_N.forEach(n => { adj[n.id] = []; });
  DJ_E.forEach((e, i) => { adj[e.a].push([e.b, e.w, i]); adj[e.b].push([e.a, e.w, i]); });
  const dist = Object.fromEntries(DJ_N.map(n => [n.id, Infinity])); dist.A = 0;
  const done = new Set(), best = {}, fr = [];
  const view = (cur, c, eh = {}) => {
    const fill = {}; done.forEach(n => { fill[n] = C.doneFill; });
    const under = {}; DJ_N.forEach(n => { under[n.id] = dist[n.id] === Infinity ? INF : dist[n.id]; });
    const pq = DJ_N.filter(n => !done.has(n.id) && dist[n.id] < Infinity).sort((a, b) => dist[a.id] - dist[b.id]).map(n => `${n.id}:${dist[n.id]}`);
    const eh2 = { ...Object.fromEntries(Object.values(best).map(i => [i, C.green])), ...eh };
    return K.gview(DJ_N, DJ_E, { fill, hl: cur ? { [cur]: C.orange } : {}, under, edgeHl: eh2, size: 13 }) + K.chips('priority queue (node:dist)', pq, 206, { w: 44 }) + cap(c);
  };
  fr.push(view(null, 'Dijkstra: shortest paths from A (no negative edges)\nalways expand the closest unfinished vertex'));
  while (true) {
    const cand = DJ_N.filter(n => !done.has(n.id) && dist[n.id] < Infinity).sort((a, b) => dist[a.id] - dist[b.id]);
    if (!cand.length) break;
    const u = cand[0].id; done.add(u);
    const upd = [], eh = {};
    adj[u].forEach(([v, w, i]) => { if (!done.has(v) && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; best[v] = i; upd.push(`${v}=${dist[v]}`); eh[i] = C.orange; } });
    fr.push(view(u, `pop ${u} (dist ${dist[u]}) — it is final now${upd.length ? `\nrelax: ${upd.join(', ')}` : '\nno shorter routes found'}`, eh));
  }
  fr.push(view(null, 'green edges = shortest-path tree from A.\nwith a binary heap: O((V + E) log V)'));
  return svg(fr);
}

function bellmanFord() {
  const N = [{ id: 'S', x: 40, y: 95 }, { id: 'A', x: 150, y: 40 }, { id: 'B', x: 150, y: 150 }, { id: 'C', x: 300, y: 95 }];
  const ed = [E('A', 'C', 2, true), E('B', 'C', 6, true), E('B', 'A', -3, true), E('S', 'B', 5, true), E('S', 'A', 4, true)];
  const dist = { S: 0, A: Infinity, B: Infinity, C: Infinity };
  const fr = [];
  const view = (eh, c) => {
    const under = {}; N.forEach(n => { under[n.id] = dist[n.id] === Infinity ? INF : dist[n.id]; });
    return K.gview(N, ed, { under, edgeHl: eh, size: 14 }) + T(W / 2, 186, 'edge order: A→C, B→C, B→A, S→B, S→A', { cls: 'idx' }) + cap(c);
  };
  fr.push(view({}, 'Bellman-Ford handles NEGATIVE edges: V−1 times,\nrelax every edge: dist[v] = min(dist[v], dist[u]+w)'));
  for (let pass = 1; pass <= 4; pass++) {
    const eh = {}, ch = [];
    ed.forEach((e, i) => { if (dist[e.a] + e.w < dist[e.b]) { dist[e.b] = dist[e.a] + e.w; eh[i] = C.green; ch.push(`${e.b}=${dist[e.b]}`); } });
    fr.push(view(eh, ch.length ? `pass ${pass}: improved ${ch.join(', ')}` : `pass ${pass}: nothing improved → distances are final\n(stop early)`));
    if (!ch.length) break;
  }
  fr.push(view({}, 'S→B→A is 5 − 3 = 2, beating S→A = 4 — Dijkstra would\nmiss that. one extra pass still improving = negative cycle. O(V·E)'));
  return svg(fr);
}

function floydWarshall() {
  const n = 4, d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  [[0, 1, 3], [0, 3, 7], [1, 0, 8], [1, 2, 2], [2, 0, 5], [2, 3, 1], [3, 0, 2]].forEach(([a, b, w]) => { d[a][b] = w; });
  const show = () => d.map(r => r.map(v => (v === Infinity ? INF : v)));
  const fr = [];
  const view = (hl, c, top) => K.grid(show(), { x0: 100, y0: 50, cs: 46, size: 16, hl, rowLab: [0, 1, 2, 3], colLab: [0, 1, 2, 3] }) + T(W / 2, 28, top, { cls: 'sm', size: 13 }) + cap(c);
  fr.push(view({}, 'all-pairs shortest paths. d[i][j] = best known i → j.\nstart with direct edges (∞ = none)', 'initial distances'));
  for (let k = 0; k < n; k++) {
    const hl = {}, notes = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (d[i][k] + d[k][j] < d[i][j]) { notes.push(`d[${i}][${j}] = ${d[i][k]}+${d[k][j]} = ${d[i][k] + d[k][j]}`); d[i][j] = d[i][k] + d[k][j]; hl[`${i},${j}`] = C.green; }
    }
    fr.push(view(hl, notes.length ? `allow ${k} as a middle stop. improved: ${notes.slice(0, 3).join('; ')}${notes.length > 3 ? '…' : ''}` : `allow ${k} as a middle stop: no improvements`, `k = ${k}: route via vertex ${k}?`));
  }
  fr.push(view({}, 'after trying every vertex as an intermediate stop,\nthe matrix is final. O(V³) time, O(V²) space', 'final distances'));
  return svg(fr);
}

function aStar() {
  const g = ['S....', '.###.', '...#.', '###..'.replace('###..', '##.#.'), '....G'].map(s => s.split(''));
  // row3 was adjusted so a path exists along the top and right edge
  const rows = 5, cols = 5, goal = [4, 4];
  const h = (r, c) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
  const G = {}, parent = {}, closed = new Set(), open = new Set(['0,0']), fr = [];
  G['0,0'] = 0;
  const cell = (r, c) => g[r][c];
  const view = (cur, c, path = []) => {
    const cells = g.map((rw, r) => rw.map((ch, c2) => (ch === '#' ? '#' : closed.has(`${r},${c2}`) || open.has(`${r},${c2}`) ? (G[`${r},${c2}`] + h(r, c2)) : (ch === 'G' ? 'G' : ''))));
    const fill = {}, hl = {};
    g.forEach((rw, r) => rw.forEach((ch, c2) => { const k = `${r},${c2}`; if (ch === '#') fill[k] = '#232a2e'; else if (closed.has(k)) fill[k] = C.doneFill; else if (open.has(k)) fill[k] = '#3f4a52'; }));
    path.forEach(k => { hl[k] = C.green; });
    if (cur) hl[cur] = C.orange;
    return K.grid(cells, { cs: 40, y0: 24, fill, hl, size: 14, dim: Object.fromEntries(g.flatMap((rw, r) => rw.map((ch, c2) => [`${r},${c2}`, ch === '#']))) }) + cap(c);
  };
  fr.push(view(null, 'A*: Dijkstra + a guess. expand the cell with the\nsmallest f = g (cost so far) + h (distance left)'));
  let found = false;
  while (open.size && !found) {
    const k = [...open].sort((a, b) => (G[a] + h(...a.split(',').map(Number))) - (G[b] + h(...b.split(',').map(Number))) || h(...a.split(',').map(Number)) - h(...b.split(',').map(Number)))[0];
    open.delete(k); closed.add(k);
    const [r, c] = k.split(',').map(Number);
    if (r === goal[0] && c === goal[1]) { found = true; break; }
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc, nk = `${nr},${nc}`;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || cell(nr, nc) === '#' || closed.has(nk)) continue;
      if (G[nk] === undefined || G[k] + 1 < G[nk]) { G[nk] = G[k] + 1; parent[nk] = k; open.add(nk); }
    }
    fr.push(view(k, `expand (${r},${c}): g=${G[k]}, h=${h(r, c)}, f=${G[k] + h(r, c)}\nnumbers in cells are f = g + h`));
  }
  const path = []; let p = `${goal[0]},${goal[1]}`; while (p) { path.push(p); p = parent[p]; }
  fr.push(view(null, `goal reached with cost ${G[`${goal[0]},${goal[1]}`]}. the heuristic steered the search toward G,\nexploring far fewer cells than BFS/Dijkstra would`, path));
  void rows; return svg(fr);
}

// ------------------------------------------------------ MST and Union-Find

const MS_N = [{ id: 'A', x: 50, y: 60 }, { id: 'B', x: 180, y: 30 }, { id: 'C', x: 310, y: 60 }, { id: 'D', x: 110, y: 140 }, { id: 'E', x: 250, y: 140 }];
const MS_E = [E('A', 'B', 4), E('A', 'D', 2), E('B', 'C', 3), E('B', 'D', 5), E('B', 'E', 7), E('D', 'E', 6), E('C', 'E', 1)];

function kruskal() {
  const order = MS_E.map((e, i) => i).sort((a, b) => MS_E[a].w - MS_E[b].w);
  const par = {}; MS_N.forEach(n => { par[n.id] = n.id; });
  const find = x => (par[x] === x ? x : (par[x] = find(par[x])));
  const eh = {}, dim = {}, fr = [];
  let total = 0, cnt = 0;
  const view = (cur, c) => {
    const hl = {}; MS_N.forEach(n => { hl[n.id] = undefined; });
    const e = { ...eh }; if (cur !== null) e[cur] = C.orange;
    return K.gview(MS_N, MS_E, { edgeHl: e, edgeDim: dim, size: 14 }) + T(14, 186, 'sorted by weight: ' + order.map(i => `${MS_E[i].a}${MS_E[i].b}${MS_E[i].w}`).join(' '), { cls: 'idx', anchor: 'start' })
      + T(14, 202, `tree weight so far: ${total}`, { cls: 'idx', anchor: 'start', fill: C.green }) + cap(c);
  };
  fr.push(view(null, 'Kruskal: sort all edges, then take each edge unless it\nwould close a cycle (checked with Union-Find)'));
  for (const i of order) {
    const e = MS_E[i], ra = find(e.a), rb = find(e.b);
    if (ra === rb) { dim[i] = true; fr.push(view(i, `${e.a}–${e.b} (${e.w}): already connected → would make a cycle, SKIP`)); }
    else { par[ra] = rb; eh[i] = C.green; total += e.w; cnt++; fr.push(view(null, `${e.a}–${e.b} (${e.w}): joins two separate groups → TAKE it`)); }
    if (cnt === MS_N.length - 1) break;
  }
  fr.push(view(null, `V−1 = 4 edges chosen, total weight ${total}: the MST.\nO(E log E) for the sort`));
  return svg(fr);
}

function prim() {
  const inT = new Set(['A']), eh = {}, fr = [];
  let total = 0;
  const view = (cand, pick, c) => {
    const fill = {}; inT.forEach(n => { fill[n] = C.doneFill; });
    const e = { ...eh }; cand.forEach(i => { e[i] = C.aqua; }); if (pick !== null) e[pick] = C.orange;
    return K.gview(MS_N, MS_E, { fill, edgeHl: e, size: 14 }) + T(14, 190, `tree weight so far: ${total}`, { cls: 'idx', anchor: 'start', fill: C.green }) + cap(c);
  };
  fr.push(view([], null, 'Prim: grow ONE tree from A. repeatedly add the cheapest\nedge that leaves the tree'));
  while (inT.size < MS_N.length) {
    const cross = MS_E.map((e, i) => i).filter(i => inT.has(MS_E[i].a) !== inT.has(MS_E[i].b));
    const pick = cross.sort((a, b) => MS_E[a].w - MS_E[b].w)[0];
    fr.push(view(cross, pick, `edges leaving the tree: ${cross.map(i => `${MS_E[i].a}${MS_E[i].b}=${MS_E[i].w}`).join(', ')}\ncheapest: ${MS_E[pick].a}–${MS_E[pick].b} (${MS_E[pick].w})`));
    const e = MS_E[pick]; inT.add(e.a); inT.add(e.b); eh[pick] = C.green; total += e.w;
  }
  fr.push(view([], null, `all vertices connected, weight ${total} (same MST as Kruskal)\nwith a heap: O(E log V). good for dense graphs`));
  return svg(fr);
}

function unionFind() {
  const n = 6, par = [...Array(n).keys()], size = Array(n).fill(1), fr = [];
  const find = x => { while (par[x] !== x) x = par[x]; return x; };
  const forest = () => {
    const kids = Array.from({ length: n }, () => []);
    par.forEach((p, i) => { if (p !== i) kids[p].push(i); });
    const mk = i => ({ v: String(i), ch: kids[i].map(mk) });
    return { v: '', ch: par.map((p, i) => i).filter(i => par[i] === i).map(mk) };
  };
  const view = (hlIdx, c, hlNodes = {}) => {
    const lay = K.layoutNary(forest(), { top: 44, dy: 44, pad: 34 });
    const hl = {}; lay.forEach(r => { if (hlNodes[r.v]) hl[r.id] = hlNodes[r.v]; });
    return T(14, 18, 'parent[i]', { cls: 'idx', anchor: 'start' }) + row(par, { x: 14, y: 22, w: 40, h: 28, gap: 4, size: 14, hl: hlIdx, idx: true })
      + K.drawTree(lay, { hidden: new Set([0]), hl, r: 14, size: 13 }) + cap(c);
  };
  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    const [big, small] = size[ra] >= size[rb] ? [ra, rb] : [rb, ra];
    par[small] = big; size[big] += size[small];
    fr.push(view({ [small]: C.green }, `union(${a}, ${b}): roots ${ra} and ${rb} → attach the smaller\ntree (${small}) under the bigger one (${big})`, { [String(small)]: C.green, [String(big)]: C.aqua }));
  };
  fr.push(view({}, 'Union-Find: each set is a tree; parent[i] points up\nand a root points to itself. 6 sets to start'));
  union(0, 1); union(2, 3); union(1, 3); union(4, 5); union(3, 5);
  const path = []; let x = 3; while (par[x] !== x) { path.push(x); x = par[x]; }
  fr.push(view({ 3: C.orange }, `find(3): follow parents ${[3, ...path.slice(1), x].join(' → ')} to reach root ${x}`, { 3: C.orange }));
  path.forEach(p => { par[p] = x; });
  fr.push(view({ 3: C.green }, `path compression: re-point every node on the way\ndirectly at the root → future finds are 1 hop`, { 3: C.green }));
  fr.push(view({}, 'connected(1, 5)? find(1) = find(5) = 0 → yes.\nunion by size + compression → ~O(α(n)), nearly constant'));
  return svg(fr);
}

// ------------------------------------------------------------------ strings

function rabinKarp() {
  const t = '314159265', p = '159', m = 3, fr = [];
  const o = { y: 70, w: 34, h: 38, gap: 3, size: 16 };
  const x0 = (W - (9 * 34 + 8 * 3)) / 2;
  const win = (i, col) => P.R(x0 + i * 37 - 4, 64, m * 34 + (m - 1) * 3 + 8, 50, { fill: 'none', stroke: col, sw: 3, rx: 11 });
  const view = (i, hash, col, c, top) => row(t.split(''), { ...o, x: x0, hl: i < 0 ? {} : {} }) + (i >= 0 ? win(i, col) : '') + T(W / 2, 36, top, { cls: 'sm', size: 14 }) + (hash !== null ? T(W / 2, 150, `window hash = ${hash}`, { cls: 'sm', size: 15, fill: col }) : '') + cap(c);
  const target = +p;
  let h = +t.slice(0, m);
  fr.push(view(-1, null, C.aqua, 'find "159" in the text. compare a HASH of each window\nwith the pattern hash; only verify when hashes match', `pattern hash = ${target}`));
  for (let i = 0; i + m <= t.length; i++) {
    if (i > 0) { const out = +t[i - 1], inn = +t[i + m - 1]; const old = h; h = (h - out * 100) * 10 + inn; fr.push(view(i, h, C.aqua, `slide: (${old} − ${out}·100)·10 + ${inn} = ${h}\none O(1) update instead of re-reading ${m} digits`, `pattern hash = ${target}`)); }
    else fr.push(view(0, h, C.aqua, `first window "${t.slice(0, m)}" → hash ${h}`, `pattern hash = ${target}`));
    if (h === target) { fr.push(view(i, h, C.green, `${h} = ${target} → hashes match: compare the actual\nletters to be sure ("${t.slice(i, i + m)}" = "${p}") → match at index ${i}`, `pattern hash = ${target}`)); break; }
  }
  fr.push(view(-1, null, C.aqua, 'real versions use hash = (polynomial) mod prime, so\ndifferent windows can collide → always verify. avg O(n+m)', `pattern hash = ${target}`));
  return svg(fr);
}

function lpsOf(p) { const l = [0]; let k = 0; for (let i = 1; i < p.length; i++) { while (k && p[i] !== p[k]) k = l[k - 1]; if (p[i] === p[k]) k++; l.push(k); } return l; }

function kmpTable() {
  const p = 'abcabd', fr = [];
  const lps = [0];
  const o = { y: 60, w: 40, h: 40, gap: 4, size: 18 };
  const view = (upto, hl, c) => T(14, 54, 'pattern', { cls: 'idx', anchor: 'start' }) + row(p.split(''), { ...o, hl })
    + T(14, 134, 'lps[i] = longest prefix that is also a suffix of p[0..i]', { cls: 'idx', anchor: 'start' }) + row(p.split('').map((_, i) => (i <= upto ? lps[i] : null)), { ...o, y: 140, idx: false }) + cap(c);
  fr.push(view(0, {}, 'KMP preprocessing: for every prefix of the pattern,\nhow much of its END also matches its START?'));
  fr.push(view(0, { 0: C.green }, 'lps[0] = 0 (a single letter has no proper border)'));
  let k = 0;
  for (let i = 1; i < p.length; i++) {
    const fb = [];
    while (k && p[i] !== p[k]) { fb.push(k); k = lps[k - 1]; }
    const same = p[i] === p[k];
    if (same) k++;
    lps[i] = k;
    fr.push(view(i, { [i]: C.orange, [Math.max(same ? k - 1 : 0, 0)]: C.aqua }, `p[${i}]='${p[i]}': ${same ? `matches the border letter → lps = ${k}` : 'no border continues → lps = 0'}${fb.length ? `\n(fell back along earlier borders first)` : ''}`));
  }
  fr.push(view(p.length - 1, {}, 'lps = [0,0,0,1,2,0]: "ab" is both a prefix and a suffix\nof "abcab", so a mismatch jumps back only that far'));
  return svg(fr);
}

function kmpSearch() {
  const t = 'abcabcabd', p = 'abcabd', lps = lpsOf(p), fr = [];
  const w = 34, gap = 3, x0 = 14;
  const view = (i, j, status, c) => {
    const shift = i - j;
    const th = {}, ph = {};
    if (i < t.length) { th[i] = status === 'ok' ? C.green : status === 'bad' ? C.red : C.orange; ph[j] = th[i]; }
    let s = T(x0, 44, 'text', { cls: 'idx', anchor: 'start' }) + row(t.split(''), { x: x0, y: 50, w, h: 34, gap, size: 15, hl: th });
    s += T(x0 + Math.max(shift, 0) * (w + gap), 114, 'pattern', { cls: 'idx', anchor: 'start' }) + row(p.split(''), { x: x0 + Math.max(shift, 0) * (w + gap), y: 120, w, h: 34, gap, size: 15, hl: ph, idx: false });
    return s + cap(c);
  };
  fr.push(view(0, 0, '', 'find "abcabd" in "abcabcabd". on a mismatch KMP never\nmoves backwards in the text: it reuses the lps table'));
  let i = 0, j = 0;
  while (i < t.length) {
    if (t[i] === p[j]) {
      fr.push(view(i, j, 'ok', `t[${i}] = p[${j}] = '${t[i]}' ✓`));
      i++; j++;
      if (j === p.length) { fr.push(view(i - 1, j - 1, 'ok', `whole pattern matched, starting at index ${i - j}!`)); break; }
    } else if (j > 0) {
      fr.push(view(i, j, 'bad', `t[${i}]='${t[i]}' ≠ p[${j}]='${p[j]}' ✗ → slide the pattern so the\nlongest border lines up: j = lps[${j - 1}] = ${lps[j - 1]}`));
      j = lps[j - 1];
    } else { fr.push(view(i, j, 'bad', `t[${i}] ≠ p[0] → move on in the text`)); i++; }
  }
  fr.push(view(t.length, 0, '', 'i only moves forward and the pattern only slides by\nborders → O(n + m), vs O(n·m) for the naive scan'));
  return svg(fr);
}

function zAlgo() {
  const s = 'aabxaab', n = s.length, z = Array(n).fill(0), fr = [];
  z[0] = n;
  let l = 0, r = 0;
  const o = { y: 70, w: 40, h: 38, gap: 4, size: 18 };
  const view = (upto, cur, c) => {
    const hl = {}; if (cur !== null) hl[cur] = C.orange;
    let out = T(14, 64, 's', { cls: 'idx', anchor: 'start' }) + row(s.split(''), { ...o, hl });
    if (r > l) out += P.R(rowX(l, n, 40, 4) - 3, 64, (r - l) * 44 - 4 + 6, 50, { fill: 'none', stroke: C.aqua, sw: 3, rx: 10 });
    out += T(14, 144, 'z[i] = length of the longest match between s and s[i..]', { cls: 'idx', anchor: 'start' }) + row(z.map((v, i) => (i <= upto ? v : null)), { ...o, y: 150, hl: cur !== null ? { [cur]: C.green } : {}, idx: false });
    return out + cap(c);
  };
  fr.push(view(0, null, 'Z-algorithm: for every position, how long does the\nstring starting there match the start of s?'));
  for (let i = 1; i < n; i++) {
    let note;
    if (i < r) { z[i] = Math.min(r - i, z[i - l]); note = `inside the known match box [${l},${r - 1}] → start from z[${i - l}] = ${z[i]}`; } else note = 'outside any match box → compare from scratch';
    const before = z[i];
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] > r) { l = i; r = i + z[i]; }
    fr.push(view(i, i, `z[${i}] = ${z[i]}: ${note}${z[i] > before ? `\nextended by direct comparison` : ''}`));
  }
  fr.push(view(n - 1, null, 'the match box [l, r) skips repeated work → O(n).\nsearch: run on pattern+"$"+text, look for z = |pattern|'));
  return svg(fr);
}

// ------------------------------------------------------------- convex hull

const HULL = [[30, 70], [70, 130], [100, 60], [130, 160], [160, 100], [190, 40], [230, 140], [270, 90], [320, 120]];
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const sy = y => 205 - y;

function hullView(chainsDone, chain, cur, popTriple, c, chainCol = C.aqua) {
  let s = '';
  chainsDone.forEach(ch => { for (let i = 1; i < ch.length; i++) s += line(ch[i - 1][0], sy(ch[i - 1][1]), ch[i][0], sy(ch[i][1]), C.green, 3); });
  for (let i = 1; i < chain.length; i++) s += line(chain[i - 1][0], sy(chain[i - 1][1]), chain[i][0], sy(chain[i][1]), chainCol, 3);
  if (popTriple) { const [a, b, p] = popTriple; s += line(a[0], sy(a[1]), b[0], sy(b[1]), C.red, 3) + line(b[0], sy(b[1]), p[0], sy(p[1]), C.red, 3); }
  HULL.forEach(pt => {
    const inChain = chain.includes(pt) || chainsDone.some(ch => ch.includes(pt));
    s += `<circle cx='${pt[0]}' cy='${sy(pt[1])}' r='6' fill='${pt === cur ? C.orange : inChain ? C.aqua : C.cell}' stroke='${pt === cur ? C.orange : C.grey}' stroke-width='2'/>`;
  });
  return s + cap(c);
}

function hullChain(pts, label) {
  const chain = [], fr = [];
  return { chain, fr, run(done) {
    fr.push(hullView(done, [], null, null, label.intro));
    for (const p of pts) {
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 0) {
        fr.push(hullView(done, chain.slice(), p, [chain[chain.length - 2], chain[chain.length - 1], p], `the new point makes a clockwise turn at the middle\npoint → the middle point is inside: pop it`, label.col));
        chain.pop();
      }
      chain.push(p);
      fr.push(hullView(done, chain.slice(), p, null, `push the point: the chain still turns counter-clockwise`, label.col));
    }
    return chain;
  } };
}

function hullLower() {
  const sorted = HULL.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const h = hullChain(sorted, { intro: 'convex hull = tightest rubber band around the points.\nmonotone chain: sort by x, build the bottom chain', col: C.aqua });
  h.run([]);
  h.fr.push(hullView([], h.chain, null, null, 'lower hull done: only left turns remain.\nthe same scan going right-to-left gives the top chain'));
  return svg(h.fr);
}

function hullUpper() {
  const sorted = HULL.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lo = []; for (const p of sorted) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  const h = hullChain(sorted.slice().reverse(), { intro: 'upper hull: sweep right to left with the same rule\n(green = the finished lower hull)', col: C.orange });
  h.run([lo]);
  h.fr.push(hullView([lo, h.chain], [], null, null, `lower + upper chains join into the hull (${lo.length + h.chain.length - 2} vertices).\nO(n log n) for the sort, O(n) for the scans`));
  return svg(h.fr);
}

module.exports = {
  graphBasics, topoSort, cycleDirected, bipartiteYes, bipartiteNo, sccPass1, sccPass2,
  dijkstra, bellmanFord, floydWarshall, aStar, kruskal, prim, unionFind,
  rabinKarp, kmpTable, kmpSearch, zAlgo, hullLower, hullUpper,
};
