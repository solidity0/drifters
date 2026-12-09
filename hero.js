/* Drifters hero: a wall of "seen drifting" posters made from real pieces. */
(function () {
  const G = window.ArtGen, art = document.getElementById('hero-art'), seed = WL.rnd() % 1000000;
  const spots = [[2, 6, -6], [52, 0, 4], [28, 40, 2], [0, 52, 5], [54, 50, -5]];
  spots.forEach(([x, y, r], i) => {
    const idx = 7 + i * 13, p = G.generatePiece(idx, seed, 'any', { animate: true });
    const d = WL.el('div', 'poster');
    d.style.cssText = `left:${x}%;top:${y}%;transform:rotate(${r}deg);z-index:${i === 2 ? 5 : i}`;
    d.innerHTML = '<img alt=""><p><span></span><small>SEEN DRIFTING</small></p>';
    d.querySelector('img').src = WL.svgUrl(p.svg);
    d.querySelector('span').textContent = G.characterName(idx, seed).split(' ')[0];
    art.appendChild(d);
  });
})();
