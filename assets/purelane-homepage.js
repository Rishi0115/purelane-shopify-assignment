(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialiseHero = (section) => {
    if (!section || section.dataset.purelaneReady === 'true') return;
    section.dataset.purelaneReady = 'true';
    const slides = [...section.querySelectorAll('[data-hero-slide]')];
    const dots = [...section.querySelectorAll('[data-hero-dot]')];
    const reveals = [...section.querySelectorAll('.purelane-reveal:not(.is-visible)')];
    let index = 0;
    let timer;
    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
      dots.forEach((dot, i) => { dot.classList.toggle('is-active', i === index); dot.setAttribute('aria-current', i === index ? 'true' : 'false'); });
    };
    const stop = () => { if (timer) { window.clearInterval(timer); timer = undefined; } };
    const play = () => { if (!reduceMotion && slides.length > 1 && !timer) timer = window.setInterval(() => show(index + 1), 3800); };
    dots.forEach((dot, i) => dot.addEventListener('click', () => { stop(); show(i); play(); }));
    section.addEventListener('mouseenter', stop);
    section.addEventListener('mouseleave', play);
    if (!reduceMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries, observer) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.querySelectorAll('.purelane-reveal').forEach((item) => item.classList.add('is-in')); observer.unobserve(entry.target); } }), { threshold: 0.12 }).observe(section);
      new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting ? play() : stop()), { threshold: 0.2 }).observe(section);
    } else { reveals.forEach((item) => item.classList.add('is-in')); }
    section._purelaneDestroy = stop;
  };
  const initialiseReveals = (scope = document) => {
    const nested = scope.querySelectorAll ? [...scope.querySelectorAll('[data-purelane-reveal]')] : [];
    const items = [...(scope.matches?.('[data-purelane-reveal]') ? [scope] : []), ...nested];
    if (reduceMotion || !('IntersectionObserver' in window)) return items.forEach((item) => item.classList.add('is-in'));
    items.forEach((item) => { if (!item.dataset.purelaneRevealReady) { item.dataset.purelaneRevealReady = 'true'; new IntersectionObserver((entries, observer) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); } }), { threshold: .12 }).observe(item); } });
  };
  const initialise = (scope = document) => { scope.querySelectorAll?.('[data-purelane-hero]').forEach(initialiseHero); initialiseReveals(scope); };
  document.addEventListener('DOMContentLoaded', () => initialise());
  document.addEventListener('shopify:section:load', (event) => initialise(event.target));
  document.addEventListener('shopify:section:unload', (event) => {
    const section = event.target.matches?.('[data-purelane-hero]') ? event.target : event.target.querySelector?.('[data-purelane-hero]');
    section?._purelaneDestroy?.();
  });
})();
