/* Drifters hero: the Gen 1 gallery view: a grid of live, animated drifters in square tiles, labelled like the generator. */
(function () {
  const G = window.ArtGen, art = document.getElementById('hero-art'), seed = WL.rnd() % 1000000;
  const grid = WL.el('div', 'dr-gallery');
  for (let i = 0; i < 9; i++) {
    const idx = 1 + ((seed + i * 37) % 4000), p = G.generatePiece(idx, seed, 'any', { animate: true });
    const t = WL.el('div', 'dr-tile');
    t.innerHTML = '<div class="art"><img alt=""></div><span class="dr-label"></span>';
    t.querySelector('img').src = WL.svgUrl(p.svg);
    t.querySelector('img').alt = 'Drifter #' + idx;
    t.querySelector('.dr-label').textContent = 'Drifter #' + idx;
    grid.appendChild(t);
  }
  art.appendChild(grid);
})();
