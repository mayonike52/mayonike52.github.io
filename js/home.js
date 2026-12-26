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


// ── Batmobile: the centrepiece. Every label below comes from js/data.js (COMBAT). ─
const C = COMBAT;
const [rank] = C.stats; // "4th place · Semifinalist", "WATBOTS Combat Robotics Tournament 2026"
const N = Object.fromEntries(C.numbers.map(n => [n.unit || n.n, n])); // g, cm, "3", "(0,0,0)"
// callout positions (% of each render) are layout; the words are data.js facts
const CALLOUTS = {
  "cad-assembly": [{ x: 13, y: 53, t: "Forks", d: "dn" }, { x: 50, y: 47, t: "Vertical spinner", d: "dn mid" }, { x: 65, y: 21, t: "Chassis", d: "dn r" }],
  "cad-weapon":   [{ x: 26, y: 26, t: `${N.g.n} ${N.g.unit} removed`, d: "r" }, { x: 51, y: 52, t: "Centre of mass at (0, 0, 0)", d: "dn mid" }],
  "cad-mount":    [{ x: 61, y: 79, t: "Contacts the floor", d: "mid" }, { x: 69, y: 33, t: "Motor shaft", d: "r" }]
};
const cad = g => {
  const key = g.src.split("/").pop().replace(/\.\w+$/, "");
  return `<button class="cad" data-src="${esc(g.src)}" data-cap="${esc(g.title)}. ${esc(g.caption)}">
    <span class="cad-img"><img src="${esc(g.src)}" alt="${esc(g.title)} in SOLIDWORKS" loading="lazy">
      ${(CALLOUTS[key] || []).map(c => `<span class="co ${c.d || ""}" style="--x:${c.x}%;--y:${c.y}%"><b>${esc(c.t)}</b></span>`).join("")}</span>
    <span class="cad-cap"><strong>${esc(g.title)}.</strong> ${esc(g.caption)}</span>
  </button>`;
};
const feature = `
  <article class="bm" id="batmobile">
    <header class="bm-head">
      <p class="bm-rank" aria-label="${esc(rank.v)}"><span class="bm-n">4th</span><span class="bm-place">place<em>Semifinalist</em></span></p>
      <div class="bm-intro">
        <p class="bm-event">${esc(rank.sub)}</p>
        <h3>${esc(C.robot)}</h3>
        <p>${esc(C.summary.replace(/\s*It finished 4th[^.]*\./, ""))}</p>
      </div>
    </header>
    <figure class="bm-clip frame">
      <video class="bm-loop" muted loop playsinline preload="metadata" poster="images/posters/batmobile-loop.webp" src="videos/batmobile-loop.mp4" aria-label="${esc(C.video.title)}, a 15-second muted clip"></video>
      <figcaption><span>${esc(C.video.title)}. ${esc(C.video.caption)}</span>
        <button class="btn btn-ghost btn-sm" data-video="${esc(C.video.src)}" data-cap="${esc(C.video.title)}. ${esc(C.video.caption)}">Watch the full fight</button></figcaption>
    </figure>
    <div class="bm-body">
      <ul class="ticks">${C.contributions.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <button class="shot bm-photo" data-src="${esc(C.photo)}" data-cap="${esc(C.robot)}">
        <img src="${esc(C.photo)}" alt="Batmobile, a black vertical-spinner combat robot with forks" loading="lazy"><span>The robot</span>
      </button>
    </div>
    <div class="bm-cad">${C.gallery.map(cad).join("")}</div>
  </article>`;

// ── Projects: media beside a short ledger; video previews play on hover, click opens the player ─
const row = p => {
  const links = [
    p.github && `<a class="link" href="${esc(p.github)}" target="_blank" rel="noopener">Code${ext}</a>`,
    ...(p.gallery || []).map(g => `<button class="link" data-src="${esc(g.src)}" data-cap="${esc(g.caption)}">${esc(g.label)}</button>`),
    ...p.schematics.map(s => `<button class="link" data-src="${esc(s)}" data-cap="${esc(p.schematicCaption || p.title)}">Wiring diagram</button>`)
  ].filter(Boolean).join("");
  return `<article class="prow">
    <button class="prow-media frame" data-video="${esc(p.video)}" data-cap="${esc(p.title)}${p.videoCaption ? ". " + esc(p.videoCaption) : ""}" aria-label="Play ${esc(p.title)} video">
      <video muted loop playsinline preload="none" poster="images/posters/${esc(p.id)}.webp" src="${esc(p.video)}" tabindex="-1"></video><span class="play">Play video</span></button>
    <div class="prow-text">
      <p class="prow-tags">${p.tags.map(esc).join(" · ")}</p>
      <h3>${esc(p.title)}</h3>
      <p class="prow-desc">${esc(p.desc)}</p>
      ${links ? `<div class="proj-links">${links}</div>` : ""}
    </div>
  </article>`;
};
$("#projects").innerHTML = `
  <div class="sec-head"><h2>Projects.</h2></div>
  ${feature}
  <div class="prows">${PROJECTS.filter(p => p.video).map(row).join("")}</div>`;
document.querySelectorAll(".prow-media video").forEach(v => {
  const t = v.closest(".prow");
  t.addEventListener("pointerenter", () => { if (!reduce) v.play().catch(() => {}); });
  t.addEventListener("pointerleave", () => v.pause());
});
// the fight loop plays only while on screen, never under reduced motion
const loop = $(".bm-loop");
if (loop && !reduce) new IntersectionObserver(([e]) => e.isIntersecting ? loop.play().catch(() => {}) : loop.pause(), { threshold: 0.3 }).observe(loop);
if (loop && reduce) loop.setAttribute("controls", "");

// ── Experience: engineering roles as ledger rows; the WATBOT row points at Batmobile instead of repeating it; teaching roles compact ─
const eng = EXPERIENCE.filter(x => x.tag !== "Teaching"), teach = EXPERIENCE.filter(x => x.tag === "Teaching");
$("#experience").innerHTML = `
  <div class="sec-head"><h2>Experience.</h2></div>
  <ol class="xp">${eng.map(x => `
    <li>
      <p class="xp-date num">${esc(x.dates)}</p>
      <div>
        <h3>${esc(x.role)}</h3>
        <p class="xp-org">${esc(x.org)}, ${esc(x.place)}</p>
        ${x.link === "combat"
          ? `<p class="xp-ref">Weapon and motor-shaft mount design for ${esc(C.robot)}, ${esc(rank.v.split(" · ")[0])} at WATBOTS 2026. <a class="link" href="#batmobile">See ${esc(C.robot)}</a></p>`
          : `<ul class="ticks">${x.points.map(pt => `<li>${esc(pt)}</li>`).join("")}</ul>`}
      </div>
    </li>`).join("")}</ol>
  ${teach.length ? `<div class="xp-teach"><h3>Teaching</h3><ul>${teach.map(x => `
    <li><p><b>${esc(x.role)}</b>, ${esc(x.org)} <span class="num">${esc(x.dates)}</span></p><p>${esc(x.points[0])}</p></li>`).join("")}</ul></div>` : ""}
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
  <div class="sec-head"><h2>About.</h2></div>
  <div class="about-grid">
    <div class="about-copy">
      ${PROFILE.about.map(p => `<p>${esc(p)}</p>`).join("")}
      <div class="life">
        <div><h3>Now</h3><ul class="ticks">${PROFILE.now.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><h3>Off the clock</h3><ul class="ticks">${PROFILE.offClock.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>
      <div class="next frame">
        <h3>Where I'm headed</h3>
        <p>Long-term, I want to work where robotics meets biology, built on the hardware, embedded and mechanical skills I'm developing now. Nanotechnology is the scale where machines and living systems start to overlap.</p>
      </div>
    </div>
    <dl class="skills ledger">${SKILLS.map(s => `
      <div><dt>${esc(s.group)}</dt><dd>${s.items.map(esc).join(", ")}</dd></div>`).join("")}
    </dl>
  </div>`;

// ── Contact + footer ────────────────────────────────────────
$("#contact").innerHTML = `
  <h2>Let's create something crazy and completely random. <span>Co-op roles, projects, or anything robotics.</span></h2>
  <a class="big-mail" href="mailto:${PROFILE.email}">${esc(PROFILE.email)}</a>
  <div class="contact-row">
    <a class="btn btn-ghost" href="${PROFILE.linkedin}" target="_blank" rel="noopener">${ICON.in}LinkedIn</a>
    <a class="btn btn-ghost" href="${PROFILE.github}" target="_blank" rel="noopener">${ICON.gh}GitHub</a>
    <a class="btn btn-ghost" href="${PROFILE.resume}" target="_blank" rel="noopener">${ICON.doc}Resume</a>
  </div>`;
$("#foot").innerHTML = `<p>Sughosh Desai, ${new Date().getFullYear()}.</p><p>Tried finding the CAD models for the Millennium Falcon furniture.</p>`;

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
}, { rootMargin: "-25% 0px -70% 0px" });
["top", "projects", "experience", "ship", "about", "contact"].forEach(id => io.observe(document.getElementById(id)));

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
    const lean = mx > -1e3 && !reduce ? 0.05 * s.z : 0;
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
