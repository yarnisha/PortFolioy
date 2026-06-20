/* =========================================================
   R. Yarnisha — Build Log Portfolio
   script.js — interactivity layer
   ========================================================= */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------------------------------------------------
     1. Typing effect for the hero name
  --------------------------------------------------------- */
  function typeHero() {
    const target = document.getElementById("typedName");
    if (!target) return;

    const fullText = "R. Yarnisha";

    if (prefersReducedMotion) {
      target.textContent = fullText;
      return;
    }

    let i = 0;
    const speed = 90; // ms per character

    function step() {
      if (i <= fullText.length) {
        target.textContent = fullText.slice(0, i);
        i++;
        setTimeout(step, speed);
      }
    }
    step();
  }

  /* ---------------------------------------------------------
     2. Theme toggle (dark / light), persisted in memory
  --------------------------------------------------------- */
  function setupThemeToggle() {
    const btn = document.getElementById("themeSwitch");
    const label = document.getElementById("switchLabel");
    const root = document.documentElement;

    if (!btn) return;

    let isLight = false;

    btn.addEventListener("click", () => {
      isLight = !isLight;
      root.setAttribute("data-theme", isLight ? "light" : "dark");
      btn.setAttribute("aria-pressed", String(isLight));
      label.textContent = isLight ? "lights on" : "lights off";
    });
  }

  /* ---------------------------------------------------------
     3. Scroll-reveal for panel content (IntersectionObserver)
  --------------------------------------------------------- */
  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.25 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------
     4. Animate skill bars + CGPA ring when their section is visible
  --------------------------------------------------------- */
  function setupStatAnimations() {
    const skillsSection = document.getElementById("skills");
    const eduSection = document.getElementById("education");

    function fillSkillBars() {
      document.querySelectorAll(".skill-bar-fill").forEach((bar) => {
        const value = bar.getAttribute("data-fill") || "0";
        bar.style.width = value + "%";
      });
    }

    function fillCgpaRing() {
      const ring = document.querySelector(".cgpa-ring");
      const circle = document.getElementById("cgpaCircle");
      const numberEl = document.getElementById("cgpaNumber");
      if (!ring || !circle || !numberEl) return;

      const value = parseFloat(ring.getAttribute("data-value")) || 0;
      const max = parseFloat(ring.getAttribute("data-max")) || 10;
      const circumference = 2 * Math.PI * 52; // r=52
      const ratio = Math.min(value / max, 1);
      const offset = circumference - ratio * circumference;

      circle.style.strokeDasharray = String(circumference);
      circle.style.strokeDashoffset = String(circumference);

      requestAnimationFrame(() => {
        circle.style.strokeDashoffset = String(offset);
      });

      if (prefersReducedMotion) {
        numberEl.textContent = value.toFixed(2);
        return;
      }

      // count up the number
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const current = (progress * value).toFixed(2);
        numberEl.textContent = current;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      fillSkillBars();
      fillCgpaRing();
      return;
    }

    if (skillsSection) {
      const skillsObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              fillSkillBars();
              obs.disconnect();
            }
          });
        },
        { threshold: 0.4 }
      );
      skillsObserver.observe(skillsSection);
    }

    if (eduSection) {
      const eduObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              fillCgpaRing();
              obs.disconnect();
            }
          });
        },
        { threshold: 0.4 }
      );
      eduObserver.observe(eduSection);
    }
  }

  /* ---------------------------------------------------------
     5. Progress rail — highlight active dot + fill track
  --------------------------------------------------------- */
  function setupRail() {
    const panels = document.querySelectorAll(".panel");
    const dots = document.querySelectorAll(".rail-dot");
    const railFill = document.getElementById("railFill");

    if (!panels.length || !dots.length) return;

    function setActive(index) {
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
      });
      if (railFill) {
        const pct = (index / (panels.length - 1)) * 100;
        railFill.style.height = pct + "%";
      }
    }

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Array.from(panels).indexOf(entry.target);
            if (idx !== -1) setActive(idx);
          }
        });
      },
      { threshold: 0.5 }
    );

    panels.forEach((panel) => observer.observe(panel));
  }

  /* ---------------------------------------------------------
     6. Copy email to clipboard
  --------------------------------------------------------- */
  function setupCopyEmail() {
    const btn = document.getElementById("copyBtn");
    const confirm = document.getElementById("copyConfirm");
    const email = "rajkumaryarnisha@gmail.com";

    if (!btn || !confirm) return;

    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        confirm.textContent = "Copied to clipboard.";
      } catch (err) {
        confirm.textContent = "Couldn't copy — please copy manually.";
      }
      confirm.classList.add("show");
      setTimeout(() => confirm.classList.remove("show"), 2200);
    });
  }

  /* ---------------------------------------------------------
     7. Footer year
  --------------------------------------------------------- */
  function setupYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     Init
  --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    typeHero();
    setupThemeToggle();
    setupReveal();
    setupStatAnimations();
    setupRail();
    setupCopyEmail();
    setupYear();
  });
})();
