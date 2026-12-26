// Opening scene: pour, solidify, then your name. Drag to remelt it.
(() => {
  const KEY = "introSeen2";
  const foot = document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("button");
    b.textContent = "Replay intro";
    b.style.cssText = "background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer";
    b.onclick = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} history.replaceState(null, "", location.pathname); location.reload(); };
    document.querySelector("footer").append(b);
  });
  let seen = false;
  try { seen = sessionStorage.getItem(KEY); } catch (e) {}
  if (seen || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:50;background:#050a14;transition:opacity .9s;touch-action:none";
  box.innerHTML = `<canvas style="width:100%;height:100%;display:block;cursor:crosshair"></canvas>
    <div style="position:absolute;top:7%;width:100%;text-align:center;color:#c3d3e6;pointer-events:none;padding:0 16px">
      <strong style="display:block;font:400 2.4rem Literata,serif;color:#f2b261"></strong><span></span></div>
    <p style="position:absolute;bottom:17%;width:100%;text-align:center;color:#e8eef6;font:1.15rem Literata,serif;opacity:0;transition:opacity 1.2s;pointer-events:none;padding:0 16px">Ceramic and Metallurgical Engineering, RUET</p>
    <button style="position:absolute;right:20px;bottom:24px;padding:10px 22px;border-radius:999px;border:1px solid #f2b261;background:none;color:#fff;font:inherit;cursor:pointer">Skip</button>`;
  document.body.append(box);
  document.body.style.overflow = "hidden";

  const cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
  const [temp, note] = box.querySelectorAll("strong, span"), sub = box.querySelector("p"), btn = box.querySelector("button");
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);

  const mask = document.createElement("canvas"); mask.width = W; mask.height = H;
  const m = mask.getContext("2d");
  const lines = W < 700 ? ["ASFAR", "BIN ASIK"] : [PORTFOLIO.profile.name.toUpperCase()];
  let size = 180;
  m.font = `900 ${size}px sans-serif`;
  size *= Math.min(1, W * .9 / Math.max(...lines.map(l => m.measureText(l).width)));
  m.font = `900 ${size}px sans-serif`; m.textAlign = "center"; m.textBaseline = "middle";
  lines.forEach((l, i) => m.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
  const data = m.getImageData(0, 0, W, H).data, step = Math.max(4, size / 18), atoms = [];
  for (let row = 0, y = 0; y < H; y += step * .866, row++)
    for (let x = row % 2 * step / 2; x < W; x += step)
      if (data[((y | 0) * W + (x | 0)) * 4 + 3] > 128)
        atoms.push({ tx: x, ty: y, born: Math.random() * 2.2, x: W / 2 + (Math.random() - .5) * 14, y: -10,
          vx: (Math.random() - .5) * 5, vy: 4 + Math.random() * 4, heat: 1, solid: false });

  const POUR = 2.8, floor = H * .92, seeds = [], sparks = [], start = performance.now();
  const now = () => (performance.now() - start) / 1000;
  const auto = [[.12, 0], [.88, .25], [.5, .7]].map(([f, d]) => ({ x: W * f, y: H / 2, at: POUR + d }));
  let pointer = null, done = 0, closing = 0;
  const spark = (x, y, k) => { for (let i = 0; i < k; i++) sparks.push({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 7, life: 1 }); };
  const touch = e => { pointer = { x: e.clientX, y: e.clientY }; if (done) done = now(); spark(pointer.x, pointer.y, 3); };
  cv.onpointerdown = e => { touch(e); if (now() > POUR) seeds.push({ x: e.clientX, y: e.clientY, t: now() }); };
  cv.onpointermove = e => { if (e.buttons || e.pointerType === "mouse") touch(e); };
  cv.onpointerup = cv.onpointerleave = () => pointer = null;

  function close() {
    if (closing) return;
    closing = now();
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    for (const a of atoms) { a.vx = (a.x - W / 2) / 25 + Math.random() * 4 - 2; a.vy = (a.y - H / 2) / 25 + Math.random() * 4 - 2; }
    box.style.opacity = 0;
    document.body.style.overflow = "";
    setTimeout(() => box.remove(), 900);
  }
  btn.onclick = close;

  // white-hot → orange → red → cool steel
  const stops = [[190, 214, 245], [190, 50, 30], [255, 130, 25], [255, 240, 190]];
  const color = h => {
    const p = h * 3, i = Math.min(2, p | 0), f = p - i;
    return `rgb(${stops[i].map((v, k) => v + (stops[i + 1][k] - v) * f | 0)})`;
  };
  const dot = (x, y, r, c, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

  (function frame() {
    if (!box.isConnected) return;
    const t = now();
    while (auto.length && t > auto[0].at) { const a = auto.shift(); seeds.push({ ...a, t }); spark(a.x, a.y, 40); }
    ctx.globalAlpha = 1; ctx.fillStyle = "rgba(5,10,20,.35)"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    if (t < POUR) { dot(W / 2, 0, 26, "#ff8a1a", .5); if (Math.random() < .7) spark(W / 2 + (Math.random() - .5) * W * .3, floor, 2); }
    let solid = 0;
    for (const a of atoms) {
      if (t < a.born) continue;
      if (closing) { a.x += a.vx; a.y += a.vy; }
      else {
        if (pointer && a.solid && Math.hypot(a.x - pointer.x, a.y - pointer.y) < 55) { // remelt
          a.x += (a.x - pointer.x) * .18 + Math.random() * 6 - 3; a.y += (a.y - pointer.y) * .18 + Math.random() * 6 - 3; a.heat = 1;
        }
        if (!a.solid) a.solid = seeds.some(s => Math.hypot(a.tx - s.x, a.ty - s.y) < (t - s.t) * W / 3.5);
        if (a.solid) { a.x += (a.tx - a.x) * .09; a.y += (a.ty - a.y) * .09; a.heat = Math.max(0, a.heat - .008); solid++; }
        else { // liquid: falls, splashes and sloshes
          a.vy += .25; a.x += a.vx; a.y += a.vy;
          if (a.y > floor - Math.random() * 30) { a.y = floor - Math.random() * 30; a.vy *= -.35; a.vx += (Math.random() - .5) * 3; }
          if (a.x < 0 || a.x > W) a.vx *= -1;
          a.vx *= .99;
        }
      }
      const c = color(a.heat);
      if (a.heat > .25) dot(a.x, a.y, step * 1.1, c, .08 * a.heat);
      dot(a.x, a.y, step * .42, c, a.solid ? .95 : .8);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += .22; s.life -= .025;
      if (s.life <= 0) sparks.splice(i, 1); else dot(s.x, s.y, 1.6, "#ffd48a", s.life);
    }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    const f = solid / atoms.length;
    temp.textContent = t < POUR ? "1600 °C" : Math.round(1575 - 1550 * Math.min(1, f * .6 + (t - POUR) / 9)) + " °C";
    note.textContent = t < POUR ? "Pouring the melt" : f < 1 ? "Solidifying. Tap to add a nucleus." : "Drag across the name to melt it again.";
    if (f === 1 && !done) { done = t; btn.textContent = "Enter portfolio"; sub.style.opacity = 1; spark(W / 2, H / 2, 70); }
    if (done && !pointer && t - done > 6) close();
    requestAnimationFrame(frame);
  })();
})();
