// UI: slide tray, microbe log, info card, chat with a microbe, settings.
(function () {
  const D = window.MM_DATA, F = window.Field;
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US');
  const approx = n => n >= 10000 ? '≈ ' + fmt(Math.round(n / 1000) * 1000) : fmt(n);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('manitoba-micro.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('manitoba-micro.' + k, JSON.stringify(v)); } catch { } }
  };
  const DEFAULT_MODEL = 'anthropic/claude-haiku-5.5';
  let found = store.get('found', {});
  let W = null, sampleIdx = 0, cardCell = -1, chats = {};

  // ---------- slides ----------
  function loadSample(idx, opts) {
    sampleIdx = idx; store.set('sample', D.samples[idx].id);
    $('loading').classList.add('show');
    setTimeout(() => {
      const t0 = performance.now();
      W = World.build(D.samples[idx], D.taxa, D);
      F.W = W; F.sel = -1; F.hint = -1; F.follow = false;
      console.log(`[manitoba-micro] built ${fmt(W.n)} cells in ${Math.round(performance.now() - t0)} ms`);
      closeCard();
      const s = D.samples[idx];
      $('slideName').textContent = s.name; $('slideDrop').style.background = s.color;
      renderLog(); drawMini();
      $('loading').classList.remove('show');
      // start on the whole slide, then swoop down to the coverslip
      F.jump(World.SIZE / 2 - 12000, World.SIZE / 2, F.sMin());
      if (opts && opts.x != null) { F.jump(opts.x, opts.y, F.sForMag(opts.mag || 400)); return; }
      setTimeout(() => F.flyTo(World.SIZE / 2, World.SIZE / 2, F.sForMag(opts && opts.mag || 60)), 700);
    }, 30);
  }
  function openTray() {
    const tray = $('trayCards'); tray.innerHTML = '';
    D.samples.forEach((s, i) => {
      const n = (found[s.id] || []).length, total = Object.keys(s.mix).length;
      const b = document.createElement('button');
      b.className = 'slidecard' + (i === sampleIdx ? ' current' : '');
      b.innerHTML = `<div class="glass"><div class="frost"><span class="dot" style="background:${s.color}"></span>${esc(s.name)}</div>
        <div class="slip"><div class="drop" style="background:radial-gradient(circle at 35% 35%, #fff, ${s.color})"></div></div></div>
        <div class="meta"><b>${esc(s.name)}</b> <span class="tag">${esc(s.tag || '')}</span><br><small>${esc(s.where)}</small>
        <p>${esc(s.blurb)}</p><small>🔎 ${n}/${total} microbes found</small></div>`;
      b.onclick = () => { $('tray').close(); if (i !== sampleIdx) loadSample(i); };
      tray.appendChild(b);
    });
    $('tray').showModal();
  }

  // ---------- microbe log ----------
  const foundSet = () => new Set(found[W.sample.id] || []);
  function icon(T, size, known) {
    const c = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = c.height = size * dpr; c.style.width = c.style.height = size + 'px';
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const ext = T.morph === 'spiral' || T.morph === 'filament' ? T.len * 0.9 : T.morph === 'star' ? T.wid * 1.9 : T.morph === 'stalked' ? T.len * 1.6 : T.len * 1.25;
    const k = size / ext;
    Draw.drawCell(x, T, size / 2, size / 2, T.morph === 'magneto' ? -Math.PI / 2 : -0.35, 0.3, 0, k, { noFace: !known });
    if (!known) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#3d2c7d'; x.fillRect(0, 0, size, size); }
    return c;
  }
  function renderLog() {
    const list = $('logList'); list.innerHTML = '';
    const fs = foundSet();
    W.taxa.forEach((T, k) => {
      const known = fs.has(T.id), row = document.createElement('div');
      row.className = 'logrow' + (known ? ' known' : '');
      row.appendChild(icon(T, 46, known));
      const info = document.createElement('div'); info.className = 'loginfo';
      info.innerHTML = known
        ? `<b>${esc(T.nickname)}</b> <i>${esc(T.name)}</i><br><span class="stars">${'★'.repeat(T.rarity.stars)}</span> ${T.rarity.label} · ${approx(W.count[k])} here`
        : `<b>???</b><br><span class="stars">${'★'.repeat(T.rarity.stars)}</span> ${T.rarity.label} · ${approx(W.count[k])} here`;
      row.appendChild(info);
      const b = document.createElement('button'); b.className = 'find'; b.textContent = '🔍'; b.title = 'Help me find one';
      b.onclick = () => findOne(k); row.appendChild(b);
      if (known) row.onclick = e => { if (e.target !== b) findOne(k, true); };
      list.appendChild(row);
    });
    $('foundCount').textContent = `${fs.size}/${W.taxa.length}`;
    $('logSub').textContent = `${fmt(W.n)} microbes in 1 mL of ${W.sample.name} water`;
  }
  function findOne(k, select) {
    const ex = W.examples[k]; if (!ex.length) return;
    const i = ex[Math.floor(Math.random() * ex.length)], p = World.pos(W, i, F.t, {});
    const T = W.taxa[k], mag = Math.max(1200, 27000 / T.len);
    F.flyTo(p.x, p.y, F.sForMag(mag)); F.hint = i; F.hintUntil = performance.now() + 6000;
    if (select) { F.sel = i; F.follow = true; openCard(i); }
    if (innerWidth < 800) $('log').classList.remove('open');
  }
  function markFound(T, mx, my) {
    const list = found[W.sample.id] || (found[W.sample.id] = []);
    if (list.includes(T.id)) return;
    list.push(T.id); store.set('found', found); renderLog();
    toast(`✨ New microbe! You found <b>${esc(T.nickname)}</b> (${esc(T.name)}) · ${'★'.repeat(T.rarity.stars)} ${T.rarity.label}`);
    if (mx != null) F.burst(mx, my);
    if (list.length === W.taxa.length) setTimeout(() => toast(`🏆 You found every microbe on ${esc(W.sample.name)}!`), 2500);
  }
  let toastTimer;
  function toast(html) { const t = $('toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200); }

  // ---------- minimap ----------
  let miniBase;
  function drawMini() {
    const M = W.MINI, c = document.createElement('canvas'); c.width = c.height = M;
    const x = c.getContext('2d'), img = x.createImageData(M, M);
    for (let j = 0; j < M * M; j++) {
      const n = W.mini[j * 4 + 3]; if (!n) continue;
      img.data[j * 4] = W.mini[j * 4] / n; img.data[j * 4 + 1] = W.mini[j * 4 + 1] / n; img.data[j * 4 + 2] = W.mini[j * 4 + 2] / n; img.data[j * 4 + 3] = Math.min(200, n * 6);
    }
    x.putImageData(img, 0, 0); miniBase = c;
  }
  function updateMini() {
    const c = $('mini'), x = c.getContext('2d'), S = c.width;
    x.fillStyle = '#eaf6ff'; x.fillRect(0, 0, S, S);
    if (miniBase) { x.imageSmoothingEnabled = true; x.drawImage(miniBase, 0, 0, S, S); }
    const v = F.view(), k = S / World.SIZE;
    const rx = Math.max(0, v.x0 * k), ry = Math.max(0, v.y0 * k), rw = Math.min(S, v.x1 * k) - rx, rh = Math.min(S, v.y1 * k) - ry;
    x.lineWidth = 3; x.strokeStyle = '#2a1b5c';
    if (rw < 6 || rh < 6) { x.beginPath(); x.arc(F.cam.x * k, F.cam.y * k, 6, 0, 7); x.stroke(); x.strokeStyle = '#ffde3b'; x.lineWidth = 1.5; x.stroke(); }
    else { x.strokeRect(rx, ry, rw, rh); x.strokeStyle = '#ffde3b'; x.lineWidth = 1.5; x.strokeRect(rx, ry, rw, rh); }
  }

  // ---------- HUD ----------
  const zoom = $('zoom');
  function magToSlider(m) { const [a, b] = F.magRange(); return 1000 * Math.log(m / a) / Math.log(b / a); }
  function sliderToMag(v) { const [a, b] = F.magRange(); return a * Math.pow(b / a, v / 1000); }
  function buildTicks() {
    const box = $('ticks'); box.innerHTML = '';
    for (const [m, label] of [[4, '4×'], [10, '10×'], [40, '40×'], [100, '100×'], [400, '400×'], [1000, '1000×'], [5000, '✨ magic']]) {
      const v = magToSlider(m); if (v < 0 || v > 1000) continue;
      const t = document.createElement('button'); t.className = 'tick' + (m > 1000 ? ' magic' : ''); t.textContent = label;
      t.style.bottom = `calc(${v / 10}% - 9px)`; t.onclick = () => F.setMag(m); box.appendChild(t);
    }
  }
  zoom.addEventListener('input', () => { F.follow = false; F.setMag(sliderToMag(+zoom.value)); });
  function niceBar(px) {
    const um = px / F.cam.s, p = Math.pow(10, Math.floor(Math.log10(um))), n = um / p, m = n >= 5 ? 5 : n >= 2 ? 2 : 1;
    const v = m * p; return { v, px: v * F.cam.s, label: v >= 1000 ? (v / 1000) + ' mm' : v + ' µm' };
  }
  function hud() {
    const m = F.mag();
    $('mag').textContent = m < 2 ? 'Whole slide' : m > 1000 ? `×${fmt(Math.round(m / 100) * 100)} ✨` : `×${fmt(Math.round(m))}`;
    if (document.activeElement !== zoom) zoom.value = magToSlider(m);
    const b = niceBar(120); $('barLine').style.width = b.px + 'px'; $('barLabel').textContent = b.label;
    const n = F.cellsInView();
    const onSlip = F.cam.x > 0 && F.cam.y > 0 && F.cam.x < World.SIZE && F.cam.y < World.SIZE;
    $('inView').textContent = n ? `${approx(n)} microbe${n === 1 ? '' : 's'} in view` : onSlip ? 'Just water here: keep exploring!' : 'No microbes here: try the coverslip!';
    $('hint').textContent = F.cam.s < 1.1 ? 'Every speck is a microbe. Zoom in to meet them!' : 'Tap a microbe to say hi 👋';
    updateMini();
    if (cardCell >= 0) drawPortrait();
  }

  // ---------- info card ----------
  function openCard(i) {
    cardCell = i;
    const T = W.taxa[W.tax[i]], k = T.k, n = W.count[k];
    const card = $('card'); card.classList.add('open'); card.style.setProperty('--accent', T.color);
    $('cardName').textContent = T.nickname;
    $('cardSci').textContent = T.name;
    $('cardGroup').textContent = `${T.domain} · ${T.group}`;
    $('cardStars').innerHTML = `<span class="stars">${'★'.repeat(T.rarity.stars)}${'☆'.repeat(5 - T.rarity.stars)}</span> ${T.rarity.label}`;
    $('cardHello').textContent = T.hello;
    $('cardCount').innerHTML = `On this slide: <b>${approx(n)}</b> ${T.morph === 'colony' ? 'colonies' : T.morph === 'filament' ? 'chains' : 'cells'} like ${esc(T.nickname)} (${(100 * n / W.n).toFixed(n / W.n < 0.001 ? 3 : 1)}% of all microbes). Each one came from 1 mL of ${esc(W.sample.name)} water.`;
    $('cardSize').textContent = `Real size: about ${T.realLen} µm long${T.morph === 'colony' || T.morph === 'filament' ? ' (a whole group of cells)' : ''}.${World.CARTOON > 1 ? ` In this game microbes are drawn ${World.CARTOON}× bigger so you can see them.` : ' Shown at true size.'}`;
    $('cardFacts').innerHTML = T.facts.map(f => `<li>${esc(f)}</li>`).join('') + (T.genomeMb ? `<li>Its genome is about <b>${T.genomeMb} million</b> DNA letters long.</li>` : '');
    $('cardTraits').innerHTML = T.traits.map(t => `<span class="chip">${esc(t)}</span>`).join('');
    $('chatBtn').textContent = `💬 Chat with ${T.nickname}`;
    $('followBtn').classList.toggle('on', F.follow);
    $('chat').classList.remove('open');
    renderChat();
  }
  function closeCard() { cardCell = -1; $('card').classList.remove('open'); F.sel = -1; F.follow = false; }
  function drawPortrait() {
    const c = $('portrait'), dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const T = W.taxa[W.tax[cardCell]], ph = W.ph[cardCell];
    const ext = T.morph === 'spiral' || T.morph === 'filament' ? T.len : T.morph === 'star' ? T.wid * 2 : T.morph === 'stalked' ? T.len * 2 : T.len * 1.5;
    const k = Math.min(w * 0.8 / ext, h * 0.75 / Math.max(T.wid * (T.morph === 'spiral' ? 4 : 1.4), T.morph === 'colony' || T.morph === 'star' ? ext : 0.1));
    const a = T.morph === 'magneto' ? -Math.PI / 2 : Math.sin(F.t * 0.8) * 0.15;
    Draw.drawCell(x, T, w / 2 + (T.morph === 'stalked' ? T.len * k * 0.3 : 0), h / 2 + Math.sin(F.t * 2) * 4, a, ph, F.t, k);
  }

  // ---------- chat ----------
  function chatKey() { return W.sample.id + ':' + cardCell; }
  function renderChat() {
    const box = $('chatLog'), T = W.taxa[W.tax[cardCell]], msgs = chats[chatKey()] || [];
    box.innerHTML = `<div class="msg bot">${esc(T.hello)}</div>` + msgs.map(m => `<div class="msg ${m.role === 'user' ? 'me' : 'bot'}">${esc(m.content)}</div>`).join('');
    box.scrollTop = box.scrollHeight;
  }
  function systemPrompt(T) {
    const neighbours = W.taxa.filter(o => o !== T).slice(0, 8).map(o => `${o.nickname} the ${o.name}`).join(', ');
    return `You are ${T.nickname}, a single cell of ${T.name} (${T.domain}, phylum ${T.group}). You live in a drop of water from "${W.sample.name}" (${W.sample.where}) that a student has put on a microscope slide. You are chatting with a curious kid aged about 8 to 14.

Facts about you (stay consistent with these):
${T.facts.map(f => '- ' + f).join('\n')}${T.genomeMb ? `\n- Your genome is about ${T.genomeMb} million DNA letters long.` : ''}
Traits: ${T.traits.join(', ')}. You are about ${T.realLen} micrometres long.
On this slide there are about ${W.count[T.k].toLocaleString('en-US')} cells like you, out of ${W.n.toLocaleString('en-US')} microbes in 1 mL. Your neighbours include ${neighbours}.
Your cartoon personality: ${T.mood}.

How to talk:
- Speak in the first person as this microbe: warm, playful and a little funny.
- Keep replies short: 1 to 3 sentences in simple words.
- Be scientifically accurate. If scientists don't know something yet, say so. Don't invent facts about yourself.
- If asked, explain that real microbes don't have faces or brains; the face is just for fun in this game.
- If the conversation turns to something unsafe, personal or off-topic, kindly steer it back to life in the water.
- Never ask for personal information. Use at most one emoji.`;
  }
  async function send(text) {
    const T = W.taxa[W.tax[cardCell]], key = chatKey(), msgs = chats[key] || (chats[key] = []);
    msgs.push({ role: 'user', content: text });
    const reply = { role: 'assistant', content: '' }; msgs.push(reply); renderChat();
    const box = $('chatLog'), bubble = box.lastElementChild; bubble.classList.add('typing'); bubble.textContent = '…';
    const apiKey = store.get('orKey', '');
    if (!apiKey) {
      reply.content = `My chat line isn't plugged in yet! A grown-up can add an OpenRouter key with the ⚙️ button. Until then, here's a fact: ${T.facts[Math.floor(Math.random() * T.facts.length)]}`;
      bubble.classList.remove('typing'); bubble.textContent = reply.content; return;
    }
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'X-Title': 'Manitoba Micro' },
        body: JSON.stringify({
          model: store.get('orModel', DEFAULT_MODEL) || DEFAULT_MODEL, stream: true, max_tokens: 300,
          messages: [{ role: 'system', content: systemPrompt(T) }, { role: 'assistant', content: T.hello }, ...msgs.slice(0, -1).slice(-12)]
        })
      });
      if (!res.ok) throw new Error(`OpenRouter said ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '';
      bubble.classList.remove('typing'); bubble.textContent = '';
      for (; ;) {
        const { done, value } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim(); if (data === '[DONE]') continue;
          try { const d = JSON.parse(data).choices?.[0]?.delta?.content; if (d) { reply.content += d; bubble.textContent = reply.content; box.scrollTop = box.scrollHeight; } } catch { }
        }
      }
      if (!reply.content) reply.content = '(…the microbe wiggles but says nothing)';
      bubble.textContent = reply.content;
    } catch (err) {
      reply.content = '📡 Oops, my signal got lost. ' + err.message;
      bubble.classList.remove('typing'); bubble.textContent = reply.content;
    }
  }

  // ---------- wiring ----------
  function init() {
    F.init($('field'));
    F.onFrame = hud;
    F.onPick = (i, mx, my) => {
      if (i < 0) { closeCard(); return; }
      F.sel = i; openCard(i); markFound(W.taxa[W.tax[i]], mx, my);
    };
    addEventListener('resize', buildTicks); buildTicks();
    $('slideBtn').onclick = openTray;
    $('logBtn').onclick = () => $('log').classList.toggle('open');
    $('logClose').onclick = () => $('log').classList.remove('open');
    $('cardClose').onclick = closeCard;
    $('followBtn').onclick = () => { F.follow = !F.follow; $('followBtn').classList.toggle('on', F.follow); };
    $('chatBtn').onclick = () => { $('chat').classList.toggle('open'); renderChat(); $('chatInput').focus(); };
    $('chatForm').onsubmit = e => { e.preventDefault(); const v = $('chatInput').value.trim(); if (!v || cardCell < 0) return; $('chatInput').value = ''; send(v); };
    $('zin').onclick = () => F.zoomAt(innerWidth / 2, innerHeight / 2, 1.8);
    $('zout').onclick = () => F.zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.8);
    $('mini').onclick = e => { const r = e.target.getBoundingClientRect(); F.follow = false; F.flyTo((e.clientX - r.left) / r.width * World.SIZE, (e.clientY - r.top) / r.height * World.SIZE); };
    const pause = () => { F.paused = !F.paused; $('pauseBtn').textContent = F.paused ? '▶' : '⏸'; $('pauseBtn').title = F.paused ? 'Play' : 'Pause'; $('pauseBtn').classList.toggle('on', F.paused); };
    $('pauseBtn').onclick = pause;
    addEventListener('keydown', e => { if (e.key === ' ' && !e.target.closest('input,textarea,button')) { e.preventDefault(); pause(); } });
    $('helpBtn').onclick = () => $('intro').showModal();
    $('settingsBtn').onclick = () => { $('orKey').value = store.get('orKey', ''); $('orModel').value = store.get('orModel', DEFAULT_MODEL); $('settings').showModal(); };
    $('settingsSave').onclick = () => { store.set('orKey', $('orKey').value.trim()); store.set('orModel', $('orModel').value.trim() || DEFAULT_MODEL); };
    $('resetLog').onclick = () => { found = {}; store.set('found', found); renderLog(); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeCard(); });
    // deep link: #slide=demo-bloom&mag=1000&x=10000&y=10000
    const h = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
    if (h.size === 'real') World.CARTOON = 1; else if (+h.size > 0) World.CARTOON = +h.size; // #size=real or #size=2
    const want = h.slide || store.get('sample', D.samples[0].id);
    const opts = h.x ? { x: +h.x, y: +h.y, mag: +h.mag } : h.mag ? { mag: +h.mag } : null;
    loadSample(Math.max(0, D.samples.findIndex(s => s.id === want)), opts);
    if (!store.get('seenIntro', false) && !h.x) { $('intro').showModal(); store.set('seenIntro', true); }
    if (h.bench) setTimeout(() => { // synchronous render timing: #...&bench=1
      const t0 = performance.now(); for (let j = 0; j < 20; j++) F.renderOnce();
      console.log('[manitoba-micro] bench', ((performance.now() - t0) / 20).toFixed(1), 'ms/frame at ×' + Math.round(F.mag()), F.cellsInView(), 'cells in view');
    }, 200);
    if (h.debug) setInterval(() => { const p = F.sel >= 0 ? World.pos(W, F.sel, F.t, {}) : {}; console.log('[mm-debug]', JSON.stringify({ sel: F.sel, follow: F.follow, t: +F.t.toFixed(2), cam: F.cam, tgt: F.tgt, cell: p })); }, 1000);
    if (h.log) $('log').classList.add('open');
    if (h.tray) setTimeout(openTray, 150);
    if (h.meet) setTimeout(() => { const k = W.taxa.findIndex(T => T.id === h.meet); if (k >= 0) { findOne(k, true); markFound(W.taxa[k]); } }, 100);
  }
  addEventListener('DOMContentLoaded', init);
})();
