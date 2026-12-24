// Hero: an ASCII hologram of the ship.

const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Hologram ────────────────────────────────────────────────
const cv = $("#holo"), ctx = cv.getContext("2d");
const RAMP = " .,:;-=+*cxo#%@";
let grid = [], cols = 0, rows = 0, CW = 7, CH = 11, DPR = 1, mx = -1e4, my = -1e4, visible = true;
const img = new Image(); img.src = "images/ship/exterior.webp";

function build() {
  if (!img.complete || !img.naturalWidth) return;
  const w = cv.clientWidth, h = cv.clientHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * DPR; cv.height = h * DPR;
  CW = w < 420 ? 5.6 : 7; CH = CW * 1.6;
  cols = Math.floor(w / CW); rows = Math.floor(h / CH);
  const off = document.createElement("canvas"); off.width = cols; off.height = rows;
  const o = off.getContext("2d"), [bx, by, bw, bh] = bbox, ar = bw / bh, fit = Math.min(cols * CW / ar, rows * CH);
  const dw = fit * ar / CW, dh = fit / CH; // ship size in cells, aspect-correct, cropped to its visible pixels
  o.drawImage(img, bx, by, bw, bh, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  const d = o.getImageData(0, 0, cols, rows).data;
  grid = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, a = d[i + 3] / 255, l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255 * a;
    if (l > 0.06) grid.push({ x, y, l, c: RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(l * (RAMP.length - 1)))] });
  }
}
let bbox = [0, 0, 1, 1];
img.onload = () => {
  // crop to the ship itself so it fills the projector instead of floating in empty margin
  const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 140) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  bbox = x1 > x0 ? [x0, y0, x1 - x0, y1 - y0] : [0, 0, c.width, c.height];
  build(); requestAnimationFrame(draw);
};
addEventListener("resize", build);
cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
cv.addEventListener("pointerleave", () => { mx = my = -1e4; });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(draw); }).observe(cv);

const SCRAMBLE = "01<>/\\|[]{}*+";
let glitchRow = -1, glitchUntil = 0, last = 0;
function draw(now) {
  if (!visible || !grid.length) return;
  requestAnimationFrame(draw);
  if (now - last < 33) return; last = now; // ~30fps is plenty for a flicker
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.font = `600 ${CH * 0.92}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textBaseline = "top";
  if (!reduce && now > glitchUntil && Math.random() < 0.02) { glitchRow = (Math.random() * rows) | 0; glitchUntil = now + 120; }
  const sweep = ((now / 2600) % 1.3) * rows; // projector scan line travelling down
  const flick = reduce ? 1 : 0.9 + Math.random() * 0.1;
  for (const g of grid) {
    let px = g.x * CW, py = g.y * CH, ch = g.c;
    const dx = px - mx, dy = py - my, dist = Math.hypot(dx, dy);
    if (!reduce && dist < 70) { const k = (1 - dist / 70); px += dx / (dist || 1) * k * 14; py += dy / (dist || 1) * k * 14; if (Math.random() < k) ch = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]; }
    if (!reduce && g.y >= glitchRow - 1 && g.y <= glitchRow + 1 && now < glitchUntil) px += 6;
    const scan = Math.max(0, 1 - Math.abs(g.y - sweep) / 3);
    const a = Math.min(1, (0.45 + g.l * 0.95) * flick * (g.y % 2 ? 0.78 : 1) + scan * 0.5);
    ctx.fillStyle = scan > 0.3 ? `rgba(233,243,255,${a})` : `rgba(168,205,239,${a})`;
    ctx.fillText(ch, px, py);
  }
}
