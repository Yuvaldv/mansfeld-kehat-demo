/* Designed to grow: one pavilion becomes a hillside campus as you scroll (the Israel Museum's open-ended idea).
   Modules appear in growth order, the camera pulls back from the first pavilion to the whole campus,
   a year counter runs from 1935 to today, and at the end the windows light up. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const svg = hero && hero.querySelector("[data-campus]");
  if (!svg) return;
  const N = svg.querySelectorAll(".m").length;
  const full = svg.dataset.full.split(" ").map(Number);
  const seed = svg.dataset.seed.split(" ").map(Number);
  const yearEl = hero.querySelector("[data-year]");
  const notes = [...hero.querySelectorAll(".era__notes li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  // year keyframes along the scroll
  const YK = [[0, 1935], [0.28, 1965], [0.34, 1966], [0.55, 2000], [0.72, 2014], [0.9, 2026]];
  let aspect = innerWidth / innerHeight;

  // fit a box to the viewport, leaving room for the copy: on wide screens to the right, on tall ones above
  function frame([x, y, w, h], room) {
    let W, H, cx = x + w / 2, cy = y + h / 2;
    if (aspect >= 1) {
      const ww = w / (1 - room * 0.5); // reserve a share of the width for the copy (RTL: on the right)
      W = Math.max(ww, h * aspect); H = W / aspect; cx = x + w / 2 + (W * room * 0.25);
    } else {
      const hh = h / (1 - room * 0.42);
      H = Math.max(hh, w / aspect); W = H * aspect; cy = y + h / 2 - (H * room * 0.21);
    }
    return [cx - W / 2, cy - H / 2, W, H];
  }

  function update(p) {
    const grow = clamp((p - 0.04) / 0.82);
    hero.style.setProperty("--g", (1 + grow * (N + 2)).toFixed(3));
    hero.style.setProperty("--lit", clamp((p - 0.72) / 0.16).toFixed(3));
    hero.style.setProperty("--p", p.toFixed(4));
    // camera: from the first pavilion out to the whole campus
    const t = ease(clamp((p - 0.02) / 0.8));
    const a = frame(seed, 0.9), b = frame(full, 0.72);
    const W = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * t);
    const s = (a[2] - W) / (a[2] - b[2] || 1);
    const cx = a[0] + a[2] / 2 + (b[0] + b[2] / 2 - a[0] - a[2] / 2) * s;
    const cy = a[1] + a[3] / 2 + (b[1] + b[3] / 2 - a[1] - a[3] / 2) * s;
    const H = W / aspect;
    svg.setAttribute("viewBox", `${(cx - W / 2).toFixed(1)} ${(cy - H / 2).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}`);
    // year
    let y = YK[0][1];
    for (let i = 0; i < YK.length - 1; i++) {
      const [p0, y0] = YK[i], [p1, y1] = YK[i + 1];
      if (p >= p0) y = p >= p1 ? y1 : Math.round(y0 + (y1 - y0) * ((p - p0) / (p1 - p0)));
    }
    yearEl.textContent = y;
    let cur = 0;
    notes.forEach((li, i) => { if (y >= +li.dataset.y) cur = i; });
    notes.forEach((li, i) => li.classList.toggle("is-on", i === cur));
    hero.classList.toggle("is-done", p >= 0.88);
  }

  let last = 0;
  addEventListener("resize", () => { aspect = innerWidth / innerHeight; update(last); });
  window.HERO = { update(p) { last = p; update(p); } };
  update(0);
})();
