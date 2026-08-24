// js/main.js — Temima Cabinets shared interactions
document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     Mobile navigation (accessible)
     --------------------------------------------------------- */
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const mnClose   = mobileNav ? mobileNav.querySelector('.mn-close') : null;

  const openNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.add('open');
    mobileNav.setAttribute('aria-hidden', 'false');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    // move focus into the panel
    if (mnClose) mnClose.focus();
  };
  const closeNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); hamburger.focus(); }
    document.body.style.overflow = '';
  };

  if (hamburger) hamburger.addEventListener('click', openNav);
  if (mnClose)   mnClose.addEventListener('click', closeNav);
  if (mobileNav) {
    // close when a link is tapped
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    // close when the overlay backdrop (not a link/button) is tapped
    mobileNav.addEventListener('click', (e) => { if (e.target === mobileNav) closeNav(); });
  }
  // Escape closes the menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('open')) closeNav();
  });
  // if resized up to desktop while open, reset lock
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && mobileNav && mobileNav.classList.contains('open')) closeNav();
  });

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------------------------------------------------------
     Product gallery — thumbnail swaps the main image
     --------------------------------------------------------- */
  const thumbs     = document.querySelectorAll('.gallery-thumbs .thumb');
  const mainImg    = document.getElementById('galleryMain');
  if (thumbs.length && mainImg) {
    thumbs.forEach(btn => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (!img) return;
        mainImg.src = img.currentSrc || img.src;
        thumbs.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      });
    });
  }

  /* ---------------------------------------------------------
     Product page — colour / size single-select (buttons)
     --------------------------------------------------------- */
  const selectOne = (row, selector) => {
    row.addEventListener('click', (e) => {
      const target = e.target.closest(selector);
      if (!target) return;
      row.querySelectorAll(selector).forEach(s => { s.classList.remove('selected'); s.setAttribute('aria-pressed','false'); });
      target.classList.add('selected');
      target.setAttribute('aria-pressed', 'true');
    });
  };
  document.querySelectorAll('.swatch-row').forEach(r => selectOne(r, '.swatch-lg'));
  document.querySelectorAll('.size-row').forEach(r => selectOne(r, '.size-opt'));

  /* ---------------------------------------------------------
     Quantity steppers
     --------------------------------------------------------- */
  document.querySelectorAll('.qty-stepper').forEach(stepper => {
    const input = stepper.querySelector('input');
    if (!input) return;
    stepper.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        let val = parseInt(input.value, 10) || 1;
        val = btn.dataset.step === 'up' ? val + 1 : Math.max(1, val - 1);
        input.value = val;
        input.dispatchEvent(new Event('change'));
      });
    });
  });

  /* ---------------------------------------------------------
     Product page — tabs
     --------------------------------------------------------- */
  document.querySelectorAll('.tab-nav').forEach(nav => {
    const panels = nav.closest('.pp-tabs').querySelectorAll('.tab-panel');
    nav.querySelectorAll('button').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        nav.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        panels[i].classList.add('active');
      });
    });
  });

  /* ---------------------------------------------------------
     Quote page — room-type single-select
     --------------------------------------------------------- */
  document.querySelectorAll('.room-type-grid').forEach(grid => {
    grid.addEventListener('click', (e) => {
      const target = e.target.closest('.room-type');
      if (!target) return;
      grid.querySelectorAll('.room-type').forEach(r => r.classList.remove('selected'));
      target.classList.add('selected');
    });
  });

  /* ---------------------------------------------------------
     Simple front-end form validation (quote + contact)
     No backend — see note in markup for CRM/endpoint wiring.
     --------------------------------------------------------- */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateForm = (form) => {
    let ok = true;
    let firstBad = null;
    form.querySelectorAll('[required]').forEach(input => {
      const field = input.closest('.field') || input.parentElement;
      let bad = !input.value.trim();
      if (!bad && input.type === 'email') bad = !emailRe.test(input.value.trim());
      if (bad) {
        ok = false;
        field.classList.add('invalid');
        input.setAttribute('aria-invalid', 'true');
        if (!firstBad) firstBad = input;
      } else {
        field.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
      }
    });
    if (firstBad) firstBad.focus();
    return ok;
  };

  // clear a field's error as soon as it's corrected
  document.querySelectorAll('.quote-form, .contact-form').forEach(form => {
    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('invalid')) {
        const input = e.target;
        let bad = input.hasAttribute('required') && !input.value.trim();
        if (!bad && input.type === 'email' && input.value.trim()) bad = !emailRe.test(input.value.trim());
        if (!bad) { field.classList.remove('invalid'); input.removeAttribute('aria-invalid'); }
      }
    });
  });

  /* Quote form submit (demo — wire to CRM endpoint server-side) */
  const quoteForm = document.querySelector('.quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(quoteForm)) return;
      const success = document.querySelector('.form-success');
      if (success) { success.classList.add('show'); success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      quoteForm.reset();
      document.querySelectorAll('.room-type').forEach(r => r.classList.remove('selected'));
    });
  }

  /* Contact form submit (demo — wire to email/CRM endpoint server-side) */
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(contactForm)) return;
      const success = contactForm.querySelector('.form-success');
      if (success) { success.classList.add('show'); success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      contactForm.reset();
    });
  }

  /* ---------------------------------------------------------
     Checkout — guest vs account tabs
     --------------------------------------------------------- */
  const checkoutTabs = document.querySelector('.checkout-tabs');
  if (checkoutTabs) {
    checkoutTabs.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        checkoutTabs.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  /* Checkout — shipping method select */
  document.querySelectorAll('.check-opt').forEach(group => {
    group.addEventListener('click', () => {
      const radio = group.querySelector('input[type="radio"]');
      if (!radio) return;
      radio.checked = true;
      const name = radio.name;
      document.querySelectorAll(`.check-opt input[name="${name}"]`).forEach(r => {
        r.closest('.check-opt').classList.toggle('selected', r.checked);
      });
    });
  });

  /* ---------------------------------------------------------
     Cart — quantity updates line total + order summary
     --------------------------------------------------------- */
  const money = (n) => '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const recalcCart = () => {
    const rows = document.querySelectorAll('.cart-row');
    if (!rows.length) return;
    let subtotal = 0;
    rows.forEach(row => {
      const unit = parseFloat(row.dataset.unitPrice || '0');
      const input = row.querySelector('.qty-stepper input');
      const qty = input ? Math.max(1, parseInt(input.value, 10) || 1) : 1;
      subtotal += unit * qty;
    });
    const shipEl = document.querySelector('[data-summary="shipping"]');
    const taxEl  = document.querySelector('[data-summary="tax"]');
    const subEl  = document.querySelector('[data-summary="subtotal"]');
    const totEl  = document.querySelector('[data-summary="total"]');
    const shipping = subtotal > 0 ? 45 : 0;
    const tax = +(subtotal * 0.0857).toFixed(2); // ~8.57% demo rate
    if (subEl)  subEl.textContent  = money(subtotal);
    if (shipEl) shipEl.textContent = money(shipping);
    if (taxEl)  taxEl.textContent  = money(tax);
    if (totEl)  totEl.textContent  = money(subtotal + shipping + tax);
  };

  document.querySelectorAll('.cart-row').forEach(row => {
    const input = row.querySelector('.qty-stepper input');
    const unit = parseFloat(row.dataset.unitPrice || '0');
    const lineTotalEl = row.querySelector('.line-total');
    if (input) {
      input.addEventListener('change', () => {
        const qty = Math.max(1, parseInt(input.value, 10) || 1);
        input.value = qty;
        if (lineTotalEl) lineTotalEl.textContent = money(unit * qty);
        recalcCart();
      });
    }
  });

  /* Remove item from cart (demo — removes the row + recalculates) */
  document.querySelectorAll('.remove-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const row = link.closest('.cart-row');
      if (row) row.remove();
      recalcCart();
    });
  });

});
