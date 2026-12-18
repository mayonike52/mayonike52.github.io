// Immersive motion: headings assemble letter by letter, text materializes word by word,
// media projects in like a hologram, stars drift in parallax, the ticker reacts to scroll speed.
// Content is fully visible without JS or with reduced motion; html.motion opts in to the hidden start states.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const root = document.documentElement;
  root.classList.add("motion");

  // wrap text nodes (keeping links and bold) into per-word or per-letter spans, numbered for stagger
  function split(el, mode, start = 0) {
    let i = start;
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const part of n.textContent.split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(part); continue; }
            const w = document.createElement("span"); w.className = "w";
            if (mode === "ch") for (const c of part) { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i++); w.append(s); }
            else { w.textContent = part; w.style.setProperty("--i", i++); }
            frag.append(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches("svg, video, img, input, kbd")) walk(n);
      }
    };
    if (mode === "ch") el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    return i;
  }

  const q = s => [...document.querySelectorAll(s)];
  q(".sec-head h2, .contact h2, .ship-copy h2, .hero h1, .big-mail").forEach(el => { split(el, "ch"); el.classList.add("m-head"); });
  q(".feature-head h3, .tile-body h3, .xp h3, .edu-card h3, .next h3").forEach(el => { split(el, "ch"); el.classList.add("m-head", "m-sm"); });
  // bullet lists: each item continues the stagger of the one before so a list reads in sequence
  q(".ticks").forEach(ul => { let i = 0; ul.querySelectorAll("li").forEach(li => { i = split(li, "w", i) + 4; li.classList.add("m-text"); }); });
  q(".tile-desc, .about-copy > p, .next p, .ship-copy p:not(:has(a)), .xp-org, .xp-date, figcaption, .edu-card p")
    .filter(el => !el.closest(".ticks")).forEach(el => { split(el, "w"); el.classList.add("m-text"); });
  q(".bat-video, .tile-media, .shot, .ship-art img, .holo-stage").forEach(el => el.classList.add("m-media"));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { rootMargin: "0px 0px -12% 0px" });
  q(".m-head, .m-text, .m-media").forEach(el => io.observe(el));

  // parallax star layers + ticker that leans and speeds up with scroll velocity
  const far = Object.assign(document.createElement("div"), { className: "stars-far" });
  const near = Object.assign(document.createElement("div"), { className: "stars-near" });
  far.setAttribute("aria-hidden", "true"); near.setAttribute("aria-hidden", "true");
  document.body.prepend(far, near);
  const track = document.querySelector(".ticker-track");
  let lastY = scrollY, vel = 0, raf = 0;
  function frame() {
    const y = scrollY, dv = y - lastY; lastY = y;
    vel += (dv - vel) * 0.2;
    far.style.transform = `translate3d(0, ${-((y * 0.08) % 360)}px, 0)`;
    near.style.transform = `translate3d(0, ${-((y * 0.22) % 520)}px, 0)`;
    if (track) {
      const v = Math.max(-40, Math.min(40, vel));
      track.style.setProperty("--skew", `${v * -0.25}deg`);
      const anim = track.getAnimations()[0]; if (anim) anim.playbackRate = 1 + Math.abs(v) * 0.12;
    }
    raf = Math.abs(vel) > 0.05 ? requestAnimationFrame(frame) : 0;
  }
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  frame();
}
