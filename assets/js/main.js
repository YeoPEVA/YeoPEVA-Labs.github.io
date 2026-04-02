const revealTargets = document.querySelectorAll(".reveal");
const spotlightTargets = document.querySelectorAll("[data-spotlight]");
const parallaxTargets = document.querySelectorAll("[data-parallax]");

const updateScrollEffects = () => {
  const scrollTop = window.scrollY;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.min(scrollTop / maxScroll, 1);

  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
  document.body.classList.toggle("is-scrolled", scrollTop > 16);

  parallaxTargets.forEach((target) => {
    const speed = Number(target.dataset.parallax || "0");
    const offset = Math.max(-36, Math.min(48, scrollTop * speed));
    target.style.transform = `translate3d(0, ${offset}px, 0)`;
  });
};

if (!("IntersectionObserver" in window)) {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
  spotlightTargets.forEach((target) => target.classList.add("is-active"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealTargets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index * 45, 240)}ms`;
    observer.observe(target);
  });

  // Make above-the-fold content visible immediately so the first screen is never blank.
  requestAnimationFrame(() => {
    revealTargets.forEach((target) => {
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        target.classList.add("is-visible");
        observer.unobserve(target);
      }
    });
  });

  const spotlightObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
      });
    },
    {
      threshold: 0.45,
      rootMargin: "-10% 0px -10% 0px",
    }
  );

  spotlightTargets.forEach((target) => spotlightObserver.observe(target));
}

updateScrollEffects();
window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects);
