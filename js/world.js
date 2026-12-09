// World: places every cell of a slide (cellsPerMl × mountedMl of them) once, at load,
// on a deterministic seed, and answers "where is cell i at time t".
//
// Geometry (µm): the coverslip is a SIZE × SIZE square at [0,SIZE]². It is small (6 mm)
// so a million true-size cells sit ~6 µm apart and every field of view is busy. It is cut into
// TILE-sized tiles; cells are stored sorted by tile so rendering only touches tiles in
// view. Motion is a closed-form function of time (no state), so a million cells cost
// nothing until they are on screen. Interactions between cells (hunting, infection,
// chemotaxis…) will later run as an agent simulation for cells near the view, on top
// of this layer.
(function () {
  const SIZE = 6000, NT = 200, TILE = SIZE / NT;
  const TAU = Math.PI * 2, CARTOON = 1; // >1 draws bodies bigger than life (#size=2)

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function poisson(lambda, rnd) {
    if (lambda > 60) { // normal approximation
      const u = 1 - rnd(), v = rnd();
      return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v)));
    }
    const L = Math.exp(-lambda); let k = 0, p = 1;
    do { k++; p *= rnd(); } while (p > L);
    return k - 1;
  }
  const RUN_SPEED = 25;            // µm/s per unit of taxon speed
  const TUMBLE = 0.8;              // s: run-and-tumble reorientation (slowed from ~0.1 s for comfort)
  const STOP = 0.25, FLICK = 0.7;  // s: run-reverse-flick pause before reversing, and the flick turn
  const turn = (a, b) => { const d = b - a; return Math.atan2(Math.sin(d), Math.cos(d)); };
  const wp0 = { x: 0, y: 0 }, wp1 = { x: 0, y: 0 }, wp2 = { x: 0, y: 0 };
  function hash1(n) { const s = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return s - Math.floor(s); }
  // k-th waypoint of a swimmer: spread around the home spot by a jittered golden angle,
  // so runs have steady lengths (±~15%) and cross the home area at random-looking angles
  function waypoint(bx, by, R, p0, k, o) {
    const h1 = hash1(p0 * 1000 + k * 1.618), h2 = hash1(p0 * 777 + k * 2.718);
    const th = k * 2.39996 + (h1 - 0.5) * 0.9 + p0 * 6.283, r = R * (0.85 + 0.15 * h2);
    o.x = bx + Math.cos(th) * r; o.y = by + Math.sin(th) * r; return o;
  }
  // Run, reverse, flick (single polar flagellum, as in Vibrio). Each cycle j: swim forward
  // from near home out to B_j, stop, back up toward home (the cell keeps facing outward),
  // then the flagellum flicks and the cell turns about 90° to a random side before the
  // next run. B_j's direction is ψ_j = 103°·(j + 2·b_j) with b_j a coin flip, so each flick
  // turns ~75–130° either way and runs don't lock to a grid; a pure function of (cell, j).
  function runReverseFlick(bx, by, R, v, t, p0, p, out) {
    const fwdT = R / v, revT = R / (v * 0.8), period = fwdT + STOP + revT + FLICK;
    const tt = t + p0 * 37, j = Math.floor(tt / period); let tau = tt - j * period;
    const home = (n, o) => { o.x = bx + (hash1(p0 * 331 + n * 3.3) - 0.5) * R * 0.3; o.y = by + (hash1(p0 * 519 + n * 4.7) - 0.5) * R * 0.3; return o; };
    const psi = n => (Math.PI / 2 + 0.22) * (n + 2 * (hash1(p0 * 913 + n * 7.7) < 0.5 ? 0 : 1)) + (hash1(p0 * 97 + n * 1.9) - 0.5) * 0.5 + p0 * 6.283;
    home(j - 1, wp0); home(j, wp2);
    const r = R * (0.8 + 0.2 * hash1(p0 * 61 + j * 5.1)), ps = psi(j);
    wp1.x = bx + Math.cos(ps) * r; wp1.y = by + Math.sin(ps) * r;
    const out1 = Math.atan2(wp1.y - wp0.y, wp1.x - wp0.x);               // forward heading
    const back = Math.atan2(wp1.y - wp2.y, wp1.x - wp2.x);               // facing while reversing
    if (tau < fwdT) { const f = tau / fwdT; out.x = wp0.x + (wp1.x - wp0.x) * f; out.y = wp0.y + (wp1.y - wp0.y) * f; out.a = out1; return out; }
    tau -= fwdT;
    if (tau < STOP) { const u = tau / STOP; out.x = wp1.x; out.y = wp1.y; out.a = out1 + turn(out1, back) * u; out.tb = 0.25 * Math.sin(u * Math.PI); return out; }
    tau -= STOP;
    if (tau < revT) { const f = tau / revT; out.x = wp1.x + (wp2.x - wp1.x) * f; out.y = wp1.y + (wp2.y - wp1.y) * f; out.a = back; out.rev = 1; return out; }
    tau -= revT; // flick: swing round to the next run's heading with a soft overshoot
    const nb = psi(j + 1), nr = R * (0.8 + 0.2 * hash1(p0 * 61 + (j + 1) * 5.1));
    const next = Math.atan2(by + Math.sin(nb) * nr - wp2.y, bx + Math.cos(nb) * nr - wp2.x);
    const u = tau / FLICK, sm = u * u * (3 - 2 * u), e = sm * (1 + 0.12 * Math.sin(Math.PI * sm)); // gentle, small overshoot
    out.x = wp2.x; out.y = wp2.y; out.a = back + turn(back, next) * e; out.tb = Math.sin(u * Math.PI); return out;
  }
  const MOVE = { drift: 0, swim: 1, dart: 2, glide: 3, north: 4, corkscrew: 5, hitch: 6 };

  function rarityOf(p) {
    if (p >= 0.05) return { stars: 1, label: 'Common' };
    if (p >= 0.01) return { stars: 2, label: 'Uncommon' };
    if (p >= 0.001) return { stars: 3, label: 'Rare' };
    if (p >= 0.0001) return { stars: 4, label: 'Very rare' };
    return { stars: 5, label: 'Legendary' };
  }

  // Taxonomy map (#layout=tree): a squarified treemap (Bruls, Huizing & van Wijk 2000) of
  // phylum → class → family → taxon over the coverslip, each box's area ∝ its share of cells.
  const GAP = [0, 0, 0, 0], LEAF_GAP = 0; // µm between sibling boxes, by nesting level (none: boxes tile edge to edge)
  const rankOf = (L, r) => ((L.match(new RegExp('(?:^|;)' + r + '__([^;]*)')) || [])[1] || '').replace(/_[A-Z]+$/, '').replace(/"/g, '');
  function squarify(items, x0, y0, x1, y1) { // items sorted biggest first; sets x0..y1 on each
    let i = 0, rest = items.reduce((s, c) => s + c.v, 0);
    while (i < items.length) {
      const w = x1 - x0, h = y1 - y0, scale = w * h / rest, side = Math.min(w, h), mx = items[i].v * scale;
      let j = i, sum = 0, worst = Infinity;
      while (j < items.length) { // grow the row while its worst aspect ratio improves
        const a = items[j].v * scale, s2 = sum + a, wst = Math.max(side * side * mx / (s2 * s2), s2 * s2 / (side * side * a));
        if (wst > worst) break;
        worst = wst; sum = s2; j++;
      }
      const thick = sum / side; let off = 0;
      for (let q = i; q < j; q++) {
        const c = items[q], len = c.v * scale / thick;
        if (w >= h) { c.x0 = x0; c.x1 = x0 + thick; c.y0 = y0 + off; c.y1 = y0 + off + len; }
        else { c.y0 = y0; c.y1 = y0 + thick; c.x0 = x0 + off; c.x1 = x0 + off + len; }
        off += len;
      }
      if (w >= h) x0 += thick; else y0 += thick;
      rest -= sum / scale; i = j;
    }
  }
  function treemap(taxa) {
    const root = { kids: [], map: {}, v: 0 };
    taxa.forEach((T, k) => { // taxa come biggest first, so a phylum's tint is its commonest member's colour
      const L = T.lineage || '', path = [T.group || rankOf(L, 'p') || 'Unknown', rankOf(L, 'c'), rankOf(L, 'f')];
      let node = root; root.v += T.frac;
      for (const nm of path) {
        let c = node.map[nm];
        if (!c) { c = node.map[nm] = { name: nm, kids: [], map: {}, v: 0, tint: node.tint || T.color }; node.kids.push(c); }
        c.v += T.frac; node = c;
      }
      node.kids.push({ name: String(T.name).replace(/"/g, ''), k, v: T.frac, kids: [], tint: node.tint });
    });
    // drop levels that add nothing: a rank with one sub-rank takes its children; a lone taxon replaces its rank
    (function tidy(n, d) {
      n.kids.forEach(c => tidy(c, d + 1));
      while (n.kids.length === 1 && n.kids[0].k == null) n.kids = n.kids[0].kids;
      if (d > 0) n.kids = n.kids.map(c => c.k == null && c.kids.length === 1 && c.kids[0].k != null ? c.kids[0] : c);
    })(root, 0);
    const nodes = [], rect = new Float32Array(taxa.length * 4);
    (function lay(n, level, parent) {
      if (level > 0) { n.level = level; n.parent = parent; parent = nodes.push(n) - 1; }
      if (n.k != null) {
        const T = taxa[n.k], m = Math.min((T.len || 1) * 0.6 + 1, (n.x1 - n.x0) / 4, (n.y1 - n.y0) / 4); // keep bodies off the border
        rect.set([n.x0 + m, n.y0 + m, n.x1 - m, n.y1 - m], n.k * 4); return;
      }
      n.kids.sort((a, b) => b.v - a.v);
      squarify(n.kids, n.x0, n.y0, n.x1, n.y1);
      for (const c of n.kids) {
        const g = Math.min((c.k != null ? LEAF_GAP : GAP[Math.min(level + 1, 3)]) / 2, (c.x1 - c.x0) / 4, (c.y1 - c.y0) / 4);
        c.x0 += g; c.y0 += g; c.x1 -= g; c.y1 -= g; delete c.map;
        lay(c, level + 1, parent);
      }
    })(Object.assign(root, { x0: 40, y0: 40, x1: SIZE - 40, y1: SIZE - 40 }), 0, -1);
    return { nodes, rect };
  }

  // Tree of life (#layout=phylo): a circular cladogram of the slide's microbes from their GTDB lineage
  // (domain → phylum → class → order → family → genus → microbe), rooted at the middle of the coverslip.
  // Each microbe owns a wedge at the rim (its share of the circle grows with its abundance). Its other cells are
  // spread along the branches from the root out to its tip, so every branch holds a mixture of all the microbes
  // beyond it, and the trunk is the whole drop.
  const PC = SIZE / 2, PR0 = 2250, PR1 = 2850, PDEPTH = 7, PLEAF = 0.45;
  // the GTDB tree (js/phylo-gtdb.js, built by tools/build_gtdb_tree.py): parsed once into { id, len, kids }
  let GTDB = null;
  function gtdbTree() {
    if (GTDB || !window.MM_GTDB_TREE) return GTDB;
    const t = window.MM_GTDB_TREE, stack = []; let cur = { len: 0, kids: [] }, i = 0; const root = cur;
    while (i < t.length) {
      const ch = t[i];
      if (ch === '(') { const c = { len: 0, kids: [] }; cur.kids.push(c); stack.push(cur); cur = c; i++; }
      else if (ch === ',') { const c = { len: 0, kids: [] }; stack[stack.length - 1].kids.push(c); cur = c; i++; }
      else if (ch === ')') { cur = stack.pop(); i++; }
      else if (ch === ':') { let j = i + 1; while (j < t.length && !',();'.includes(t[j])) j++; cur.len = +t.slice(i + 1, j); i = j; }
      else if (ch === ';') break;
      else { let j = i; while (j < t.length && !',():;'.includes(t[j])) j++; cur.id = t.slice(i, j); i = j; }
    }
    return (GTDB = root);
  }
  const RANKS = ['d', 'p', 'c', 'o', 'f', 'g'];
  // the GTDB tree pruned to this slide's microbes; each clade is named by the deepest rank all its microbes
  // share, when that says more than its parent clade's name. Microbes missing from the tree hang from the root.
  function gtdbNodes(taxa) {
    const G = gtdbTree(), byId = {}; taxa.forEach((T, k) => { byId[T.id] = k; });
    const seen = new Set();
    function prune(g) {
      if (!g.kids.length) { const k = byId[g.id]; if (k == null) return null; seen.add(k); return { k, len: g.len, kids: [] }; }
      const ks = g.kids.map(prune).filter(Boolean);
      if (!ks.length) return null;
      if (ks.length === 1) { ks[0].len += g.len; return ks[0]; }
      return { len: g.len, kids: ks };
    }
    let root = (G && prune(G)) || { len: 0, kids: [] };
    if (root.k != null) root = { len: 0, kids: [root] }; // a slide with a single microbe
    root.len = 0;
    taxa.forEach((T, k) => { if (!seen.has(k)) root.kids.push({ k, len: 1, kids: [] }); });
    let maxD = 0;
    (function walk(n, dist, parentShared) {
      n.dist = dist; maxD = Math.max(maxD, dist);
      if (n.k != null) { const T = taxa[n.k]; Object.assign(n, { leaf: true, name: T.nickname || T.name, v: T.frac, tint: T.color, d: PDEPTH, lin: T.lineage || '' }); return; }
      n.kids.forEach(c => walk(c, dist + c.len, null));
      n.v = n.kids.reduce((a, c) => a + c.v, 0);
      const big = n.kids.reduce((a, c) => (c.v > a.v ? c : a)); n.tint = big.tint;
      const lins = []; (function gl(x) { if (x.leaf) lins.push(x.lin); else x.kids.forEach(gl); })(n);
      n.shared = -1; n.name = '';
      for (let r = 0; r < RANKS.length; r++) { const nm = rankOf(lins[0], RANKS[r]); if (nm && lins.every(L => rankOf(L, RANKS[r]) === nm)) { n.shared = r; n.sharedName = nm; } else break; }
    })(root, 0, null);
    (function label(n, parentShared) { // named only where the shared rank goes deeper than the parent's
      if (n.leaf) return;
      if (n.shared > parentShared) { n.name = n.sharedName.replace(/_[A-Z]+$/, ''); n.d = n.shared + 1; } else n.d = 6;
      n.kids.forEach(c => label(c, Math.max(parentShared, n.shared)));
    })(root, -1);
    root.d = 0;
    // scale to the 90th-percentile tip distance, so a few very long branches don't squeeze everything else
    // into the middle (those few reach the rim)
    const tips = []; (function tp(n) { if (n.leaf) tips.push(n.dist); else n.kids.forEach(tp); })(root);
    tips.sort((a, b) => a - b); const scale = tips.length ? tips[Math.floor(tips.length * 0.9)] || maxD : maxD;
    (function radius(n) { n.r = scale ? PR0 * Math.min(1, n.dist / scale) : 0; n.kids.forEach(radius); })(root);
    return root;
  }
  function phylo(taxa, mode) {
    let root;
    if (mode === 'gtdb' && window.MM_GTDB_TREE) root = gtdbNodes(taxa);
    else {
    root = { kids: [], map: {}, v: 0, d: 0, name: '' };
    taxa.forEach((T, k) => {
      const L = T.lineage || ''; let node = root; root.v += T.frac;
      RANKS.forEach((r, i) => {
        const nm = (r === 'p' ? (T.group || rankOf(L, 'p')) : rankOf(L, r)) || '?';
        let c = node.map[nm];
        if (!c) { c = node.map[nm] = { name: nm === '?' ? '' : nm, rank: r, kids: [], map: {}, v: 0, d: i + 1, tint: node.tint || T.color }; node.kids.push(c); }
        c.v += T.frac; node = c;
      });
      node.kids.push({ name: T.nickname || T.name, k, v: T.frac, kids: [], d: PDEPTH, tint: T.color, leaf: true });
    });
    (function radius(n) { n.r = PR0 * n.d / PDEPTH; n.kids.forEach(radius); })(root);
    }
    // leaves in tree order, biggest clades first; each gets an angle span
    const leaves = [];
    (function order(n) { n.kids.sort((a, b) => b.v - a.v); for (const c of n.kids) { c.parent = n; if (c.leaf) leaves.push(c); else order(c); } })(root);
    const N = leaves.length; let a = -Math.PI / 2;
    for (const l of leaves) { const w = (0.35 / N + 0.65 * l.v) * TAU; l.a0 = a; l.a1 = a + w; l.a = a + w / 2; a += w; }
    (function ang(n) { if (n.leaf) return; n.kids.forEach(ang); n.a = (n.kids[0].a + n.kids[n.kids.length - 1].a) / 2; n.a0 = n.kids[0].a0; n.a1 = n.kids[n.kids.length - 1].a1; })(root);
    root.a = root.a || 0;
    const rad = d => PR0 * d / PDEPTH;
    if (root.kids.length === 1 && !root.kids[0].leaf) root.kids[0].r = Math.max(root.kids[0].r, 1);
    // each node's stem: an arc at its parent's radius from the parent's angle to its own, then a radial run out to its own radius
    const nodes = [];
    (function stem(n) {
      if (n !== root) {
        const p = n.parent, pr = p.r, nr = n.r, arc = Math.abs(n.a - p.a) * pr, run = nr - pr;
        Object.assign(n, { pa: p.a, pr, nr, arc, run, len: arc + run, hw: 5 + 55 * Math.sqrt(n.v) });
        nodes.push(n);
      }
      if (!n.leaf) n.kids.forEach(stem);
    })(root);
    const byK = []; for (const l of leaves) { const path = []; for (let n = l; n !== root; n = n.parent) path.unshift(n); let tot = 0; for (const n of path) tot += n.len; byK[l.k] = { path, tot, leaf: l }; }
    // where a cell of microbe k sits
    function place(k, rnd, out) {
      const P = byK[k];
      if (rnd() < PLEAF) { // in its wedge at the rim
        const span = P.leaf.a1 - P.leaf.a0, t = P.leaf.a0 + span * (0.08 + 0.84 * rnd()), r = Math.sqrt(PR0 * PR0 + rnd() * (PR1 * PR1 - PR0 * PR0));
        out.x = PC + Math.cos(t) * r; out.y = PC + Math.sin(t) * r; return;
      }
      let u = rnd() * P.tot, n = P.path[0];
      for (const q of P.path) { n = q; if (u <= q.len) break; u -= q.len; }
      const j = (rnd() + rnd() + rnd() - 1.5) * 1.15 * n.hw; // a soft band either side of the branch line
      if (u < n.arc) { const t = n.pa + (n.a - n.pa) * (u / Math.max(n.arc, 1e-6)), r = n.pr + j; out.x = PC + Math.cos(t) * r; out.y = PC + Math.sin(t) * r; }
      else { const r = n.pr + (u - n.arc), t = n.a + j / Math.max(r, 30); out.x = PC + Math.cos(t) * r; out.y = PC + Math.sin(t) * r; }
    }
    return { nodes, leaves, place, C: PC, R0: PR0, R1: PR1, rad };
  }

  function build(sample, catalogue, opts) {
    const total = Math.round(opts.cellsPerMl * opts.mountedMl);
    const ids = Object.keys(sample.mix).filter(id => catalogue[id] && sample.mix[id] > 0);
    ids.sort((a, b) => sample.mix[b] - sample.mix[a]);
    const sum = ids.reduce((s, id) => s + sample.mix[id], 0);
    const taxa = ids.map((id, k) => Object.assign({ id, k, frac: sample.mix[id] / sum }, catalogue[id]));
    const nick = {}; // the same nickname twice on one slide (two Polynucleobacter MAGs…) gets a number
    taxa.forEach(t => { const n = (nick[t.nickname] = (nick[t.nickname] || 0) + 1); if (n > 1) t.nickname += ' ' + n; });
    // Cartoon scale: bodies are drawn CARTOON× their real size so kids can see them at
    // ordinary magnifications. realLen/realWid keep the true size for the info card.
    taxa.forEach(t => {
      t.moveCode = MOVE[t.move] ?? 0; t.rarity = rarityOf(t.frac);
      const C = window.World.CARTOON;
      t.realLen = t.len; t.realWid = t.wid; t.len *= C; t.wid *= C; t.amp *= 1.5;
    });
    const cum = new Float64Array(taxa.length);
    let acc = 0; taxa.forEach((t, k) => { acc += t.frac; cum[k] = acc; });
    const hitchK = taxa.findIndex(t => t.move === 'hitch');

    const rnd = mulberry32(sample.seed || 1);
    const lambda = total / (NT * NT);
    const tileStart = new Uint32Array(NT * NT + 1);
    for (let i = 0; i < NT * NT; i++) tileStart[i + 1] = tileStart[i] + poisson(lambda, rnd);
    const n = tileStart[NT * NT];

    const x = new Float32Array(n), y = new Float32Array(n), ph = new Float32Array(n), ang = new Float32Array(n);
    const tax = new Uint16Array(n), host = new Int32Array(n).fill(-1);
    const count = new Uint32Array(taxa.length);
    const examples = taxa.map(() => []);
    const MINI = 200, mini = new Float32Array(MINI * MINI * 4); // minimap colour accumulator
    const rgb = taxa.map(t => hexRgb(t.color));

    const LAY = window.World.LAYOUT;
    if (LAY === 'tree' || LAY === 'phylo' || LAY === 'gtdb') { // taxonomy map / tree of life: cells start in their taxon's place
      const isPhylo = LAY !== 'tree', PH = isPhylo ? phylo(taxa, LAY) : null, pt = { x: 0, y: 0 };
      const { nodes, rect } = isPhylo ? { nodes: null, rect: null } : treemap(taxa), cnt = new Uint32Array(NT * NT + 1);
      const X = new Float32Array(n), Y = new Float32Array(n), P = new Float32Array(n), A = new Float32Array(n), K = new Uint16Array(n), tl = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const u = rnd();
        let lo = 0, hi = taxa.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
        K[i] = lo;
        if (isPhylo) { PH.place(lo, rnd, pt); X[i] = Math.max(1, Math.min(SIZE - 1, pt.x)); Y[i] = Math.max(1, Math.min(SIZE - 1, pt.y)); }
        else { const r = lo * 4; X[i] = rect[r] + rnd() * (rect[r + 2] - rect[r]); Y[i] = rect[r + 1] + rnd() * (rect[r + 3] - rect[r + 1]); }
        P[i] = rnd(); A[i] = rnd() * TAU;
        tl[i] = Math.min(NT - 1, Math.floor(Y[i] / TILE)) * NT + Math.min(NT - 1, Math.floor(X[i] / TILE)); cnt[tl[i] + 1]++;
      }
      for (let t = 0; t < NT * NT; t++) tileStart[t + 1] = tileStart[t] + cnt[t + 1];
      const fill = tileStart.slice(0, NT * NT);
      for (let i = 0; i < n; i++) { // counting sort by tile, so rendering still only touches tiles in view
        const j = fill[tl[i]]++;
        x[j] = X[i]; y[j] = Y[i]; ph[j] = P[i]; ang[j] = A[i]; tax[j] = K[i];
      }
      for (let i = 0; i < n; i++) { // epibionts don't ride on hosts here: they stay inside their own box
        const lo = tax[i], c = count[lo]++;
        if (c < 64) examples[lo].push(i); else if (rnd() < 64 / (c + 1)) examples[lo][Math.floor(rnd() * 64)] = i;
        const mi = (Math.floor(y[i] / SIZE * MINI) * MINI + Math.floor(x[i] / SIZE * MINI)) * 4, col = rgb[lo];
        mini[mi] += col[0]; mini[mi + 1] += col[1]; mini[mi + 2] += col[2]; mini[mi + 3]++;
      }
      return { sample, taxa, n, x, y, ph, ang, tax, host, count, examples, tileStart, mini, MINI, total, tree: nodes, rect, phylo: PH };
    }

    for (let tile = 0; tile < NT * NT; tile++) {
      const tx0 = (tile % NT) * TILE, ty0 = Math.floor(tile / NT) * TILE;
      const a = tileStart[tile], b = tileStart[tile + 1];
      for (let i = a; i < b; i++) {
        const u = rnd();
        let lo = 0, hi = taxa.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
        tax[i] = lo; x[i] = tx0 + rnd() * TILE; y[i] = ty0 + rnd() * TILE;
        ph[i] = rnd(); ang[i] = rnd() * TAU;
        const c = count[lo]++;
        if (c < 64) examples[lo].push(i); else if (rnd() < 64 / (c + 1)) examples[lo][Math.floor(rnd() * 64)] = i;
        const mi = (Math.floor(y[i] / SIZE * MINI) * MINI + Math.floor(x[i] / SIZE * MINI)) * 4, col = rgb[lo];
        mini[mi] += col[0]; mini[mi + 1] += col[1]; mini[mi + 2] += col[2]; mini[mi + 3]++;
      }
      if (hitchK >= 0) { // tiny epibionts ride on a neighbour in the same tile
        for (let i = a; i < b; i++) {
          if (tax[i] !== hitchK) continue;
          const pool = []; for (let j = a; j < b; j++) if (tax[j] !== hitchK) pool.push(j);
          if (pool.length) host[i] = pool[Math.floor(rnd() * pool.length)];
        }
      }
    }
    return { sample, taxa, n, x, y, ph, ang, tax, host, count, examples, tileStart, mini, MINI, total };
  }

  function hexRgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }

  // Position and heading of cell i at time t → out = {x, y, a}. On the taxonomy map the
  // wander is folded back (mirror bounce) at the edges of the cell's box, so it never leaves it.
  function pos(W, i, t, out) {
    move(W, i, t, out);
    const R = W.rect; if (!R) return W.anim ? blend(W, i, out) : out;
    const r = W.tax[i] * 4;
    for (let d = 0; d < 2; d++) {
      const a = R[r + d], b = R[r + 2 + d], w = b - a, v = d ? out.y : out.x;
      if (v >= a && v <= b) continue;
      let nv;
      if (w <= 0) nv = (a + b) / 2;
      else {
        let u = (v - a) % (2 * w); if (u < 0) u += 2 * w;
        if (u > w) { nv = a + 2 * w - u; out.a = d ? -out.a : Math.PI - out.a; } else nv = a + u;
      }
      if (d) out.y = nv; else out.x = nv;
    }
    return W.anim ? blend(W, i, out) : out;
  }
  // Layout switch animation: each new cell flies in from where a cell of the same microbe was on the old
  // layout. Starts are staggered a little per cell so the swarm streams rather than moving as one block.
  const ease = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  function animProgress(W) {
    const A = W.anim; if (!A) return 1;
    const p = (performance.now() - A.t0) / A.dur;
    if (p >= 1) { W.anim = null; return 1; }
    return Math.max(0, p);
  }
  function animEase(W, i, p) { return ease(Math.min(1, Math.max(0, (p - 0.35 * W.ph[i]) / 0.65))); }
  function blend(W, i, out) {
    const A = W.anim, p = (performance.now() - A.t0) / A.dur;
    if (p >= 1) { W.anim = null; return out; }
    const e = animEase(W, i, p);
    out.x = A.fx[i] + (out.x - A.fx[i]) * e; out.y = A.fy[i] + (out.y - A.fy[i]) * e;
    return out;
  }
  function animateFrom(oldW, W, t, dur) {
    const NTX = W.taxa.length, byTax = Array.from({ length: NTX }, () => []), tmp = {};
    for (let i = 0; i < oldW.n; i++) byTax[oldW.tax[i]].push(i);
    const fx = new Float32Array(W.n), fy = new Float32Array(W.n), used = new Uint32Array(NTX);
    for (let j = 0; j < W.n; j++) {
      const L = byTax[W.tax[j]];
      if (!L.length) { fx[j] = W.x[j]; fy[j] = W.y[j]; continue; }
      const i = L[used[W.tax[j]]++ % L.length]; fx[j] = oldW.x[i]; fy[j] = oldW.y[i]; // its old home spot
    }
    // index the new cells by the tile they start from, so the renderer can draw the ones leaving the view too
    const ot = new Uint32Array(W.n), oStart = new Uint32Array(NT * NT + 1), oIdx = new Uint32Array(W.n);
    for (let j = 0; j < W.n; j++) { ot[j] = Math.min(NT - 1, Math.max(0, Math.floor(fy[j] / TILE))) * NT + Math.min(NT - 1, Math.max(0, Math.floor(fx[j] / TILE))); oStart[ot[j] + 1]++; }
    for (let k = 0; k < NT * NT; k++) oStart[k + 1] += oStart[k];
    const fill = oStart.slice(0, NT * NT);
    for (let j = 0; j < W.n; j++) oIdx[fill[ot[j]]++] = j;
    W.anim = { fx, fy, oStart, oIdx, t0: performance.now(), dur, oldTree: oldW.tree || null };
  }
  function move(W, i, t, out) {
    const T = W.taxa[W.tax[i]], p0 = W.ph[i];
    const p = p0 * TAU, q = ((p0 * 7.13) % 1) * TAU, r = ((p0 * 13.7) % 1) * TAU;
    let code = T.moveCode;
    if (T.morph === 'stalked' && p0 < 0.5) code = 0; // stalked Caulobacter stays put
    const A = T.amp, f = T.speed * 0.35 * (0.8 + 0.4 * p0);
    let bx = W.x[i], by = W.y[i];
    out.tb = 0; out.rev = 0; // tumble/flick intensity 0..1 (flagella splay); swimming backwards
    switch (code) {
      case 1: case 2: { // flagellar swimmers
        const v = T.speed * RUN_SPEED * (0.8 + 0.4 * p0);   // typical run speed, µm/s
        if (T.flagella === 'polar') return runReverseFlick(bx, by, A, v, t, p0, p, out);
        // Run and tumble (peritrichous). Waypoints W_k circle the cell's home spot; run k
        // is a straight line from W_k to W_k+1, then the cell tumbles in place and comes
        // out pointing the new way. Each waypoint is a pure function of (cell, k), so any
        // moment costs O(1).
        const runT = 1.8 * A / v, period = runT + TUMBLE;
        const tt = t + p0 * 37, k = Math.floor(tt / period), tau = tt - k * period;
        waypoint(bx, by, A, p0, k, wp0); waypoint(bx, by, A, p0, k + 1, wp1);
        const dx = wp1.x - wp0.x, dy = wp1.y - wp0.y, head = Math.atan2(dy, dx);
        if (tau < runT) { const f = tau / runT; out.x = wp0.x + dx * f; out.y = wp0.y + dy * f; out.a = head; return out; }
        // tumble: a slow, wobbly turn from this heading to the next run's heading
        waypoint(bx, by, A, p0, k + 2, wp2);
        const next = turn(head, Math.atan2(wp2.y - wp1.y, wp2.x - wp1.x));
        const u = (tau - runT) / TUMBLE, e = u * u * (3 - 2 * u), bump = Math.sin(u * Math.PI);
        out.x = wp1.x + Math.sin(u * 5 + p) * 0.12 * bump; out.y = wp1.y + Math.cos(u * 4 + p) * 0.12 * bump;
        out.a = head + next * e + Math.sin(u * Math.PI * 2) * 0.3 * bump;
        out.tb = bump; return out;
      }
      case 5: { // corkscrew: smooth wander loops
        const ff = f;
        const dx = A * (Math.sin(ff * t + p) + 0.5 * Math.sin(1.7 * ff * t + q));
        const dy = A * (Math.sin(1.3 * ff * t + r) + 0.5 * Math.sin(0.8 * ff * t + p * 1.3));
        const vx = Math.cos(ff * t + p) + 0.85 * Math.cos(1.7 * ff * t + q);
        const vy = 1.3 * Math.cos(1.3 * ff * t + r) + 0.4 * Math.cos(0.8 * ff * t + p * 1.3);
        out.x = bx + dx; out.y = by + dy; out.a = Math.atan2(vy, vx); return out;
      }
      case 3: { // glide back and forth along the long axis
        const d = W.ang[i], s = A * Math.sin(f * t + p);
        out.x = bx + Math.cos(d) * s; out.y = by + Math.sin(d) * s;
        out.a = d + 0.04 * Math.sin(0.9 * t + q); return out;
      }
      case 4: { // magnetotactic: points north, bobs up and down
        out.x = bx + A * 0.25 * Math.sin(f * 0.7 * t + q);
        out.y = by - A * Math.sin(f * 0.6 * t + p);
        out.a = -Math.PI / 2 + 0.12 * Math.sin(1.3 * t + p); return out;
      }
      case 6: { // hitch a ride on the host's surface
        const h = W.host[i];
        if (h >= 0) {
          pos(W, h, t, out);
          const H = W.taxa[W.tax[h]];
          const th = p + 0.25 * t * (p0 > 0.5 ? 1 : -1);
          const rx = H.len / 2 + T.len * 0.35, ry = H.wid / 2 + T.len * 0.35;
          const lx = Math.cos(th) * rx, ly = Math.sin(th) * ry, ca = Math.cos(out.a), sa = Math.sin(out.a);
          out.x += lx * ca - ly * sa; out.y += lx * sa + ly * ca; out.a = th + out.a;
          return out;
        }
      } // falls through to drift
      default: {
        out.x = bx + A * Math.sin(0.7 * t + p) * 0.8; out.y = by + A * Math.sin(0.55 * t + q) * 0.8;
        out.a = W.ang[i] + 0.25 * Math.sin(0.15 * t + r); return out;
      }
    }
  }

  window.World = { CARTOON, LAYOUT: 'mix', SIZE, TILE, NT, build, pos, animateFrom, animProgress, animEase, rarityOf, hexRgb, mulberry32 };
})();
