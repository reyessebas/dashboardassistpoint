(() => {
  'use strict';

  const TOTAL_PAGES = 33;
  const BASE_PAGE_WIDTH = 1040;
  const MIN_ZOOM = 0.75;
  const MAX_ZOOM = 1.5;
  const ZOOM_STEP = 0.1;

  const translations = {
    es: {
      subtitle: 'Guía de implementación del dashboard',
      page: 'Página',
      contents: 'Contenido',
      quality: '33 páginas · Calidad HD',
      eyebrow: 'DOCUMENTO CORPORATIVO BILINGÜE',
      title: 'Implementación del dashboard en Google Sheets - Power BI',
      description: 'Vista continua de alta resolución. Desplázate verticalmente para consultar todas las páginas sin interrupciones.',
      qualityCard: 'Renderizado optimizado para pantallas de alta densidad',
      download: 'Descargar PDF',
      footer: 'Guía de implementación del dashboard · Español / English',
      previous: 'Página anterior',
      next: 'Página siguiente',
      fullscreen: 'Pantalla completa',
      thumbs: 'Mostrar u ocultar miniaturas',
      top: 'Volver arriba',
      pageAlt: 'Página'
    },
    en: {
      subtitle: 'Dashboard implementation guide',
      page: 'Page',
      contents: 'Contents',
      quality: '33 pages · HD quality',
      eyebrow: 'BILINGUAL CORPORATE DOCUMENT',
      title: 'Dashboard Implementation in Google Sheets - Power BI',
      description: 'High-resolution continuous view. Scroll vertically to review every page without interruptions.',
      qualityCard: 'Optimized rendering for high-density displays',
      download: 'Download PDF',
      footer: 'Dashboard Implementation Guide · Español / English',
      previous: 'Previous page',
      next: 'Next page',
      fullscreen: 'Full screen',
      thumbs: 'Show or hide thumbnails',
      top: 'Back to top',
      pageAlt: 'Page'
    }
  };

  const state = {
    lang: localStorage.getItem('assistPointLanguage') === 'en' ? 'en' : 'es',
    currentPage: 1,
    zoom: 1,
    sidebarCollapsed: localStorage.getItem('assistPointSidebar') === 'collapsed'
  };

  const els = {
    html: document.documentElement,
    shell: document.getElementById('appShell'),
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    sidebarClose: document.getElementById('sidebarClose'),
    backdrop: document.getElementById('mobileBackdrop'),
    thumbnails: document.getElementById('thumbnailList'),
    pages: document.getElementById('pages'),
    esButton: document.getElementById('esButton'),
    enButton: document.getElementById('enButton'),
    previous: document.getElementById('previousPage'),
    next: document.getElementById('nextPage'),
    pageInput: document.getElementById('pageInput'),
    pageLabel: document.getElementById('pageLabel'),
    zoomOut: document.getElementById('zoomOut'),
    zoomIn: document.getElementById('zoomIn'),
    zoomValue: document.getElementById('zoomValue'),
    fullscreen: document.getElementById('fullscreenButton'),
    download: document.getElementById('downloadButton'),
    downloadText: document.getElementById('downloadText'),
    backToTop: document.getElementById('backToTop'),
    progress: document.getElementById('scrollProgress'),
    brandSubtitle: document.getElementById('brandSubtitle'),
    contentsTitle: document.getElementById('contentsTitle'),
    qualityLabel: document.getElementById('qualityLabel'),
    eyebrow: document.getElementById('eyebrow'),
    documentTitle: document.getElementById('documentTitle'),
    description: document.getElementById('documentDescription'),
    qualityCardText: document.getElementById('qualityCardText'),
    footerText: document.getElementById('footerText')
  };

  const STRIP_SIZE = 5;
  const stripInfo = (page, lang = state.lang) => {
    const stripIndex = Math.floor((page - 1) / STRIP_SIZE) + 1;
    const firstPage = (stripIndex - 1) * STRIP_SIZE + 1;
    const pageCount = Math.min(STRIP_SIZE, TOTAL_PAGES - firstPage + 1);
    const localIndex = page - firstPage;
    const position = pageCount <= 1 ? 0 : (localIndex / (pageCount - 1)) * 100;
    return {
      url: `assets/strips/${lang}/strip-${String(stripIndex).padStart(2, '0')}.webp`,
      pageCount,
      position
    };
  };
  const pdfPath = (lang = state.lang) => `assets/docs/assist-point-${lang}.pdf`;

  function buildPages() {
    const fragment = document.createDocumentFragment();
    for (let page = 1; page <= TOTAL_PAGES; page += 1) {
      const article = document.createElement('article');
      article.className = 'page-card';
      article.id = `page-${page}`;
      article.dataset.page = String(page);

      const frame = document.createElement('div');
      frame.className = 'page-frame';

      const image = document.createElement('div');
      image.className = 'page-image';
      image.dataset.page = String(page);
      image.dataset.loaded = 'false';
      image.setAttribute('role', 'img');
      image.setAttribute('aria-label', `${translations[state.lang].pageAlt} ${page}`);

      const badge = document.createElement('span');
      badge.className = 'page-badge';
      badge.textContent = String(page);

      frame.append(image, badge);
      article.append(frame);
      fragment.append(article);
    }
    els.pages.append(fragment);
  }

  function buildThumbnails() {
    const fragment = document.createDocumentFragment();
    for (let page = 1; page <= TOTAL_PAGES; page += 1) {
      const button = document.createElement('button');
      button.className = 'thumbnail-button';
      button.type = 'button';
      button.dataset.page = String(page);
      button.setAttribute('aria-label', `${translations[state.lang].pageAlt} ${page}`);

      const number = document.createElement('span');
      number.className = 'thumbnail-number';
      number.textContent = String(page);

      const wrap = document.createElement('span');
      wrap.className = 'thumbnail-image-wrap';
      const image = document.createElement('span');
      image.className = 'thumbnail-image';
      image.dataset.page = String(page);
      setStripBackground(image, page, state.lang);
      wrap.append(image);

      button.append(number, wrap);
      button.addEventListener('click', () => scrollToPage(page));
      fragment.append(button);
    }
    els.thumbnails.append(fragment);
  }

  function setStripBackground(element, page, lang = state.lang) {
    const info = stripInfo(page, lang);
    element.style.backgroundImage = `url("${info.url}")`;
    element.style.backgroundSize = `100% ${info.pageCount * 100}%`;
    element.style.backgroundPositionY = `${info.position}%`;
    element.dataset.loaded = 'true';
    const frame = element.closest('.page-frame');
    if (frame) frame.classList.add('loaded');
  }

  const lazyImageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const image = entry.target;
      setStripBackground(image, Number(image.dataset.page), state.lang);
      observer.unobserve(image);
    });
  }, { rootMargin: '1600px 0px' });

  function observeLazyImages() {
    document.querySelectorAll('.page-image').forEach(image => lazyImageObserver.observe(image));
  }

  const visibility = new Map();
  const pageObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => visibility.set(Number(entry.target.dataset.page), entry.intersectionRatio));
    let bestPage = state.currentPage;
    let bestRatio = -1;
    visibility.forEach((ratio, page) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestPage = page;
      }
    });
    if (bestRatio > 0 && bestPage !== state.currentPage) setCurrentPage(bestPage);
  }, { rootMargin: '-18% 0px -46% 0px', threshold: [0, .08, .2, .4, .65, .9] });

  function observePages() {
    document.querySelectorAll('.page-card').forEach(card => pageObserver.observe(card));
  }

  function setCurrentPage(page) {
    state.currentPage = Math.max(1, Math.min(TOTAL_PAGES, page));
    els.pageInput.value = String(state.currentPage);
    document.querySelectorAll('.page-card').forEach(card => card.classList.toggle('current', Number(card.dataset.page) === state.currentPage));
    document.querySelectorAll('.thumbnail-button').forEach(button => button.classList.toggle('active', Number(button.dataset.page) === state.currentPage));
    const activeThumb = els.thumbnails.querySelector('.thumbnail-button.active');
    if (activeThumb) activeThumb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    history.replaceState(null, '', `#page-${state.currentPage}`);
  }

  function scrollToPage(page, behavior = 'smooth') {
    const target = document.getElementById(`page-${Math.max(1, Math.min(TOTAL_PAGES, page))}`);
    if (target) target.scrollIntoView({ behavior, block: 'start' });
    closeMobileSidebar();
  }

  function setLanguage(lang) {
    if (!['es', 'en'].includes(lang)) return;
    const current = state.currentPage;
    state.lang = lang;
    localStorage.setItem('assistPointLanguage', lang);
    updateTranslations();

    document.querySelectorAll('.page-image').forEach((image, index) => {
      image.setAttribute('aria-label', `${translations[lang].pageAlt} ${index + 1}`);
      setStripBackground(image, index + 1, lang);
    });
    document.querySelectorAll('.thumbnail-image').forEach((image, index) => setStripBackground(image, index + 1, lang));
    document.querySelectorAll('.thumbnail-button').forEach((button, index) => button.setAttribute('aria-label', `${translations[lang].pageAlt} ${index + 1}`));
    requestAnimationFrame(() => scrollToPage(current, 'auto'));
  }

  function updateTranslations() {
    const t = translations[state.lang];
    els.html.lang = state.lang;
    document.title = state.lang === 'es' ? 'Assist Point | Guía de implementación del dashboard' : 'Assist Point | Dashboard Implementation Guide';
    els.brandSubtitle.textContent = t.subtitle;
    els.pageLabel.textContent = t.page;
    els.contentsTitle.textContent = t.contents;
    els.qualityLabel.textContent = t.quality;
    els.eyebrow.textContent = t.eyebrow;
    els.documentTitle.textContent = t.title;
    els.description.textContent = t.description;
    els.qualityCardText.textContent = t.qualityCard;
    els.downloadText.textContent = t.download;
    els.download.href = pdfPath();
    els.footerText.textContent = t.footer;
    els.previous.setAttribute('aria-label', t.previous);
    els.previous.title = t.previous;
    els.next.setAttribute('aria-label', t.next);
    els.next.title = t.next;
    els.fullscreen.setAttribute('aria-label', t.fullscreen);
    els.fullscreen.title = t.fullscreen;
    els.sidebarToggle.setAttribute('aria-label', t.thumbs);
    els.sidebarToggle.title = t.thumbs;
    els.backToTop.setAttribute('aria-label', t.top);
    els.backToTop.title = t.top;
    els.esButton.classList.toggle('active', state.lang === 'es');
    els.enButton.classList.toggle('active', state.lang === 'en');
  }

  function setZoom(value) {
    state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(value * 100) / 100));
    document.documentElement.style.setProperty('--page-max-width', `${Math.round(BASE_PAGE_WIDTH * state.zoom)}px`);
    els.zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function toggleSidebar() {
    if (window.matchMedia('(max-width: 1100px)').matches) {
      const open = !els.sidebar.classList.contains('mobile-open');
      els.sidebar.classList.toggle('mobile-open', open);
      els.backdrop.classList.toggle('visible', open);
      document.body.style.overflow = open ? 'hidden' : '';
      return;
    }
    state.sidebarCollapsed = !state.sidebarCollapsed;
    els.shell.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
    localStorage.setItem('assistPointSidebar', state.sidebarCollapsed ? 'collapsed' : 'open');
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove('mobile-open');
    els.backdrop.classList.remove('visible');
    document.body.style.overflow = '';
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    els.progress.style.width = `${Math.min(100, Math.max(0, (scrollTop / max) * 100))}%`;
    els.backToTop.classList.toggle('visible', scrollTop > 700);
  }

  function enterFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  function handleHash() {
    const match = location.hash.match(/page-(\d+)/);
    if (match) {
      const page = Math.max(1, Math.min(TOTAL_PAGES, Number(match[1])));
      setTimeout(() => scrollToPage(page, 'auto'), 100);
    }
  }

  function bindEvents() {
    els.esButton.addEventListener('click', () => setLanguage('es'));
    els.enButton.addEventListener('click', () => setLanguage('en'));
    els.previous.addEventListener('click', () => scrollToPage(state.currentPage - 1));
    els.next.addEventListener('click', () => scrollToPage(state.currentPage + 1));
    els.pageInput.addEventListener('change', () => scrollToPage(Number(els.pageInput.value) || 1));
    els.zoomOut.addEventListener('click', () => setZoom(state.zoom - ZOOM_STEP));
    els.zoomIn.addEventListener('click', () => setZoom(state.zoom + ZOOM_STEP));
    els.zoomValue.addEventListener('click', () => setZoom(1));
    els.fullscreen.addEventListener('click', enterFullscreen);
    els.sidebarToggle.addEventListener('click', toggleSidebar);
    els.sidebarClose.addEventListener('click', closeMobileSidebar);
    els.backdrop.addEventListener('click', closeMobileSidebar);
    els.backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    window.addEventListener('resize', closeMobileSidebar);
    window.addEventListener('hashchange', handleHash);
    document.addEventListener('keydown', event => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === 'PageDown' || event.key === 'ArrowRight') { event.preventDefault(); scrollToPage(state.currentPage + 1); }
      if (event.key === 'PageUp' || event.key === 'ArrowLeft') { event.preventDefault(); scrollToPage(state.currentPage - 1); }
      if (event.key === '+' || event.key === '=') setZoom(state.zoom + ZOOM_STEP);
      if (event.key === '-') setZoom(state.zoom - ZOOM_STEP);
      if (event.key === 'Home') scrollToPage(1);
      if (event.key === 'End') scrollToPage(TOTAL_PAGES);
      if (event.key.toLowerCase() === 'f') enterFullscreen();
      if (event.key === 'Escape') closeMobileSidebar();
    });
  }

  function init() {
    buildPages();
    buildThumbnails();
    observeLazyImages();
    observePages();
    bindEvents();
    updateTranslations();
    setZoom(1);
    els.shell.classList.toggle('sidebar-collapsed', state.sidebarCollapsed && window.innerWidth > 1100);
    setCurrentPage(1);
    updateScrollUI();
    handleHash();
  }

  init();
})();
