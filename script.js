/* Moudjadj Guards - PRO script.js
   Drawer + Reveal + Counters + Rings + Video modal + Smart email + Netlify form AJAX
*/
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // =======================
  // Mobile Menu (Drawer)
  // =======================
  const menuBtn = $("[data-menu-btn]");
  const drawer = $("[data-drawer]");
  const drawerClose = $("[data-drawer-close]");
  const desktopNav = $("[data-nav]");

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      if (drawer) {
        drawer.classList.contains("is-open") ? closeDrawer() : openDrawer();
        return;
      }
      if (desktopNav) {
        desktopNav.classList.toggle("is-open");
        menuBtn.setAttribute(
          "aria-expanded",
          desktopNav.classList.contains("is-open") ? "true" : "false"
        );
      }
    });
  }

  if (drawer) {
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
    if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    $$(".drawer-nav a", drawer).forEach((a) => a.addEventListener("click", closeDrawer));
  } else if (desktopNav) {
    $$("a", desktopNav).forEach((a) => a.addEventListener("click", () => desktopNav.classList.remove("is-open")));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (drawer && drawer.classList.contains("is-open")) closeDrawer();
      if (desktopNav) desktopNav.classList.remove("is-open");
    }
  });

  // =======================
  // Reveal on scroll
  // =======================
  const revealEls = $$(".reveal");
  if (revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("in-view");
          io.unobserve(en.target);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el, i) => {
      el.style.setProperty("--d", `${Math.min(420, i * 60)}ms`);
      io.observe(el);
    });
  }

  // =======================
  // Counters
  // =======================
  function animateCounter(el) {
    const to = parseFloat(el.getAttribute("data-count") || "0");
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const prefix = el.getAttribute("data-prefix") || "";
    const duration = parseInt(el.getAttribute("data-duration") || "1100", 10);

    const start = performance.now();
    const from = 0;

    const format = (v) => (decimals > 0 ? v.toFixed(decimals) : String(Math.floor(v)));

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // easeOutExpo
      const val = from + (to - from) * eased;
      el.textContent = prefix + format(val) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterEls = $$("[data-count]");
  if (counterEls.length) {
    const counterIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          animateCounter(en.target);
          counterIO.unobserve(en.target);
        });
      },
      { threshold: 0.35 }
    );
    counterEls.forEach((el) => counterIO.observe(el));
  }

  // =======================
  // Rings
  // =======================
  function animateRing(card) {
    const pct = parseFloat(card.getAttribute("data-ring") || "0");
    const circle = $("circle.ring-progress", card);
    if (!circle) return;

    const r = circle.r.baseVal.value;
    const c = 2 * Math.PI * r;

    circle.style.strokeDasharray = `${c}`;
    circle.style.strokeDashoffset = `${c}`;

    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // easeOutExpo
      const current = pct * eased;
      const offset = c * (1 - current / 100);
      circle.style.strokeDashoffset = `${offset}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const ringCards = $$("[data-ring]");
  if (ringCards.length) {
    const ringIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          animateRing(en.target);
          ringIO.unobserve(en.target);
        });
      },
      { threshold: 0.4 }
    );
    ringCards.forEach((c) => ringIO.observe(c));
  }

  // =======================
  // Video modal
  // =======================
  const videoBtn = $("[data-video-open]");
  const videoModal = $("[data-video-modal]");
  const videoClose = $("[data-video-close]");

  function openVideo() {
    if (!videoModal) return;
    videoModal.classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  function closeVideo() {
    if (!videoModal) return;
    videoModal.classList.remove("is-open");
    document.body.classList.remove("no-scroll");

    const iframe = $("iframe", videoModal);
    if (iframe) {
      const src = iframe.getAttribute("src");
      iframe.setAttribute("src", src);
    }
    const vid = $("video", videoModal);
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
  }

  if (videoBtn) videoBtn.addEventListener("click", openVideo);
  if (videoClose) videoClose.addEventListener("click", closeVideo);
  if (videoModal) {
    videoModal.addEventListener("click", (e) => {
      if (e.target === videoModal) closeVideo();
    });
  }

  // =======================
  // Smart Email
  // =======================
  function openEmail(to, subject = "", body = "") {
    const gmail =
      "https://mail.google.com/mail/?view=cm&fs=1" +
      `&to=${encodeURIComponent(to)}` +
      (subject ? `&su=${encodeURIComponent(subject)}` : "") +
      (body ? `&body=${encodeURIComponent(body)}` : "");

    const mailto =
      `mailto:${encodeURIComponent(to)}` +
      (subject || body
        ? `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        : "");

    const w = window.open(gmail, "_blank", "noopener");
    if (!w) window.location.href = mailto;
  }

  $$(".js-email-us").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.button === 1) return;
      e.preventDefault();
      openEmail("info@moudjadj.com", "Enquiry - Moudjadj International Guards", "");
    });
  });

  $$(".js-email-apply").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.button === 1) return;
      e.preventDefault();
      const body =
        "Hello Moudjadj Team,\n\nI would like to apply.\n\nName:\nPhone:\nCity:\nRole:\nAvailability:\n\nThank you.";
      openEmail("info@moudjadj.com", "Job Application - Moudjadj International Guards", body);
    });
  });

  
  // =======================
  // Netlify Form (native submit)
  // =======================
  // Let the browser submit the form normally so Netlify can process it reliably.
  const netlifyForm = $("form[data-netlify='true']");
  if (netlifyForm) {
    let status = $(".form-status", netlifyForm);
    if (!status) {
      status = document.createElement("div");
      status.className = "form-status";
      status.style.marginTop = "12px";
      status.style.fontWeight = "800";
      netlifyForm.appendChild(status);
    }

    netlifyForm.addEventListener("submit", () => {
      status.textContent = "Sending…";
      status.classList.remove("ok", "bad");
      // no preventDefault here
    });
  }

})();
