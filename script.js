// Smooth, light animations for the portfolio. No libraries.
{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Reveal elements as they scroll into view (staggered within each group)
  const groups = new Map();
  document.querySelectorAll("[data-reveal]").forEach(el => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    el.style.setProperty("--i", i);
    groups.set(parent, i + 1);
  });
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));

  // 2. Nav shrinks a little after you start scrolling
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 3. Highlight the nav link for the section on screen
  const links = [...document.querySelectorAll(".nav a.link[href^='#']")];
  if (links.length) {
    const spy = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  // 4. Soft spotlight that follows the mouse on project cards
  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // 5. Hero app tiles tilt gently toward the mouse (eased, so it feels smooth)
  const stack = document.querySelector(".stack");
  if (stack && !reduce) {
    const tiles = [...stack.querySelectorAll(".tile")];
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      tiles.forEach((t, k) => {
        const depth = k ? 1.3 : 1;
        t.style.transform = `rotateY(${x * 14 * depth}deg) rotateX(${-y * 14 * depth}deg) translate3d(${x * 16 * depth}px, ${y * 16 * depth}px, 0)`;
      });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener("pointermove", e => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  // 6. Current year in the footer
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
}
