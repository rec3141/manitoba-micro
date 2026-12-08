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
    const tax = new Uint8Array(n), host = new Int32Array(n).fill(-1);
    const count = new Uint32Array(taxa.length);
    const examples = taxa.map(() => []);
    const MINI = 200, mini = new Float32Array(MINI * MINI * 4); // minimap colour accumulator
    const rgb = taxa.map(t => hexRgb(t.color));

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

  // Position and heading of cell i at time t → out = {x, y, a}
  function pos(W, i, t, out) {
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

  window.World = { CARTOON, SIZE, TILE, NT, build, pos, rarityOf, hexRgb, mulberry32 };
})();
