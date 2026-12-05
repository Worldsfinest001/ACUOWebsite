(() => {
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuToggle && navLinks) menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  if (navLinks && menuToggle) navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  const track = document.getElementById('reviewTrack');
  const dotsWrap = document.getElementById('reviewDots');
  if (!track || !dotsWrap) return;
  const cards = [...track.querySelectorAll('.review-card')];
  let current = 0;
  const visibleCount = () => window.innerWidth <= 760 ? 1 : window.innerWidth <= 1050 ? 2 : 3;
  const maxIndex = () => Math.max(0, cards.length - visibleCount());
  const stepSize = () => {
    const card = cards[0];
    if (!card) return 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return card.getBoundingClientRect().width + gap;
  };
  const makeDots = () => {
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
      dot.addEventListener('click', () => { current = i; updateReviews(); });
      dotsWrap.appendChild(dot);
    }
  };
  const updateReviews = () => {
    current = Math.min(current, maxIndex());
    track.style.transform = `translateX(${-current * stepSize()}px)`;
    [...dotsWrap.children].forEach((dot, i) => dot.classList.toggle('active', i === current));
  };
  document.getElementById('prevReview')?.addEventListener('click', () => { current = current <= 0 ? maxIndex() : current - 1; updateReviews(); });
  document.getElementById('nextReview')?.addEventListener('click', () => { current = current >= maxIndex() ? 0 : current + 1; updateReviews(); });
  makeDots(); updateReviews();
  window.addEventListener('resize', () => { makeDots(); updateReviews(); });

  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) {
      current = dx < 0 ? (current >= maxIndex() ? 0 : current + 1) : (current <= 0 ? maxIndex() : current - 1);
      updateReviews();
    }
  }, { passive: true });
})();