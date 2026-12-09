// The microscope field: camera, smooth zoom, rendering and pointer input.
(function () {
  const { SIZE, TILE, NT } = World;
  const SLIDE = { x0: SIZE / 2 - 37500, x1: SIZE / 2 + 37500, y0: SIZE / 2 - 12500, y1: SIZE / 2 + 12500 }; // 75 × 25 mm glass slide
  const sMax = () => 240 / World.CARTOON; // px per µm at the most magic zoom (same on-screen cell size at any cartoon scale)
  const FOV_1000 = 180;        // µm across the view at ×1000
  // crossfade between dot and cartoon rendering, at the zoom where a typical cell is ~3–6 px
  const dotFull = () => 3.3 / World.CARTOON, shapeFull = () => 6 / World.CARTOON;
  const MARGIN = 100;          // µm: covers the longest wander + body

  const F = {
    W: null, t: 0, paused: false, sel: -1, follow: false, hint: -1, hintUntil: 0,
    cam: { x: SIZE / 2, y: SIZE / 2, s: 0.02 }, tgt: { x: SIZE / 2, y: SIZE / 2, s: 0.02 }, anchor: null,
    onPick: null, onFrame: null, confetti: [], stats: { ms: 0 }
  };
  let cv, ctx, dpr = 1, Wc = 0, Hc = 0;
  let dotCv, dotCtx, dotImg, dotBuf, dotKey = '';
  const tmp = { x: 0, y: 0, a: 0 };

  F.init = function (canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    dotCv = document.createElement('canvas'); dotCtx = dotCv.getContext('2d');
    addEventListener('resize', resize); resize();
    bindInput();
    // On-screen keyboard: expose the visible height (--vvh) and the keyboard overlap (--kb) to CSS,
    // so the card and chat input stay above the keyboard on iOS (Android resizes via the viewport meta).
    const vv = window.visualViewport;
    if (vv) {
      const fit = () => { const st = document.documentElement.style; st.setProperty('--vvh', vv.height + 'px'); st.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); };
      vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
    }
    // iOS Safari ignores user-scalable=no: stop the page itself from pinch-zooming (the field handles pinch).
    document.addEventListener('gesturestart', e => e.preventDefault());
    // Frame budget: full rate while anything moves fast on screen; 30 fps when the camera rests and the cells move
    // less than a pixel a frame (low magnification); when paused with the camera at rest, only a refresh twice a second.
    // Any input brings full rate back at once (F.wake() does the same for changes made from code).
    let last = performance.now(), lastDraw = 0, lastInput = performance.now();
    F.wake = () => { lastInput = performance.now(); };
    ['pointerdown', 'pointermove', 'wheel', 'keydown', 'resize', 'focus'].forEach(ev => addEventListener(ev, F.wake, { passive: true, capture: true }));
    const settled = () => Math.abs(F.cam.s / F.tgt.s - 1) < 1e-3 && Math.hypot(F.cam.x - F.tgt.x, F.cam.y - F.tgt.y) * F.cam.s < 0.3 && !F.anchor;
    const interval = now => {
      if (now - lastInput < 1500 || !settled() || F.confetti.length || (F.W && World.animProgress(F.W) < 1) || (F.hint >= 0 && now < F.hintUntil + 200)) return 0;
      if (F.paused) return 500;
      return F.mag() < 150 ? 33 : 0;
    };
    const loop = now => {
      requestAnimationFrame(loop);
      if (now - lastDraw < interval(now) - 4) return;
      lastDraw = now;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!F.paused) F.t += dt; step(dt); const r0 = performance.now(); render(); F.stats.ms = F.stats.ms * 0.9 + (performance.now() - r0) * 0.1; F.onFrame && F.onFrame(dt);
    };
    requestAnimationFrame(loop);
  };
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); Wc = innerWidth; Hc = innerHeight;
    cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
    dotCv.width = cv.width; dotCv.height = cv.height;
    dotImg = dotCtx.createImageData(dotCv.width, dotCv.height); dotBuf = new Uint32Array(dotImg.data.buffer); dotKey = '';
    F.tgt.s = clampS(F.tgt.s);
  }
  F.sMin = () => Math.min(Wc / (SLIDE.x1 - SLIDE.x0) * 0.92, Hc / (SLIDE.y1 - SLIDE.y0) * 0.8);
  const clampS = s => Math.max(F.sMin(), Math.min(sMax(), s));
  F.mag = s => 1000 * FOV_1000 * (s ?? F.cam.s) / Math.min(Wc, Hc);
  F.sForMag = m => clampS(m * Math.min(Wc, Hc) / (1000 * FOV_1000));
  F.magRange = () => [F.mag(F.sMin()), F.mag(sMax())];
  F.size = () => [Wc, Hc];

  function clampTarget() {
    F.tgt.s = clampS(F.tgt.s);
    const b = window.Sizes && Sizes.bounds(); // things dropped off the slide can be visited too
    F.tgt.x = Math.max(Math.min(SLIDE.x0, b ? b.x0 : Infinity), Math.min(Math.max(SLIDE.x1, b ? b.x1 : -Infinity), F.tgt.x));
    F.tgt.y = Math.max(Math.min(SLIDE.y0, b ? b.y0 : Infinity), Math.min(Math.max(SLIDE.y1, b ? b.y1 : -Infinity), F.tgt.y));
  }
  F.flyTo = function (x, y, s) { F.anchor = null; F.tgt.x = x; F.tgt.y = y; if (s) F.tgt.s = s; clampTarget(); };
  F.jump = function (x, y, s) { F.flyTo(x, y, s); Object.assign(F.cam, F.tgt); };
  F.zoomAt = function (mx, my, factor) {
    const wx = F.cam.x + (mx - Wc / 2) / F.cam.s, wy = F.cam.y + (my - Hc / 2) / F.cam.s;
    F.tgt.s = clampS(F.tgt.s * factor);
    F.anchor = { mx, my, wx, wy };
    F.tgt.x = wx - (mx - Wc / 2) / F.tgt.s; F.tgt.y = wy - (my - Hc / 2) / F.tgt.s; clampTarget();
  };
  F.setMag = function (m) { F.zoomAt(Wc / 2, Hc / 2, F.sForMag(m) / F.tgt.s); };

  function step(dt) {
    const k = 1 - Math.exp(-dt * 9);
    if (F.follow && F.sel >= 0 && F.W) {
      // keep the followed microbe in the part of the screen the card doesn't cover (F.focusOffset: screen px from centre)
      const o = F.focusOffset ? F.focusOffset() : null;
      World.pos(F.W, F.sel, F.t, tmp); F.tgt.x = tmp.x - (o ? o[0] : 0) / F.cam.s; F.tgt.y = tmp.y - (o ? o[1] : 0) / F.cam.s; F.anchor = null;
    }
    F.cam.s = Math.exp(Math.log(F.cam.s) + (Math.log(F.tgt.s) - Math.log(F.cam.s)) * k);
    if (F.anchor) {
      const a = F.anchor;
      F.cam.x = a.wx - (a.mx - Wc / 2) / F.cam.s; F.cam.y = a.wy - (a.my - Hc / 2) / F.cam.s;
      if (Math.abs(F.cam.s / F.tgt.s - 1) < 0.002) F.anchor = null;
    } else {
      const kp = F.follow ? 1 - Math.exp(-dt * 25) : k; // lock on tightly when following a swimmer
      F.cam.x += (F.tgt.x - F.cam.x) * kp; F.cam.y += (F.tgt.y - F.cam.y) * kp;
    }
    F.confetti = F.confetti.filter(p => (p.life -= dt) > 0);
    for (const p of F.confetti) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.r += p.vr * dt; }
  }

  const sx = wx => (wx - F.cam.x) * F.cam.s + Wc / 2, sy = wy => (wy - F.cam.y) * F.cam.s + Hc / 2;
  F.toWorld = (mx, my) => [F.cam.x + (mx - Wc / 2) / F.cam.s, F.cam.y + (my - Hc / 2) / F.cam.s];
  F.view = function () {
    const s = F.cam.s;
    return { x0: F.cam.x - Wc / 2 / s, x1: F.cam.x + Wc / 2 / s, y0: F.cam.y - Hc / 2 / s, y1: F.cam.y + Hc / 2 / s };
  };
  F.cellsInView = function () {
    if (!F.W) return 0;
    const v = F.view(), w = Math.max(0, Math.min(SIZE, v.x1) - Math.max(0, v.x0)), h = Math.max(0, Math.min(SIZE, v.y1) - Math.max(0, v.y0));
    return Math.round(w * h / (SIZE * SIZE) * F.W.n);
  };
  // Cells to draw for a range of tiles: those living there and, while the layout-switch animation runs, those
  // flying out of it (their new home is elsewhere), so the view empties and fills smoothly instead of blinking.
  let visBuf = new Uint32Array(0);
  function visible(W, tx0, tx1, ty0, ty1) {
    if (visBuf.length < W.n) visBuf = new Uint32Array(W.n);
    let n = 0;
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const tile = ty * NT + tx;
      for (let i = W.tileStart[tile], e = W.tileStart[tile + 1]; i < e; i++) visBuf[n++] = i;
    }
    const A = W.anim;
    if (A && A.oStart && performance.now() - A.t0 < A.dur)
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const tile = ty * NT + tx;
        for (let j = A.oStart[tile], e = A.oStart[tile + 1]; j < e; j++) {
          const i = A.oIdx[j], dx = Math.min(NT - 1, Math.floor(W.x[i] / TILE)), dy = Math.min(NT - 1, Math.floor(W.y[i] / TILE));
          if (dx >= tx0 && dx <= tx1 && dy >= ty0 && dy <= ty1) continue; // already listed under its new tile
          visBuf[n++] = i;
        }
      }
    return { buf: visBuf, n };
  }
  function tileRange(v, m) {
    return [Math.max(0, Math.floor((v.x0 - m) / TILE)), Math.min(NT - 1, Math.floor((v.x1 + m) / TILE)),
            Math.max(0, Math.floor((v.y0 - m) / TILE)), Math.min(NT - 1, Math.floor((v.y1 + m) / TILE))];
  }

  // ---------- rendering ----------
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = F.cam.s;
    drawStage();
    if (!F.W) return;
    const DF = dotFull(), SF = shapeFull(), dA = Math.max(0, Math.min(1, (SF - s) / (SF - DF)));
    const ap = World.animProgress(F.W);
    if (F.W.phylo) drawPhyloLines(s, F.W.phylo, ap);
    if (F.W.tree) drawTreeBoxes(s, F.W.tree, ap);
    else if (F.W.anim && F.W.anim.oldTree) drawTreeBoxes(s, F.W.anim.oldTree, 1 - ap); // fading out
    if (dA > 0.02) drawDots(dA, s);
    if (dA < 0.98) drawShapes(1 - dA, s);
    if (F.W.tree) drawTreeLabels(s, dA * ap);
    if (F.W.phylo) drawPhyloLabels(s, F.W.phylo, ap);
    drawEyepiece(s);
    drawMarkers(s);
    for (const p of F.confetti) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); ctx.restore();
    }
  }

  // ---- site map on the slide label ----
  // A real web map (OpenStreetMap tiles, Web Mercator) of where the slide's water came from. Zooming the
  // microscope into the label zooms the map too: the tile level follows the label's size on screen, so students
  // go from a province to a shoreline to a street, with a km scale bar beside the microscope's µm one.
  // Natural Earth outlines (js/basemap.js) are drawn underneath, so the map works offline and while tiles load.
  const siteMaps = new Map(), tiles = new Map();
  let tilesLoading = 0;
  const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, TILE_MAX = 19, TILE_CACHE = 400;
  const merc = (lon, lat) => {
    const f = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
    return [(lon + 180) / 360, (1 - Math.log(Math.tan(f) + 1 / Math.cos(f)) / Math.PI) / 2];
  };
  function siteMapView(smp) {
    if (siteMaps.has(smp)) return siteMaps.get(smp);
    const B = window.MM_BASEMAP, st = smp.sites || [];
    let v = null;
    if (st.length) {
      const P = st.map(p => merc(p.lon, p.lat)), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      const mx0 = Math.min(...xs), mx1 = Math.max(...xs), my0 = Math.min(...ys), my1 = Math.max(...ys);
      const A = 1.49;                       // label map box: about 1.5 wide per 1 tall
      v = { cx: (mx0 + mx1) / 2, cy: (my0 + my1) / 2, latc: st.reduce((a, p) => a + p.lat, 0) / st.length };
      v.span = Math.max(1.4 * (mx1 - mx0), 1.4 * A * (my1 - my0), 12 / 360);   // map width, in world units (1 = whole earth)
      v.pts = st.map((p, i) => ({ u: (P[i][0] - v.cx) / v.span, w: (P[i][1] - v.cy) / v.span, n: p.n || 1 }));
      if (B) {                              // outlines in the same units: offsets from the centre, map width = 1
        const ring = (r, path) => {
          let x = 0, y = 0;
          for (let i = 0; i < r.length; i += 2) {
            x += r[i]; y += r[i + 1];
            const m = merc(B.lon0 + x * B.q, B.lat0 + y * B.q), u = (m[0] - v.cx) / v.span, w = (m[1] - v.cy) / v.span;
            i ? path.lineTo(u, w) : path.moveTo(u, w);
          }
          path.closePath();
        };
        v.land = new Path2D(); B.land.forEach(r => ring(r, v.land));
        v.lakes = new Path2D(); B.lakes.forEach(r => ring(r, v.lakes));
      }
    }
    siteMaps.set(smp, v);
    return v;
  }
  function tile(z, x, y, fetch) {
    const key = z + '/' + x + '/' + y;
    let t = tiles.get(key);
    if (t) { tiles.delete(key); tiles.set(key, t); return t.ok ? t.img : null; }   // most recently used last
    if (!fetch || tilesLoading >= 6) return null;
    t = { img: new Image(), ok: false }; tilesLoading++;
    t.img.crossOrigin = 'anonymous';      // the tile server allows it, so the canvas stays readable
    t.img.onload = () => { t.ok = true; tilesLoading--; };
    t.img.onerror = () => { tilesLoading--; setTimeout(() => tiles.delete(key), 30000); };
    t.img.src = TILE_URL(z, x, y);
    tiles.set(key, t);
    while (tiles.size > TILE_CACHE) tiles.delete(tiles.keys().next().value);
    return null;
  }
  function drawSiteMap(smp, x, y, w, h, dotR) {
    const v = siteMapView(smp);
    if (!v) return false;
    const rr = Math.min(w, h) * 0.12, k = w / v.span, ox = x + w / 2, oy = y + h / 2;   // k: screen px per world unit
    // the part of the map box that is on screen
    const vx0 = Math.max(x, 0), vx1 = Math.min(x + w, Wc), vy0 = Math.max(y, 0), vy1 = Math.min(y + h, Hc);
    if (vx1 <= vx0 || vy1 <= vy0) return true;
    ctx.save();
    roundRect(x, y, w, h, rr); ctx.clip();
    ctx.fillStyle = '#aad3df'; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);   // OSM water colour
    if (v.land) {
      ctx.save(); ctx.translate(ox, oy); ctx.scale(w, w);
      ctx.fillStyle = '#f2efe9'; ctx.fill(v.land, 'evenodd');
      ctx.fillStyle = '#aad3df'; ctx.fill(v.lakes, 'evenodd');
      ctx.restore();
    }
    // tiles: pick the zoom level whose tiles are about 256 device pixels at this magnification
    const z = Math.max(0, Math.min(TILE_MAX, Math.round(Math.log2(k * dpr / 256)))), n = 2 ** z, ts = k / n;
    const tx0 = Math.max(0, Math.floor((v.cx + (vx0 - ox) / k) * n)), tx1 = Math.min(n - 1, Math.floor((v.cx + (vx1 - ox) / k) * n));
    const ty0 = Math.max(0, Math.floor((v.cy + (vy0 - oy) / k) * n)), ty1 = Math.min(n - 1, Math.floor((v.cy + (vy1 - oy) / k) * n));
    if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) <= 160) {
      ctx.imageSmoothingEnabled = true;
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const dx = ox + (tx / n - v.cx) * k, dy = oy + (ty / n - v.cy) * k;
        const img = tile(z, tx, ty, true);
        if (img) { ctx.drawImage(img, dx, dy, ts + 0.5, ts + 0.5); continue; }
        for (let up = 1; up <= Math.min(z, 8); up++) {     // while it loads, stretch a coarser tile we already have
          const pz = z - up, f = 2 ** up, px = Math.floor(tx / f), py = Math.floor(ty / f), pimg = tile(pz, px, py, false);
          if (pimg) { const sz = 256 / f; ctx.drawImage(pimg, (tx - px * f) * sz, (ty - py * f) * sz, sz, sz, dx, dy, ts + 0.5, ts + 0.5); break; }
        }
      }
    }
    // sample sites: fixed size on screen, like pins on a web map
    const r0 = Math.max(3, Math.min(dotR, 8));
    ctx.lineWidth = Math.max(1, r0 * 0.35); ctx.strokeStyle = Draw.INK; ctx.fillStyle = smp.color;
    for (const p of v.pts) {
      ctx.beginPath(); ctx.arc(ox + p.u * w, oy + p.w * w, r0 * Math.min(2, 0.8 + 0.25 * Math.sqrt(p.n)), 0, 7); ctx.fill(); ctx.stroke();
    }
    // ground metres per screen pixel at the middle of the visible map: the HUD scale bar shows the same bar in
    // µm on the slide and in km on the map, so the two readings never drift apart
    const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (v.cy + ((vy0 + vy1) / 2 - oy) / k)))) * 180 / Math.PI;
    F.mapView = { mpp: 40075016.7 * Math.cos(lat * Math.PI / 180) / k, area: (vx1 - vx0) * (vy1 - vy0) };
    const vw = vx1 - vx0, vh = vy1 - vy0;
    if (vw > 120 && vh > 40) {          // attribution, bottom left of the visible map, clear of the game's corner controls
      ctx.font = '600 10px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const at = '© OpenStreetMap', aw = ctx.measureText(at).width;
      const ax = Math.max(vx0 + Math.max(8, rr * 0.4), 12), ay = Math.min(vy1 - Math.max(8, rr * 0.4), Hc - 80);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(ax - 3, ay - 11, aw + 6, 15);
      ctx.fillStyle = '#333'; ctx.fillText(at, ax, ay);
    }
    ctx.restore();
    roundRect(x, y, w, h, rr); ctx.lineWidth = Math.max(1.5, Math.min(4, dotR * 0.6)); ctx.strokeStyle = Draw.INK; ctx.stroke();
    return true;
  }

  function drawStage() {
    const s = F.cam.s, W = F.W;
    F.mapView = null;                   // set by drawSiteMap when the label's map is on screen
    ctx.fillStyle = '#3d2c7d'; ctx.fillRect(0, 0, Wc, Hc);
    // lab bench polka dots
    if (s < 0.2) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = 0; y < Hc + 40; y += 40) for (let x = (y / 40 % 2) * 20; x < Wc + 40; x += 40) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    }
    // glass slide
    const gx = sx(SLIDE.x0), gy = sy(SLIDE.y0), gw = (SLIDE.x1 - SLIDE.x0) * s, gh = (SLIDE.y1 - SLIDE.y0) * s, rr = Math.min(1500 * s, 30);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; roundRect(gx + 8, gy + 10, gw, gh, rr); ctx.fill();
    ctx.fillStyle = '#d9f1ff'; roundRect(gx, gy, gw, gh, rr); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    // frosted label end
    const lx = sx(SLIDE.x0 + 1500), lw = 17000 * s;
    if (lw > 4) {
      ctx.fillStyle = '#f7f4ff'; roundRect(lx, sy(SLIDE.y0 + 1500), lw, 22000 * s, Math.min(800 * s, 14)); ctx.fill();
      if (W && lw > 60) {
        const smp = W.sample, dotR = Math.max(2, 380 * s);
        // a small map of where this slide's water came from (or the slide's colour dot when there are no sites)
        if (!drawSiteMap(smp, lx + lw * 0.07, sy(SLIDE.y0 + 2400), lw * 0.86, 9800 * s, dotR)) {
          ctx.fillStyle = smp.color; ctx.beginPath(); ctx.arc(lx + lw / 2, sy(SLIDE.y0 + 7500), 3500 * s, 0, 7); ctx.fill();
          ctx.strokeStyle = Draw.INK; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.fillStyle = Draw.INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let fs = Math.max(8, 2200 * s);
        ctx.font = `800 ${fs}px ui-rounded, "Nunito", system-ui, sans-serif`;
        // long names (three lines at full size) shrink so they stay between the map and "1 mL"
        if (wrapLines(smp.name, lw * 0.9) > 2) { fs *= 0.78; ctx.font = `800 ${fs}px ui-rounded, "Nunito", system-ui, sans-serif`; }
        wrapText(smp.name, lx + lw / 2, sy(SLIDE.y0 + 15200), lw * 0.9, fs * 1.1);
        // "1 mL ●": the slide's colour dot sits where the tag used to be
        ctx.font = `700 ${fs * 0.6}px ui-rounded, "Nunito", system-ui, sans-serif`;
        const ty = sy(SLIDE.y0 + 20800), tw = ctx.measureText('1 mL').width, r = fs * 0.32, gap = fs * 0.3;
        const x0 = lx + lw / 2 - (tw + gap + 2 * r) / 2;
        ctx.textAlign = 'left'; ctx.fillText('1 mL', x0, ty);
        ctx.fillStyle = smp.color; ctx.beginPath(); ctx.arc(x0 + tw + gap + r, ty, r, 0, 7); ctx.fill();
        ctx.strokeStyle = Draw.INK; ctx.lineWidth = Math.max(1, r * 0.25); ctx.stroke();
        ctx.textAlign = 'center';
      }
    }
    // coverslip with water
    const cx = sx(0), cy = sy(0), cw = SIZE * s;
    const g = ctx.createRadialGradient(sx(SIZE / 2), sy(SIZE / 2), 0, sx(SIZE / 2), sy(SIZE / 2), cw * 0.75);
    g.addColorStop(0, '#fbfdff'); g.addColorStop(1, '#e3f3ff');
    ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, cw);
    ctx.strokeStyle = 'rgba(120,170,230,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(cx, cy, cw, cw);
    // soft pastel light pools give the bright field some life when zoomed in
    if (s > 1) {
      const v = F.view(), step = 120;
      for (let gy2 = Math.floor(v.y0 / step) * step; gy2 < v.y1 + step; gy2 += step)
        for (let gx2 = Math.floor(v.x0 / step) * step; gx2 < v.x1 + step; gx2 += step) {
          if (gx2 < 0 || gy2 < 0 || gx2 > SIZE || gy2 > SIZE) continue;
          const h = hash(gx2 * 7 + gy2 * 13);
          const px = sx(gx2 + h * step), py = sy(gy2 + ((h * 97) % 1) * step), r = (30 + 40 * ((h * 31) % 1)) * s;
          const rg = ctx.createRadialGradient(px, py, 0, px, py, r);
          const hue = Math.floor(((h * 53) % 1) * 360);
          rg.addColorStop(0, `hsla(${hue},100%,85%,0.35)`); rg.addColorStop(1, `hsla(${hue},100%,85%,0)`);
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
        }
    }
    // familiar things the student dropped onto the slide (js/sizes.js), on the water, under the microbes
    F.stackView = window.Sizes ? Sizes.draw(ctx, F.cam, Wc, Hc) : null;
  }
  function hash(n) { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapLines(text, maxW) {
    let n = 1, line = '';
    for (const w of text.split(' ')) { const tst = line ? line + ' ' + w : w; if (ctx.measureText(tst).width > maxW && line) { n++; line = w; } else line = tst; }
    return n;
  }
  function wrapText(text, x, y, maxW, lh) {
    const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const tst = line ? line + ' ' + w : w; if (ctx.measureText(tst).width > maxW && line) { lines.push(line); line = w; } else line = tst; }
    lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }

  // ---------- taxonomy map (#layout=tree) ----------
  // Boxes tile edge to edge with a faint wash of their phylum's colour; outlines mark phyla (strong) and classes (faint).
  function drawTreeBoxes(s, tree, fade) {
    const v = F.view();
    ctx.save();
    for (const n of tree) {
      if (n.x1 < v.x0 || n.x0 > v.x1 || n.y1 < v.y0 || n.y0 > v.y1) continue;
      const x = sx(n.x0), y = sy(n.y0), w = (n.x1 - n.x0) * s, h = (n.y1 - n.y0) * s;
      if (n.k != null) { ctx.globalAlpha = 0.2 * fade; ctx.fillStyle = n.tint; ctx.fillRect(x, y, w, h); }
      if (n.level === 2) { ctx.globalAlpha = 0.25 * fade; ctx.strokeStyle = Draw.mix(n.tint, Draw.INK, 0.35); ctx.lineWidth = Math.max(0.5, Math.min(1.5, 3 * s)); ctx.strokeRect(x, y, w, h); }
      if (n.level === 1) { ctx.globalAlpha = 0.55 * fade; ctx.strokeStyle = Draw.mix(n.tint, Draw.INK, 0.35); ctx.lineWidth = Math.max(1, Math.min(3, 6 * s)); ctx.strokeRect(x, y, w, h); }
    }
    ctx.restore();
  }
  // ---------- tree of life (#layout=phylo) ----------
  // Branch lines: each node's stem is an arc at its parent's radius, then a radial run to its own radius.
  function drawPhyloLines(s, P, fade) {
    const cx = sx(P.C), cy = sy(P.C);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = Draw.INK;
    for (const n of P.nodes) {
      ctx.globalAlpha = (n.leaf ? 0.25 : 0.45) * fade; ctx.lineWidth = Math.max(0.6, Math.min(4, n.hw * s * 0.12));
      ctx.beginPath();
      if (n.arc > 0) ctx.arc(cx, cy, n.pr * s, Math.min(n.pa, n.a), Math.max(n.pa, n.a));
      ctx.moveTo(cx + Math.cos(n.a) * n.pr * s, cy + Math.sin(n.a) * n.pr * s); ctx.lineTo(cx + Math.cos(n.a) * n.nr * s, cy + Math.sin(n.a) * n.nr * s);
      ctx.stroke();
    }
    // on the GTDB tree, tips end at their own distance from the root: a faint guide runs on to the rim
    ctx.globalAlpha = 0.18 * fade; ctx.lineWidth = 0.8; ctx.setLineDash([3, 4]); ctx.beginPath();
    for (const n of P.nodes) if (n.leaf && n.nr < P.R0 - 1) { ctx.moveTo(cx + Math.cos(n.a) * n.nr * s, cy + Math.sin(n.a) * n.nr * s); ctx.lineTo(cx + Math.cos(n.a) * P.R0 * s, cy + Math.sin(n.a) * P.R0 * s); }
    ctx.stroke(); ctx.setLineDash([]);
    // the rim where each microbe's wedge starts
    ctx.globalAlpha = 0.3 * fade; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, P.R0 * s, 0, 7); ctx.stroke();
    ctx.restore();
  }
  // Clade names sit at their branch point, sized to the room their part of the circle has on screen;
  // microbe names run outward from the rim once their wedge is wide enough to read.
  const PCAP = [0, 46, 38, 28, 22, 18, 16];
  function drawPhyloLabels(s, P, fade) {
    const cx = sx(P.C), cy = sy(P.C), font = (wt, px) => `${wt} ${px}px ui-rounded, "Nunito", system-ui, sans-serif`;
    ctx.save(); ctx.lineJoin = 'round'; ctx.textBaseline = 'middle';
    ctx.font = font(900, 100);
    const placed = []; // screen boxes of labels already drawn: a label that would overlap one is skipped
    const free = (x0, y0, x1, y1) => { for (const b of placed) if (x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]) return false; placed.push([x0, y0, x1, y1]); return true; };
    if (!P.order) P.order = P.nodes.filter(n => n.name && !(n.parent && n.parent.kids.length === 1 && !n.leaf)).sort((a, b) => a.d - b.d || b.v - a.v);
    for (const n of P.order) {
      if (n.tw == null) n.tw = Math.max(1, ctx.measureText(n.name).width / 100);
      if (n.leaf) {
        const span = (n.a1 - n.a0) * P.R1 * s, fs = Math.min(15, span * 0.7);
        if (fs < 8) continue;
        const r = P.R1 * s + 8, x = cx + Math.cos(n.a) * r, y = cy + Math.sin(n.a) * r;
        if (x < -200 || x > Wc + 200 || y < -200 || y > Hc + 200) continue;
        const left = Math.cos(n.a) < 0;
        if (!free(x - 2, y - 2, x + 2, y + 2)) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(left ? n.a + Math.PI : n.a); ctx.textAlign = left ? 'right' : 'left';
        ctx.globalAlpha = 0.9 * fade; ctx.font = font(800, fs); ctx.lineWidth = Math.max(2, fs * 0.2); ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.strokeText('🦠 ' + n.name, 0, 0); ctx.fillStyle = Draw.mix(n.tint, Draw.INK, 0.6); ctx.fillText('🦠 ' + n.name, 0, 0);
        ctx.restore(); continue;
      }
      const arcpx = (n.a1 - n.a0) * Math.max(n.nr, P.R0 * 0.35) * s, fs = Math.min(PCAP[n.d] || 14, arcpx * 0.55 / n.tw);
      if (fs < 10) continue;
      const rr = (n.pr + n.nr) / 2, x = cx + Math.cos(n.a) * rr * s, y = cy + Math.sin(n.a) * rr * s; // the middle of its own branch
      if (x < -300 || x > Wc + 300 || y < -100 || y > Hc + 100) continue;
      const hw = n.tw * fs / 2 + 4, hh = fs * 0.62;
      if (!free(x - hw, y - hh, x + hw, y + hh)) continue;
      ctx.globalAlpha = (n.d <= 2 ? 0.92 : 0.8) * fade; ctx.textAlign = 'center'; ctx.font = font(900, fs);
      ctx.lineWidth = Math.max(2.5, fs * 0.18); ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeText(n.name, x, y); ctx.fillStyle = Draw.mix(n.tint, Draw.INK, 0.7); ctx.fillText(n.name, x, y);
    }
    ctx.restore();
  }
  // Group names: big and centred while a box is small on screen; once its sub-groups have room for
  // their own names it shrinks to a header at its top-left corner (stacked by depth, kept on screen).
  const CAP = [0, 120, 80, 56, 44];
  function drawTreeLabels(s, dA) {
    const W = F.W, nodes = W.tree, font = (wt, px) => `${wt} ${px}px ui-rounded, "Nunito", system-ui, sans-serif`;
    const bar = document.querySelector('.top'), v = F.view(), TOP = (bar ? bar.getBoundingClientRect().bottom : 54) + 10; // headers sit below the top bar
    const fit = n => { // font size (px) that fits the name in the box's visible part, uncapped
      if (n.tw == null) { ctx.font = font(900, 100); n.tw = Math.max(1, ctx.measureText(n.name).width / 100); }
      const x0 = Math.max(0, sx(n.x0)), x1 = Math.min(Wc, sx(n.x1)), y0 = Math.max(0, sy(n.y0)), y1 = Math.min(Hc, sy(n.y1));
      n.vis = [x0, y0, x1, y1];
      return Math.min((x1 - x0) * 0.86 / n.tw, (y1 - y0) * 0.45);
    };
    const label = n => n.name; // the taxonomy map always shows names (found or not)
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const heads = [];
    (function walk(list) {
      for (const n of list) {
        if (n.x1 < v.x0 || n.x0 > v.x1 || n.y1 < v.y0 || n.y0 > v.y1) continue;
        if (!n.name) { walk(n.kids); continue; } // a rank GTDB left unnamed: no label of its own
        const f = fit(n), cap = CAP[Math.min(n.level, n.k != null ? 4 : 3)];
        if (f < 11) continue;
        const kids = n.kids;
        const [vx0, vy0, vx1, vy1] = n.vis; // its sub-groups get named once the box is big on screen and they have room
        const room = kids.length && (f >= cap * 0.8 || (vx1 - vx0 > 0.6 * Wc && vy1 - vy0 > 0.6 * Hc)) && Math.max(...kids.map(c => c.name ? fit(c) : 0)) >= Math.min(30, Wc / 16);
        const covers = vx1 - vx0 >= Wc - 1 && vy1 - vy0 >= Hc - 1; // the whole view is inside this box
        if (room || covers || f > cap * 4) { heads.push(n); walk(kids); continue; } // header mode
        const txt = label(n), hush = false, fs = Math.min(f, hush ? 30 : cap), [x0, y0, x1, y1] = n.vis; // not-yet-found microbes stay quiet
        if ((y0 + y1) / 2 < TOP - 10) continue; // a sliver hidden behind the top bar
        ctx.globalAlpha = (n.level === 1 ? 0.85 : 0.75) * (0.4 + 0.6 * dA) * (hush ? 0.55 : 1);
        ctx.font = font(900, fs); ctx.lineWidth = Math.max(2, fs * 0.14); ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.strokeText(txt, (x0 + x1) / 2, (y0 + y1) / 2); ctx.fillStyle = Draw.mix(n.tint, Draw.INK, 0.75); ctx.fillText(txt, (x0 + x1) / 2, (y0 + y1) / 2);
      }
    })(nodes.filter(n => n.level === 1));
    ctx.textAlign = 'left'; ctx.globalAlpha = 0.92;
    for (const n of heads) {
      const [x0, y0, x1, y1] = n.vis, depth = n.level - 1, fs = n.level === 1 ? 17 : 14;
      const hx = Math.max(sx(n.x0), 6) + 6, hy = Math.max(sy(n.y0), TOP) + 6 + depth * 26, txt = label(n);
      ctx.font = font(900, fs); const tw = ctx.measureText(txt).width;
      if (hy + 22 > y1 || hx + tw + 10 > x1 || x1 - x0 < 40) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.strokeStyle = Draw.mix(n.tint, Draw.INK, 0.3); ctx.lineWidth = 2;
      roundRect(hx, hy, tw + 16, fs + 9, (fs + 9) / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = Draw.INK; ctx.fillText(txt, hx + 8, hy + (fs + 9) / 2 + 1);
      ctx.restore();
    }
    ctx.restore();
  }

  let lastW = null;
  function drawDots(alpha, s) {
    const W = F.W, v = F.view(), moving = F.cellsInView() < 40000;
    if (W !== lastW) { lastW = W; dotKey = ''; } // rebuilt (e.g. taxonomy map toggled): same slide, new cells
    if (moving) { // few thousand cells: one batched path per microbe type
      const paths = W.taxa.map(() => new Path2D());
      const sizes = W.taxa.map(T => Math.max(1, Math.min(5, T.len * s * (T.morph === 'colony' || T.morph === 'filament' ? 0.4 : 0.7))));
      const [tx0, tx1, ty0, ty1] = tileRange(v, MARGIN);
      { const V = visible(W, tx0, tx1, ty0, ty1);
        for (let q = 0, i; q < V.n; q++) { i = V.buf[q];
          World.pos(W, i, F.t, tmp);
          const k = W.tax[i], d = sizes[k], X = sx(tmp.x), Y = sy(tmp.y);
          if (X < -d || Y < -d || X > Wc + d || Y > Hc + d) continue;
          if (d < 2.5) paths[k].rect(X - d / 2, Y - d / 2, d, d); else { paths[k].moveTo(X + d / 2, Y); paths[k].arc(X, Y, d / 2, 0, 6.2832); }
        }
      }
      ctx.save(); ctx.globalAlpha = alpha;
      W.taxa.forEach((T, k) => { ctx.fillStyle = T.color; ctx.fill(paths[k]); });
      ctx.restore();
      return;
    }
    // hundreds of thousands of still specks: write pixels, and reuse while the camera rests
    const live = F.cellsInView() < 120000, A = W.anim, ap = A ? (performance.now() - A.t0) / A.dur : 1; // still show swimming, refreshed 5×/s, so nothing jumps at the switch
    const key = [F.cam.x, F.cam.y, s, W.sample.id, dotCv.width, W.anim ? performance.now() : live ? Math.floor(F.t * 5) : 0].join();
    if (key !== dotKey) {
      dotKey = key; dotBuf.fill(0);
      const bw = dotCv.width, bh = dotCv.height, sd = s * dpr, ox = (Wc / 2) * dpr - F.cam.x * sd, oy = (Hc / 2) * dpr - F.cam.y * sd;
      const sizes = W.taxa.map(T => Math.max(1, Math.min(5, Math.round(T.len * sd * (T.morph === 'colony' || T.morph === 'filament' ? 0.5 : 1)))));
      const packed = W.taxa.map(T => { const [r, g, b] = World.hexRgb(T.color); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; });
      const [tx0, tx1, ty0, ty1] = tileRange(v, 0);
      { const V = visible(W, tx0, tx1, ty0, ty1);
        for (let q = 0, i; q < V.n; q++) { i = V.buf[q];
          let wx = W.x[i], wy = W.y[i];
          if (live) { World.pos(W, i, F.t, tmp); wx = tmp.x; wy = tmp.y; }
          else if (A && ap < 1) { const e = World.animEase(W, i, ap); wx = A.fx[i] + (wx - A.fx[i]) * e; wy = A.fy[i] + (wy - A.fy[i]) * e; } // layout switch: glide home to home
          const k = W.tax[i], d = sizes[k], px = Math.round(wx * sd + ox - d / 2), py = Math.round(wy * sd + oy - d / 2);
          if (px < 0 || py < 0 || px + d > bw || py + d > bh) continue;
          const col = packed[k];
          for (let yy = 0; yy < d; yy++) { const row = (py + yy) * bw + px; for (let xx = 0; xx < d; xx++) dotBuf[row + xx] = col; }
        }
      }
      dotCtx.putImageData(dotImg, 0, 0);
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(dotCv, 0, 0); ctx.restore();
  }

  function drawShapes(alpha, s) {
    const W = F.W, v = F.view(), t = F.t;
    const [tx0, tx1, ty0, ty1] = tileRange(v, MARGIN);
    ctx.save(); ctx.globalAlpha = alpha;
    // detritus: bits of non-living stuff floating in the water
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const h = hash(ty * NT + tx + 0.5);
      if (h > 0.06) continue;
      const dx = sx(tx * TILE + ((h * 71) % 1) * TILE), dy = sy(ty * TILE + ((h * 37) % 1) * TILE), r = (1.5 + 4 * ((h * 13) % 1)) * s;
      if (dx < -r || dy < -r || dx > Wc + r || dy > Hc + r) continue;
      ctx.fillStyle = `hsla(${30 + 40 * ((h * 19) % 1)},45%,60%,0.28)`; ctx.beginPath();
      for (let j = 0; j <= 8; j++) { const th = j / 8 * 6.283, rr = r * (0.75 + 0.35 * hash(h * 100 + j)); j ? ctx.lineTo(dx + Math.cos(th) * rr, dy + Math.sin(th) * rr) : ctx.moveTo(dx + Math.cos(th) * rr, dy + Math.sin(th) * rr); }
      ctx.fill();
    }
    for (let pass = 0; pass < 2; pass++)
      { const V = visible(W, tx0, tx1, ty0, ty1);
        for (let q = 0, i; q < V.n; q++) { i = V.buf[q];
          const T = W.taxa[W.tax[i]];
          if ((T.move === 'hitch') !== (pass === 1)) continue;
          World.pos(W, i, t, tmp);
          const X = sx(tmp.x), Y = sy(tmp.y), R = T.len * s * 1.6 + 6;
          if (X < -R || Y < -R || X > Wc + R || Y > Hc + R) continue;
          Draw.drawCell(ctx, T, X, Y, tmp.a, W.ph[i], t, s, tmp.tb ? { tumble: tmp.tb } : null);
        }
      }
    ctx.restore();
  }

  function drawEyepiece(s) {
    const a = Math.max(0, Math.min(1, (s - 0.25) / 1.0));
    if (a <= 0) return;
    const r = Math.hypot(Wc, Hc) / 2, g = ctx.createRadialGradient(Wc / 2, Hc / 2, r * 0.55, Wc / 2, Hc / 2, r);
    g.addColorStop(0, 'rgba(40,20,90,0)'); g.addColorStop(1, `rgba(40,20,90,${0.45 * a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, Wc, Hc);
  }

  function drawMarkers(s) {
    const W = F.W, t = F.t;
    if (F.hint >= 0 && F.hint !== F.sel && performance.now() < F.hintUntil) {
      World.pos(W, F.hint, t, tmp);
      const X = sx(tmp.x), Y = sy(tmp.y), T = W.taxa[W.tax[F.hint]], R = Math.max(T.len * s / 2 + 14, 22), b = Math.sin(t * 6) * 6;
      ctx.fillStyle = '#ffde3b'; ctx.strokeStyle = Draw.INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(X, Y - R - 4 + b); ctx.lineTo(X - 14, Y - R - 26 + b); ctx.lineTo(X - 6, Y - R - 26 + b); ctx.lineTo(X - 6, Y - R - 44 + b);
      ctx.lineTo(X + 6, Y - R - 44 + b); ctx.lineTo(X + 6, Y - R - 26 + b); ctx.lineTo(X + 14, Y - R - 26 + b); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (F.sel >= 0) {
      World.pos(W, F.sel, t, tmp);
      const T = W.taxa[W.tax[F.sel]], X = sx(tmp.x), Y = sy(tmp.y), R = Math.max(T.len * s * 0.6 + 10, 16);
      ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 0.8);
      ctx.setLineDash([10, 7]); ctx.lineWidth = 5; ctx.strokeStyle = Draw.INK; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
      ctx.font = '800 14px ui-rounded, "Nunito", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const label = T.nickname, w = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = Draw.INK; ctx.lineWidth = 2.5;
      roundRect(X - w / 2, Y - R - 30, w, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = Draw.INK; ctx.fillText(label, X, Y - R - 10);
    }
  }

  // ---------- picking ----------
  F.pick = function (mx, my) {
    const W = F.W, s = F.cam.s;
    if (!W || s < dotFull()) return -1;
    const [wx, wy] = F.toWorld(mx, my), pad = 9 / s;
    const [tx0, tx1, ty0, ty1] = tileRange({ x0: wx, x1: wx, y0: wy, y1: wy }, MARGIN);
    let best = -1, bestScore = Infinity;
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const tile = ty * NT + tx;
      for (let i = W.tileStart[tile], e = W.tileStart[tile + 1]; i < e; i++) {
        const T = W.taxa[W.tax[i]];
        World.pos(W, i, F.t, tmp);
        const dx = wx - tmp.x, dy = wy - tmp.y, ca = Math.cos(tmp.a), sa = Math.sin(tmp.a);
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const hy = T.morph === 'spiral' ? T.wid * 2 : T.morph === 'star' ? T.wid : T.morph === 'colony' ? T.len / 2 : T.morph === 'filament' ? T.wid * 1.2 : T.wid / 2;
        const hx = T.morph === 'filament' ? T.len * 0.55 : T.len / 2;
        if (Math.abs(lx) > hx + pad || Math.abs(ly) > hy + pad) continue;
        const score = T.len * 10 + Math.hypot(lx, ly);
        if (score < bestScore) { bestScore = score; best = i; }
      }
    }
    return best;
  };

  F.burst = function (x, y) {
    const cols = ['#ff5fa2', '#ffde3b', '#4fb6ff', '#5ee0a0', '#a77bff', '#ff8a65'];
    for (let j = 0; j < 90; j++) {
      const th = Math.random() * 6.283, v = 150 + Math.random() * 380;
      F.confetti.push({ x, y, vx: Math.cos(th) * v, vy: Math.sin(th) * v - 250, r: 0, vr: (Math.random() - 0.5) * 12, c: cols[j % cols.length], w: 8 + Math.random() * 8, life: 1.2 + Math.random() });
    }
  };

  // ---------- input ----------
  function bindInput() {
    const pts = new Map(); let down = null, pinch = null;
    cv.addEventListener('wheel', e => { e.preventDefault(); F.follow = false; F.zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) down = { x: e.clientX, y: e.clientY, time: performance.now(), moved: 0 };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; down = null; }
    });
    cv.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 1) {
        if (down) down.moved += Math.abs(dx) + Math.abs(dy);
        if (down && down.moved < 5) return;
        F.follow = false; F.anchor = null;
        F.cam.x -= dx / F.cam.s; F.cam.y -= dy / F.cam.s; F.tgt.x = F.cam.x; F.tgt.y = F.cam.y; clampTarget();
        cv.style.cursor = 'grabbing';
      } else if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        F.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d); F.cam.s = F.tgt.s; pinch.d = d;
      }
    });
    const up = e => {
      pts.delete(e.pointerId); cv.style.cursor = '';
      if (pts.size < 2) pinch = null;
      if (down && pts.size === 0 && down.moved < 6 && performance.now() - down.time < 600) tap(e.clientX, e.clientY);
      down = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('dblclick', e => F.zoomAt(e.clientX, e.clientY, 3));
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea')) return;
      const pan = 120 / F.cam.s;
      if (e.key === '+' || e.key === '=') F.zoomAt(Wc / 2, Hc / 2, 1.6);
      else if (e.key === '-' || e.key === '_') F.zoomAt(Wc / 2, Hc / 2, 1 / 1.6);
      else if (e.key === 'ArrowLeft') F.flyTo(F.tgt.x - pan, F.tgt.y);
      else if (e.key === 'ArrowRight') F.flyTo(F.tgt.x + pan, F.tgt.y);
      else if (e.key === 'ArrowUp') F.flyTo(F.tgt.x, F.tgt.y - pan);
      else if (e.key === 'ArrowDown') F.flyTo(F.tgt.x, F.tgt.y + pan);
    });
  }
  function tap(mx, my) {
    if (window.Sizes && Sizes.tapLabel(mx, my)) return; // the ✕ on a size-comparison label
    const i = F.pick(mx, my);
    if (i >= 0) { F.onPick && F.onPick(i, mx, my); return; }
    if (F.cam.s < dotFull()) F.zoomAt(mx, my, 3); // tapping specks zooms toward them
    else F.onPick && F.onPick(-1);
  }

  F.renderOnce = () => { F.t += 1 / 60; render(); };
  window.Field = F;
})();
