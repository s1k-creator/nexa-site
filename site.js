/* ============================================================
   NEXA — shared interactions for every page
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  let toastEl = null;
  let toastTimer = 0;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'site-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML = '<span class="site-toast-dot"></span><span></span>';
      document.body.appendChild(toastEl);
    }
    toastEl.lastElementChild.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3600);
  }
  window.nexaToast = toast;

  const yearEls = $$('[data-year]');
  yearEls.forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Scroll progress ---------- */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);

  const nav = $('#nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = `scaleX(${p})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Abrir menu');
    };
    menuBtn.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('click', e => {
      if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if (revealEls.length) {
    if (!('IntersectionObserver' in window) || reduced) {
      revealEls.forEach(el => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -46px 0px' });
      revealEls.forEach(el => io.observe(el));
    }
  }

  /* ---------- Counter animation ---------- */
  const counters = $$('[data-count]');
  const numberFormat = (value, decimals) => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const finalText = `${prefix}${numberFormat(target, decimals)}${suffix}`;

    if (reduced || el.dataset.done === 'true') {
      el.textContent = finalText;
      el.dataset.done = 'true';
      return;
    }
    el.dataset.done = 'true';
    const duration = 1500;
    const start = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${prefix}${numberFormat(target * eased, decimals)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    };
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
    } else {
      const countObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.45 });
      counters.forEach(el => countObserver.observe(el));
    }
  }

  /* ---------- Typewriter ---------- */
  $$('[data-type]').forEach(el => {
    const phrases = el.dataset.type.split('|').map(p => p.trim()).filter(Boolean);
    if (!phrases.length) return;
    if (reduced) {
      el.textContent = phrases[0];
      return;
    }
    let phrase = 0;
    let char = 0;
    let deleting = false;
    const tick = () => {
      const current = phrases[phrase];
      char = deleting ? char - 1 : char + 1;
      el.textContent = current.slice(0, char);
      let delay = deleting ? 34 : 58;
      if (!deleting && char === current.length) {
        deleting = true;
        delay = 2300;
      } else if (deleting && char === 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        delay = 380;
      }
      window.setTimeout(tick, delay);
    };
    tick();
  });

  /* ---------- Subtle hero parallax ---------- */
  const hero = $('.hero');
  if (hero && !reduced && window.matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty('--mx', x.toFixed(3));
      hero.style.setProperty('--my', y.toFixed(3));
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
    });
  }

  /* ---------- Billing toggle ---------- */
  const billingButtons = $$('.billing button');
  if (billingButtons.length) {
    billingButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.billing;
        billingButtons.forEach(b => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        $$('.plan').forEach(plan => {
          const amount = plan.querySelector('.amt');
          const note = plan.querySelector('.plan-billing');
          if (amount) {
            amount.classList.remove('amount-pop');
            void amount.offsetWidth;
            amount.classList.add('amount-pop');
            amount.textContent = amount.dataset[mode];
          }
          if (note) note.textContent = mode === 'annual' ? 'cobrado anualmente · economize 20%' : 'cobrado mensalmente';
        });
        $$('[data-price-note]').forEach(el => {
          el.textContent = mode === 'annual' ? 'Preços anuais com 20% de desconto.' : 'Preços mensais, sem fidelidade.';
        });
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item.querySelector('.faq-a');
      const open = !item.classList.contains('is-open');
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.is-open').forEach(other => {
          if (other !== item) {
            other.classList.remove('is-open');
            const ob = other.querySelector('.faq-q');
            const oa = other.querySelector('.faq-a');
            if (ob) ob.setAttribute('aria-expanded', 'false');
            if (oa) oa.style.maxHeight = '0px';
          }
        });
      }
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      panel.style.maxHeight = open ? `${panel.scrollHeight}px` : '0px';
    });
  });

  /* ---------- Newsletter / contact forms ---------- */
  $$('form[data-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const submit = form.querySelector('[type="submit"]');
      const original = submit ? submit.innerHTML : '';
      if (submit) {
        submit.disabled = true;
        submit.classList.add('is-loading');
        submit.innerHTML = 'Enviando...';
      }
      window.setTimeout(() => {
        const message = form.dataset.success || 'Tudo certo! Recebemos sua mensagem.';
        const success = form.closest('section, .form-wrap, .newsletter')?.querySelector('[data-form-success]');
        if (success) {
          success.hidden = false;
          const textTarget = success.querySelector('span') || success;
          textTarget.textContent = message;
          success.classList.add('is-visible');
          form.hidden = true;
        } else {
          toast(message);
          form.reset();
        }
        if (submit) {
          submit.disabled = false;
          submit.classList.remove('is-loading');
          submit.innerHTML = original;
        }
      }, 850);
    });
  });

  /* ---------- Auth forms ---------- */
  $$('form[data-auth-form]').forEach(form => {
    const params = new URLSearchParams(location.search);
    const initialPlan = params.get('plano') || 'pro';
    form.dataset.plan = initialPlan;
    const planName = $('#authPlanName');
    const planLabels = { basico: 'Básico', pro: 'Pro', ultra: 'Ultra' };
    if (planName) planName.textContent = planLabels[form.dataset.plan] || 'Pro';
    $$('.plan-pick button', form.closest('main') || document).forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.plan === form.dataset.plan);
    });

    $$('.plan-pick button', form.closest('main') || document).forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.plan-pick button', form.closest('main') || document).forEach(b => b.classList.toggle('is-active', b === btn));
        form.dataset.plan = btn.dataset.plan;
        if (planName) planName.textContent = planLabels[btn.dataset.plan] || 'Pro';
      });
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const submit = form.querySelector('[type="submit"]');
      const original = submit ? submit.innerHTML : '';
      if (submit) {
        submit.disabled = true;
        submit.classList.add('is-loading');
        submit.innerHTML = 'Entrando...';
      }
      window.setTimeout(() => {
        location.href = `app.html?plano=${form.dataset.plan || 'pro'}`;
      }, 950);
      window.setTimeout(() => {
        if (submit) {
          submit.disabled = false;
          submit.classList.remove('is-loading');
          submit.innerHTML = original;
        }
      }, 3000);
    });
  });

  $$('[data-demo-login]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.add('is-loading');
      const original = btn.innerHTML;
      btn.innerHTML = 'Abrindo demonstração...';
      window.setTimeout(() => {
        location.href = 'app.html?plano=pro';
      }, 650);
      window.setTimeout(() => {
        btn.classList.remove('is-loading');
        btn.innerHTML = original;
      }, 2500);
    });
  });

  /* ---------- Password visibility ---------- */
  $$('[data-toggle-pass]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.classList.toggle('is-visible', show);
      btn.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
      btn.setAttribute('aria-pressed', String(show));
    });
  });

  /* ---------- Page transition ---------- */
  if (!reduced) {
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http') || href.startsWith('javascript:')) return;
      event.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(() => { location.href = href; }, 170);
    });
  }

  /* ---------- Generic search / category filters ---------- */
  const filterInputs = $$('[data-filter-input]');
  const catButtons = $$('[data-filter-cat]');
  if (filterInputs.length || catButtons.length) {
    let activeCat = 'Todos';
    const filterItems = $$('[data-filter-item]');
    const emptyStates = $$('[data-filter-empty]');
    const applyFilters = () => {
      const query = filterInputs.map(input => input.value.trim().toLowerCase()).find(Boolean) || '';
      let visible = 0;
      filterItems.forEach(item => {
        const matchText = !query || item.textContent.toLowerCase().includes(query);
        const matchCat = activeCat === 'Todos' || (item.dataset.cat || '') === activeCat;
        const show = matchText && matchCat;
        item.hidden = !show;
        if (show) visible += 1;
      });
      emptyStates.forEach(el => { el.hidden = visible > 0; });
    };
    filterInputs.forEach(input => {
      input.addEventListener('input', applyFilters);
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          applyFilters();
          const first = filterItems.find(item => !item.hidden);
          if (first) {
            first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
            if (first.focus) first.focus({ preventScroll: true });
          }
        }
      });
    });
    catButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.filterCat || 'Todos';
        catButtons.forEach(b => b.classList.toggle('is-active', b === btn));
        applyFilters();
      });
    });
    $$('[data-filter-submit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = filterInputs[0];
        if (input) input.focus();
        applyFilters();
      });
    });
    applyFilters();
  }

  /* ---------- Legal page scroll spy ---------- */
  const legalLinks = $$('.legal-nav a[href^="#"]');
  if (legalLinks.length && 'IntersectionObserver' in window) {
    const legalSections = legalLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        legalLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
        });
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0.01 });
    legalSections.forEach(section => spy.observe(section));
  }

  /* ---------- Status page clock ---------- */
  const statusClock = $('[data-status-clock]');
  if (statusClock) {
    const updateClock = () => {
      statusClock.textContent = new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).format(new Date());
    };
    updateClock();
    window.setInterval(updateClock, 1000);
  }

  /* ---------- Set active nav link ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .mobile-menu a').forEach(link => {
    const href = (link.getAttribute('href') || '').split('#')[0];
    if (href && href === path && !link.classList.contains('btn')) {
      link.setAttribute('aria-current', 'page');
    }
  });
})();
