/* ==========================================================================
   Bhramchaitnaya Yoga Classes — Interactive Features
   ========================================================================== */

(function () {
  'use strict';

  const nav = document.getElementById('nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const langBtn = document.getElementById('language');
  const yearEl = document.getElementById('year');

  // Dynamic footer year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  function setMenuOpen(isOpen) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      setMenuOpen(!nav.classList.contains('open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }

  // Bilingual Marathi / English switcher with persistence
  let currentLang = localStorage.getItem('bhramchaitanya_lang') === 'en' ? 'en' : 'mr';

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem('bhramchaitanya_lang', lang);

    document.querySelectorAll('[data-mr][data-en]').forEach((el) => {
      const value = el.dataset[lang];
      if (!value) return;
      if (el.tagName === 'OPTION') {
        el.textContent = value;
      } else {
        el.innerHTML = value;
      }
    });

    const nameInput = document.getElementById('studentName');
    const noteInput = document.getElementById('studentNote');
    if (nameInput) {
      nameInput.placeholder = lang === 'mr' ? 'उदा. स्नेहा पाटील' : 'e.g. Sneha Patil';
    }
    if (noteInput) {
      noteInput.placeholder =
        lang === 'mr'
          ? 'उदा. मला या महिन्यापासून जॉईन करायचे आहे...'
          : 'e.g. I would like to join from this week...';
    }

    if (langBtn) {
      langBtn.textContent = lang === 'mr' ? 'EN' : 'मराठी';
      langBtn.setAttribute(
        'aria-label',
        lang === 'mr' ? 'Switch to English' : 'मराठी भाषेत पहा'
      );
    }
  }

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'mr' ? 'en' : 'mr');
    });
  }
  applyLanguage(currentLang);

  // Batch "Enquire" quick-select buttons in Timetable
  const batchSelect = document.getElementById('batchSelect');
  const studentNameInput = document.getElementById('studentName');
  document.querySelectorAll('.batch-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetBatch = btn.dataset.batch;
      if (batchSelect && targetBatch) {
        batchSelect.value = targetBatch;
      }
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
      if (studentNameInput) {
        setTimeout(() => studentNameInput.focus(), 450);
      }
    });
  });

  // Static WhatsApp Enquiry Form
  const enquiryForm = document.getElementById('enquiryForm');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('studentName')?.value || '').trim();
      const batch = document.getElementById('batchSelect')?.value || '';
      const level = document.getElementById('levelSelect')?.value || '';
      const note = (document.getElementById('studentNote')?.value || '').trim();

      if (!name) return;

      const lines =
        currentLang === 'mr'
          ? [
              'नमस्कार! मला Bhramchaitnaya Yoga Classes बद्दल चौकशी करायची आहे.',
              `नाव: ${name}`,
              `बॅच: ${batch}`,
              `स्तर: ${level}`,
              note ? `संदेश: ${note}` : ''
            ]
          : [
              'Namaskar! I would like to enquire about Bhramchaitnaya Yoga Classes.',
              `Name: ${name}`,
              `Preferred Batch: ${batch}`,
              `Experience: ${level}`,
              note ? `Note: ${note}` : ''
            ];

      const message = encodeURIComponent(lines.filter(Boolean).join('\n'));
      window.open(`https://wa.me/919359342003?text=${message}`, '_blank', 'noopener');
    });
  }

  // Copy Phone Number button
  const copyPhoneBtn = document.getElementById('copyPhone');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', async () => {
      const phone = copyPhoneBtn.dataset.copy || '9359342003';
      try {
        await navigator.clipboard.writeText(phone);
      } catch {
        const temp = document.createElement('input');
        temp.value = phone;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
      }
      const labelSpan = copyPhoneBtn.querySelector('span');
      if (labelSpan) {
        labelSpan.textContent = currentLang === 'mr' ? 'कॉपी झाले ✓' : 'Copied ✓';
        setTimeout(() => {
          labelSpan.textContent = labelSpan.dataset[currentLang] || 'Copy';
        }, 2000);
      }
    });
  }

  // Photo Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const photoTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let activePhotoIndex = 0;
  let lastFocusedEl = null;

  function renderLightboxPhoto(index) {
    if (!photoTriggers.length || !lightboxImg || !lightboxCaption) return;
    activePhotoIndex = (index + photoTriggers.length) % photoTriggers.length;
    const item = photoTriggers[activePhotoIndex];
    const src = item.dataset.lightboxSrc;
    const caption =
      currentLang === 'mr'
        ? item.dataset.lightboxCaptionMr
        : item.dataset.lightboxCaptionEn;
    const imgEl = item.querySelector('img');

    lightboxImg.src = src;
    lightboxImg.alt = imgEl ? imgEl.alt : caption || 'Yoga class photo';
    lightboxCaption.textContent = `${caption || ''} (${activePhotoIndex + 1} / ${photoTriggers.length})`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    renderLightboxPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  photoTriggers.forEach((trigger, index) => {
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('role', 'button');
    trigger.addEventListener('click', () => openLightbox(index));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightboxPhoto(activePhotoIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightboxPhoto(activePhotoIndex + 1));
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (nav && nav.classList.contains('open')) {
        setMenuOpen(false);
      }
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') renderLightboxPhoto(activePhotoIndex - 1);
      if (e.key === 'ArrowRight') renderLightboxPhoto(activePhotoIndex + 1);
    }
  });

  // Scroll Reveal & Active Nav Link Tracking
  const revealSections = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealSections.forEach((sec) => revealObserver.observe(sec));
  } else {
    revealSections.forEach((sec) => sec.classList.add('visible'));
  }

  const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }
})();
