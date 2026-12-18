import { PROFILE, PROJECTS, SKILLS, COMBAT, EXPERIENCE, EDUCATION, HONORS } from "./data.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const ext = `<svg class="ico" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 2h7v7M12 2L3 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {
  mail: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>`,
  in: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM3 9.5h4v11H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.36h-4v-4.75c0-1.13-.02-2.6-1.58-2.6-1.59 0-1.83 1.24-1.83 2.52v4.83h-4z"/></svg>`,
  gh: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 015 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z"/></svg>`,
  doc: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>`
};

$("#heroEmail").href = `mailto:${PROFILE.email}`;

// ── Batmobile ───────────────────────────────────────────────
const C = COMBAT;
$("#batmobile").innerHTML = `
  <div class="sec-head">
    <h2>Batmobile. <span>Our vertical-spinner combat robot, 4th at WATBOTS 2026.</span></h2>
  </div>
  <div class="bat-grid">
    <figure class="bat-video frame">
      <video controls playsinline preload="none" poster="${esc(C.video.poster)}" src="${esc(C.video.src)}"></video>
      <figcaption>${esc(C.video.title)}. ${esc(C.video.caption)}</figcaption>
    </figure>
    <div class="bat-side">
      <p class="bat-role">${esc(C.role)}, ${esc(C.team)}<span>${esc(C.dates)}</span></p>
      <ul class="ticks">${C.contributions.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <dl class="specs">
        <div><dt>Weapon</dt><dd>Vertical spinner</dd></div>
        <div><dt>My part</dt><dd>Weapon and mount design</dd></div>
        <div><dt>Mass cut</dt><dd class="num">1.21 g</dd></div>
        <div><dt>Floor clearance</dt><dd class="num">1 cm</dd></div>
      </dl>
    </div>
  </div>
  <div class="bat-shots">
    <button class="shot" data-src="${esc(C.photo)}" data-cap="Batmobile, ready for the arena">
      <img src="${esc(C.photo)}" alt="Batmobile, a black vertical-spinner combat robot with forks" loading="lazy"><span>The robot</span>
    </button>
    ${C.gallery.map(g => `<button class="shot" data-src="${esc(g.src)}" data-cap="${esc(g.title)}. ${esc(g.caption)}">
      <img src="${esc(g.src)}" alt="${esc(g.title)} in SOLIDWORKS" loading="lazy"><span>${esc(g.title)}</span>
    </button>`).join("")}
  </div>`;

// ── Projects: tiles; video previews play on hover, click opens the full player ─
const tile = p => {
  const wip = p.status === "in-progress";
  const links = [
    p.github && `<a class="link" href="${esc(p.github)}" target="_blank" rel="noopener">Code${ext}</a>`,
    ...p.schematics.map(s => `<button class="link" data-src="${esc(s)}" data-cap="${esc(p.schematicCaption || p.title)}">Wiring diagram</button>`)
  ].filter(Boolean).join("");
  return `<article class="tile${wip ? " tile-wip" : ""}">
    ${p.video
      ? `<button class="tile-media" data-video="${esc(p.video)}" data-cap="${esc(p.title)}${p.videoCaption ? ". " + esc(p.videoCaption) : ""}" aria-label="Play ${esc(p.title)} video">
           <video muted loop playsinline preload="metadata" src="${esc(p.video)}#t=0.5" tabindex="-1"></video><span class="play">Play video</span></button>`
      : `<div class="tile-media tile-blank" aria-hidden="true"><span>Build log incoming</span></div>`}
    <div class="tile-body">
      <p class="status ${wip ? "s-wip" : "s-done"}">${wip ? "In progress" : "Complete"} <span class="stack">${p.tags.map(esc).join(", ")}</span></p>
      <h3>${esc(p.title)}</h3>
      <p class="tile-desc">${esc(p.desc)}</p>
      ${links ? `<div class="proj-links">${links}</div>` : ""}
    </div>
  </article>`;
};
$("#projects").innerHTML = `
  <div class="sec-head"><h2>Projects. <span>Designed, wired and programmed myself. Hover to preview.</span></h2></div>
  <div class="tiles">${PROJECTS.filter(p => p.status !== "in-progress").concat(PROJECTS.filter(p => p.status === "in-progress")).map(tile).join("")}</div>`;
document.querySelectorAll(".tile-media video").forEach(v => {
  const t = v.closest(".tile");
  t.addEventListener("pointerenter", () => { if (!reduce) v.play().catch(() => {}); });
  t.addEventListener("pointerleave", () => v.pause());
});

// ── Experience ──────────────────────────────────────────────
$("#experience").innerHTML = `
  <div class="sec-head"><h2>Experience. <span>Hardware, robotics and teaching.</span></h2></div>
  <ol class="xp">${EXPERIENCE.map(x => `
    <li>
      <p class="xp-date num">${esc(x.dates)}</p>
      <div>
        <h3>${esc(x.role)}</h3>
        <p class="xp-org">${esc(x.org)}, ${esc(x.place)}</p>
        <ul class="ticks">${x.points.map(pt => `<li>${esc(pt)}</li>`).join("")}</ul>
      </div>
    </li>`).join("")}</ol>
  <div class="edu">
    <div class="frame edu-card"><h3>Education</h3><p><strong>${esc(EDUCATION.school)}</strong></p><p>${esc(EDUCATION.degree)}</p><p class="muted num">${esc(EDUCATION.dates)}</p></div>
    <div class="frame edu-card"><h3>Honors</h3><ul class="ticks">${HONORS.map(h => `<li>${esc(h)}</li>`).join("")}</ul></div>
  </div>`;

// ── Skills ticker between experience and the ship band ─
const skillList = SKILLS.flatMap(g => g.items);
const run = `<ul>${skillList.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
document.getElementById("ship").insertAdjacentHTML("beforebegin",
  `<div class="ticker" role="region" aria-label="Skills"><div class="ticker-track">${run}<div aria-hidden="true">${run}</div></div></div>`);

// ── About ───────────────────────────────────────────────────
$("#about").innerHTML = `
  <div class="sec-head"><h2>About. <span>Robotics today, bio-robotics next.</span></h2></div>
  <div class="about-grid">
    <div class="about-copy">
      ${PROFILE.about.map(p => `<p>${esc(p)}</p>`).join("")}
      <div class="next frame">
        <h3>Where I'm headed</h3>
        <p>Long-term, I want to work where robotics meets biology, built on the hardware, embedded and mechanical skills I'm developing now. Nanotechnology is the scale where machines and living systems start to overlap.</p>
      </div>
      <p class="offclock">Off the clock: guitar and the gym.</p>
    </div>
    <dl class="skills ledger">${SKILLS.map(s => `
      <div><dt>${esc(s.group)}</dt><dd>${s.items.map(esc).join(", ")}</dd></div>`).join("")}
    </dl>
  </div>`;

// ── Contact + footer ────────────────────────────────────────
$("#contact").innerHTML = `
  <h2>Let's build something. <span>Co-op roles, projects, or anything robotics.</span></h2>
  <a class="big-mail" href="mailto:${PROFILE.email}">${esc(PROFILE.email)}</a>
  <div class="contact-row">
    <a class="btn btn-ghost" href="${PROFILE.linkedin}" target="_blank" rel="noopener">${ICON.in}LinkedIn</a>
    <a class="btn btn-ghost" href="${PROFILE.github}" target="_blank" rel="noopener">${ICON.gh}GitHub</a>
    <a class="btn btn-ghost" href="${PROFILE.resume}" target="_blank" rel="noopener">${ICON.doc}Resume</a>
  </div>`;
$("#foot").innerHTML = `<p>Sughosh Desai, ${new Date().getFullYear()}.</p><p>3D ship models, textures and lighting from <a href="https://polyhaven.com" target="_blank" rel="noopener">Poly Haven</a> (CC0).</p>`;

// ── Lightbox ────────────────────────────────────────────────
const lb = $("#lightbox");
document.addEventListener("click", e => {
  const b = e.target.closest("[data-src], [data-video]"); if (!b) return;
  $("#lbFig").innerHTML = (b.dataset.video
    ? `<video src="${esc(b.dataset.video)}" controls autoplay playsinline></video>`
    : `<img src="${esc(b.dataset.src)}" alt="${esc(b.dataset.cap)}">`) + `<figcaption>${esc(b.dataset.cap)}</figcaption>`;
  lb.showModal();
});
lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
lb.addEventListener("close", () => { $("#lbFig").innerHTML = ""; }); // stop video audio

// ── Nav: scrolled state + sliding indicator on the section in view ─
const nav = $("#nav"), ind = $(".nav-ind"), links = [...document.querySelectorAll(".nav-links a")];
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 24), { passive: true });
function moveInd(a) {
  if (!a) { ind.style.opacity = 0; return; }
  ind.style.opacity = 1; ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`;
  links.forEach(l => l.classList.toggle("on", l === a));
}
const io = new IntersectionObserver(en => {
  en.forEach(x => { if (x.isIntersecting) moveInd(links.find(l => l.hash === "#" + x.target.id)); });
}, { rootMargin: "-45% 0px -50% 0px" });
["top", "batmobile", "projects", "experience", "ship", "about", "contact"].forEach(id => io.observe(document.getElementById(id)));

// ── Starfield: drops out of hyperspace on load, drifts with scroll ─
const cv = $("#stars"), ctx = cv.getContext("2d");
let W, H, DPR, stars = [], t0 = performance.now(), heroVisible = true;
function size() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR;
  const n = Math.round(W * H / 2600);
  stars = Array.from({ length: n }, () => ({ x: Math.random() - .5, y: Math.random() - .5, z: Math.random() * .9 + .1, tw: Math.random() * 6.28,
    c: Math.random() < .08 ? "242,194,154" : Math.random() < .12 ? "226,160,184" : "220,230,250" }));
}
size(); addEventListener("resize", size);
let mx = -1e4, my = -1e4; // stars lean toward and brighten around the cursor
cv.parentElement.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
cv.parentElement.addEventListener("pointerleave", () => { mx = my = -1e4; });
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible) requestAnimationFrame(draw); }).observe(cv);
const INTRO = reduce ? 0 : 1500;
function draw(now) {
  if (!heroVisible) return;
  const k = INTRO ? Math.min(1, (now - t0) / INTRO) : 1, e = 1 - Math.pow(1 - k, 4); // exponential ease-out
  const streak = (1 - e) * 0.9, drift = reduce ? 0 : scrollY * 0.12;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const cx = W * 0.62, cy = H * 0.45, R = Math.max(W, H);
  for (const s of stars) {
    const lean = mx > -1e3 && !reduce ? 0.035 * s.z : 0;
    const px = cx + s.x * R * s.z * 1.2 + (mx - W / 2) * lean, py = cy + s.y * R * s.z * 1.2 - drift * s.z + (my - H / 2) * lean;
    const near = Math.max(0, 1 - Math.hypot(px - mx, py - my) / 170);
    const a = Math.min(1, (0.35 + 0.65 * s.z) * (0.75 + 0.25 * Math.sin(now / 900 + s.tw)) * (1 + near * 2));
    if (streak > 0.01) {
      ctx.strokeStyle = `rgba(${s.c},${a})`; ctx.lineWidth = s.z * 1.4;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - (px - cx) * streak, py - (py - cy) * streak); ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(${s.c},${a})`; ctx.fillRect(px, py, s.z * 1.6, s.z * 1.6);
    }
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// ── "Board the ship": jump to lightspeed, then load the 3D page ─
const jump = $("#jump"), jc = $("#jumpCanvas"), jx = jc.getContext("2d");
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-jump]"); if (!a || e.metaKey || e.ctrlKey || reduce) return;
  e.preventDefault();
  const w = jc.width = innerWidth, h = jc.height = innerHeight, cx = w / 2, cy = h / 2;
  const pts = Array.from({ length: 420 }, () => ({ a: Math.random() * 6.28, r: Math.random() * Math.max(w, h) * .6 + 8 }));
  jump.classList.add("go"); const start = performance.now();
  (function frame(now) {
    const k = Math.min(1, (now - start) / 900), len = Math.pow(k, 2.2) * Math.max(w, h);
    jx.fillStyle = "rgba(5,6,12,.35)"; jx.fillRect(0, 0, w, h);
    jx.strokeStyle = "rgba(220,232,255,.85)"; jx.lineWidth = 1.2; jx.beginPath();
    for (const p of pts) { const x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r;
      jx.moveTo(x, y); jx.lineTo(x + Math.cos(p.a) * len * (p.r / w), y + Math.sin(p.a) * len * (p.r / w)); }
    jx.stroke();
    if (k < 1) requestAnimationFrame(frame); else location.href = a.href;
  })(start);
});
addEventListener("pageshow", e => { if (e.persisted) jump.classList.remove("go"); }); // back button from the ship
