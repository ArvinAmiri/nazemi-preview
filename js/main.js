(() => {
  const header = document.querySelector('.site-header');
  let scrolled;
  function updateHeader() {
    const next = window.scrollY > 24;
    if (next === scrolled) return;
    scrolled = next;
    header.classList.toggle('is-scrolled', scrolled);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('fluid-enter');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  const revealTargets = matchMedia('(min-width: 40rem)').matches
    ? '.hero-copy, .hero-doodle, [data-reveal], .content-section .section-title'
    : '.hero-copy, .hero-doodle, [data-reveal]';
  document.querySelectorAll(revealTargets).forEach((element) => {
    revealObserver.observe(element);
  });
})();
