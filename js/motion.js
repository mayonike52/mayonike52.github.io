// Immersive motion: section headings ignite a saber underline, media projects in like a hologram, stars drift in parallax, the ticker reacts to scroll speed.
// Content is fully visible without JS or with reduced motion; html.motion opts in to the hidden start states.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const root = document.documentElement;
  root.classList.add("motion");

  const q = s => [...document.querySelectorAll(s)];
  q(".sec-head h2, .contact h2, .ship-copy h2").forEach(el => el.classList.add("m-head")); // saber underline ignites on reveal
  q(".bat-video, .tile-media, .shot, .ship-art img").forEach(el => el.classList.add("m-media"));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { rootMargin: "0px 0px -12% 0px" });
  q(".m-head, .m-media").forEach(el => io.observe(el));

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
