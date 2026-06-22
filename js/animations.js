/* =========================================================================
   animations.js — All scroll & visual animations
   - Particle background
   - Scroll reveal (Intersection Observer)
   - Count-up stats
   - Circular progress rings
   - Confetti burst
   - Card 3D tilt
   - Button ripple
   ========================================================================= */

/* =========================================================================
   PARTICLE BACKGROUND (Hero) — floating dots connected by lines
   ========================================================================= */
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    const hero = document.getElementById('hero');
    canvas.width = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
  }

  function build() {
    particles = [];
    const count = Math.min(90, Math.floor(canvas.width / 16));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 1,
        dx: (Math.random() - 0.5) * 0.6,
        dy: (Math.random() - 0.5) * 0.6,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    particles.forEach((p, i) => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.7;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = (1 - dist / 120) * 0.22;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  build();
  draw();
  window.addEventListener('resize', () => { resize(); build(); });
})();

/* =========================================================================
   COUNT-UP ANIMATION (stats + trophy counter)
   ========================================================================= */
function countUp(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}

/* =========================================================================
   CIRCULAR PROGRESS RING
   ========================================================================= */
function animateRing(ring) {
  const fill = ring.querySelector('.ring-fill');
  const percentEl = ring.querySelector('.ring-percent');
  const value = parseInt(ring.dataset.value, 10);
  const circumference = 226; // 2 * π * 36
  const offset = circumference - (value / 100) * circumference;

  fill.style.strokeDashoffset = offset;

  // animate the percentage number
  const duration = 1400;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    percentEl.textContent = Math.floor(progress * value) + '%';
    if (progress < 1) requestAnimationFrame(step);
    else percentEl.textContent = value + '%';
  }
  requestAnimationFrame(step);
}

/* =========================================================================
   SCROLL REVEAL + trigger stats / rings / confetti
   ========================================================================= */
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('visible');

      // count-up numbers inside
      el.querySelectorAll('[data-count]').forEach(countUp);

      // rings inside
      el.querySelectorAll('.ring[data-value]').forEach(animateRing);

      // confetti if this is the achievements section
      if (el.id === 'achievements' && typeof launchConfetti === 'function') {
        launchConfetti();
      }

      observer.unobserve(el);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // also observe achievements section directly (for confetti) + standalone counters
  const ach = document.getElementById('achievements');
  if (ach) observer.observe(ach);
})();

/* standalone observer for any stray rings / counters not wrapped in .reveal */
(function initStandalone() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (entry.target.classList.contains('ring')) animateRing(entry.target);
      else if (entry.target.hasAttribute('data-count')) countUp(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.ring[data-value]').forEach((r) => obs.observe(r));
  document.querySelectorAll('[data-count]').forEach((c) => obs.observe(c));
})();

/* =========================================================================
   CONFETTI BURST
   ========================================================================= */
function launchConfetti() {
  const canvas = document.getElementById('confetti');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#00bcd4', '#7c3aed', '#ffd700', '#22c55e', '#e1306c'];
  const pieces = [];
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 3 + 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
      sway: Math.random() * 2 - 1,
    });
  }

  let frame = 0;
  const maxFrames = 200;
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.y += p.speed;
      p.x += p.sway;
      p.angle += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    frame++;
    if (frame < maxFrames) requestAnimationFrame(render);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  render();
}

/* =========================================================================
   CARD 3D TILT (subtle, on mouse move)
   ========================================================================= */
(function initTilt() {
  const cards = document.querySelectorAll('[data-tilt]');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y - rect.height / 2) / rect.height) * -8;
      const rotateY = ((x - rect.width / 2) / rect.width) * 8;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
    });
  });
})();

/* =========================================================================
   BUTTON RIPPLE EFFECT
   ========================================================================= */
(function initRipple() {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const circle = document.createElement('span');
      const diameter = Math.max(this.clientWidth, this.clientHeight);
      const rect = this.getBoundingClientRect();
      circle.style.width = circle.style.height = diameter + 'px';
      circle.style.left = e.clientX - rect.left - diameter / 2 + 'px';
      circle.style.top = e.clientY - rect.top - diameter / 2 + 'px';
      circle.classList.add('ripple');
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  });
})();
