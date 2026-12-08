// Cartoon cell renderer. drawCell works on any 2D context in screen pixels, so the
// field view, the microbe log icons and the info-card portrait all share it.
(function () {
  const TAU = Math.PI * 2;
  const INK = '#2a1b5c';
  const pal = {};

  function mix(hex, to, f) {
    const a = World.hexRgb(hex), b = World.hexRgb(to);
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(',') + ')';
  }
  function colors(T) {
    if (!pal[T.id]) pal[T.id] = { fill: T.color, ink: mix(T.color, INK, 0.72), light: mix(T.color, '#ffffff', 0.6), deep: mix(T.color, INK, 0.3) };
    return pal[T.id];
  }
  // tiny deterministic generator from a cell's phase, for per-cell shape detail
  function lcg(seed) { let s = Math.floor(seed * 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function capsule(c, L, W) {
    const r = W / 2, h = L / 2 - r;
    c.beginPath(); c.moveTo(-h, -r); c.lineTo(h, -r); c.arc(h, 0, r, -Math.PI / 2, Math.PI / 2);
    c.lineTo(-h, r); c.arc(-h, 0, r, Math.PI / 2, Math.PI * 1.5); c.closePath();
  }
  function body(c, col, lw, detail) {
    c.fillStyle = col.fill; c.fill();
    if (detail > 0) { c.lineWidth = lw; c.strokeStyle = col.ink; c.stroke(); }
  }
  function gloss(c, x, y, rx, ry, detail) {
    if (detail < 2) return;
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(x, y, rx, ry, -0.25, 0, TAU); c.fill();
    c.beginPath(); c.arc(x + rx * 1.25, y - ry * 0.2, Math.min(rx, ry) * 0.35, 0, TAU); c.fill();
  }
  // a thick stroked path with an ink rim: for curved and wiggly bodies
  function tube(c, pts, W, col, lw, detail) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (detail > 0) { c.strokeStyle = col.ink; c.lineWidth = W + lw * 2; c.stroke(); }
    c.strokeStyle = col.fill; c.lineWidth = W; c.stroke();
    if (detail > 1) {
      c.save(); c.translate(0, -W * 0.18); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = W * 0.28; c.stroke(); c.restore();
    }
  }
  function wave(c, x0, y0, dir, len, amp, phase, lw, color) {
    c.beginPath(); const n = 14;
    for (let j = 0; j <= n; j++) {
      const s = j / n, along = s * len, off = Math.sin(s * 9 - phase) * amp * (0.25 + s);
      const px = x0 + Math.cos(dir) * along - Math.sin(dir) * off, py = y0 + Math.sin(dir) * along + Math.cos(dir) * off;
      j ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.lineWidth = lw; c.strokeStyle = color; c.lineCap = 'round'; c.stroke();
  }

  function flagella(c, T, L, W, ph, t, k, col, tb) {
    const lw = Math.max(1.3 / k, 0.06), ph2 = t * (T.speed * 9 + 4) + ph * 20, a = 'rgba(42,27,92,0.75)';
    tb = tb || 0; // tumbling: the bundle flies apart
    if (T.flagella === 'polar') wave(c, -L / 2 + W * 0.1, 0, Math.PI + Math.sin(t * 3) * 0.7 * tb, L * 1.4 + 1.5, W * (0.45 + 0.6 * tb), ph2, lw, a);
    else if (T.flagella === 'tuft') for (const d of [-0.35, 0, 0.35]) wave(c, -L / 2 + W * 0.15, d * W, Math.PI + d * (1 + 2.5 * tb), L * 1.1 + 1, W * 0.3, ph2 + d * 3, lw, a);
    else if (T.flagella === 'peri') {
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1, ax = -L / 2 + W / 2 + (i >> 1) * (L - W) / 2;
        wave(c, ax, side * W * 0.45, Math.PI - side * (0.25 + 0.65 * tb + 0.3 * tb * Math.sin(t * 2.5 + i)), L * 0.9 + 0.8, W * 0.25, ph2 + i, lw, a);
      }
    }
  }

  // Draw the body in local µm coordinates (+x = heading). Returns face anchor {x,y,r} in µm.
  function shape(c, T, ph, t, k, detail) {
    const col = colors(T), L = T.len, W = T.wid;
    const lw = Math.min(Math.max(L * k * 0.05, 1.2), 3.2) / k;
    switch (T.morph) {
      case 'rod': capsule(c, L, W); body(c, col, lw, detail); gloss(c, -L * 0.15, -W * 0.2, L * 0.2, W * 0.12, detail); return { x: 0, y: 0, r: W * 0.55 };
      case 'spore': {
        capsule(c, L, W); body(c, col, lw, detail); gloss(c, -L * 0.15, -W * 0.2, L * 0.2, W * 0.12, detail);
        if (ph < 0.45 && detail > 0) { c.beginPath(); c.ellipse(L * 0.28, 0, W * 0.26, W * 0.33, 0, 0, TAU); c.fillStyle = '#fff6d6'; c.fill(); c.lineWidth = lw * 0.8; c.strokeStyle = col.ink; c.stroke(); }
        return { x: -L * 0.12, y: 0, r: W * 0.55 };
      }
      case 'coccus': case 'tiny': c.beginPath(); c.arc(0, 0, L / 2, 0, TAU); body(c, col, lw, detail); gloss(c, -L * 0.15, -L * 0.18, L * 0.14, L * 0.09, detail); return { x: 0, y: 0, r: L * 0.5 };
      case 'double': {
        c.beginPath(); c.arc(0, 0, L / 2, 0, TAU); body(c, col, lw, detail);
        if (detail > 0) { c.beginPath(); c.arc(0, 0, L * 0.36, 0, TAU); c.lineWidth = lw * 0.7; c.strokeStyle = col.deep; c.stroke(); }
        gloss(c, -L * 0.15, -L * 0.18, L * 0.12, L * 0.08, detail); return { x: 0, y: 0, r: L * 0.42 };
      }
      case 'squircle': {
        const r = W * 0.32; c.beginPath();
        c.moveTo(-L / 2 + r, -W / 2); c.lineTo(L / 2 - r, -W / 2); c.quadraticCurveTo(L / 2, -W / 2, L / 2, -W / 2 + r);
        c.lineTo(L / 2, W / 2 - r); c.quadraticCurveTo(L / 2, W / 2, L / 2 - r, W / 2); c.lineTo(-L / 2 + r, W / 2);
        c.quadraticCurveTo(-L / 2, W / 2, -L / 2, W / 2 - r); c.lineTo(-L / 2, -W / 2 + r); c.quadraticCurveTo(-L / 2, -W / 2, -L / 2 + r, -W / 2);
        body(c, col, lw, detail);
        if (detail > 0) { c.save(); c.setLineDash([W * 0.08, W * 0.08]); c.lineWidth = lw * 0.6; c.strokeStyle = col.light; c.strokeRect(-L / 2 + W * 0.1, -W / 2 + W * 0.1, L - W * 0.2, W - W * 0.2); c.restore(); }
        gloss(c, -L * 0.15, -W * 0.22, L * 0.16, W * 0.1, detail); return { x: 0, y: 0, r: W * 0.5 };
      }
      case 'vibrio': {
        const pts = []; for (let j = 0; j <= 12; j++) { const s = j / 12 - 0.5; pts.push(s * L, -Math.cos(s * Math.PI) * L * 0.22 + L * 0.11); }
        tube(c, pts, W, col, lw, detail); return { x: 0, y: -L * 0.1, r: W * 0.55 };
      }
      case 'stalked': {
        if (ph < 0.5 && detail > 0) { // stalk with holdfast at the back
          c.beginPath(); c.moveTo(-L / 2, 0); c.quadraticCurveTo(-L * 0.8, W * 0.4, -L * 1.05, W * 0.2);
          c.lineWidth = W * 0.18; c.strokeStyle = col.ink; c.lineCap = 'round'; c.stroke();
          c.beginPath(); c.arc(-L * 1.05, W * 0.2, W * 0.22, 0, TAU); c.fillStyle = '#fff1a8'; c.fill(); c.lineWidth = lw * 0.7; c.stroke();
        }
        const pts = []; for (let j = 0; j <= 12; j++) { const s = j / 12 - 0.5; pts.push(s * L, -Math.cos(s * Math.PI) * L * 0.16 + L * 0.08); }
        tube(c, pts, W, col, lw, detail); return { x: 0, y: -L * 0.07, r: W * 0.55 };
      }
      case 'spiral': {
        const pts = [], amp = W * 1.5, turns = 4.5, roll = t * T.speed * 5 + ph * TAU;
        for (let j = 0; j <= 48; j++) { const s = j / 48; pts.push((s - 0.5) * L, Math.sin(s * turns * TAU - roll) * amp * (0.6 + 0.4 * Math.sin(s * Math.PI))); }
        tube(c, pts, W, col, lw, detail); return { x: L * 0.46, y: pts[pts.length - 1], r: W * 0.75 };
      }
      case 'filament': {
        const n = Math.max(6, Math.round(L / W) - 2 + Math.floor(ph * 4)), sp = W * 0.92, x0 = -(n - 1) * sp / 2, het = Math.floor(ph * 5);
        let face = null;
        for (let i = 0; i < n; i++) {
          const bx = x0 + i * sp, by = Math.sin(i * 0.55 + t * 0.6 + ph * TAU) * W * 0.55, isHet = !T.noHet && i > 0 && (i + het) % 6 === 0;
          const r = isHet ? W * 0.58 : W * 0.5;
          c.beginPath(); c.arc(bx, by, r, 0, TAU);
          if (isHet) { c.fillStyle = '#fff3a6'; c.fill(); if (detail > 0) { c.lineWidth = lw; c.strokeStyle = col.ink; c.stroke(); } }
          else body(c, col, lw, detail);
          gloss(c, bx - r * 0.3, by - r * 0.35, r * 0.28, r * 0.17, detail);
          if (i === n - 1) face = { x: bx, y: by, r: r };
        }
        return face;
      }
      case 'colony': {
        const R = L / 2, g = lcg(ph), m = 9 + Math.floor(ph * 8);
        c.beginPath();
        for (let j = 0; j <= 24; j++) { const th = j / 24 * TAU, rr = R * (1 + 0.07 * Math.sin(th * 3 + ph * 9) + 0.04 * Math.sin(th * 5 + t * 0.5)); j ? c.lineTo(Math.cos(th) * rr, Math.sin(th) * rr) : c.moveTo(Math.cos(th) * rr, Math.sin(th) * rr); }
        c.closePath(); c.fillStyle = 'rgba(190,255,170,0.35)'; c.fill();
        if (detail > 0) { c.save(); c.setLineDash([R * 0.08, R * 0.06]); c.lineWidth = lw; c.strokeStyle = col.deep; c.stroke(); c.restore(); }
        for (let j = 0; j < m; j++) {
          const th = g() * TAU, rr = Math.sqrt(g()) * R * 0.72, cx = Math.cos(th) * rr, cy = Math.sin(th) * rr, cr = R * 0.15;
          if (Math.hypot(cx, cy - R * 0.05) < R * 0.3) continue; // leave room for the face
          c.beginPath(); c.arc(cx, cy, cr, 0, TAU); body(c, col, lw * 0.8, detail);
          gloss(c, cx - cr * 0.3, cy - cr * 0.35, cr * 0.28, cr * 0.18, detail);
        }
        return { x: 0, y: 0, r: R * 0.38 };
      }
      case 'star': {
        const R = W * 0.38, arms = 4 + Math.floor(ph * 3);
        for (let j = 0; j < arms; j++) {
          const th = j / arms * TAU + ph, ex = Math.cos(th) * R * 2.1, ey = Math.sin(th) * R * 2.1;
          tube(c, [Math.cos(th) * R * 0.6, Math.sin(th) * R * 0.6, ex, ey], R * 0.32, col, lw, detail);
          c.beginPath(); c.arc(ex, ey, R * 0.27, 0, TAU); body(c, col, lw, detail);
        }
        c.beginPath(); c.arc(0, 0, R, 0, TAU); body(c, col, lw, detail);
        gloss(c, -R * 0.35, -R * 0.4, R * 0.3, R * 0.18, detail); return { x: 0, y: 0, r: R };
      }
      case 'budding': {
        const bx = L * 0.32, br = W * 0.27 * (0.6 + 0.4 * ph);
        c.beginPath(); c.arc(bx, 0, br, 0, TAU); body(c, col, lw, detail);
        c.beginPath(); c.ellipse(-L * 0.1, 0, L * 0.36, W / 2, 0, 0, TAU); body(c, col, lw, detail);
        if (detail > 0) { c.fillStyle = col.deep; for (const [u, v] of [[-0.3, 0.25], [-0.05, 0.3], [0.12, 0.2]]) { c.beginPath(); c.arc(u * L, v * W, W * 0.04, 0, TAU); c.fill(); } }
        gloss(c, -L * 0.22, -W * 0.22, L * 0.13, W * 0.1, detail); return { x: -L * 0.1, y: 0, r: W * 0.48 };
      }
      case 'magneto': {
        c.beginPath(); c.ellipse(0, 0, L / 2, W / 2, 0, 0, TAU); body(c, col, lw, detail);
        if (detail > 0) { c.fillStyle = INK; for (let j = 0; j < 7; j++) { c.beginPath(); c.rect(-L * 0.33 + j * L * 0.11 - W * 0.04, W * 0.24 - W * 0.04, W * 0.08, W * 0.08); c.fill(); } }
        gloss(c, -L * 0.15, -W * 0.22, L * 0.16, W * 0.11, detail); return { x: 0, y: -W * 0.05, r: W * 0.45 };
      }
    }
    capsule(c, L, W); body(c, col, lw, detail); return { x: 0, y: 0, r: W * 0.5 };
  }

  // Face, drawn upright in screen space. r = face radius in px.
  function face(c, x, y, r, T, ph, t, look) {
    const mood = T.mood, blink = ((t * 0.27 + ph * 17) % 1) < 0.04;
    const ex = r * 0.42, ey = -r * 0.08, erx = r * 0.22, ery = r * 0.3;
    const lx = Math.cos(look) * erx * 0.3, ly = Math.sin(look) * ery * 0.25;
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = Math.max(1, r * 0.09);
    // blush
    c.fillStyle = mood === 'shy' ? 'rgba(255,80,140,0.55)' : 'rgba(255,110,150,0.38)';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.62, r * 0.28, r * 0.17, r * 0.09, 0, 0, TAU); c.fill(); }
    if (mood === 'cool') { // shades
      c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * ex, ey, erx * 1.35, ery * 0.85, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(-ex, ey - ery * 0.4); c.lineTo(ex, ey - ery * 0.4); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.8)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * ex - erx * 0.5, ey - ery * 0.3, erx * 0.35, ery * 0.18, -0.4, 0, TAU); c.fill(); }
    } else if (blink || mood === 'sleepy') {
      for (const s of [-1, 1]) { c.beginPath(); c.arc(s * ex, ey, erx, mood === 'sleepy' ? 0.15 : Math.PI + 0.3, mood === 'sleepy' ? Math.PI - 0.15 : -0.3, mood === 'sleepy' ? false : false); c.stroke(); }
    } else {
      for (const s of [-1, 1]) {
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(s * ex, ey, erx, ery, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.ellipse(s * ex + lx, ey + ly, erx * 0.68, ery * 0.74, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff';
        if (mood === 'sparkle') star(c, s * ex + lx - erx * 0.2, ey + ly - ery * 0.3, erx * 0.42);
        else { c.beginPath(); c.arc(s * ex + lx - erx * 0.25, ey + ly - ery * 0.3, erx * 0.26, 0, TAU); c.fill(); }
        c.beginPath(); c.arc(s * ex + lx + erx * 0.2, ey + ly + ery * 0.3, erx * 0.12, 0, TAU); c.fill();
      }
      if (mood === 'fierce') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * (ex + erx), ey - ery * 1.35); c.lineTo(s * (ex - erx * 0.8), ey - ery * 0.95); c.stroke(); }
    }
    // mouth
    c.beginPath();
    if (mood === 'shy') { c.moveTo(-r * 0.12, r * 0.33); c.quadraticCurveTo(-r * 0.04, r * 0.27, 0, r * 0.33); c.quadraticCurveTo(r * 0.06, r * 0.39, r * 0.12, r * 0.33); c.stroke(); }
    else if (mood === 'sparkle' || mood === 'fierce') {
      c.moveTo(-r * 0.18, r * 0.26); c.quadraticCurveTo(0, r * 0.58, r * 0.18, r * 0.26); c.closePath();
      c.fillStyle = '#ff5f87'; c.fill(); c.stroke();
      if (mood === 'fierce') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * 0.12, r * 0.27); c.lineTo(-r * 0.06, r * 0.38); c.lineTo(0, r * 0.27); c.fill(); }
    } else if (mood === 'sleepy') { c.ellipse(0, r * 0.33, r * 0.06, r * 0.08, 0, 0, TAU); c.stroke(); }
    else { c.arc(0, r * 0.22, r * 0.16, 0.2, Math.PI - 0.2); c.stroke(); }
    c.restore();
  }
  function star(c, x, y, r) {
    c.beginPath();
    for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.38 : r, th = j / 8 * TAU - Math.PI / 2; c.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr); }
    c.closePath(); c.fill();
  }

  // Genome-driven extras. Pili: short twitchy hairs round the body.
  function pili(c, L, W, ph, t, k) {
    c.strokeStyle = 'rgba(42,27,92,0.55)'; c.lineWidth = Math.max(1 / k, 0.04); c.lineCap = 'round';
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const th = j / 10 * TAU + ph * 3, ex = Math.cos(th) * L * 0.5, ey = Math.sin(th) * W * 0.5;
      const len = W * (0.35 + 0.25 * Math.sin(t * 1.7 + j * 2.3 + ph * 9));
      c.moveTo(ex, ey); c.lineTo(ex + Math.cos(th) * len, ey + Math.sin(th) * len * 1.6);
    }
    c.stroke();
  }
  // Gas vesicles (little air balloons) and light-catching pigment specks inside the cell.
  function insides(c, T, f, ph, k) {
    const r = f.r, g = lcg(ph + 0.37);
    if (T.photo) {
      c.fillStyle = T.photo === 'oxy' ? 'rgba(40,150,60,0.55)' : 'rgba(150,50,170,0.55)';
      for (let j = 0; j < 5; j++) { const th = g() * TAU, rr = r * (0.35 + 0.35 * g()); c.beginPath(); c.arc(f.x + Math.cos(th) * rr, f.y + Math.sin(th) * rr, r * 0.12, 0, TAU); c.fill(); }
    }
    if (T.gas) {
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.strokeStyle = 'rgba(42,27,92,0.5)'; c.lineWidth = Math.max(0.8 / k, 0.03);
      for (let j = 0; j < 4; j++) { const th = g() * TAU, rr = r * 0.5 * g(); c.beginPath(); c.ellipse(f.x + Math.cos(th) * rr, f.y + Math.sin(th) * rr, r * 0.2, r * 0.11, th, 0, TAU); c.fill(); c.stroke(); }
    }
  }

  // Draw one cell centred at screen (x,y), heading a, k = px per µm.
  function drawCell(c, T, x, y, a, ph, t, k, opts) {
    const Lpx = T.len * k;
    const detail = Lpx < 9 ? 0 : Lpx < 16 ? 1 : 2;
    c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    if (detail && Lpx > 16 && T.flagella !== 'none' && !(T.morph === 'stalked' && ph < 0.5)) flagella(c, T, T.len, T.wid, ph, t, k, colors(T), opts && opts.tumble);
    const small = T.morph === 'filament' || T.morph === 'colony';
    if (detail === 2 && T.pili && !small) pili(c, T.len, T.wid, ph, t, k);
    const f = shape(c, T, ph, t, k, detail);
    if (detail === 2 && f && (T.gas || T.photo)) insides(c, T, f, ph, k);
    c.restore();
    const fr = f ? f.r * k : 0;
    if (f && fr >= 4.5 && !(opts && opts.noFace)) {
      const ca = Math.cos(a), sa = Math.sin(a);
      face(c, x + (f.x * ca - f.y * sa) * k, y + (f.x * sa + f.y * ca) * k, fr, T, ph, t, a);
    }
    if (T.rarity && T.rarity.stars >= 5 && Lpx > 10) { // legendary sparkle
      c.fillStyle = 'rgba(255,255,255,0.9)';
      const s = (t * 1.3 + ph * 5) % 1, rr = Lpx * 0.75;
      star(c, x + Math.cos(ph * 9 + t) * rr, y + Math.sin(ph * 9 + t) * rr, Math.max(2, Lpx * 0.18) * Math.sin(s * Math.PI));
    }
  }

  window.Draw = { drawCell, colors, INK, star, mix };
})();
