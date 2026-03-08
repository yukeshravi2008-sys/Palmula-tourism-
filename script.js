/* ============================================================
   PAZHAVERKADU PALM TOURISM — script.js
   Features: Scroll reveal, NavBar, Parallax, Lightbox, Booking form
   ============================================================ */

'use strict';

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  initParallax();
  initLightbox();
  initNavToggle();
  setMinBookingDate();
});

/* =========================================
   1. NAVBAR — scroll shrink & active links
   ========================================= */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Shrink on scroll
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = scrollY;
  }, { passive: true });

  // Smooth close nav on link click (mobile)
  const navLinks = document.querySelectorAll('.nav-links a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById('navLinks')?.classList.remove('open');
    });
  });
}

/* =========================================
   2. MOBILE NAV TOGGLE
   ========================================= */
function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    // Animate burger lines
    const spans = toggle.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
}

/* =========================================
   3. SCROLL REVEAL — Intersection Observer
   ========================================= */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* =========================================
   4. PARALLAX — Hero Background
   ========================================= */
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const hero = document.querySelector('.hero');
        if (!hero) { ticking = false; return; }
        const heroHeight = hero.offsetHeight;

        // Only apply parallax while hero is in view
        if (scrollY < heroHeight) {
          const offset = scrollY * 0.35;
          heroBg.style.transform = `scale(1.08) translateY(${offset}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* =========================================
   5. LIGHTBOX — Gallery with keyboard nav
   ========================================= */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  if (!lightbox) return;

  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    const item = galleryItems[index];
    if (!item) return;
    const src = item.getAttribute('data-src') || item.querySelector('img')?.src || '';
    const caption = item.getAttribute('data-caption') || '';
    lbImg.src = src;
    lbImg.alt = caption;
    lbCaption.textContent = caption;
    lightbox.classList.add('active');
    lightbox.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  function navigate(direction) {
    currentIndex = (currentIndex + direction + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const src = item.getAttribute('data-src') || item.querySelector('img')?.src || '';
    const caption = item.getAttribute('data-caption') || '';
    lbImg.style.opacity = '0';
    lbImg.style.transform = `scale(0.95) translateX(${direction > 0 ? 30 : -30}px)`;
    setTimeout(() => {
      lbImg.src = src;
      lbImg.alt = caption;
      lbCaption.textContent = caption;
      lbImg.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      lbImg.style.opacity = '1';
      lbImg.style.transform = 'scale(1) translateX(0)';
    }, 250);
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `View image: ${item.getAttribute('data-caption') || 'Gallery image'}`);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => navigate(-1));
  lbNext?.addEventListener('click', () => navigate(1));

  // Close on backdrop click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    switch (e.key) {
      case 'Escape': closeLightbox(); break;
      case 'ArrowLeft': navigate(-1); break;
      case 'ArrowRight': navigate(1); break;
    }
  });

  // Touch swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) navigate(diff > 0 ? 1 : -1);
  }, { passive: true });
}

/* =========================================
   6. BOOKING FORM — Validation & Submit
   ========================================= */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm(form)) return;

    const btn = form.querySelector('#bookSubmitBtn');
    btn.textContent = '⏳ Submitting...';
    btn.disabled = true;

    // Simulate async booking submission
    setTimeout(() => {
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 1500);
  });
}

function validateForm(form) {
  const fields = form.querySelectorAll('input[required], select[required]');
  let valid = true;

  fields.forEach(field => {
    clearError(field);
    if (!field.value.trim()) {
      showError(field, 'This field is required');
      valid = false;
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
      showError(field, 'Please enter a valid email address');
      valid = false;
    } else if (field.type === 'tel' && !/^\+?[\d\s\-]{8,15}$/.test(field.value.trim())) {
      showError(field, 'Please enter a valid phone number');
      valid = false;
    }
  });

  return valid;
}

function showError(field, message) {
  field.style.borderColor = '#e85d5d';
  field.style.boxShadow = '0 0 0 3px rgba(232,93,93,0.15)';

  const err = document.createElement('span');
  err.className = 'field-error';
  err.style.cssText = 'color:#ff8585;font-size:0.78rem;margin-top:4px;display:block;';
  err.textContent = message;
  field.parentElement.parentElement.appendChild(err);
}

function clearError(field) {
  field.style.borderColor = '';
  field.style.boxShadow = '';
  const existingErr = field.parentElement.parentElement.querySelector('.field-error');
  if (existingErr) existingErr.remove();
}

/* =========================================
   7. SET MIN DATE for booking (today)
   ========================================= */
function setMinBookingDate() {
  const dateInput = document.getElementById('date');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

/* =========================================
   8. SMOOTH SCROLL for anchor links
   ========================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = document.getElementById('navbar')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});
