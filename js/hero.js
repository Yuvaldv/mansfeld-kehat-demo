/* Part of the landscape: the hero opens full-screen on the Israel Museum (1965). On scroll the camera pulls back,
   and the photo becomes one tile in a mosaic of the firm's real projects, which rise into place one by one.
   At the end the mosaic dims and the headline lands. Tiles are laid out per frame (no scaled bitmaps, so it stays sharp). */
(() => {
  const hero = document.querySelector("[data-hero]");
  const mosaic = hero && hero.querySelector("[data-mosaic]");
  if (!mosaic) return;
  const tiles = [...mosaic.querySelectorAll(".tile")];
  const N = tiles.length;
  const countEl = hero.querySelector("[data-count]");
  const nameEl = hero.querySelector("[data-tick]");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  let L; // layout

  function layout() {
    const vw = innerWidth, vh = hero.querySelector(".hero__stage").clientHeight;
    const wide = vw / vh >= 1;
    const cols = wide ? 6 : 3, rows = wide ? 3 : 6;
    const start = wide ? [2, 1] : [1, 2];
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    // fill outward from the opening tile
    const d = ([c, r]) => Math.hypot(c - start[0], (r - start[1]) * 1.15) + (c + r * 0.37) * 0.001;
    cells.sort((a, b) => d(a) - d(b));
    L = { vw, vh, cols, rows, cw: vw / cols, ch: vh / rows, cells, start };
  }

  function update(p) {
    if (!L) layout();
    const { vw, vh, cols, rows, cw, ch, cells, start } = L;
    const t = ease(ramp(p, 0.05, 0.7));
    const sx = Math.exp(Math.log(cols) * (1 - t)), sy = Math.exp(Math.log(rows) * (1 - t));
    const fx = (start[0] + 0.5) * cw * (1 - t) + (vw / 2) * t;
    const fy = (start[1] + 0.5) * ch * (1 - t) + (vh / 2) * t;
    const g = 6 * t;
    let shown = 1;
    tiles.forEach((el, i) => {
      const [c, r] = cells[i];
      const x0 = c * cw + g / 2, y0 = r * ch + g / 2;
      const X = (x0 - fx) * sx + vw / 2, Y = (y0 - fy) * sy + vh / 2;
      const W = (cw - g) * sx, H = (ch - g) * sy;
      el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0)`;
      el.style.width = W.toFixed(1) + "px";
      el.style.height = H.toFixed(1) + "px";
      const k = i === 0 ? 1 : ramp(p, 0.1 + 0.5 * (i - 1) / (N - 1), 0.1 + 0.5 * (i - 1) / (N - 1) + 0.08);
      el.style.setProperty("--k", k.toFixed(3));
      if (k > 0.5) shown = i + 1;
    });
    hero.style.setProperty("--a", (1 - ramp(p, 0.1, 0.17)).toFixed(3));
    hero.style.setProperty("--b", (ramp(p, 0.22, 0.28) * (1 - ramp(p, 0.62, 0.69))).toFixed(3));
    hero.style.setProperty("--shade", ramp(p, 0.66, 0.8).toFixed(3));
    hero.style.setProperty("--c", ramp(p, 0.74, 0.86).toFixed(3));
    hero.style.setProperty("--p", p.toFixed(4));
    countEl.textContent = String(shown).padStart(2, "0");
    const tEl = tiles[shown - 1];
    const nm = tEl.dataset.t + " · " + tEl.dataset.c;
    if (nameEl.textContent !== nm) nameEl.textContent = nm;
    hero.classList.toggle("is-done", p >= 0.84);
  }

  let last = 0;
  addEventListener("resize", () => { L = null; update(last); });
  window.HERO = { update(p) { last = p; update(p); } };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) update(1); else update(0);
})();
