// Interaction layer for the 2D page: dot-grid cursor light, trailing cursor ring with hero/star depth parallax, panel spotlight + tilt, magnetic buttons,
// a lightsaber that ignites with scroll, heading decode, and smooth scrolling.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const root = document.documentElement;
const lerp = (a, b, k) => a + (b - a) * k;

// ── Lightsaber (built here so the markup stays content-only) ─
const saber = document.createElement("div");
saber.className = "saber"; saber.setAttribute("aria-hidden", "true");
saber.innerHTML = `
  <svg class="hilt" viewBox="0 0 24 92" width="24" height="92">
    <defs><linearGradient id="hm" x1="0" x2="1"><stop offset="0" stop-color="#5B6278"/><stop offset=".45" stop-color="#D9DEEA"/><stop offset="1" stop-color="#4A5066"/></linearGradient></defs>
    <rect x="5" y="0" width="14" height="8" rx="2" fill="url(#hm)"/>
    <rect x="3" y="8" width="18" height="10" rx="2" fill="url(#hm)"/>
    <rect class="hilt-btn" x="9" y="22" width="6" height="8" rx="2"/>
    <rect x="6" y="20" width="12" height="44" rx="2" fill="#2A3045"/>
    ${[34, 40, 46, 52, 58].map(y => `<rect x="5" y="${y}" width="14" height="3" rx="1.5" fill="url(#hm)"/>`).join("")}
    <rect x="4" y="66" width="16" height="16" rx="3" fill="url(#hm)"/>
    <rect x="7" y="84" width="10" height="8" rx="2" fill="#3A4056"/>
  </svg>
  <div class="blade"><i></i></div>`;
document.body.appendChild(saber);

// ── State driven by one rAF loop that sleeps once everything settles ─
// Perf note: never write CSS variables on <html> per frame; that restyles every element (the split heading letters too).
const mouse = { in: false, x: -1e4, y: -1e4 };
let p = 0, pTarget = 0, lit = false, running = false;

const ring = fine && !reduce ? Object.assign(document.createElement("div"), { id: "cursor", innerHTML: "<span></span>" }) : null;
if (ring) { ring.setAttribute("aria-hidden", "true"); document.body.appendChild(ring); }
let cx = innerWidth / 2, cy = innerHeight / 2, hx = 0, hy = 0;
const hero = document.querySelector(".hero");
let far = null, near = null; // star layers come from motion.js, which runs after this file

// Dot grid on a canvas: dots near the cursor light up, bulge away from it and trail its motion; clicks send a shockwave.
const grid = fine ? Object.assign(document.createElement("canvas"), { id: "dots" }) : null;
const g = grid?.getContext("2d");
const GAP = 24, R = 190;
let gw = 0, gh = 0, dpr = 1, gx = -1e4, gy = -1e4, vx = 0, vy = 0, lastSY = scrollY, sv = 0;
const waves = [];
function sizeGrid() { dpr = Math.min(2, devicePixelRatio || 1); gw = innerWidth; gh = innerHeight; grid.width = gw * dpr; grid.height = gh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
if (grid) { grid.setAttribute("aria-hidden", "true"); document.body.appendChild(grid); sizeGrid(); addEventListener("resize", sizeGrid); }

function drawGrid(now) {
  g.clearRect(0, 0, gw, gh);
  const oy = -((scrollY * 0.5) % GAP); // the grid scrolls at half speed, so it sits between the page and the stars
  for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].t > 1100) waves.splice(i, 1);
  const whole = waves.length > 0 || sv > 0.5;
  const x0 = whole ? 0 : Math.max(0, Math.floor((gx - R - 20) / GAP)), x1 = whole ? Math.ceil(gw / GAP) : Math.ceil((gx + R + 20) / GAP);
  const y0 = whole ? -1 : Math.floor((gy - oy - R - 20) / GAP), y1 = whole ? Math.ceil(gh / GAP) + 1 : Math.ceil((gy - oy + R + 20) / GAP);
  const base = Math.min(0.12, sv * 0.006); // fast scrolling briefly shows the whole grid, like motion lines
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    let x = ix * GAP + GAP / 2, y = iy * GAP + oy;
    const dx = x - gx, dy = y - gy, d = Math.hypot(dx, dy) || 1;
    const f = Math.max(0, 1 - d / R);
    let a = base + f * 0.4 + f * f * 0.4, push = f * f * 9, pink = 0;
    for (const w of waves) {
      const k = (now - w.t) / 1100, r = k * 520, wd = Math.hypot(x - w.x, y - w.y) || 1;
      const band = Math.exp(-(((wd - r) / 26) ** 2)) * (1 - k);
      if (band > 0.01) { a += band * 0.7; pink = Math.max(pink, band); x += (x - w.x) / wd * band * 10; y += (y - w.y) / wd * band * 10; }
    }
    if (a < 0.02) continue;
    x += dx / d * push - vx * f * 0.9; y += dy / d * push - vy * f * 0.9;
    g.fillStyle = pink > 0.2 ? `rgba(226,160,184,${Math.min(1, a)})` : `rgba(168,205,239,${Math.min(1, a)})`;
    const s = 1 + f * 1.1 + pink;
    g.fillRect(x - s / 2, y - s / 2, s, s);
  }
  return true;
}

const progress = () => { const max = root.scrollHeight - innerHeight; return max > 0 ? Math.min(1, scrollY / max) : 0; };
function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }

function tick(now) {
  let busy = false;
  // saber: spring toward scroll progress; ignite with a flash the first time it extends
  pTarget = progress();
  p = reduce ? pTarget : lerp(p, pTarget, 0.14);
  if (Math.abs(p - pTarget) > 0.0005) busy = true;
  saber.style.setProperty("--p", p.toFixed(4));
  const on = pTarget > 0.004;
  if (on !== lit) { lit = on; saber.classList.toggle("lit", on); if (on && !reduce) { saber.classList.remove("ignite"); void saber.offsetWidth; saber.classList.add("ignite"); } }

  // scroll speed feeds the grid's motion-line flash
  const dS = Math.abs(scrollY - lastSY); lastSY = scrollY; sv = lerp(sv, dS, 0.25); if (sv > 0.5) busy = true;

  if (mouse.in) {
    // ring follows tightly; the grid lens follows a bit softer, and its velocity drives the wake
    const nx = lerp(gx, mouse.x, 0.3), ny = lerp(gy, mouse.y, 0.3);
    vx = lerp(vx, nx - gx, 0.3); vy = lerp(vy, ny - gy, 0.3); gx = nx; gy = ny;
    if (ring) {
      cx = lerp(cx, mouse.x, 0.45); cy = lerp(cy, mouse.y, 0.45);
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    }
    if (!reduce) {
      hx = lerp(hx, (mouse.x / innerWidth - .5) * 2, 0.08); hy = lerp(hy, (mouse.y / innerHeight - .5) * 2, 0.08);
      if (hero && scrollY < innerHeight) { hero.style.setProperty("--hx", hx.toFixed(3)); hero.style.setProperty("--hy", hy.toFixed(3)); }
      far ??= document.querySelector(".stars-far"); near ??= document.querySelector(".stars-near");
      if (far) far.style.translate = `${(hx * 6).toFixed(1)}px ${(hy * 6).toFixed(1)}px`;
      if (near) near.style.translate = `${(hx * 16).toFixed(1)}px ${(hy * 16).toFixed(1)}px`;
    }
    if (Math.abs(gx - mouse.x) + Math.abs(gy - mouse.y) + Math.abs(cx - mouse.x) + Math.abs(vx) + Math.abs(vy) > 0.4) busy = true;
  }
  if (grid && drawGrid(now ?? performance.now()) && (waves.length || sv > 0.5 || Math.abs(vx) + Math.abs(vy) > 0.05)) busy = true;
  running = busy; if (busy) requestAnimationFrame(tick);
}
addEventListener("scroll", kick, { passive: true });
addEventListener("resize", kick);
kick();

// ── Pointer: ring states, panel spotlight + tilt, magnetic buttons ─
if (fine) {
  const panelSel = ".frame, .shot, .tile, .feature, .ledger div, .xp > li";
  const tilters = ".bat-video, .tile, .ship-art";
  let magnet = null, panel = null, tilt = null;
  addEventListener("pointermove", e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!mouse.in) { mouse.in = true; ring?.classList.add("on"); cx = gx = e.clientX; cy = gy = e.clientY; }
    if (ring) {
      const media = e.target.closest?.(".tile-media:not(.tile-blank), .shot, .ship-art");
      const hot = !media && e.target.closest?.("a, button, [data-src], input, summary");
      ring.classList.toggle("media", !!media); ring.classList.toggle("hot", !!hot);
      if (media) ring.firstChild.textContent = media.dataset.video ? "Play" : media.classList.contains("ship-art") ? "Board" : "View";
    }
    // only the panel under the cursor gets its spotlight updated
    const pn = e.target.closest?.(panelSel);
    if (panel && panel !== pn) { panel.style.removeProperty("--x"); panel.style.removeProperty("--y"); }
    panel = pn;
    if (pn) { const r = pn.getBoundingClientRect(); pn.style.setProperty("--x", `${e.clientX - r.left}px`); pn.style.setProperty("--y", `${e.clientY - r.top}px`); }
    if (!reduce) {
      const t = e.target.closest?.(tilters);
      if (tilt && tilt !== t) { tilt.style.removeProperty("--rx"); tilt.style.removeProperty("--ry"); }
      tilt = t;
      if (t) {
        const r = t.getBoundingClientRect();
        t.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 6}deg`);
        t.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - .5) * -6}deg`);
      }
      const m = e.target.closest?.(".btn:not(.btn-sm)");
      if (magnet && magnet !== m) magnet.style.removeProperty("translate");
      magnet = m;
      if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; }
    }
    kick();
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.in = false; gx = gy = -1e4; ring?.classList.remove("on"); kick(); });
  addEventListener("pointerdown", e => {
    ring?.classList.add("down");
    if (!reduce && grid) { waves.push({ x: e.clientX, y: e.clientY, t: performance.now() }); kick(); }
  });
  addEventListener("pointerup", () => ring?.classList.remove("down"));
}

// ── Hero role line decodes like a console readout ─
const role = document.querySelector(".hero-role");
if (role && !reduce) {
  const final = role.textContent, glyphs = "ABCDEFGHKMNPRSTUVWXYZ0123456789/<>-=+";
  role.setAttribute("aria-label", final);
  const t0 = performance.now() + 350;
  (function run(now) {
    const k = Math.max(0, (now - t0) / 1100), shown = Math.floor(k * final.length);
    role.textContent = final.split("").map((c, i) => i < shown || c === " " ? c : glyphs[(Math.random() * glyphs.length) | 0]).join("");
    if (shown < final.length) requestAnimationFrame(run); else role.textContent = final;
  })(t0);
}

// ── Smooth scrolling (progressive: the page works without it) ─
if (!reduce) {
  import("https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.mjs").then(({ default: Lenis }) => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return;
      const el = document.querySelector(a.hash); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: a.hash === "#top" ? 0 : -84 }); history.replaceState(null, "", a.hash);
    });
    document.getElementById("lightbox")?.addEventListener("close", () => lenis.start());
    document.getElementById("lightbox")?.addEventListener("toggle", e => e.newState === "open" ? lenis.stop() : lenis.start());
  }).catch(() => {}); // CDN down: native scrolling still works
}
