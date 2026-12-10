/* Drifters hero: the Gen 1 gallery view: a wide grid of live, animated drifters in square tiles,
   labelled like the generator ("Drifter #N · 1/1" in orange for one-of-ones). Tap a tile to see its traits. */
(function () {
  const G = window.ArtGen, art = document.getElementById('hero-art'), seed = WL.rnd() % 1000000;
  if (!document.querySelector('link[href*="Space+Mono"]')) {
    const f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap'; document.head.appendChild(f);
  }
  const LABELS = { background: 'Background', body: 'Body', build: 'Build', bodyColor: 'Body color', size: 'Size', headShape: 'Head shape',
    headColor: 'Head color', eyeShape: 'Eyes', eyeColor: 'Eye color', mouth: 'Mouth', accessory: 'Accessory' };
  const grid = WL.el('div', 'dr-gallery'), N = 21, tiles = [];
  let pieces = [], batch = 0;
  const mkUrl = (svg) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  // a fresh set of characters: a new run of numbers each time, mostly 1/1s like the gallery's top rows
  function makeSet() {
    const start = 1 + ((seed + batch * 997) % 3800); batch++;
    return Array.from({ length: N }, (_, i) => {
      const idx = start + i, one = i % 3 !== 2;
      const p = G.generatePiece(idx, seed, 'any', { animate: true, isOneOfOne: one });
      p.one = one; p.url = mkUrl(p.svg); return p;
    });
  }
  function label(t, p) {
    const l = t.querySelector('.dr-label');
    l.innerHTML = '<span class="nm">Drifter </span>#' + p.index + (p.one ? ' · 1/1' : '');
    l.classList.toggle('one', p.one);
    t.setAttribute('aria-label', 'Drifter #' + p.index + ': view traits');
  }
  for (let i = 0; i < N; i++) {
    const t = WL.el('button', 'dr-tile'); t.type = 'button';
    t.innerHTML = '<span class="art"><img alt=""></span><span class="dr-label"></span>';
    t.onclick = () => open(i);
    tiles.push(t); grid.appendChild(t);
  }
  pieces = makeSet();
  pieces.forEach((p, i) => { tiles[i].querySelector('img').src = p.url; label(tiles[i], p); });

  // every 10 seconds the board fills with new characters, fading across in a wave.
  // It holds still while the pointer is on it, a character is open, or the tab is in the background.
  let hover = false;
  grid.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  grid.addEventListener('pointerleave', () => { hover = false; });
  function refresh() {
    if (hover || !box.hidden || document.hidden) return;
    const old = pieces, next = makeSet(), cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length || 7;
    pieces = next;
    tiles.forEach((t, i) => {
      const delay = ((i % cols) + Math.floor(i / cols)) * 70;
      setTimeout(() => {
        t.classList.add('swap');
        setTimeout(() => {
          const img = t.querySelector('img');
          img.onload = () => t.classList.remove('swap');
          img.src = next[i].url; label(t, next[i]);
          setTimeout(() => t.classList.remove('swap'), 600);
        }, 280);
      }, delay);
    });
    setTimeout(() => old.forEach((p) => URL.revokeObjectURL(p.url)), 4000);
  }
  setInterval(refresh, 10000);
  art.appendChild(grid);

  // the viewer: the piece big and live, with its traits and how rare each one is
  WL.gen = G;
  WL.pool = (n) => Array.from({ length: n }, (_, k) => { const idx = 1 + (WL.rnd() % 3800), p = G.generatePiece(idx, seed, 'any', { animate: true, isOneOfOne: k % 3 !== 2 }), still = G.generatePiece(idx, seed, 'any', { animate: false, isOneOfOne: k % 3 !== 2 });
    return { name: 'Drifter #' + p.index, sub: G.characterName(p.index, seed), id: seed + ':' + idx, svg: p.svg, svgStatic: still.svg, traits: p.traits, rarity: p.rarity }; });
  const box = WL.el('div', 'dr-view'); box.hidden = true;
  box.innerHTML = '<div class="dr-card" role="dialog" aria-modal="true">'
    + '<div class="dr-head"><div class="dr-who"><h3></h3><p class="dr-name"></p></div><button class="dr-x" type="button" aria-label="Close">×</button></div>'
    + '<div class="dr-big" role="img"></div><div class="dr-info"><ul class="dr-traits"></ul>'
    + '<div class="dr-nav"><button type="button" class="prev">← Prev</button><button type="button" class="next">Next →</button></div></div></div>';
  document.body.appendChild(box);
  let cur = 0;
  function open(i) {
    cur = (i + pieces.length) % pieces.length;
    const p = pieces[cur];
    // drawn straight into the page so it animates on phones too (iPhones can freeze a reused image)
    const big = box.querySelector('.dr-big');
    big.innerHTML = p.svg; big.setAttribute('aria-label', 'Drifter #' + p.index);
    const sv = big.querySelector('svg'); if (sv) { sv.removeAttribute('width'); sv.removeAttribute('height'); sv.setAttribute('preserveAspectRatio', 'xMidYMid meet'); }
    box.querySelector('h3').textContent = 'Drifter #' + p.index;
    box.querySelector('h3').classList.toggle('one', p.one);
    box.querySelector('.dr-name').textContent = G.characterName(p.index, seed) + (p.one ? ' · 1/1' : '');
    const ul = box.querySelector('.dr-traits'); ul.innerHTML = '';
    Object.keys(LABELS).forEach((k) => {
      if (!(k in p.traits)) return;
      const li = document.createElement('li'), r = (p.rarity || {})[k] || '';
      li.innerHTML = '<span class="k"></span><span class="v"></span><span class="r"></span>';
      li.children[0].textContent = LABELS[k]; li.children[1].textContent = WL.pretty(p.traits[k]);
      li.children[2].textContent = r; li.children[2].className = 'r ' + r;
      ul.appendChild(li);
    });
    if (p.one) { const li = document.createElement('li'); li.innerHTML = '<span class="k">Tier</span><span class="v">1/1</span><span class="r legendary">one of one</span>'; ul.appendChild(li); }
    box.hidden = false; document.body.classList.add('dr-lock');
    box.querySelector('.dr-x').focus();
  }
  function close() { box.hidden = true; document.body.classList.remove('dr-lock'); }
  box.querySelector('.dr-x').onclick = close;
  box.querySelector('.prev').onclick = () => open(cur - 1);
  box.querySelector('.next').onclick = () => open(cur + 1);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') open(cur - 1); else if (e.key === 'ArrowRight') open(cur + 1);
  });
})();
