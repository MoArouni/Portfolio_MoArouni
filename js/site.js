document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const header = document.querySelector('.site-header');

  /* ---------- Theme toggle (dark is the default) ---------- */
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const light = body.classList.toggle('light-mode');
      localStorage.setItem('darkMode', light ? 'disabled' : 'enabled');
    });
  }

  /* ---------- Header background on scroll ---------- */
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  const closeMenu = () => {
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = header.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (window.innerWidth > 820) closeMenu(); });
  }

  /* ---------- Active nav link ---------- */
  const navLinks = document.querySelectorAll('.nav a');
  const sections = [...navLinks]
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ---------- Read more toggles ---------- */
  document.querySelectorAll('.entry-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const entry = btn.closest('.entry');
      const open = entry.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Read less' : 'Read more';
    });
  });

  /* ---------- Project filters ---------- */
  const filters = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('.project');
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      projects.forEach(p => {
        const cats = (p.dataset.category || '').split(' ');
        p.classList.toggle('hidden', f !== 'all' && !cats.includes(f));
      });
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById('current-year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Contact form (Formspree) ---------- */
  const form = document.getElementById('contactForm');
  if (!form) return;

  const status = document.getElementById('contactFormStatus');
  const submitBtn = form.querySelector('button[type="submit"]');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const rules = {
    'contact-name': v => v.length >= 2 || 'Please enter your name.',
    'contact-email': v => emailRe.test(v) || 'Please enter a valid email address.',
    'contact-subject': v => v.length >= 3 || 'Please add a subject.',
    'contact-message': v => v.length >= 10 || 'Message must be at least 10 characters.'
  };

  const validate = input => {
    const result = rules[input.id](input.value.trim());
    const field = input.closest('.field');
    const msg = field.querySelector('.validation-message');
    const ok = result === true;
    field.classList.toggle('error', !ok);
    msg.textContent = ok ? '' : result;
    return ok;
  };

  const inputs = Object.keys(rules).map(id => document.getElementById(id));
  inputs.forEach(input => {
    input.addEventListener('blur', () => { if (input.value.trim()) validate(input); });
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('error')) validate(input);
    });
  });

  const showStatus = (text, type) => {
    status.textContent = text;
    status.className = 'form-status ' + type;
    status.hidden = false;
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.hidden = true;
    const valid = inputs.map(validate).every(Boolean);
    if (!valid) return;

    submitBtn.disabled = true;
    try {
      const res = await fetch('https://formspree.io/f/mldgykon', {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) throw new Error('Request failed');
      showStatus('Thanks, your message has been sent. I will get back to you soon.', 'success');
      form.reset();
    } catch {
      showStatus('Something went wrong sending your message. Please try again or email me directly.', 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });
});
