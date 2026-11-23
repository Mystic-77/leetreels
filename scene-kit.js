// Shared drawing helpers for the scene files: grids, binary/n-ary trees and
// general graphs. Everything returns SVG fragments; callers compose frames.
const { P } = require('./concept-svgs');
const { W, C, T, R, line, arrow, esc, f } = P;

const EDGE = '#56636a';

// 2D grid of cells. cells[r][c] may be a string/number/null. hl/fill are keyed "r,c".
function grid(cells, o = {}) {
  const { cs = 40, size = 16, hl = {}, fill = {}, rowLab = null, colLab = null, dim = {} } = o;
  const nr = cells.length, nc = cells[0].length;
  const x0 = o.x0 ?? (W - nc * cs) / 2, y0 = o.y0 ?? 30;
  let s = '';
  for (let r = 0; r < nr; r++) {
    for (let c = 0; c < nc; c++) {
      const k = `${r},${c}`, v = cells[r][c];
      s += R(x0 + c * cs, y0 + r * cs, cs - 3, cs - 3, { fill: fill[k] || C.cell, stroke: hl[k] || C.stroke, sw: hl[k] ? 3 : 2, rx: 6 });
      if (v !== null && v !== undefined && v !== '') s += T(x0 + c * cs + (cs - 3) / 2, y0 + r * cs + (cs - 3) / 2 + size * 0.34, v, { cls: 'val', size, fill: dim[k] ? C.grey : null });
    }
  }
  if (colLab) colLab.forEach((l, c) => { s += T(x0 + c * cs + (cs - 3) / 2, y0 - 7, l, { cls: 'idx' }); });
  if (rowLab) rowLab.forEach((l, r) => { s += T(x0 - 8, y0 + r * cs + (cs - 3) / 2 + 4, l, { cls: 'idx', anchor: 'end' }); });
  return s;
}

// ---- trees ---------------------------------------------------------------
// Binary node: { v, l, r }. x follows in-order position so nothing overlaps.
function layoutBinary(root, o = {}) {
  const { top = 30, dy = 48, pad = 26 } = o;
  const nodes = [];
  let idx = 0;
  (function walk(n, d, parent) {
    if (!n) return null;
    const rec = { id: nodes.length, v: n.v, d, parent, n };
    nodes.push(rec);
    // placeholder; x filled after in-order pass
    rec.l = walk(n.l, d + 1, rec.id);
    rec.x = null; rec.order = idx; // reassigned below
    rec.r = walk(n.r, d + 1, rec.id);
    return rec.id;
  })(root, 0, null);
  // in-order numbering
  const byNode = new Map(nodes.map(r => [r.n, r]));
  let k = 0;
  (function io(n) { if (!n) return; io(n.l); byNode.get(n).order = k++; io(n.r); })(root);
  const span = Math.max(k - 1, 1);
  nodes.forEach(r => { r.x = k === 1 ? W / 2 : pad + r.order * (W - 2 * pad) / span; r.y = top + r.d * dy; });
  return nodes;
}

// N-ary node: { v, ch: [] }. Leaves take consecutive slots; parents centre over children.
function layoutNary(root, o = {}) {
  const { top = 30, dy = 48, pad = 30 } = o;
  const nodes = [];
  let leaves = 0;
  (function walk(n, d, parent) {
    const rec = { id: nodes.length, v: n.v, d, parent, n, kids: [] };
    nodes.push(rec);
    (n.ch || []).forEach(c => rec.kids.push(walk(c, d + 1, rec.id)));
    if (!rec.kids.length) rec.slot = leaves++;
    return rec.id;
  })(root, 0, null);
  const maxSlot = Math.max(leaves - 1, 1);
  const xOf = id => {
    const r = nodes[id];
    if (r.slot !== undefined) return r.slot;
    const xs = r.kids.map(xOf);
    return (xs[0] + xs[xs.length - 1]) / 2;
  };
  nodes.forEach(r => { r.x = leaves === 1 ? W / 2 : pad + xOf(r.id) * (W - 2 * pad) / maxSlot; r.y = top + r.d * dy; });
  return nodes;
}

// hl/fill keyed by node id; hidden = Set of ids; extra = {id: text under node}; ring = Set of ids (double outline)
function drawTree(nodes, o = {}) {
  const { hl = {}, fill = {}, hidden = new Set(), extra = {}, ring = new Set(), r = 15, size = 14, edgeHl = {}, dim = {} } = o;
  let s = '';
  nodes.forEach(n => {
    if (n.parent === null || hidden.has(n.id) || hidden.has(n.parent)) return;
    const p = nodes[n.parent];
    s += line(p.x, p.y, n.x, n.y, edgeHl[n.id] || EDGE, edgeHl[n.id] ? 3 : 2);
  });
  nodes.forEach(n => {
    if (hidden.has(n.id)) return;
    const stroke = hl[n.id] || C.stroke;
    s += `<circle cx='${f(n.x)}' cy='${f(n.y)}' r='${r}' fill='${fill[n.id] || C.cell}' stroke='${stroke}' stroke-width='${hl[n.id] ? 3 : 2}'${dim[n.id] ? " stroke-dasharray='4'" : ''}/>`;
    if (ring.has(n.id)) s += `<circle cx='${f(n.x)}' cy='${f(n.y)}' r='${r + 4}' fill='none' stroke='${C.green}' stroke-width='2'/>`;
    s += T(n.x, n.y + size * 0.36, n.v, { cls: 'val', size });
    if (extra[n.id] !== undefined) s += T(n.x, n.y + r + 13, extra[n.id], { cls: 'lbl', fill: C.green });
  });
  return s;
}

// ---- graphs --------------------------------------------------------------
// nodes: [{id, x, y}]; edges: [{a, b, w, dir}] (a,b are node ids)
function gview(nodes, edges, o = {}) {
  const { hl = {}, fill = {}, edgeHl = {}, edgeDim = {}, under = {}, over = {}, r = 16, showW = true, size = 14, fillText = {} } = o;
  const by = Object.fromEntries(nodes.map(n => [n.id, n]));
  let s = '';
  edges.forEach((e, i) => {
    const a = by[e.a], b = by[e.b];
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const col = edgeHl[i] || (edgeDim[i] ? '#3c474c' : EDGE), sw = edgeHl[i] ? 3.5 : 2;
    const x1 = a.x + ux * r, y1 = a.y + uy * r, x2 = b.x - ux * (r + (e.dir ? 1 : 0)), y2 = b.y - uy * (r + (e.dir ? 1 : 0));
    s += e.dir ? arrow(x1, y1, x2, y2, col, sw) : line(x1, y1, x2, y2, col, sw);
    if (showW && e.w !== undefined) {
      const mx = (a.x + b.x) / 2 - uy * 10, my = (a.y + b.y) / 2 + ux * 10 + 3;
      s += T(mx, my, e.w, { cls: 'lbl', fill: edgeHl[i] ? C.green : C.yellow });
    }
  });
  nodes.forEach(n => {
    s += `<circle cx='${n.x}' cy='${n.y}' r='${r}' fill='${fill[n.id] || C.cell}' stroke='${hl[n.id] || C.stroke}' stroke-width='${hl[n.id] ? 3 : 2}'/>`;
    s += T(n.x, n.y + size * 0.36, n.label ?? n.id, { cls: 'val', size, fill: fillText[n.id] || null });
    if (under[n.id] !== undefined) s += T(n.x, n.y + r + 13, under[n.id], { cls: 'lbl', fill: C.green });
    if (over[n.id] !== undefined) s += T(n.x, n.y - r - 5, over[n.id], { cls: 'lbl', fill: C.aqua });
  });
  return s;
}

// A labelled row of chips (queue / stack / output lists) at a fixed y.
function chips(label, vals, y, o = {}) {
  const { w = 32, h = 28, gap = 4, hl = {}, x = 14 } = o;
  let s = T(x, y - 6, label, { cls: 'idx', anchor: 'start' });
  if (!vals.length) return s + T(x + 4, y + h / 2 + 4, '(empty)', { cls: 'idx', anchor: 'start' });
  vals.forEach((v, i) => {
    const cx = x + i * (w + gap);
    s += R(cx, y, w, h, { stroke: hl[i] || C.stroke, sw: hl[i] ? 3 : 2, rx: 6 }) + T(cx + w / 2, y + h / 2 + 5, v, { cls: 'val', size: 13 });
  });
  return s;
}

module.exports = { grid, layoutBinary, layoutNary, drawTree, gview, chips, EDGE };
