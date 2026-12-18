// Progressive enhancements: scroll reveals, header state, active nav, footer year.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Stagger siblings inside lists so rows cascade in rather than appearing at once.
document.querySelectorAll(".index, .awards, .stats").forEach((group) => {
  [...group.children].forEach((child, i) => {
    if (child.classList.contains("reveal")) {
      child.style.setProperty("--delay", `${Math.min(i, 6) * 70}ms`);
    }
  });
});

// Reveal elements as they enter the viewport.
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
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );
  revealables.forEach((el) => observer.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("is-visible"));
}

// Give the header a frosted backdrop once the page has scrolled.
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Highlight the nav link for the section currently in view.
const navLinks = new Map(
  [...document.querySelectorAll(".site-nav a[href^='#']")].map((link) => [
    link.getAttribute("href").slice(1),
    link,
  ])
);

const sections = [...document.querySelectorAll("main section[id]")].filter((section) =>
  navLinks.has(section.id)
);

if ("IntersectionObserver" in window && sections.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((link) => link.removeAttribute("aria-current"));
        navLinks.get(entry.target.id)?.setAttribute("aria-current", "true");
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((section) => spy.observe(section));
}

// Keep the footer copyright year current.
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
