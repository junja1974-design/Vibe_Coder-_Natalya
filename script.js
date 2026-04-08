const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: "0px 0px -5% 0px",
  }
);

revealElements.forEach((element) => {
  observer.observe(element);
});

/* Подсветка пункта меню по текущей секции */
const navSectionOrder = ["hero", "about", "services", "projects", "testimonials", "contacts"];
const navLinks = document.querySelectorAll("[data-section]");

function updateNavActive() {
  const offset = 140;
  const y = window.scrollY + offset;
  let current = "hero";

  for (const id of navSectionOrder) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.offsetTop <= y) {
      current = id;
    }
  }

  navLinks.forEach((link) => {
    link.classList.toggle("nav-active", link.dataset.section === current);
  });
}

let navTicking = false;
window.addEventListener("scroll", () => {
  if (!navTicking) {
    window.requestAnimationFrame(() => {
      updateNavActive();
      navTicking = false;
    });
    navTicking = true;
  }
});
window.addEventListener("resize", updateNavActive);
updateNavActive();

/* Главный заголовок: набор текста (аналог TextType) + синхронизация с появлением hero */
const HERO_TITLE_LINES = [
  "Я создаю сайты, интерфейсы,",
  "и digital-проекты,",
  "которые выглядят как вайб,",
  "а работают как система",
];

const HERO_TYPING_MS = 42;
const HERO_LINE_PAUSE_MS = 260;
const HERO_TYPING_START_DELAY_MS = 520;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function whenHeroReady(callback) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  if (hero.classList.contains("show")) {
    callback();
    return;
  }

  const mo = new MutationObserver(() => {
    if (hero.classList.contains("show")) {
      mo.disconnect();
      callback();
    }
  });
  mo.observe(hero, { attributes: true, attributeFilter: ["class"] });
}

function initHeroTitleTyping() {
  const hero = document.querySelector(".hero");
  if (!hero || hero.dataset.heroTitleReady === "1") return;
  hero.dataset.heroTitleReady = "1";

  const lines = hero.querySelectorAll(".hero-title-line");
  const inners = hero.querySelectorAll(".hero-title-line-inner");

  if (prefersReducedMotion()) {
    HERO_TITLE_LINES.forEach((text, i) => {
      if (inners[i]) inners[i].textContent = text;
    });
    lines.forEach((l) => l.classList.remove("is-typing"));
    if (lines.length) {
      lines[lines.length - 1].classList.add("typed-done");
    }
    hero.classList.add("typing-complete");
    return;
  }

  let lineIdx = 0;
  let charIdx = 0;

  function setTypingLine(active) {
    lines.forEach((l, j) => {
      l.classList.toggle("is-typing", j === active);
    });
  }

  function finish() {
    lines.forEach((l) => l.classList.remove("is-typing"));
    if (lines.length) {
      lines[lines.length - 1].classList.add("typed-done");
    }
    hero.classList.add("typing-complete");
  }

  function tick() {
    if (lineIdx >= HERO_TITLE_LINES.length) {
      finish();
      return;
    }

    const full = HERO_TITLE_LINES[lineIdx];

    if (charIdx < full.length) {
      setTypingLine(lineIdx);
      if (inners[lineIdx]) {
        inners[lineIdx].textContent = full.slice(0, charIdx + 1);
      }
      charIdx += 1;
      setTimeout(tick, HERO_TYPING_MS);
    } else {
      lineIdx += 1;
      charIdx = 0;
      if (lineIdx < HERO_TITLE_LINES.length) {
        setTimeout(tick, HERO_LINE_PAUSE_MS);
      } else {
        finish();
      }
    }
  }

  setTimeout(tick, HERO_TYPING_START_DELAY_MS);
}

whenHeroReady(() => {
  initHeroTitleTyping();
});
