/* =========================================================================
   cursor.js — Custom Cursor (cyan dot + trailing ring)
   ========================================================================= */

(function () {
  // skip on touch / coarse-pointer devices
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;   // actual mouse position
  let ringX = 0, ringY = 0;     // trailing ring position

  // === TRACK MOUSE ===
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  // === SMOOTH TRAILING RING (lerp) ===
  function animate() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animate);
  }
  animate();

  // === GROW RING ON INTERACTIVE ELEMENTS ===
  const interactive = 'a, button, input, textarea, .filter-btn, .float-badge, .stat-card';
  document.querySelectorAll(interactive).forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('grow'));
    el.addEventListener('mouseleave', () => ring.classList.remove('grow'));
  });

  // === HIDE WHEN LEAVING WINDOW ===
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  });
})();
