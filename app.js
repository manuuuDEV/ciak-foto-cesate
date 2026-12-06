document.addEventListener('DOMContentLoaded', () => {
  const WA_NUMBER = '393887928487';
  const EMAIL_ADDR = 'info@ciakfoto.com';

  // 1. Live Opening Hours Status (Europe/Rome timezone)
  function updateLiveHours() {
    const statusTextEl = document.getElementById('live-status-text');
    const dotEl = document.getElementById('live-dot');
    const now = new Date();

    let parts;
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Rome',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const map = {};
      fmt.formatToParts(now).forEach((p) => { map[p.type] = p.value; });
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      parts = {
        day: dayMap[map.weekday] ?? now.getDay(),
        minutes: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10),
      };
    } catch (_) {
      parts = { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
    }

    const { day, minutes } = parts;
    let isOpen = false;
    let label = 'Chiuso ora · Dom chiuso';

    if (day === 1) {
      if (minutes >= 900 && minutes < 1170) {
        isOpen = true;
        label = 'Aperto ora · fino alle 19:30';
      } else if (minutes < 900) {
        label = 'Apre oggi alle 15:00';
      } else {
        label = 'Chiuso · apre dom. 09:00';
      }
    } else if (day >= 2 && day <= 6) {
      const morning = minutes >= 540 && minutes < 750;
      const afternoon = minutes >= 900 && minutes < 1170;
      if (morning) {
        isOpen = true;
        label = 'Aperto ora · fino alle 12:30';
      } else if (afternoon) {
        isOpen = true;
        label = 'Aperto ora · fino alle 19:30';
      } else if (minutes < 540) {
        label = 'Apre oggi alle 09:00';
      } else if (minutes < 900) {
        label = 'Pausa pranzo · riapre alle 15:00';
      } else {
        label = day === 6 ? 'Chiuso · riapre Lun 15:00' : 'Chiuso · apre dom. 09:00';
      }
    } else {
      label = 'Chiuso domenica · Lun 15:00';
    }

    if (statusTextEl) statusTextEl.textContent = label;
    if (dotEl) dotEl.classList.toggle('is-open', isOpen);

    document.querySelectorAll('#hours-table .hours-row').forEach((row) => {
      const days = (row.dataset.days || '').split(',').map((n) => parseInt(n, 10));
      row.classList.toggle('is-today', days.includes(day));
    });
  }
  updateLiveHours();

  // 2. Mobile Drawer Navigation
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.hasAttribute('hidden');
      if (open) {
        drawer.removeAttribute('hidden');
      } else {
        drawer.setAttribute('hidden', '');
      }
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Hero Viewfinder 2D Cursor Parallax (desktop pointers only)
  const viewfinder = document.getElementById('hero-viewfinder');
  if (viewfinder && window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    viewfinder.addEventListener('mousemove', (e) => {
      const rect = viewfinder.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      viewfinder.style.transform = `perspective(900px) rotateY(${nx * 2.6}deg) rotateX(${-ny * 2.2}deg)`;
    });
    viewfinder.addEventListener('mouseleave', () => {
      viewfinder.style.transform = '';
    });
  }

  // 4. Services Bento Grid Filter
  const filterBtns = document.querySelectorAll('#service-filters .filter-pill');
  const serviceCards = document.querySelectorAll('#services-grid .bento-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      serviceCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
      });
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  // 5. Before / After Interactive 2D Restoration Split Slider
  const baContainer = document.getElementById('ba-container');
  const baSlider = document.getElementById('ba-slider');
  const baToggleBtn = document.getElementById('ba-toggle-btn');

  function setSliderPos(val) {
    const clamped = Math.max(4, Math.min(96, Number(val)));
    if (baContainer) baContainer.style.setProperty('--ba-pos', `${clamped}%`);
    if (baSlider) baSlider.value = String(clamped);
  }
  setSliderPos(52);

  if (baSlider) {
    baSlider.addEventListener('input', (e) => setSliderPos(e.target.value));
  }
  if (baToggleBtn) {
    let showingAfter = false;
    baToggleBtn.addEventListener('click', () => {
      showingAfter = !showingAfter;
      setSliderPos(showingAfter ? 12 : 88);
    });
  }

  // 6. Interactive Quick-Quote Configurator
  let selectedService = 'Stampa Foto / PhotoSì';
  let selectedUrgency = 'Ritiro in giornata';
  const selectedDetails = new Set();

  const summaryService = document.getElementById('summary-service');
  const summaryUrgency = document.getElementById('summary-urgency');
  const summaryNotes = document.getElementById('summary-notes');
  const quoteNotes = document.getElementById('quote-notes');
  const waLink = document.getElementById('quote-wa-link');
  const mailLink = document.getElementById('quote-mail-link');
  const copyBtn = document.getElementById('copy-quote-btn');

  function buildMessage() {
    const detailText = Array.from(selectedDetails).join(', ');
    const notesText = (quoteNotes?.value || '').trim();
    const combined = [detailText, notesText].filter(Boolean).join(' — ');
    const msg = `Buongiorno Ciak Foto! Vorrei informazioni per: ${selectedService} (${selectedUrgency}).${combined ? ' Dettagli: ' + combined : ''}`;
    return { combined, msg };
  }

  function syncQuoteSummary() {
    const { combined, msg } = buildMessage();
    if (summaryService) summaryService.textContent = selectedService;
    if (summaryUrgency) summaryUrgency.textContent = selectedUrgency;
    if (summaryNotes) {
      summaryNotes.textContent = combined || 'Nessuna nota aggiuntiva';
      summaryNotes.classList.toggle('is-muted', !combined);
    }
    if (waLink) {
      waLink.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
    if (mailLink) {
      const subj = encodeURIComponent(`Richiesta dal sito: ${selectedService}`);
      mailLink.href = `mailto:${EMAIL_ADDR}?subject=${subj}&body=${encodeURIComponent(msg)}`;
    }
  }

  function selectServicePill(value) {
    selectedService = value;
    document.querySelectorAll('#quote-service-pills .choice-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.value === value);
    });
    syncQuoteSummary();
  }

  document.querySelectorAll('#quote-service-pills .choice-chip').forEach((btn) => {
    btn.addEventListener('click', () => selectServicePill(btn.dataset.value));
  });

  document.querySelectorAll('#quote-urgency-pills .choice-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedUrgency = btn.dataset.value;
      document.querySelectorAll('#quote-urgency-pills .choice-chip').forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
      });
      syncQuoteSummary();
    });
  });

  document.querySelectorAll('#quote-detail-pills .detail-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.dataset.detail;
      if (selectedDetails.has(d)) {
        selectedDetails.delete(d);
        btn.classList.remove('is-selected');
      } else {
        selectedDetails.add(d);
        btn.classList.add('is-selected');
      }
      syncQuoteSummary();
    });
  });

  if (quoteNotes) {
    quoteNotes.addEventListener('input', syncQuoteSummary);
  }

  // Allow clicking "Richiedi questo servizio" on Bento Cards to jump & preselect
  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.selectService;
      if (val) selectServicePill(val);
      const target = document.getElementById('preventivo');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const { msg } = buildMessage();
      const orig = copyBtn.querySelector('span')?.textContent || 'Copia testo';
      try {
        await navigator.clipboard.writeText(msg);
        if (copyBtn.querySelector('span')) copyBtn.querySelector('span').textContent = 'Copiato!';
        setTimeout(() => {
          if (copyBtn.querySelector('span')) copyBtn.querySelector('span').textContent = orig;
        }, 1800);
      } catch (_) {
        if (quoteNotes) quoteNotes.focus();
      }
    });
  }
  syncQuoteSummary();

  // 7. Curated Gallery Lightbox Modal
  const galleryCards = Array.from(document.querySelectorAll('#gallery-grid .gallery-card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lb-close');
  const lbBackdrop = document.getElementById('lightbox-backdrop');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbZoom = document.getElementById('lb-zoom');
  const lbStage = lightbox?.querySelector('.lightbox-stage');
  let activeGalleryIdx = 0;

  function renderLightbox(idx) {
    activeGalleryIdx = (idx + galleryCards.length) % galleryCards.length;
    const card = galleryCards[activeGalleryIdx];
    const img = card.querySelector('img');
    const title = card.querySelector('figcaption span')?.textContent || '';
    const exif = card.querySelector('.exif')?.textContent || '';
    if (lbImg && img) {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
    }
    if (lbCap) lbCap.textContent = exif ? `${title} · ${exif}` : title;
    if (lbStage) lbStage.classList.remove('is-zoomed');
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    renderLightbox(idx);
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  galleryCards.forEach((card, i) => {
    card.addEventListener('click', () => openLightbox(i));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbBackdrop?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => renderLightbox(activeGalleryIdx - 1));
  lbNext?.addEventListener('click', () => renderLightbox(activeGalleryIdx + 1));
  lbZoom?.addEventListener('click', () => lbStage?.classList.toggle('is-zoomed'));
  lbImg?.addEventListener('click', () => lbStage?.classList.toggle('is-zoomed'));

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hasAttribute('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activeGalleryIdx - 1);
    if (e.key === 'ArrowRight') renderLightbox(activeGalleryIdx + 1);
  });

  // 8. Native Filmstrip Scroll Meter + Lenis Smooth Scroll + GSAP 3 Choreography
  const progressBar = document.getElementById('scroll-progress');
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && window.gsap) {
    const { gsap, ScrollTrigger, Lenis } = window;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    if (Lenis) {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      if (ScrollTrigger) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    gsap.context(() => {
      gsap.from('.js-hero-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        ease: 'power4.out',
        stagger: { amount: 0.28, from: 'start' },
        clearProps: 'transform,opacity',
      });

      gsap.from('.js-hero-media', {
        y: 16,
        duration: 0.8,
        ease: 'expo.out',
        clearProps: 'transform',
      });

      if (ScrollTrigger) {
        gsap.from('.bento-card', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#services-grid',
            start: 'top 85%',
            once: true,
          },
        });

        gsap.from('.gallery-card', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.09,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#gallery-grid',
            start: 'top 86%',
            once: true,
          },
        });
      }
    });
  }
});
