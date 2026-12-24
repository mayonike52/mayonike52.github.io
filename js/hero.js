// Hero: an ASCII hologram of the ship, and the ship computer (keyword answers from data.js, not an AI).
import { PROFILE, PROJECTS, SKILLS, COMBAT, EXPERIENCE, EDUCATION, HONORS } from "./data.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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

// ── Ship computer ───────────────────────────────────────────
const log = $("#compLog"), chips = $("#compChips"), form = $("#compForm"), input = $("#compIn");
const link = (href, label, ext) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
const resume = link(PROFILE.resume, "open the resume", true), mail = link(`mailto:${PROFILE.email}`, PROFILE.email);
const done = PROJECTS.filter(p => p.status !== "in-progress").map(p => p.title);
const r2 = PROJECTS.find(p => p.id === "r2");

const ANSWERS = [
  { k: /co-?op|intern|hire|hiring|job|available|recruit|looking/, chip: "Looking for co-op?",
    a: `Yes. Sughosh is open to robotics, embedded systems and hardware co-op roles. Fastest route: email ${mail} or ${resume}.` },
  { k: /batmobile|combat|battle|watbot|fight|spinner/, chip: "Show me Batmobile",
    a: `${COMBAT.robot} is WATBOT's vertical-spinner combat robot. It placed 4th (semifinalist) at WATBOTS 2026. Sughosh redesigned the spinner in SOLIDWORKS, cutting 1.21 g to centre its mass. ${link("#batmobile", "Watch the fight")}.` },
  { k: /build|r2|astromech|droid|now|current/, chip: "What's he building now?",
    a: `${esc(r2 ? r2.desc : "An R2-style astromech droid.")} ${link("#projects", "See projects")}.` },
  { k: /resume|cv/, chip: "Resume",
    a: `Here you go: ${resume}. It's a one-page PDF.` },
  { k: /\barm|kinematic|ik\b|mujoco|simulat/, a: `The inverse kinematics arm is a Python and MuJoCo simulation of the arm on his trash robot. It solved all 10,000 random reachable targets above the floor. ${link("#projects", "See the project")}.` },
  { k: /project|tinyml|neural|arduino|trash/, a: `Finished projects: ${done.map(esc).join(", ")}. Each has code on GitHub. ${link("#projects", "Jump to projects")}.` },
  { k: /skill|stack|language|python|cad|solidworks|pcb|tool/, a: SKILLS.map(s => `<b>${esc(s.group)}:</b> ${s.items.map(esc).join(", ")}`).join("<br>") },
  { k: /experience|work|microart|kumon|history/, a: EXPERIENCE.map(x => `${esc(x.role)}, ${esc(x.org)} (${esc(x.dates)})`).join("<br>") + `<br>${link("#experience", "Full experience")}.` },
  { k: /school|waterloo|study|degree|nano|education|scholarship|honou?r|award/, a: `${esc(EDUCATION.degree)}, ${esc(EDUCATION.school)}, ${esc(EDUCATION.dates)}.<br>${HONORS.map(esc).join("<br>")}` },
  { k: /bio|future|next|goal/, a: `Long-term: robotics meets biology. Nanotech is the bridge. ${link("#about", "More")}.` },
  { k: /contact|email|reach|linkedin|github|talk/, chip: "Contact", a: `Email ${mail}, or find him on ${link(PROFILE.linkedin, "LinkedIn", true)} and ${link(PROFILE.github, "GitHub", true)}.` },
  { k: /^(hi|hey|hello|yo|sup)\b/, a: `Hello. I'm the ship computer. Ask me about co-op, Batmobile, projects, skills or the resume.` },
  { k: /ship|3d|falcon|board/, a: `There's a full 3D version of this portfolio: ${link("ship.html", "board the ship")}.` }
];
const FALLBACK = `I'm a ship computer, not an AI, so I only know a few things. Try: co-op, Batmobile, projects, skills, resume or contact.`;

let typing = null;
function say(q, html) {
  if (q) log.insertAdjacentHTML("beforeend", `<p class="q">${esc(q)}</p>`);
  const p = document.createElement("p"); p.className = "a"; log.appendChild(p);
  while (log.children.length > 4) log.firstElementChild.remove();
  clearInterval(typing);
  if (reduce) { p.innerHTML = html; return; }
  // type the plain text, then swap in the real markup with links
  const tmp = document.createElement("div"); tmp.innerHTML = html; const text = tmp.textContent; let i = 0;
  typing = setInterval(() => { i += 3; p.textContent = text.slice(0, i); log.scrollTop = log.scrollHeight; if (i >= text.length) { clearInterval(typing); p.innerHTML = html; } }, 16);
}
function ask(q) { const hit = ANSWERS.find(x => x.k.test(q.toLowerCase())); say(q, hit ? hit.a : FALLBACK); }
chips.innerHTML = ANSWERS.filter(x => x.chip).map(x => `<button type="button">${x.chip}</button>`).join("");
chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
form.addEventListener("submit", e => { e.preventDefault(); const q = input.value.trim(); if (q) { ask(q); input.value = ""; } });
say("", `Ship computer online. Ask about co-op, Batmobile, projects or skills.`);

// "/" jumps to the ship computer from anywhere, like a command palette
addEventListener("keydown", e => {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(document.activeElement?.tagName)) return;
  e.preventDefault(); input.focus({ preventScroll: true }); input.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
});
