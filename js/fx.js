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
const mouse = { in: false };
let p = 0, pTarget = 0, lit = false, running = false;
const glow = fine ? Object.assign(document.createElement("div"), { id: "dots" }) : null; // dot grid lit only around the cursor
if (glow) { glow.setAttribute("aria-hidden", "true"); document.body.appendChild(glow); }

const ring = fine && !reduce ? Object.assign(document.createElement("div"), { id: "cursor", innerHTML: "<span></span>" }) : null;
if (ring) { ring.setAttribute("aria-hidden", "true"); document.body.appendChild(ring); }
let cx = innerWidth / 2, cy = innerHeight / 2;

const progress = () => { const max = root.scrollHeight - innerHeight; return max > 0 ? Math.min(1, scrollY / max) : 0; };
function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }

function tick() {
  let busy = false;
  // saber: spring toward scroll progress; ignite with a flash the first time it extends
  pTarget = progress();
  p = reduce ? pTarget : lerp(p, pTarget, 0.14);
  if (Math.abs(p - pTarget) > 0.0005) busy = true;
  saber.style.setProperty("--p", p.toFixed(4));
  const on = pTarget > 0.004;
  if (on !== lit) { lit = on; saber.classList.toggle("lit", on); if (on && !reduce) { saber.classList.remove("ignite"); void saber.offsetWidth; saber.classList.add("ignite"); } }

  // cursor ring trails the pointer; a smoothed -1..1 offset drives hero depth and star parallax
  if (ring && mouse.in) {
    cx = lerp(cx, mouse.x, 0.2); cy = lerp(cy, mouse.y, 0.2);
    ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    root.style.setProperty("--hx", ((cx / innerWidth - .5) * 2).toFixed(3));
    root.style.setProperty("--hy", ((cy / innerHeight - .5) * 2).toFixed(3));
    if (Math.abs(cx - mouse.x) + Math.abs(cy - mouse.y) > 0.3) busy = true;
  }
  running = busy; if (busy) requestAnimationFrame(tick);
}
addEventListener("scroll", kick, { passive: true });
addEventListener("resize", kick);
kick();

// ── Pointer: glow, panel spotlight + tilt, magnetic buttons ─
if (fine) {
  const panels = () => document.querySelectorAll(".frame, .shot, .tile, .feature, .ledger div, .xp > li");
  const tilters = ".bat-video, .tile, .ship-art";
  let magnet = null;
  addEventListener("pointermove", e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!mouse.in) { mouse.in = true; glow.classList.add("on"); ring?.classList.add("on"); if (ring) { cx = e.clientX; cy = e.clientY; } }
    if (ring) {
      const media = e.target.closest?.(".tile-media:not(.tile-blank), .shot, .ship-art");
      const hot = !media && e.target.closest?.("a, button, [data-src], input, summary");
      ring.classList.toggle("media", !!media); ring.classList.toggle("hot", !!hot);
      if (media) ring.firstChild.textContent = media.dataset.video ? "Play" : media.classList.contains("ship-art") ? "Board" : "View";
    }
    root.style.setProperty("--mx", e.clientX + "px"); root.style.setProperty("--my", e.clientY + "px");
    for (const el of panels()) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;
      el.style.setProperty("--x", `${e.clientX - r.left}px`); el.style.setProperty("--y", `${e.clientY - r.top}px`);
    }
    if (!reduce) {
      const t = e.target.closest?.(tilters);
      document.querySelectorAll(tilters).forEach(el => {
        if (el !== t) { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); return; }
        const r = el.getBoundingClientRect();
        el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 6}deg`);
        el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - .5) * -6}deg`);
      });
      const m = e.target.closest?.(".btn:not(.btn-sm)");
      if (magnet && magnet !== m) magnet.style.removeProperty("translate");
      magnet = m;
      if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; }
    }
    kick();
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.in = false; glow.classList.remove("on"); ring?.classList.remove("on"); });
  if (ring) { addEventListener("pointerdown", () => ring.classList.add("down")); addEventListener("pointerup", () => ring.classList.remove("down")); }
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
