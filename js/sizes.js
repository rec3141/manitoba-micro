// Familiar things at true size that students drag onto the slide from the 📏 tray: a dime, a grain of rice, a grain
// of sand, a human hair, a red blood cell and a bacterium. Each can be placed once (dropping it again moves it), and
// later drops lie on top of earlier ones. Units are µm, like the rest of the slide.
// Each object draws in its own local frame (centre, rotation); texture comes in octaves that fade in as you zoom,
// so there is always detail at about the screen's scale. When an object covers the whole view, only its surface is
// drawn (no huge outline paths).
(() => {
  const TAU = Math.PI * 2;
  const hash = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const INK = '#2a1b5c';

  // ---------- the objects (local frame: x along the length, µm) ----------
  const capsule = (c, hl, r) => { c.beginPath(); c.arc(-hl, 0, r, TAU / 4, TAU * 3 / 4); c.arc(hl, 0, r, -TAU / 4, TAU / 4); c.closePath(); };
  const inCapsule = (x, y, hl, r) => { const dx = Math.max(0, Math.abs(x) - hl); return dx * dx + y * y < r * r; };
  // sand grain outline: a lumpy rounded polygon, fixed by its seed
  const SAND = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, r = 250 * (0.82 + 0.3 * hash(i * 7.3 + 2)); return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.9]; });
  const inPoly = (x, y, pts) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  const sandPath = c => { c.beginPath(); const n = SAND.length; for (let i = 0; i <= n; i++) { const [x0, y0] = SAND[i % n], [x1, y1] = SAND[(i + 1) % n]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; i ? c.quadraticCurveTo(x0, y0, mx, my) : c.moveTo(mx, my); } c.closePath(); };

  const KINDS = [
    { k: 'dime', short: 'Dime', ssize: '18 mm', icon: 0.8, name: 'A dime', size: '18 mm across', R: 9000, thick: 1200, hx: 9000, hy: 9000,
      path: c => { c.beginPath(); c.arc(0, 0, 9000, 0, TAU); }, inside: (x, y) => x * x + y * y < 9000 * 9000,
      base: '#c9ced6', paint: paintDime, tex: texMetal },
    { k: 'rice', short: 'Rice grain', ssize: '7 mm', name: 'A grain of rice', size: '7 mm long', thick: 1700, hx: 3500, hy: 950,
      path: c => riceShape(c), inside: (x, y) => inCapsule(x, y, 2600, 950 * Math.min(1, 1.25 - Math.abs(x) / 3500 * 0.35)),
      base: '#f3eddc', paint: paintRice, tex: texRice },
    { k: 'sand', short: 'Sand grain', ssize: '0.5 mm', name: 'A grain of sand', size: '½ mm', thick: 400, hx: 300, hy: 260,
      path: sandPath, inside: (x, y) => inPoly(x, y, SAND), base: '#d9b98a', paint: paintSand, tex: texSand },
    { k: 'hair', short: 'Hair', ssize: '70 µm wide', name: 'A human hair', size: '70 µm wide', thick: 70, hx: 6500, hy: 35, labelAt: 1, iconS: 0.16,
      path: c => { c.beginPath(); c.rect(-6500, -35, 13000, 70); }, inside: (x, y) => Math.abs(x) < 6500 && Math.abs(y) < 35,
      base: '#5b3a24', paint: paintHair, tex: texHair },
    { k: 'rbc', short: 'Blood cell', ssize: '7.5 µm', name: 'A red blood cell', size: '7.5 µm', thick: 2.4, hx: 3.75, hy: 3.75,
      path: c => { c.beginPath(); c.arc(0, 0, 3.75, 0, TAU); }, inside: (x, y) => x * x + y * y < 3.75 * 3.75,
      base: '#c62c3b', paint: paintRbc, tex: texRbc },
    { k: 'bug', short: 'Bacterium', ssize: '2 µm', name: 'A bacterium', size: '2 µm', thick: 0.8, hx: 1, hy: 0.4,
      path: c => capsule(c, 0.6, 0.4), inside: (x, y) => inCapsule(x, y, 0.6, 0.4), base: '#7cc96e', paint: paintBug, under: (c, px) => { // pili
        c.strokeStyle = 'rgba(42,27,92,0.55)'; c.lineWidth = Math.max(px * 0.8, 0.012); c.lineCap = 'round';
        for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, x = Math.cos(t) * 0.9, y = Math.sin(t) * 0.4; c.beginPath(); c.moveTo(x * 0.8, y * 0.8); c.lineTo(x * 1.25, y * 1.6); c.stroke(); }
      } },
    { k: 'ladybug', short: 'Ladybug', ssize: '7 mm', name: 'A ladybug', size: '7 mm long', thick: 2500, hx: 3900, hy: 3300,
      path: c => { c.beginPath(); c.ellipse(-350, 0, 2950, 2750, 0, 0, TAU); c.moveTo(3700, 0); c.ellipse(2600, 0, 1100, 1700, 0, 0, TAU); },
      inside: (x, y) => ((x + 350) / 2950) ** 2 + (y / 2750) ** 2 < 1 || ((x - 2600) / 1100) ** 2 + (y / 1700) ** 2 < 1,
      base: '#d7261e', paint: paintLadybug, tex: texShell, under: underLadybug },
    { k: 'snow', short: 'Snowflake', ssize: '2 mm', name: 'A snowflake', size: '2 mm across', thick: 60, hx: 1000, hy: 1000,
      path: snowPath, inside: inSnow, base: '#e2f2ff', paint: paintSnow },
    { k: 'salt', short: 'Salt grain', ssize: '0.3 mm', name: 'A grain of salt', size: '0.3 mm', thick: 300, hx: 150, hy: 170,
      path: c => polyPath(c, SALT_HEX), inside: (x, y) => inPoly(x, y, SALT_HEX), base: '#eef4f8', paint: paintSalt, tex: texSalt },
    { k: 'tardi', short: 'Water bear', ssize: '0.3 mm', name: 'A tardigrade (water bear)', size: '0.3 mm long', thick: 90, hx: 175, hy: 85,
      path: tardiPath, inside: (x, y) => TARDI.some(([cx, r]) => (x - cx) ** 2 + y * y < r * r), base: '#d9b47a', paint: paintTardi, tex: texGranules, under: underTardi },
    { k: 'diatom', short: 'Diatom', ssize: '50 µm', name: 'A diatom', size: '50 µm across', thick: 10, hx: 25, hy: 25,
      path: c => { c.beginPath(); c.arc(0, 0, 25, 0, TAU); }, inside: (x, y) => x * x + y * y < 625, base: '#c9d68e', paint: paintDiatom },
    { k: 'pollen', short: 'Pollen', ssize: '30 µm', name: 'A grain of sunflower pollen', size: '30 µm', thick: 30, hx: 18, hy: 18,
      path: c => { c.beginPath(); c.arc(0, 0, 15, 0, TAU); }, inside: (x, y) => x * x + y * y < 225, base: '#f0b93a', paint: paintPollen, tex: texGranules, under: underPollen },
    { k: 'phage', short: 'Virus', ssize: '0.2 µm', name: 'A virus (a phage)', size: '0.2 µm', thick: 0.08, hx: 0.08, hy: 0.14,
      path: phagePath, inside: (x, y) => inPoly(x, y, PHAGE_HEAD) || (Math.abs(x) < 0.013 && y > -0.012 && y < 0.105), base: '#a996e0', paint: paintPhage, under: underPhage },
  ];
  // the tray lists them biggest first
  const ORDER = ['dime', 'ladybug', 'rice', 'snow', 'sand', 'salt', 'tardi', 'hair', 'diatom', 'pollen', 'rbc', 'bug', 'phage'];
  KINDS.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
  function polyPath(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }

  // ---------- ladybug ----------
  function underLadybug(c, px) {
    c.strokeStyle = '#1a1210'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 260;
    for (const sgn of [-1, 1]) for (const [x, kx] of [[1900, 900], [600, 300], [-900, -500]]) {
      c.beginPath(); c.moveTo(x, sgn * 2000); c.lineTo(x + kx * 0.4, sgn * 3000); c.lineTo(x + kx, sgn * 3250); c.stroke();
    }
    c.lineWidth = 110; for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(3400, sgn * 500); c.quadraticCurveTo(3900, sgn * 700, 3850, sgn * 1250); c.stroke(); }
  }
  function paintLadybug(c, px) {
    // wing cases: glossy red dome
    let g = c.createRadialGradient(-900, -1100, 200, -350, 0, 3200);
    g.addColorStop(0, '#ff7a5c'); g.addColorStop(0.45, '#e2301f'); g.addColorStop(0.85, '#b5170f'); g.addColorStop(1, '#7c0d08');
    c.fillStyle = g; c.beginPath(); c.ellipse(-350, 0, 2950, 2750, 0, 0, TAU); c.fill();
    // seven spots: one on the seam, three each side
    c.fillStyle = '#16100e';
    for (const [x, y, r] of [[1500, 0, 650], [600, -1500, 560], [600, 1500, 560], [-1100, -1800, 600], [-1100, 1800, 600], [-1300, -600, 480], [-1300, 600, 480]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.92, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(40,0,0,0.75)'; c.lineWidth = Math.max(px, 70); c.beginPath(); c.moveTo(1900, 0); c.lineTo(-3200, 0); c.stroke(); // the seam
    // pronotum: black with white cheek patches; head in front
    c.fillStyle = '#16100e'; c.beginPath(); c.ellipse(2350, 0, 750, 1650, 0, 0, TAU); c.fill();
    c.fillStyle = '#f4f0e6'; for (const sgn of [-1, 1]) { c.beginPath(); c.ellipse(2450, sgn * 1050, 420, 380, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#16100e'; c.beginPath(); c.ellipse(3150, 0, 520, 900, 0, 0, TAU); c.fill();
    c.fillStyle = '#f4f0e6'; for (const sgn of [-1, 1]) { c.beginPath(); c.arc(3350, sgn * 450, 120, 0, TAU); c.fill(); }
    // gloss
    g = c.createRadialGradient(-1200, -1400, 0, -1200, -1400, 1400); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(-1200, -1400, 1400, 700, -0.5, 0, TAU); c.fill();
  }
  function texShell(c, L, x, y, h, a) { // fine punctures in the shell
    if (h > 0.5) return;
    c.fillStyle = `rgba(60,0,0,${0.3 * a})`; c.beginPath(); c.arc(x, y, L * 0.06, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,190,170,${0.3 * a})`; c.beginPath(); c.arc(x - L * 0.02, y - L * 0.02, L * 0.025, 0, TAU); c.fill();
  }

  // ---------- snowflake: a six-armed dendrite ----------
  const SNOW_ARMS = [0, 1, 2, 3, 4, 5].map(i => i * TAU / 6);
  const SNOW_BR = [[330, 0.62], [520, 0.5], [700, 0.36], [850, 0.22]]; // distance along the arm, branch length as a share of what is left
  function rectAlong(c, x0, y0, ang, len, w) { const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy * w / 2, ny = dx * w / 2; c.moveTo(x0 + nx, y0 + ny); c.lineTo(x0 + dx * len + nx, y0 + dy * len + ny); c.lineTo(x0 + dx * len - nx, y0 + dy * len - ny); c.lineTo(x0 - nx, y0 - ny); c.closePath(); }
  function snowPath(c) {
    c.beginPath();
    for (let i = 0; i < 6; i++) { const t = i / 6 * TAU + TAU / 12; i ? c.lineTo(Math.cos(t) * 230, Math.sin(t) * 230) : c.moveTo(Math.cos(t) * 230, Math.sin(t) * 230); } c.closePath();
    for (const a of SNOW_ARMS) {
      rectAlong(c, 0, 0, a, 1000, 80);
      for (const [d, f] of SNOW_BR) for (const sg of [-1, 1]) rectAlong(c, Math.cos(a) * d, Math.sin(a) * d, a + sg * TAU / 6, (1000 - d) * f + 60, 55);
    }
  }
  function inSnow(x, y) {
    const r = Math.hypot(x, y); if (r < 200) return true; if (r > 1000) return false;
    const t = ((Math.atan2(y, x) % (TAU / 6)) + TAU / 6) % (TAU / 6), dt = Math.min(t, TAU / 6 - t);
    return r * Math.sin(dt) < 40;
  }
  function paintSnow(c, px) {
    const g = c.createRadialGradient(-200, -200, 0, 0, 0, 1000);
    g.addColorStop(0, 'rgba(255,255,255,0.97)'); g.addColorStop(0.6, 'rgba(214,236,255,0.95)'); g.addColorStop(1, 'rgba(170,210,245,0.95)');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(90,150,215,0.85)'; c.lineWidth = Math.max(px * 2.5, 6); c.stroke(); // icy edge, so it shows on pale glass
    // ridges down the middle of each arm and branch, and the plate's inner hexagons
    c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 16;
    c.beginPath(); for (const a of SNOW_ARMS) { c.moveTo(Math.cos(a) * 120, Math.sin(a) * 120); c.lineTo(Math.cos(a) * 990, Math.sin(a) * 990);
      for (const [d, f] of SNOW_BR) for (const sg of [-1, 1]) { const b = a + sg * TAU / 6, x = Math.cos(a) * d, y = Math.sin(a) * d, l = (1000 - d) * f + 50; c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); } }
    c.stroke();
    c.strokeStyle = 'rgba(120,175,230,0.6)'; c.lineWidth = 10;
    for (const r of [170, 110]) { c.beginPath(); for (let i = 0; i <= 6; i++) { const t = i / 6 * TAU + TAU / 12; i ? c.lineTo(Math.cos(t) * r, Math.sin(t) * r) : c.moveTo(Math.cos(t) * r, Math.sin(t) * r); } c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) { const a = SNOW_ARMS[i % 6], d = 200 + 700 * hash(i * 3.7); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 12, 0, TAU); c.fill(); } // glints
  }

  // ---------- salt: a little cube seen corner-on ----------
  const SALT_HEX = [[0, -170], [147, -85], [147, 85], [0, 170], [-147, 85], [-147, -85]];
  function paintSalt(c, px) {
    const face = (pts, col) => { polyPath(c, pts); c.fillStyle = col; c.fill(); };
    face([[0, -170], [147, -85], [0, 0], [-147, -85]], 'rgba(255,255,255,0.97)');
    face([[-147, -85], [0, 0], [0, 170], [-147, 85]], 'rgba(222,233,241,0.95)');
    face([[0, 0], [147, -85], [147, 85], [0, 170]], 'rgba(196,212,224,0.95)');
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-147, -85); c.lineTo(0, 0); c.lineTo(147, -85); c.moveTo(0, 0); c.lineTo(0, 170); c.stroke();
    // hopper steps on the top face
    c.strokeStyle = 'rgba(160,185,205,0.55)'; c.lineWidth = 4;
    for (const f of [0.7, 0.45, 0.22]) { polyPath(c, [[0, -85 - 85 * f], [147 * f, -85], [0, -85 + 85 * f], [-147 * f, -85]]); c.stroke(); }
  }
  function texSalt(c, L, x, y, h, a) { if (h < 0.3) { c.fillStyle = `rgba(150,170,190,${0.3 * a})`; c.fillRect(x, y, L * 0.12, L * 0.12); } else if (h > 0.85) { c.fillStyle = `rgba(255,255,255,${0.8 * a})`; c.beginPath(); c.arc(x, y, L * 0.04, 0, TAU); c.fill(); } }

  // ---------- tardigrade ----------
  const TARDI = [[-110, 50], [-40, 57], [30, 57], [95, 48], [140, 28]]; // body lobes along the length: [x, radius]
  function tardiPath(c) { c.beginPath(); for (const [x, r] of TARDI) { c.moveTo(x + r, 0); c.arc(x, 0, r, 0, TAU); } }
  function underTardi(c, px) {
    c.lineCap = 'round';
    for (const [x, back] of [[-125, 1], [-40, 0], [30, 0], [95, 0]]) for (const sg of [-1, 1]) {
      const ex = x - back * 25, ey = sg * (back ? 62 : 78);
      c.strokeStyle = '#c99d62'; c.lineWidth = 26; c.beginPath(); c.moveTo(x, sg * 30); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#4a3420'; c.lineWidth = 3;
      for (let k = -1.5; k <= 1.5; k++) { c.beginPath(); c.moveTo(ex + k * 5, ey + sg * 10); c.quadraticCurveTo(ex + k * 7, ey + sg * 20, ex + k * 10 - 4, ey + sg * 22); c.stroke(); } // claws
    }
  }
  function paintTardi(c, px) {
    const g = c.createLinearGradient(0, -57, 0, 57);
    g.addColorStop(0, '#f5dfb2'); g.addColorStop(0.45, '#dcb57c'); g.addColorStop(1, '#a87c46');
    c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(120,80,30,0.25)'; c.beginPath(); c.ellipse(-10, 8, 110, 28, 0, 0, TAU); c.fill(); // gut
    c.strokeStyle = 'rgba(120,85,45,0.45)'; c.lineWidth = 3;
    for (const x of [-75, -5, 63, 120]) { c.beginPath(); c.moveTo(x, -50); c.quadraticCurveTo(x + 8, 0, x, 50); c.stroke(); } // segment creases
    c.fillStyle = '#2a1a10'; for (const sg of [-1, 1]) { c.beginPath(); c.arc(132, sg * 12, 4, 0, TAU); c.fill(); } // eye spots
    c.fillStyle = 'rgba(110,70,30,0.6)'; c.beginPath(); c.arc(166, 0, 5, 0, TAU); c.fill(); // mouth
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-30, -30, 90, 12, 0, 0, TAU); c.fill();
  }
  function texGranules(c, L, x, y, h, a) { if (h < 0.55) { c.fillStyle = h < 0.25 ? `rgba(110,70,25,${0.3 * a})` : `rgba(255,240,200,${0.35 * a})`; c.beginPath(); c.arc(x, y, L * (0.08 + 0.1 * hash(h * 7)), 0, TAU); c.fill(); } }

  // ---------- diatom: a round glass shell with rows of pores ----------
  function paintDiatom(c, px) {
    let g = c.createRadialGradient(-6, -6, 1, 0, 0, 25);
    g.addColorStop(0, '#eef4c6'); g.addColorStop(0.6, '#cbd890'); g.addColorStop(1, '#93a55a');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(90,110,50,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 23.3, 0, TAU); c.stroke();
    const dots = 25 / px > 90;
    for (let i = 0; i < 56; i++) {
      const t = i / 56 * TAU;
      if (!dots) { c.strokeStyle = 'rgba(90,110,50,0.4)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(Math.cos(t) * 8, Math.sin(t) * 8); c.lineTo(Math.cos(t) * 22.5, Math.sin(t) * 22.5); c.stroke(); continue; }
      for (let r = 8.5; r < 22.6; r += 1.15) { c.fillStyle = 'rgba(85,105,45,0.6)'; c.beginPath(); c.arc(Math.cos(t) * r, Math.sin(t) * r, 0.32 + r * 0.008, 0, TAU); c.fill(); }
    }
    c.fillStyle = 'rgba(85,105,45,0.45)'; for (let i = 0; i < 9; i++) { const t = hash(i + 0.3) * TAU, r = 5 * Math.sqrt(hash(i * 2.9)); c.beginPath(); c.arc(Math.cos(t) * r, Math.sin(t) * r, 0.45, 0, TAU); c.fill(); }
    g = c.createRadialGradient(-9, -9, 0, -9, -9, 9); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(-9, -9, 9, 0, TAU); c.fill();
  }

  // ---------- sunflower pollen: a spiky ball ----------
  const POLLEN_SP = Array.from({ length: 70 }, (_, i) => { const z = 1 - 2 * (i + 0.5) / 70, r = Math.sqrt(1 - z * z), t = i * 2.39996; return [Math.cos(t) * r, Math.sin(t) * r, z]; });
  function spine(c, x, y, dx, dy, len, w) { c.beginPath(); c.moveTo(x - dy * w, y + dx * w); c.lineTo(x + dx * len, y + dy * len); c.lineTo(x + dy * w, y - dx * w); c.closePath(); c.fill(); }
  function underPollen(c, px) { c.fillStyle = '#d99a1e'; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU; spine(c, Math.cos(t) * 14.5, Math.sin(t) * 14.5, Math.cos(t), Math.sin(t), 3, 1.1); } }
  function paintPollen(c, px) {
    const g = c.createRadialGradient(-5, -5, 1, 0, 0, 15);
    g.addColorStop(0, '#fff1a0'); g.addColorStop(0.55, '#f2bb3c'); g.addColorStop(1, '#b77612');
    c.fillStyle = g; c.fill();
    for (const [x, y, z] of POLLEN_SP) if (z > 0.15) { // spines on the near side, seen end-on: short bright cones
      const len = 2.6 * Math.sqrt(1 - z * z) + 0.4, d = Math.hypot(x, y) || 1;
      c.fillStyle = 'rgba(160,95,10,0.5)'; c.beginPath(); c.arc(x * 14, y * 14, 1.1, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,240,170,0.9)'; spine(c, x * 14, y * 14, x / d, y / d, len, 0.7);
    }
  }

  // ---------- bacteriophage: head, tail and legs ----------
  const PHAGE_HEAD = [[0, -0.118], [0.043, -0.093], [0.043, -0.037], [0, -0.012], [-0.043, -0.037], [-0.043, -0.093]];
  function phagePath(c) { polyPath(c, PHAGE_HEAD); c.rect(-0.013, -0.014, 0.026, 0.11); c.rect(-0.032, 0.093, 0.064, 0.013); }
  function underPhage(c, px) {
    c.strokeStyle = '#6e5bb8'; c.lineWidth = 0.005; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const sx of [-1, -0.45, 0.45, 1]) { c.beginPath(); c.moveTo(sx * 0.025, 0.1); c.lineTo(sx * 0.07, 0.12); c.lineTo(sx * 0.085, 0.15); c.stroke(); }
  }
  function paintPhage(c, px) {
    polyPath(c, PHAGE_HEAD); let g = c.createLinearGradient(-0.043, -0.118, 0.043, 0); g.addColorStop(0, '#e2d8ff'); g.addColorStop(0.5, '#b19fe8'); g.addColorStop(1, '#7a63c4'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(80,60,150,0.6)'; c.lineWidth = 0.002; c.beginPath(); c.moveTo(-0.043, -0.093); c.lineTo(0, -0.068); c.lineTo(0.043, -0.093); c.moveTo(0, -0.068); c.lineTo(0, -0.012); c.moveTo(-0.043, -0.037); c.lineTo(0, -0.068); c.lineTo(0.043, -0.037); c.stroke(); // facets
    c.fillStyle = '#8c78d2'; c.fillRect(-0.013, -0.014, 0.026, 0.11);
    c.fillStyle = 'rgba(60,40,130,0.5)'; for (let y = -0.006; y < 0.092; y += 0.008) c.fillRect(-0.013, y, 0.026, 0.0025); // sheath rings
    c.fillStyle = '#5e4aa8'; c.fillRect(-0.032, 0.093, 0.064, 0.013);
  }

  function riceShape(c) {
    // long grain: rounded at the tail, a little pointed at the tip, with the germ notch at the tip's lower side
    c.beginPath(); c.moveTo(-3300, 0);
    c.bezierCurveTo(-3300, -700, -2600, -950, -1600, -950); c.lineTo(1800, -930);
    c.bezierCurveTo(2900, -900, 3500, -400, 3500, 80);
    c.bezierCurveTo(3500, 380, 3300, 520, 3080, 560); c.quadraticCurveTo(3000, 760, 2700, 860);
    c.bezierCurveTo(2300, 960, 2000, 950, 1600, 950); c.lineTo(-1600, 950);
    c.bezierCurveTo(-2600, 950, -3300, 700, -3300, 0); c.closePath();
  }

  // ---------- painters (local frame; px = one screen pixel in local units) ----------
  function paintDime(c, px) {
    let g = c.createLinearGradient(-9000, -9000, 9000, 9000);
    g.addColorStop(0, '#f1f4f8'); g.addColorStop(0.45, '#c3c9d1'); g.addColorStop(0.7, '#dde2e8'); g.addColorStop(1, '#8e97a3');
    c.fillStyle = g; c.fill();
    // raised rim, and the field inside it a touch darker
    c.lineWidth = 650; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(0, 0, 8600, 0, TAU); c.stroke();
    c.lineWidth = 120; c.strokeStyle = 'rgba(70,80,95,0.35)'; c.beginPath(); c.arc(0, 0, 8230, 0, TAU); c.stroke();
    // reeding on the edge
    if (9000 / px > 120) { c.strokeStyle = 'rgba(80,90,105,0.55)'; c.lineWidth = Math.max(px, 40); c.beginPath(); for (let i = 0; i < 118; i++) { const a = i / 118 * TAU; c.moveTo(Math.cos(a) * 8880, Math.sin(a) * 8880); c.lineTo(Math.cos(a) * 9000, Math.sin(a) * 9000); } c.stroke(); }
    if (9000 / px < 40) return;
    // the schooner, embossed: a light edge up-left, a dark edge down-right
    const emboss = (draw, w) => {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = w;
      c.translate(-70, -70); c.strokeStyle = 'rgba(255,255,255,0.8)'; draw(); c.stroke();
      c.translate(140, 140); c.strokeStyle = 'rgba(60,68,80,0.6)'; draw(); c.stroke();
      c.translate(-70, -70); c.fillStyle = 'rgba(160,168,180,0.55)'; draw(); c.fill(); c.restore();
    };
    emboss(() => { c.beginPath(); c.moveTo(-4400, 2300); c.lineTo(4300, 2300); c.lineTo(3400, 3200); c.lineTo(-3300, 3200); c.closePath(); }, 90); // hull
    emboss(() => { c.beginPath(); c.moveTo(-1500, 2150); c.lineTo(-1500, -4300); c.lineTo(-4100, 2150); c.closePath(); }, 70); // main sail
    emboss(() => { c.beginPath(); c.moveTo(1500, 2150); c.lineTo(1500, -3600); c.lineTo(-1100, 2150); c.closePath(); }, 70); // fore sail
    emboss(() => { c.beginPath(); c.moveTo(1800, 2150); c.lineTo(1800, -2700); c.lineTo(4500, 2150); c.closePath(); }, 70); // jib
    // waves
    c.strokeStyle = 'rgba(90,98,112,0.55)'; c.lineWidth = 110; c.beginPath();
    for (let k = 0; k < 2; k++) { const y = 3700 + k * 650; c.moveTo(-5200 + k * 600, y); for (let x = -5200 + k * 600; x < 5200 - k * 600; x += 700) c.quadraticCurveTo(x + 175, y - 260, x + 350, y), c.quadraticCurveTo(x + 525, y + 260, x + 700, y); }
    c.stroke();
    // lettering around the rim
    const arcText = (txt, r, mid, up) => {
      c.save(); c.font = `800 1250px ui-rounded, "Nunito", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const step = 0.135, a0 = mid - (txt.length - 1) * step / 2 * (up ? 1 : -1);
      for (let i = 0; i < txt.length; i++) {
        const a = a0 + i * step * (up ? 1 : -1);
        c.save(); c.rotate(a); c.translate(0, up ? -r : r); if (!up) c.rotate(0);
        c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillText(txt[i], -50, -50);
        c.fillStyle = 'rgba(85,93,108,0.85)'; c.fillText(txt[i], 0, 0); c.restore();
      }
      c.restore();
    };
    arcText('CANADA', 6900, 0, true); arcText('10 CENTS', 6900, 0, false);
    // a few lifetime scratches
    c.lineWidth = Math.max(px * 0.8, 15); for (let i = 0; i < 26; i++) {
      const a = hash(i + 0.5) * TAU, r = 8000 * Math.sqrt(hash(i * 3.1)), x = Math.cos(a) * r, y = Math.sin(a) * r, d = hash(i * 5.7) * TAU, l = 600 + 2600 * hash(i * 9.1);
      c.strokeStyle = i % 3 ? 'rgba(255,255,255,0.35)' : 'rgba(70,78,92,0.25)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(d) * l, y + Math.sin(d) * l); c.stroke();
    }
  }
  function texMetal(c, L, x, y, h, a) {
    if (h < 0.45) { // a scratch about this octave's size
      const d = hash(h * 91) * TAU, l = L * (0.6 + 1.4 * hash(h * 37));
      c.strokeStyle = h < 0.3 ? `rgba(255,255,255,${0.45 * a})` : `rgba(60,68,82,${0.3 * a})`; c.lineWidth = L * 0.015;
      c.beginPath(); c.moveTo(x - Math.cos(d) * l / 2, y - Math.sin(d) * l / 2); c.lineTo(x + Math.cos(d) * l / 2, y + Math.sin(d) * l / 2); c.stroke();
    } else if (h > 0.8) { // a pit in the metal
      c.fillStyle = `rgba(70,78,92,${0.28 * a})`; c.beginPath(); c.arc(x, y, L * 0.05, 0, TAU); c.fill();
      c.fillStyle = `rgba(255,255,255,${0.4 * a})`; c.beginPath(); c.arc(x - L * 0.015, y - L * 0.015, L * 0.025, 0, TAU); c.fill();
    }
  }
  function paintRice(c, px) {
    let g = c.createLinearGradient(0, -950, 0, 950);
    g.addColorStop(0, '#fffdf6'); g.addColorStop(0.35, '#f6f0df'); g.addColorStop(0.8, '#e2d6b8'); g.addColorStop(1, '#c9b991');
    c.fillStyle = g; c.fill();
    // chalky white belly inside the translucent grain
    g = c.createRadialGradient(-600, -150, 0, -600, -150, 1500);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fill();
    // lengthwise ridges left by the husk
    c.lineWidth = Math.max(px, 25); c.strokeStyle = 'rgba(170,150,110,0.35)';
    for (const k of [-0.55, -0.15, 0.3, 0.65]) { c.beginPath(); c.moveTo(-2900, k * 900); c.bezierCurveTo(-1000, k * 1000, 1200, k * 1000, 3100, k * 600); c.stroke(); }
    // germ scar at the tip
    c.fillStyle = 'rgba(190,165,110,0.6)'; c.beginPath(); c.ellipse(3050, 640, 230, 140, 0.6, 0, TAU); c.fill();
    c.lineWidth = Math.max(px, 20); c.strokeStyle = 'rgba(150,130,90,0.5)'; c.stroke();
  }
  function texRice(c, L, x, y, h, a) {
    // endosperm cells and, finer, packed starch granules: faint polygons
    if (h < 0.75) {
      const r = L * (0.35 + 0.15 * hash(h * 13)), n = 5 + Math.floor(hash(h * 29) * 3), rot = hash(h * 41) * TAU;
      c.beginPath(); for (let i = 0; i <= n; i++) { const t = rot + i / n * TAU; i ? c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r) : c.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
      c.fillStyle = `rgba(255,255,255,${0.25 * a})`; c.fill();
      c.strokeStyle = `rgba(170,150,105,${0.25 * a})`; c.lineWidth = L * 0.03; c.stroke();
    }
  }
  function paintSand(c, px) {
    let g = c.createRadialGradient(-90, -80, 20, 0, 0, 320);
    g.addColorStop(0, '#f6e6c8'); g.addColorStop(0.55, '#d9b98a'); g.addColorStop(1, '#9c7a4c');
    c.fillStyle = g; c.fill();
    // glassy facets of the quartz
    for (let i = 0; i < 7; i++) {
      const a = hash(i * 4.1 + 1) * TAU, r = 150 * hash(i * 2.3 + 3), x = Math.cos(a) * r, y = Math.sin(a) * r, s = 40 + 70 * hash(i * 6.7);
      c.beginPath(); for (let k = 0; k < 4; k++) { const t = hash(i * 11 + k) * 0.6 + k / 4 * TAU; c.lineTo(x + Math.cos(t) * s, y + Math.sin(t) * s); }
      c.closePath(); c.fillStyle = i % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(120,85,40,0.18)'; c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-110, -100, 45, 22, -0.6, 0, TAU); c.fill(); // glint
    c.fillStyle = 'rgba(150,60,30,0.25)'; c.beginPath(); c.arc(120, 90, 35, 0, TAU); c.fill(); // iron stain
  }
  function texSand(c, L, x, y, h, a) {
    if (h < 0.35) { // conchoidal chip: a curved fracture line
      const r = L * (0.4 + 0.5 * hash(h * 17)), t = hash(h * 23) * TAU;
      c.strokeStyle = `rgba(110,80,40,${0.35 * a})`; c.lineWidth = L * 0.03; c.beginPath(); c.arc(x, y, r, t, t + 1.6); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${0.35 * a})`; c.beginPath(); c.arc(x, y, r * 0.9, t + 0.1, t + 1.5); c.stroke();
    } else if (h > 0.7) { // a pit or a clinging speck of clay
      c.fillStyle = h > 0.88 ? `rgba(160,90,50,${0.3 * a})` : `rgba(90,65,35,${0.3 * a})`; c.beginPath(); c.arc(x, y, L * 0.08, 0, TAU); c.fill();
    }
  }
  function paintHair(c, px) {
    const g = c.createLinearGradient(0, -35, 0, 35);
    g.addColorStop(0, '#3a2414'); g.addColorStop(0.25, '#8a5c38'); g.addColorStop(0.4, '#a67650'); g.addColorStop(0.7, '#5b3a24'); g.addColorStop(1, '#2c1a0e');
    c.fillStyle = g; c.fill();
    // pigment streaks along the shaft
    c.lineWidth = Math.max(px * 0.8, 1.5); for (let i = 0; i < 9; i++) { const y = -28 + 56 * hash(i * 3.3); c.strokeStyle = `rgba(40,22,10,${0.25 + 0.2 * hash(i)})`; c.beginPath(); c.moveTo(-6500, y); c.lineTo(6500, y + 4 * (hash(i * 7) - 0.5)); c.stroke(); }
  }
  // cuticle scales: overlapping edges every ~6 µm along the hair, drawn only where the view is
  function texHair(c, L, x, y, h, a, view) {
    if (L !== 10) return; // one pass, at the scale where scales are visible
    const x0 = Math.max(-6500, view.x0), x1 = Math.min(6500, view.x1);
    c.lineWidth = 0.35; c.lineJoin = 'round';
    for (let k = Math.floor(x0 / 6); k * 6 < x1 + 6; k++) {
      const sx0 = k * 6 + 2 * (hash(k) - 0.5);
      c.beginPath(); c.moveTo(sx0, -35);
      for (let yy = -35; yy <= 35; yy += 5) c.lineTo(sx0 + 1.6 * Math.sin(yy * 0.05 + k) + 0.8 * hash(k * 13 + yy), yy);
      c.save(); c.translate(1.1, 0); c.lineWidth = 2; c.strokeStyle = `rgba(150,100,62,${0.35 * a})`; c.stroke(); c.restore(); // the plate's lit free edge
      c.strokeStyle = `rgba(235,195,155,${0.75 * a})`; c.stroke();
      c.save(); c.translate(-0.5, 0); c.strokeStyle = `rgba(25,12,5,${0.8 * a})`; c.stroke(); c.restore();
    }
  }
  function paintRbc(c, px) {
    // biconcave disc: dark rim, pale dimple in the middle
    const g = c.createRadialGradient(-0.4, -0.4, 0, 0, 0, 3.75);
    g.addColorStop(0, '#ef8e8e'); g.addColorStop(0.35, '#e05a5f'); g.addColorStop(0.72, '#c2283a'); g.addColorStop(0.92, '#a51a2c'); g.addColorStop(1, '#7d1020');
    c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-1.9, -1.9, 0.9, 0.35, -0.8, 0, TAU); c.fill();
  }
  function texRbc(c, L, x, y, h, a) {
    if (L > 1 || h > 0.5) return; // faint membrane mottling
    c.fillStyle = `rgba(120,10,25,${0.12 * a})`; c.beginPath(); c.arc(x, y, L * 0.35, 0, TAU); c.fill();
  }
  function paintBug(c, px) {
    capsule(c, 0.6, 0.4);
    const g = c.createLinearGradient(0, -0.4, 0, 0.4);
    g.addColorStop(0, '#c6f0b8'); g.addColorStop(0.4, '#86d070'); g.addColorStop(1, '#3f8c3a');
    c.fillStyle = g; c.fill(); c.lineWidth = Math.max(px * 1.5, 0.03); c.strokeStyle = 'rgba(30,70,30,0.8)'; c.stroke();
    c.fillStyle = 'rgba(40,90,40,0.35)'; c.beginPath(); c.ellipse(0, 0.04, 0.45, 0.13, 0, 0, TAU); c.fill(); // nucleoid
  }

  // ---------- drawing ----------
  // c: canvas context with a CSS-pixel transform; cam {x,y,s}; W,H: view size in CSS px
  const placed = []; // { kind fields via prototype, cx, cy, ang }
  const hits = [];   // this frame's label ✕ buttons, in screen px
  // a tap on a label's ✕ removes that object; true when the tap was used
  function tapLabel(x, y) { for (let i = hits.length - 1; i >= 0; i--) if (Math.hypot(x - hits[i].x, y - hits[i].y) < 17) { const k = placed.indexOf(hits[i].o); if (k >= 0) placed.splice(k, 1); hits.splice(i, 1); return true; } return false; }
  function place(k, x, y) {
    const kind = KINDS.find(o => o.k === k); if (!kind) return null;
    if (placed.length >= 80) placed.shift(); // plenty: the oldest goes
    const o = Object.assign(Object.create(kind), { cx: x, cy: y, ang: k === 'dime' ? 0 : k === 'phage' ? (Math.random() - 0.5) * 0.8 : (Math.random() - 0.5) * 1.6 });
    placed.push(o); return o;
  }
  // the zoom that shows an object at a comfortable size (the hair by its width)
  const viewScale = (k, W, H) => { const o = KINDS.find(o => o.k === k); return 0.45 * Math.min(W, H) / (o.labelAt ? o.hy * 12 : 2 * Math.max(o.hx, o.hy)); };
  function draw(c, cam, W, H, list = placed, withLabels = true) {
    const s = cam.s, vw = W / s / 2, vh = H / s / 2, labels = []; let here = null;
    for (const o of list) {
      const ext = Math.hypot(o.hx, o.hy);
      if (ext * s < 0.6) continue;                                     // smaller than a pixel
      if (Math.abs(o.cx - cam.x) > vw + ext || Math.abs(o.cy - cam.y) > vh + ext) continue;
      const co = Math.cos(o.ang), si = Math.sin(o.ang);
      const toLocal = (wx, wy) => { const dx = wx - o.cx, dy = wy - o.cy; return [dx * co + dy * si, -dx * si + dy * co]; };
      const corners = [[-vw, -vh], [vw, -vh], [vw, vh], [-vw, vh]].map(([dx, dy]) => toLocal(cam.x + dx, cam.y + dy));
      const covers = corners.every(([x, y]) => o.inside(x, y));
      { const [lx, ly] = toLocal(cam.x, cam.y); if (o.inside(lx, ly) || Math.hypot(o.cx - cam.x, o.cy - cam.y) * s < 0.35 * Math.min(W, H)) here = o; }
      const view = { x0: Math.min(...corners.map(p => p[0])), x1: Math.max(...corners.map(p => p[0])), y0: Math.min(...corners.map(p => p[1])), y1: Math.max(...corners.map(p => p[1])) };
      c.save();
      c.translate(W / 2 + (o.cx - cam.x) * s, H / 2 + (o.cy - cam.y) * s); c.rotate(o.ang); c.scale(s, s);
      const px = 1 / s;
      if (covers) { c.beginPath(); c.rect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); }
      else {
        // soft contact shadow, offset down-right in proportion to the object's thickness
        c.save(); c.shadowColor = 'rgba(20,10,50,0.35)'; c.shadowBlur = Math.min(40, o.thick * s * 0.6);
        c.shadowOffsetX = Math.min(30, o.thick * s * 0.3); c.shadowOffsetY = Math.min(36, o.thick * s * 0.4);
        o.path(c); c.fillStyle = o.base; c.fill(); c.restore();
        if (o.under) o.under(c, px);                                   // legs, spines, pili: outside the outline
        o.path(c);
      }
      c.save(); c.clip();
      if (ext * s < 30000) { o.path(c); o.paint(c, px); }               // the whole object, while it is a sensible size
      else { c.fillStyle = o.base; c.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); if (o.paint === paintRice || o.paint === paintDime) { c.fillStyle = o.paint === paintDime ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.35)'; c.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); } }
      if (o.tex) texture(c, o, s, view);
      c.restore(); c.restore();
      // a label while the object is a comfortable size on screen
      // (the hair is labelled by its width, beside the stack point; the rest just below their rotated outline)
      if (o.labelAt) {
        // the hair: labelled as soon as it is a visible strand, on the part of it nearest the middle of the screen
        const w = 2 * o.hy * s, [ax] = toLocal(cam.x, cam.y), t = Math.max(-o.hx * 0.95, Math.min(o.hx * 0.95, ax));
        const px2 = W / 2 + (o.cx + t * co - cam.x) * s, py2 = H / 2 + (o.cy + t * si - cam.y) * s;
        if (withLabels && w > 2.5 && w < 0.8 * Math.min(W, H) && px2 > 0 && px2 < W && py2 > 0 && py2 < H) labels.push({ o, x: px2, y: py2 + w / 2 / Math.max(0.35, Math.abs(co)) + 24 });
      } else {
        const big = 2 * Math.max(o.hx, o.hy) * s;
        const below = (Math.abs(o.hx * Math.sin(o.ang)) + Math.abs(o.hy * Math.cos(o.ang))) * s + 22;
        if (withLabels && big > 60 && big < 0.8 * Math.min(W, H)) labels.push({ o, x: W / 2 + (o.cx - cam.x) * s, y: H / 2 + (o.cy - cam.y) * s + below });
      }
    }
    c.font = '800 14px ui-rounded, "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (withLabels) hits.length = 0;
    for (const { o, x, y } of labels) {
      const t = `${o.name} · ${o.size}`, tw = c.measureText(t).width, w = tw + 46;
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(x - w / 2, y - 13, w, 26, 13); c.fill(); c.stroke();
      c.fillStyle = INK; c.fillText(t, x - 12, y + 1);
      // ✕ removes this one
      const bx = x + w / 2 - 14;
      c.fillStyle = '#ff5fa2'; c.beginPath(); c.arc(bx, y, 9, 0, TAU); c.fill(); c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 3.5, y - 3.5); c.lineTo(bx + 3.5, y + 3.5); c.moveTo(bx + 3.5, y - 3.5); c.lineTo(bx - 3.5, y + 3.5); c.stroke();
      hits.push({ x: bx, y, o });
    }
    return here; // the top object under the middle of the view (for the HUD message)
  }
  // a tray icon: the object fitted to a small canvas (the hair, by its width, as a short strand)
  function icon(cv, k) {
    const kind = KINDS.find(o => o.k === k), c = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth || 48, H = cv.clientHeight || 48;
    cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    const o = Object.assign(Object.create(kind), { cx: 0, cy: 0, ang: k === 'dime' ? 0 : k === 'hair' ? 0.75 : -0.5 });
    const s = kind.labelAt ? 9 / (2 * kind.hy) : 0.84 * Math.min(W, H) / (2 * Math.max(kind.hx, kind.hy) * (k === 'rice' || k === 'bug' ? 0.85 : 1));
    draw(c, { x: 0, y: 0, s }, W, H, [o], false);
  }
  // octaves of texture: grids of 1000, 100, 10, 1 and 0.1 µm, each faded in when its cells are 24 to 2400 px across
  function texture(c, o, s, view) {
    for (const L of [1000, 100, 10, 1, 0.1]) {
      const p = L * s; if (p < 24 || p > 2400) continue;
      const a = Math.min(1, (p - 24) / 60) * Math.min(1, (2400 - p) / 1200);
      if (o.tex === texHair) { o.tex(c, L, 0, 0, 0, a, view); continue; }
      const x0 = Math.max(view.x0, -o.hx), x1 = Math.min(view.x1, o.hx), y0 = Math.max(view.y0, -o.hy), y1 = Math.min(view.y1, o.hy);
      if (x1 <= x0 || y1 <= y0 || (x1 - x0) * (y1 - y0) / (L * L) > 6000) continue;
      for (let gy = Math.floor(y0 / L); gy * L < y1; gy++) for (let gx = Math.floor(x0 / L); gx * L < x1; gx++) {
        const h = hash(gx * 127.1 + gy * 311.7 + L * 7.7 + o.cx), x = (gx + hash(h * 3)) * L, y = (gy + hash(h * 5)) * L;
        if (o.inside(x, y)) o.tex(c, L, x, y, h, a);
      }
    }
  }
  // the box (µm) the camera may visit to see every placed object, even one dropped off the slide
  const bounds = () => placed.length ? placed.reduce((b, o) => ({ x0: Math.min(b.x0, o.cx), x1: Math.max(b.x1, o.cx), y0: Math.min(b.y0, o.cy), y1: Math.max(b.y1, o.cy) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }) : null;
  window.Sizes = { draw, place, icon, viewScale, bounds, tapLabel, hits, count: () => placed.length, clear: () => { placed.length = 0; }, KINDS };
})();
