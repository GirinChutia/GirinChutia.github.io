// Archival Scrapbook interactions — theme toggle, reveals, filters, lightbox, copy email.

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Dual Theme Toggle: Archival Paper <-> Darkroom
const themeToggle = document.getElementById("themeToggle");
const themeLabel = themeToggle?.querySelector(".theme-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function syncThemeUI(theme) {
  if (themeLabel) themeLabel.textContent = theme === "dark" ? "Paper" : "Dark";
  if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#171512" : "#f2ede2");
}

syncThemeUI(root.getAttribute("data-theme") || "paper");

themeToggle?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "paper" : "dark";
  root.setAttribute("data-theme", next);
  syncThemeUI(next);
  try {
    localStorage.setItem("gc-theme", next);
  } catch (_) {}
});

// 2. Staggered Scroll Reveals
document.querySelectorAll(".scrapbook-grid, .clippings-stack, .stat-slips").forEach((group) => {
  [...group.children].forEach((child, i) => {
    if (child.classList.contains("reveal")) {
      child.style.setProperty("--delay", `${Math.min(i, 5) * 65}ms`);
    }
  });
});

const revealables = document.querySelectorAll(".reveal");

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "120px 0px -4% 0px", threshold: 0.02 }
  );
  revealables.forEach((el) => observer.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("is-visible"));
}

// Immediately reveal elements inside a section when jumping via nav or hash.
function revealSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  if (target.classList.contains("reveal")) target.classList.add("is-visible");
}

document.querySelectorAll("a[href^='#']").forEach((anchor) => {
  anchor.addEventListener("click", () => {
    const id = anchor.getAttribute("href").slice(1);
    if (id) revealSection(id);
  });
});

if (window.location.hash) {
  revealSection(window.location.hash.slice(1));
}

// 3. Sticky header elevation + active section nav spy
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

const navLinks = new Map(
  [...document.querySelectorAll(".site-nav a[href^='#']")].map((link) => [
    link.getAttribute("href").slice(1),
    link,
  ])
);

const sections = [...document.querySelectorAll("main section[id]")];

if ("IntersectionObserver" in window && sections.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((link) => link.removeAttribute("aria-current"));
        if (navLinks.has(entry.target.id)) {
          navLinks.get(entry.target.id)?.setAttribute("aria-current", "true");
        }
      }
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));
}

// 4. Specimen Board Category Filter Tabs
const filterTabs = [...document.querySelectorAll(".filter-tab")];
const cards = [...document.querySelectorAll("#workGrid .scrap-card")];

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;
    filterTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });

    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
      if (match) card.classList.add("is-visible");
    });
  });
});

// 5. Archival Lightbox Viewer for Polaroids & Exhibits
const lightbox = document.getElementById("lightbox");
const lightboxMedia = document.getElementById("lightboxMedia");
const lightboxMeta = document.getElementById("lightboxMeta");
const lightboxText = document.getElementById("lightboxText");
const lightboxLink = document.getElementById("lightboxLink");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(trigger) {
  if (!lightbox || !lightboxMedia) return;
  const mediaWrap = trigger.classList.contains("plate-media")
    ? trigger
    : trigger.querySelector(".plate-media");
  if (!mediaWrap) return;

  lightboxMedia.innerHTML = "";
  const isFallback = mediaWrap.classList.contains("is-fallback");

  if (isFallback) {
    const svg = mediaWrap.querySelector(".plate-fallback svg");
    if (svg) lightboxMedia.appendChild(svg.cloneNode(true));
  } else {
    const img = mediaWrap.querySelector("img");
    if (img) {
      const copy = document.createElement("img");
      copy.src = img.currentSrc || img.src;
      copy.alt = img.alt;
      lightboxMedia.appendChild(copy);
    }
  }

  if (lightboxMeta) lightboxMeta.textContent = trigger.dataset.meta || "";
  if (lightboxText) lightboxText.textContent = trigger.dataset.caption || "";
  if (lightboxLink) {
    if (trigger.dataset.link) {
      lightboxLink.href = trigger.dataset.link;
      lightboxLink.textContent = trigger.dataset.linkLabel || "Open source";
      lightboxLink.style.display = "inline-flex";
    } else {
      lightboxLink.style.display = "none";
    }
  }

  if (typeof lightbox.showModal === "function") {
    lightbox.showModal();
  }
}

document.querySelectorAll(".js-lightbox").forEach((el) => {
  el.addEventListener("click", () => openLightbox(el));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(el);
    }
  });
});

lightboxClose?.addEventListener("click", () => lightbox?.close());
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});

// 6. One-click Copy Email Button
const copyBtn = document.getElementById("copyEmail");
const EMAIL = "girin.iitm@gmail.com";

copyBtn?.addEventListener("click", async () => {
  let ok = false;
  try {
    await navigator.clipboard.writeText(EMAIL);
    ok = true;
  } catch (_) {
    const input = document.createElement("input");
    input.value = EMAIL;
    document.body.appendChild(input);
    input.select();
    ok = document.execCommand("copy");
    input.remove();
  }
  if (ok) {
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    copyBtn.classList.add("is-copied");
    setTimeout(() => {
      copyBtn.textContent = original;
      copyBtn.classList.remove("is-copied");
    }, 2000);
  }
});

// 7. Keep footer year current
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
