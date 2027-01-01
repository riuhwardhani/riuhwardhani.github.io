// Academic site: mobile menu, email address assembly, copy button, section underline, and (v3.0) the hero
// film stage: a muted trailer loops until "Watch" or a chapter is pressed, then the full film plays. No dependencies.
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

  // header e-mail (v3.0)
  document.querySelectorAll("a.hm").forEach((a) => {
    const m = `${a.dataset.u}@${a.dataset.d}`; a.href = `mailto:${m}`; const b = a.querySelector("b"); if (b) b.textContent = m;
  });

  // films that load and play only while in view (v3.1); with reduced motion they wait for the visitor
  document.querySelectorAll("video[data-inview]").forEach((v) => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.controls = true; return; }
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }), { threshold: 0.35 }).observe(v);
  });

  // hero film stage (v3.0)
  const stage = document.querySelector("[data-stage]");
  if (stage) {
    const teaser = stage.querySelector("video.teaser");
    const fno = document.querySelector("[data-fno]"), ftitle = document.querySelector("[data-ftitle]");
    const chaps = [...document.querySelectorAll(".chap button")];
    const CUT = 6.75;   // the pig-house shot ends here (make_teaser.py)
    const SHOTS = [["01 / 02", "Odor and GHG mitigation in pig housing"],
                   ["02 / 02", "Evaluation of additives for odor and GHG mitigation in composting"]];
    let shot = -1, film = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (teaser) {
      if (reduce) { teaser.removeAttribute("autoplay"); teaser.pause(); }
      teaser.addEventListener("timeupdate", () => {
        const k = teaser.currentTime < CUT ? 0 : 1;
        if (k !== shot && !film) { shot = k; fno.textContent = SHOTS[k][0]; ftitle.textContent = SHOTS[k][1]; }
      });
      if ("IntersectionObserver" in window && !reduce) {
        new IntersectionObserver((es) => es.forEach((e) => {
          if (film) return; if (e.isIntersecting) teaser.play().catch(() => {}); else teaser.pause();
        }), { threshold: 0.2 }).observe(stage);
      }
    }
    const mark = () => {
      if (!film) return; const t = film.currentTime;
      chaps.forEach((b, i) => {
        const a = +b.dataset.play, z = chaps[i + 1] ? +chaps[i + 1].dataset.play : 1e9;
        b.classList.toggle("cur", t >= a - 0.5 && t < z - 0.5);
      });
    };
    const start = (t) => {
      if (!film) {
        if (teaser) { teaser.pause(); teaser.remove(); }
        film = document.createElement("video");
        film.controls = true; film.playsInline = true; film.preload = "auto";
        film.poster = "assets/img/film-poster.jpg";
        film.setAttribute("aria-label", "Research overview film");
        film.innerHTML = '<source src="assets/video/research-film.mp4?v=3.2" type="video/mp4">';
        stage.appendChild(film); stage.classList.add("on");
        fno.textContent = "Research overview · 2:53";
        ftitle.textContent = "Doctoral research, lab projects, conferences and awards";
        film.addEventListener("timeupdate", mark);
      }
      const go = () => { film.currentTime = t; film.play().catch(() => {}); };
      if (film.readyState >= 1) go(); else film.addEventListener("loadedmetadata", go, { once: true });
      film.focus({ preventScroll: true });
    };
    stage.addEventListener("click", (e) => { if (!film) { e.preventDefault(); start(0); } });
    document.querySelectorAll("[data-play]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation(); start(+b.dataset.play);
      if (b.closest(".chap") && window.innerWidth < 981) stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }));
  }
})();
