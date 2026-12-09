/* Drifters: bounty hunt. Each round a WANTED poster shows one drifter. Catch that exact drifter
   as the crowd drifts past. Most decoys share most of its traits, the crowd gets bigger and faster
   each round, and there's a clock. From round 2 the poster is only up for a few seconds, so you hunt from memory,
   and some drifters turn around mid-flight.
   Wrong catch or time out costs a life; lose both and you start over. Clear 4 rounds, then keep one you caught. */
(function () {
  const G = window.ArtGen, { stage, el, svgUrl, done, rnd, toast } = WL;
  const seed = rnd() % 1000000;
  const ROUNDS = [{ n: 18, speed: 1.6, time: 11 }, { n: 24, speed: 2.1, time: 10, peek: 3500, turn: 0.25 }, { n: 30, speed: 2.6, time: 9, peek: 2500, turn: 0.35 }, { n: 34, speed: 3, time: 8, peek: 2000, turn: 0.45 }];
  // turn: share of the crowd that randomly turns around mid-flight, so you can't just follow one
  const LIVES = 2, NEAR = 0.85; // NEAR: share of the crowd that are close look-alikes
  let peekT = 0, next = 1 + (rnd() % 5000), floaters = [], raf = 0, round = 0, lives = LIVES, target = null, caught = [], left = 0, endAt = 0, busy = false, last = 0;

  stage.style.height = 'min(74vh,560px)';
  const lanes = el('div', 'drift-lanes'), hud = el('div', 'drift-hud'), wanted = el('div', 'drift-wanted');
  stage.append(lanes, hud, wanted);
  document.head.appendChild(el('style', null, `
    .drift-lanes{position:absolute;inset:0;overflow:hidden}
    .drifter{position:absolute;left:0;top:0;width:clamp(60px,12vw,100px);aspect-ratio:1;overflow:hidden;cursor:crosshair;will-change:transform;touch-action:manipulation}
    .drifter img{width:100%;height:100%;display:block;pointer-events:none}
    .drifter.miss{animation:miss .4s}
    @keyframes miss{0%,100%{filter:none}40%{filter:grayscale(1) brightness(.5)}}
    .drift-hud{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;font:700 14px/1 ui-monospace,Menlo,monospace;color:#fff;background:linear-gradient(transparent,#000b);z-index:20;pointer-events:none}
    .drift-hud .clock.low{color:#ff5b1f}
    .drift-wanted{position:absolute;top:10px;left:10px;z-index:21;width:clamp(96px,20vw,132px);background:#fffaf0;padding:6px 6px 0;box-shadow:3px 4px 0 #000;transform:rotate(-3deg);pointer-events:none;text-align:center}
    .drift-wanted b{display:block;font:400 18px/1.2 Anton,Impact,sans-serif;color:#c21;letter-spacing:.08em}
    .drift-wanted img{width:100%;aspect-ratio:1;display:block}
    .drift-wanted small{display:block;font:600 11px/1.6 system-ui,sans-serif;color:#16130f}
    .drift-wanted:empty{display:none}
    .drift-wanted.gone img{visibility:hidden}.drift-wanted.gone small{visibility:hidden}
    .drift-wanted.gone::after{content:'?';position:absolute;left:0;right:0;top:34%;font:400 56px/1 Anton,Impact,sans-serif;color:#16130f}
    .drift-over{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#000d;padding:16px;text-align:center}
    .drift-pick{display:grid;grid-template-columns:repeat(4,minmax(0,120px));gap:10px}@media(max-width:520px){.drift-pick{grid-template-columns:repeat(2,minmax(0,120px))}}
    .drift-pick button{aspect-ratio:1;padding:0;border:4px solid #fffaf0;background:#000;cursor:pointer}
    .drift-pick img{width:100%;height:100%;display:block}`));

  const piece = (i) => G.generatePiece(i, seed, 'any', { animate: true });
  const shared = (a, b) => Object.keys(a.traits).filter((k) => a.traits[k] === b.traits[k]).length;

  function lookalikes(tp, count) {
    // a crowd of all-different drifters: most are look-alikes (sharing the most traits with the wanted one),
    // the rest are random passers-by. No two on screen share the same traits, so nobody looks repeated.
    const seen = new Set([JSON.stringify(tp.traits)]), pool = [];
    for (let k = 0; k < 220; k++) { const i = next++; const p = piece(i), key = JSON.stringify(p.traits); if (seen.has(key)) continue; seen.add(key); pool.push({ i, p, s: shared(p, tp) }); }
    const near = Math.ceil(count * NEAR);
    const sorted = pool.slice().sort((a, b) => b.s - a.s), picked = sorted.slice(0, near);
    const rest = pool.filter((x) => !picked.includes(x));
    while (picked.length < count && rest.length) picked.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
    return picked;
  }

  function hudDraw() {
    const secs = Math.max(0, Math.ceil((endAt - performance.now()) / 1000));
    hud.innerHTML = `<span>Round ${round + 1}/${ROUNDS.length}</span><span>${'♥'.repeat(lives)}<span style="opacity:.3">${'♥'.repeat(LIVES - lives)}</span></span><span class="clock ${secs <= 3 ? 'low' : ''}">${secs}s</span>`;
  }

  function spawn(item, slot, of, speed) {
    const d = el('div', 'drifter'); const img = el('img'); img.alt = ''; img.src = svgUrl(item.p.svg); d.appendChild(img);
    lanes.appendChild(d);
    const W = stage.clientWidth, H = stage.clientHeight, size = d.offsetWidth || 110;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const f = { d, item, size, dir, x: (slot / of) * (W + size) - size * 0.5, y: 50 + ((slot * 0.618 + Math.random() * 0.2) % 1) * Math.max(10, H - size - 110),
      vx: dir * speed * (0.7 + Math.random() * 0.6), bob: Math.random() * 6.28, bobAmp: 8 + Math.random() * 18, rot: (Math.random() - 0.5) * 12 };
    d.style.zIndex = 1 + Math.floor(Math.random() * 10);
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); grab(f); });
    floaters.push(f);
  }

  function startRound() {
    busy = false; lanes.innerHTML = ''; floaters = [];
    const R = ROUNDS[round];
    const ti = next++; const tp = piece(ti);
    target = { i: ti, p: tp };
    wanted.innerHTML = '<b>WANTED</b><img alt=""><small></small>';
    wanted.querySelector('img').src = svgUrl(tp.svg);
    wanted.querySelector('small').textContent = G.characterName(ti, seed);
    const count = stage.clientWidth < 560 ? Math.round(R.n * 0.6) : R.n; // fewer on small phones so they still fit
    const items = lookalikes(tp, count - 1); items.splice(Math.floor(Math.random() * (items.length + 1)), 0, target);
    const n = items.length; items.forEach((it, k) => spawn(it, k, n, R.speed));
    endAt = performance.now() + R.time * 1000;
    wanted.classList.remove('gone'); clearTimeout(peekT);
    if (R.peek) peekT = setTimeout(() => { wanted.classList.add('gone'); toast('Poster is down. Find them from memory.'); }, R.peek);
  }

  function loseLife(why) {
    lives--; toast(why);
    if (lives <= 0) return gameOver();
    startRound();
  }

  function grab(f) {
    if (busy) return;
    if (f.item.i === target.i) {
      busy = true; caught.push(target); f.d.style.outline = '4px solid #3ddc84';
      round++;
      setTimeout(() => (round >= ROUNDS.length ? win() : (toast('Got them! Round ' + (round + 1)), startRound())), 500);
    } else {
      f.d.classList.remove('miss'); void f.d.offsetWidth; f.d.classList.add('miss');
      loseLife('Wrong drifter! That one only looks like them.');
    }
  }

  function tick(t) {
    const dt = Math.min(48, t - (last || t)) / 16.7; last = t;
    const W = stage.clientWidth;
    if (!busy && round < ROUNDS.length) {
      const turn = ROUNDS[round].turn || 0;
      for (const f of floaters) {
        if (turn && performance.now() > (f.nextTurn || 0)) {
          f.nextTurn = performance.now() + 1200 + Math.random() * 1800;
          if (Math.random() < turn) { f.dir *= -1; f.vx *= -1; }
        }
        f.x += f.vx * dt; f.bob += 0.035 * dt;
        if (f.dir > 0 && f.x > W + 10) f.x = -f.size - 10;
        if (f.dir < 0 && f.x < -f.size - 10) f.x = W + 10;
        f.d.style.transform = `translate(${f.x}px,${f.y + Math.sin(f.bob) * f.bobAmp}px) rotate(${f.rot + Math.sin(f.bob * 0.7) * 6}deg)`;
      }
      if (performance.now() > endAt) loseLife('Too slow! They got away.');
      hudDraw();
    }
    raf = requestAnimationFrame(tick);
  }

  function overlay(html) { stage.querySelectorAll('.drift-over').forEach((o) => o.remove()); const o = el('div', 'drift-over', html); stage.appendChild(o); return o; }

  function gameOver() {
    busy = true; round = ROUNDS.length; clearTimeout(peekT); wanted.innerHTML = ''; lanes.innerHTML = '';
    const o = overlay('<p class="big">Out of lives</p><p class="muted">The decoys look a lot alike. Check the face, the eyes and the clothes.</p><button class="btn primary" type="button">Start over</button>');
    o.querySelector('button').onclick = start;
  }

  function win() {
    busy = true; clearTimeout(peekT); wanted.innerHTML = ''; lanes.innerHTML = '';
    const o = overlay('<p class="big">All ' + ROUNDS.length + ' brought in</p><p class="muted">Tap the drifter you want to keep. It opens your whitelist application.</p><div class="drift-pick"></div>');
    const wrap = o.querySelector('.drift-pick');
    caught.forEach((c) => {
      const b = el('button'); b.type = 'button'; const img = el('img'); img.alt = ''; img.src = svgUrl(c.p.svg); b.appendChild(img);
      b.onclick = () => {
        const still = G.generatePiece(c.i, seed, 'any', { animate: false });
        done({ name: G.characterName(c.i, seed), id: seed + ':' + c.i, svg: c.p.svg, svgStatic: still.svg, traits: c.p.traits });
      };
      wrap.appendChild(b);
    });
  }

  function start() {
    round = 0; lives = LIVES; caught = []; clearTimeout(peekT); wanted.classList.remove('gone'); busy = true; lanes.innerHTML = ''; wanted.innerHTML = ''; hud.innerHTML = '';
    // nothing moves and no clock runs until the player says go
    const o = overlay('<p class="big">Bounty hunt</p><p class="muted">Catch the drifter on the WANTED poster. The crowd is full of look-alikes.<br>' + ROUNDS.length + ' rounds, ' + LIVES + ' lives, and a clock. From round 2 the poster only stays up for a few seconds, and drifters turn around mid-flight.</p><button class="btn primary" type="button">Start the hunt</button>');
    o.querySelector('button').onclick = () => { o.remove(); startRound(); };
  }
  WL.onReplay = start;
  start(); raf = requestAnimationFrame(tick);
})();
