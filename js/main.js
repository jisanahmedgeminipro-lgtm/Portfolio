/* =========================================================================
   main.js — Core Logic
   - Loading screen
   - Theme toggle (localStorage)
   - Navbar (hide/show, active link, hamburger)
   - Hero typing animation
   - Scroll progress bar + back to top
   - Project filters
   - Contact form + copy email
   ========================================================================= */

/* =========================================================================
   LOADING SCREEN (session-based: shows once per session)
   ========================================================================= */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // skip if already shown this session
  if (sessionStorage.getItem('loaded')) {
    loader.style.display = 'none';
    return;
  }

  const logoEl = loader.querySelector('.loader-logo');
  const barFill = loader.querySelector('.loader-bar-fill');
  const percentEl = loader.querySelector('.loader-percent');
  const logoText = '< JA />';

  // type the logo letter by letter
  let i = 0;
  function typeLogo() {
    if (i <= logoText.length) {
      logoEl.innerHTML = logoText.substring(0, i) + '<span class="caret"></span>';
      i++;
      setTimeout(typeLogo, 120);
    }
  }
  typeLogo();

  // progress bar 0 -> 100
  let percent = 0;
  const interval = setInterval(() => {
    percent += Math.random() * 8 + 2;
    if (percent >= 100) { percent = 100; clearInterval(interval); }
    barFill.style.width = percent + '%';
    percentEl.textContent = Math.floor(percent) + '%';
  }, 100);

  // fade out after 2.5s
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      sessionStorage.setItem('loaded', 'true');
    }, 2500);
  });
})();

/* =========================================================================
   THEME TOGGLE
   ========================================================================= */
(function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  const icon = toggle.querySelector('i');

  const saved = localStorage.getItem('theme') || 'dark';
  html.setAttribute('data-theme', saved);
  setIcon(saved);

  toggle.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    setIcon(next);
  });

  function setIcon(theme) {
    icon.className = theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  }
})();

/* =========================================================================
   NAVBAR — hide on scroll down / show on scroll up, active link, hamburger
   ========================================================================= */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const links = navLinks.querySelectorAll('a');
  const sections = document.querySelectorAll('section[id]');
  let lastScroll = 0;

  // hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  links.forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  window.addEventListener('scroll', () => {
    const current = window.scrollY;

    // hide/show navbar
    if (current > lastScroll && current > 200) nav.classList.add('hide');
    else nav.classList.remove('hide');
    lastScroll = current;

    // active link
    let activeId = '';
    sections.forEach((sec) => {
      if (current >= sec.offsetTop - 130) activeId = sec.getAttribute('id');
    });
    links.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
    });
  });
})();

/* =========================================================================
   HERO TYPING ANIMATION
   ========================================================================= */
(function initTyping() {
  const el = document.getElementById('typed-role');
  if (!el) return;
  const roles = ['CSE Student', 'Backend Developer', 'Part Time Football Player', 'UI/UX Designer'];
  let roleIdx = 0, charIdx = 0, deleting = false;

  function loop() {
    const current = roles[roleIdx];
    el.textContent = current.substring(0, deleting ? charIdx-- : charIdx++);

    let speed = deleting ? 50 : 100;
    if (!deleting && charIdx === current.length + 1) {
      speed = 1600; deleting = true;
    } else if (deleting && charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      speed = 400;
    }
    setTimeout(loop, speed);
  }
  loop();
})();

/* =========================================================================
   SCROLL PROGRESS BAR + BACK TO TOP
   ========================================================================= */
(function initScrollUI() {
  const bar = document.getElementById('progress-bar');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const top = document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    bar.style.width = (top / height) * 100 + '%';
    backToTop.classList.toggle('show', top > 300);
  });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* =========================================================================
   PROJECT FILTERS
   ========================================================================= */
(function initFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
})();

/* =========================================================================
   CONTACT FORM — fake submit with loading + success
   ========================================================================= */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const btn = form.querySelector('button[type="submit"]');
  const success = document.getElementById('form-success');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btn.classList.add('loading');
    setTimeout(() => {
      btn.classList.remove('loading');
      success.style.display = 'block';
      form.reset();
      setTimeout(() => { success.style.display = 'none'; }, 4500);
    }, 1500);
  });
})();

/* =========================================================================
   CLICK-TO-COPY EMAIL + TOAST
   ========================================================================= */
(function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    const email = copyBtn.dataset.email;
    navigator.clipboard.writeText(email).then(() => {
      toast.textContent = 'Email copied to clipboard!';
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    });
  });
})();
