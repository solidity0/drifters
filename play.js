/* Drifters: catch a drifter as it floats past. */
(function () {
  const G = window.ArtGen, { stage, el, svgUrl, done, rnd } = WL;
  const seed = rnd() % 1000000;
  let next = 1 + (rnd() % 5000), floaters = [], raf = 0, caught = false;

  stage.style.height = 'min(70vh,520px)';
  const lanes = el('div', 'drift-lanes');
  const bar = el('div', 'drift-bar', '<span>Tap a drifter to catch it</span>');
  stage.append(lanes, bar);
  const css = el('style', null, `
    .drift-lanes{position:absolute;inset:0;overflow:hidden;background:
      repeating-linear-gradient(0deg,#ffffff05 0 1px,transparent 1px 46px),radial-gradient(circle at 50% 120%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 60%)}
    .drifter{position:absolute;left:0;top:0;width:clamp(96px,22vw,150px);aspect-ratio:1;border-radius:18px;overflow:hidden;cursor:pointer;
      box-shadow:0 10px 30px -10px #000;border:2px solid #ffffff22;will-change:transform;touch-action:manipulation}
    .drifter img{width:100%;height:100%;display:block;pointer-events:none}
    .drifter:hover{border-color:var(--accent)}
    .drift-bar{position:absolute;left:0;right:0;bottom:0;padding:12px;text-align:center;font-size:14px;color:#cfc8bd;background:linear-gradient(transparent,#000a)}
    .caught{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#000c;padding:16px}
    .caught .art{width:min(62vw,300px);aspect-ratio:1;border-radius:18px;overflow:hidden;border:2px solid var(--accent)}
    .caught .art img{width:100%;height:100%;display:block}`);
  document.head.appendChild(css);

  function spawn(fromLeft, slot, of) {
    const index = next++;
    const p = G.generatePiece(index, seed, 'any', { animate: true });
    const d = el('div', 'drifter'); const img = el('img'); img.alt = ''; img.src = svgUrl(p.svg); d.appendChild(img);
    lanes.appendChild(d);
    const W = stage.clientWidth, H = stage.clientHeight, size = d.offsetWidth || 130;
    const spread = slot != null; // the opening set is spaced out evenly so nobody starts stacked
    const f = { d, index, size, x: fromLeft ? -size - Math.random() * W * 0.6 : spread ? (slot / of) * (W + size) - size * 0.6 : Math.random() * (W - size),
      y: 20 + (spread ? ((slot * 0.618 + 0.1) % 1) : Math.random()) * Math.max(10, H - size - 80), vx: 0.35 + Math.random() * 0.55, bob: Math.random() * 6.28, rot: (Math.random() - 0.5) * 10 };
    d.addEventListener('click', () => catchIt(f));
    floaters.push(f);
  }

  function tick() {
    const W = stage.clientWidth;
    for (const f of floaters) {
      f.x += f.vx; f.bob += 0.02;
      if (f.x > W + 10) { f.x = -f.size - 40 - Math.random() * 200; }
      f.d.style.transform = `translate(${f.x}px,${f.y + Math.sin(f.bob) * 10}px) rotate(${f.rot + Math.sin(f.bob * 0.7) * 4}deg)`;
    }
    raf = requestAnimationFrame(tick);
  }

  function catchIt(f) {
    if (caught) return;
    caught = true; cancelAnimationFrame(raf);
    const p = G.generatePiece(f.index, seed, 'any', { animate: true });
    const still = G.generatePiece(f.index, seed, 'any', { animate: false });
    const name = G.characterName(f.index, seed);
    const box = el('div', 'caught');
    box.innerHTML = '<p class="big"></p><div class="art"><img alt=""></div><div class="row"><button class="btn primary" type="button">Keep this drifter</button><button class="btn ghost" type="button">Let it drift</button></div>';
    box.querySelector('.big').textContent = 'You caught ' + name;
    box.querySelector('img').src = svgUrl(p.svg);
    const [keep, release] = box.querySelectorAll('button');
    keep.onclick = () => done({ name, id: seed + ':' + f.index, svg: p.svg, svgStatic: still.svg, traits: p.traits });
    release.onclick = () => {
      box.remove(); caught = false;
      floaters = floaters.filter((x) => x !== f); f.d.remove(); spawn(true); tick();
    };
    stage.appendChild(box);
  }

  function start() {
    lanes.innerHTML = ''; floaters = []; caught = false; cancelAnimationFrame(raf);
    stage.querySelectorAll('.caught').forEach((b) => b.remove());
    const n = stage.clientWidth < 560 ? 4 : 6;
    for (let i = 0; i < n; i++) spawn(false, i, n);
    tick();
  }
  WL.onReplay = start;
  start();
})();
