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
  const grid = WL.el('div', 'dr-gallery'), start = 1 + (seed % 3000), pieces = [];
  for (let i = 0; i < 21; i++) {
    const idx = start + i, one = i % 3 !== 2; // mostly 1/1s, like the gallery's top rows
    const p = G.generatePiece(idx, seed, 'any', { animate: true, isOneOfOne: one });
    p.one = one; p.url = WL.svgUrl(p.svg); pieces.push(p);
    const t = WL.el('button', 'dr-tile'); t.type = 'button';
    t.setAttribute('aria-label', 'Drifter #' + idx + ': view traits');
    t.innerHTML = '<span class="art"><img alt=""></span><span class="dr-label"><span class="nm">Drifter </span>#' + idx + (one ? ' · 1/1' : '') + '</span>';
    t.querySelector('img').src = p.url;
    if (one) t.querySelector('.dr-label').classList.add('one');
    t.onclick = () => open(i);
    grid.appendChild(t);
  }
  art.appendChild(grid);

  // the viewer: the piece big and live, with its traits and how rare each one is
  const box = WL.el('div', 'dr-view'); box.hidden = true;
  box.innerHTML = '<div class="dr-card" role="dialog" aria-modal="true"><button class="dr-x" type="button" aria-label="Close">×</button>'
    + '<div class="dr-big"><img alt=""></div><div class="dr-info"><h3></h3><p class="dr-name"></p><ul class="dr-traits"></ul>'
    + '<div class="dr-nav"><button type="button" class="prev">← Prev</button><button type="button" class="next">Next →</button></div></div></div>';
  document.body.appendChild(box);
  let cur = 0;
  function open(i) {
    cur = (i + pieces.length) % pieces.length;
    const p = pieces[cur];
    box.querySelector('.dr-big img').src = p.url;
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
