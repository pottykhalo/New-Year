(() => {
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(150, Math.floor((width * height) / 8500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.15 + 0.25,
      alpha: Math.random() * 0.55 + 0.18,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.009 + 0.002
    }));
    drawStars(0);
  }

  function drawStars(time) {
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const pulse = reduceMotion ? 1 : 0.65 + Math.sin(time * star.speed + star.phase) * 0.35;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 242, 222, ${star.alpha * pulse})`;
      ctx.fill();
    }
    if (!reduceMotion) animationFrame = requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    if (!reduceMotion) animationFrame = requestAnimationFrame(drawStars);
  }, { passive: true });
  resizeCanvas();
  if (!reduceMotion) animationFrame = requestAnimationFrame(drawStars);

  // Keep the chapter dots in sync with the section currently on screen.
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const dots = [...document.querySelectorAll('.chapter-dot')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const index = Number(entry.target.dataset.chapter);
      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === index;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
    });
  }, { threshold: 0.48 });
  chapters.forEach((chapter) => observer.observe(chapter));

  // Photo lightbox: click a memory to view the full photo.
  const modal = document.getElementById('photoModal');
  const modalImage = document.getElementById('modalImage');
  const modalCaption = document.getElementById('modalCaption');
  const closeModalButton = document.getElementById('modalClose');
  let previouslyFocused = null;

  function openPhoto(button) {
    previouslyFocused = document.activeElement;
    const img = button.querySelector('img');
    modalImage.src = button.dataset.image;
    modalImage.alt = img ? img.alt : 'Photo memory';
    modalCaption.textContent = button.dataset.caption || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeModalButton.focus();
  }
  function closePhoto() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalImage.src = '';
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
  }
  document.querySelectorAll('.memory-card').forEach((button) => button.addEventListener('click', () => openPhoto(button)));
  closeModalButton.addEventListener('click', closePhoto);
  modal.addEventListener('click', (event) => { if (event.target === modal) closePhoto(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) closePhoto();
  });

  // Little celebratory moment on the toast and final wish buttons.
  const confettiLayer = document.getElementById('confettiLayer');
  const confettiColors = ['#e9ca91', '#efb4ca', '#c4a4df', '#fff0d0', '#bb9acb'];
  function sprinkle(count = 54) {
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      piece.style.setProperty('--fall-time', `${2.2 + Math.random() * 2.1}s`);
      piece.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
      piece.style.animationDelay = `${Math.random() * 0.65}s`;
      confettiLayer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 5200);
    }
  }
  document.getElementById('cheersButton').addEventListener('click', () => {
    sprinkle(38);
    document.getElementById('cheersMessage').textContent = 'A little sparkle for all the good things ahead. ✦';
  });
  document.getElementById('wishButton').addEventListener('click', () => {
    sprinkle(90);
    document.getElementById('finalNote').textContent = 'Wish made: more laughter, more memories, and a lovely 2027 together. ♡';
  });
})();
