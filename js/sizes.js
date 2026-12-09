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
    { k: 'dime', icon: 0.8, name: 'A dime', size: '18 mm across', R: 9000, thick: 1200, hx: 9000, hy: 9000,
      path: c => { c.beginPath(); c.arc(0, 0, 9000, 0, TAU); }, inside: (x, y) => x * x + y * y < 9000 * 9000,
      base: '#c9ced6', paint: paintDime, tex: texMetal },
    { k: 'rice', name: 'A grain of rice', size: '7 mm long', thick: 1700, hx: 3500, hy: 950,
      path: c => riceShape(c), inside: (x, y) => inCapsule(x, y, 2600, 950 * Math.min(1, 1.25 - Math.abs(x) / 3500 * 0.35)),
      base: '#f3eddc', paint: paintRice, tex: texRice },
    { k: 'sand', name: 'A grain of sand', size: '½ mm', thick: 400, hx: 300, hy: 260,
      path: sandPath, inside: (x, y) => inPoly(x, y, SAND), base: '#d9b98a', paint: paintSand, tex: texSand },
    { k: 'hair', name: 'A human hair', size: '70 µm wide', thick: 70, hx: 6500, hy: 35, labelAt: 1, iconS: 0.16,
      path: c => { c.beginPath(); c.rect(-6500, -35, 13000, 70); }, inside: (x, y) => Math.abs(x) < 6500 && Math.abs(y) < 35,
      base: '#5b3a24', paint: paintHair, tex: texHair },
    { k: 'rbc', name: 'A red blood cell', size: '7.5 µm', thick: 2.4, hx: 3.75, hy: 3.75,
      path: c => { c.beginPath(); c.arc(0, 0, 3.75, 0, TAU); }, inside: (x, y) => x * x + y * y < 3.75 * 3.75,
      base: '#c62c3b', paint: paintRbc, tex: texRbc },
    { k: 'bug', name: 'A bacterium', size: '2 µm', thick: 0.8, hx: 1, hy: 0.4,
      path: c => capsule(c, 0.6, 0.4), inside: (x, y) => inCapsule(x, y, 0.6, 0.4), base: '#7cc96e', paint: paintBug },
  ];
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
    // a few pili first, under the body
    c.strokeStyle = 'rgba(42,27,92,0.55)'; c.lineWidth = Math.max(px * 0.8, 0.012); c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, x = Math.cos(t) * 0.9, y = Math.sin(t) * 0.4; c.beginPath(); c.moveTo(x * 0.8, y * 0.8); c.lineTo(x * 1.25, y * 1.6); c.stroke(); }
    capsule(c, 0.6, 0.4);
    const g = c.createLinearGradient(0, -0.4, 0, 0.4);
    g.addColorStop(0, '#c6f0b8'); g.addColorStop(0.4, '#86d070'); g.addColorStop(1, '#3f8c3a');
    c.fillStyle = g; c.fill(); c.lineWidth = Math.max(px * 1.5, 0.03); c.strokeStyle = 'rgba(30,70,30,0.8)'; c.stroke();
    c.fillStyle = 'rgba(40,90,40,0.35)'; c.beginPath(); c.ellipse(0, 0.04, 0.45, 0.13, 0, 0, TAU); c.fill(); // nucleoid
  }

  // ---------- drawing ----------
  // c: canvas context with a CSS-pixel transform; cam {x,y,s}; W,H: view size in CSS px
  const placed = []; // { kind fields via prototype, cx, cy, ang }
  function place(k, x, y) {
    const kind = KINDS.find(o => o.k === k); if (!kind) return null;
    const i = placed.findIndex(o => o.k === k); if (i >= 0) placed.splice(i, 1);
    const o = Object.assign(Object.create(kind), { cx: x, cy: y, ang: k === 'dime' ? 0 : (Math.random() - 0.5) * 1.6 });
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
        o.path(c);
      }
      c.save(); c.clip();
      if (ext * s < 30000) { o.path(c); o.paint(c, px); }               // the whole object, while it is a sensible size
      else { c.fillStyle = o.base; c.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); if (o.paint === paintRice || o.paint === paintDime) { c.fillStyle = o.paint === paintDime ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.35)'; c.fillRect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); } }
      if (o.tex) texture(c, o, s, view);
      c.restore(); c.restore();
      // a label while the object is a comfortable size on screen
      // (the hair is labelled by its width, beside the stack point; the rest just below their rotated outline)
      const big = 2 * (o.labelAt ? o.hy : Math.max(o.hx, o.hy)) * s;
      const below = o.labelAt ? o.hy * s + 26 : (Math.abs(o.hx * Math.sin(o.ang)) + Math.abs(o.hy * Math.cos(o.ang))) * s + 22;
      const lx = W / 2 + (o.cx - cam.x) * s, ly = H / 2 + (o.cy - cam.y) * s + below;
      if (withLabels && big > 60 && big < 0.8 * Math.min(W, H)) labels.push({ o, x: lx, y: ly });
    }
    c.font = '800 14px ui-rounded, "Nunito", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const { o, x, y } of labels) {
      const t = `${o.name} · ${o.size}`, w = c.measureText(t).width + 22;
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(x - w / 2, y - 13, w, 26, 13); c.fill(); c.stroke();
      c.fillStyle = INK; c.fillText(t, x, y + 1);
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
  window.Sizes = { draw, place, icon, viewScale, bounds, clear: () => { placed.length = 0; }, KINDS };
})();
