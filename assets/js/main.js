// Academic site v1: mobile menu, email address assembly and copy button. No dependencies.
(() => {
  const btn = document.querySelector(".menu");
  const nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
  }

  const mail = document.getElementById("mail");
  if (mail) mail.textContent = `${mail.dataset.u}@${mail.dataset.d}`;
  document.querySelectorAll("a.em").forEach((a) => {
    const m = `${a.dataset.u}@${a.dataset.d}`; a.textContent = m; a.href = `mailto:${m}`;
  });

  document.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", () => {
      const el = document.getElementById(b.dataset.copy);
      if (!el) return;
      const done = () => { b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 1600); };
      const select = () => {
        const r = document.createRange(); r.selectNodeContents(el);
        const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(el.textContent).then(done, select);
      } else { select(); }
    });
  });

  // header shadow once the page scrolls, and underline the section in view
  const top = document.querySelector(".top");
  const onScroll = () => top && top.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("active"));
        const a = map.get(e.target.dataset.nav || e.target.id); if (a) a.classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    document.querySelectorAll("section[data-nav]").forEach((s) => io.observe(s));   // Lab projects lights up "Research"
  }
})();
