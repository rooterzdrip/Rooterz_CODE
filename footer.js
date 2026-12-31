(() => {
  const dialog = document.getElementById('rz-saved-dialog');
  if (!dialog || dialog.dataset.rzReady || typeof dialog.showModal !== 'function') return;
  dialog.dataset.rzReady = 'true';

  const storageKey = 'rooterz.saved-products.v1';
  const locale = location.pathname.match(/^\/[a-z]{2}(?:-[a-z]{2,3})?(?=\/|$)/i)?.[0] || '';
  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const productSlug = location.pathname.match(/\/products\/([^/]+)\/?$/)?.[1];
  const summary = document.querySelector('main .product-info__summary');
  const title = summary?.querySelector('.product-info__title')?.textContent.trim();
  const switches = [
    {
      label: 'Design',
      navigationLabel: 'Hoodie design',
      options: [
        { slug: 'rooterz-be-different-hoodie', label: 'White Details' },
        { slug: 'copy-of-rz-be-different-hoodie', label: 'Black Details' }
      ]
    },
    {
      label: 'Color',
      navigationLabel: 'Windbreaker color',
      options: [
        { slug: 'copy-of-windbreak', label: 'Navy' },
        { slug: 'windbreak', label: 'Black' }
      ]
    }
  ];
  const heart = '<svg class="rz-tools-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.8 5.8a5.3 5.3 0 0 0-7.5 0L12 7.1l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5l1.3 1.3L12 22l7.5-7.4 1.3-1.3a5.3 5.3 0 0 0 0-7.5Z"/></svg>';
  const list = dialog.querySelector('[data-rz-list]');
  const empty = dialog.querySelector('[data-rz-empty]');
  dialog.querySelector('[data-rz-browse]').href = locale + '/collections/all';

  let inMemory = [];
  let memoryOnly = false;
  let saveButton;
  let feedback;

  function loadSaved() {
    if (memoryOnly) return inMemory;
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      inMemory = Array.isArray(data) ? data.filter(item =>
        item && typeof item.slug === 'string' && slugPattern.test(item.slug) &&
        typeof item.title === 'string' && item.title.length > 0
      ) : [];
    } catch {
      // Si el navegador bloquea el almacenamiento, conserva la sesión actual
    }
    return inMemory;
  }

  function writeSaved(items) {
    inMemory = items;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }
    renderSaved();
  }

  const headerList = document.querySelector('header .header__icons ul.header__list');
  const headerItem = document.createElement('li');
  headerItem.className = 'header__list-item';
  headerItem.innerHTML = '<button type="button" class="header__icon rz-saved-header-button" aria-label="Saved for later" aria-haspopup="dialog" aria-controls="rz-saved-dialog" title="Saved for later">' +
    heart + '<span class="rz-saved-count" aria-hidden="true" hidden></span></button>';
  const headerButton = headerItem.querySelector('button');
  const count = headerItem.querySelector('.rz-saved-count');
  const cartItem = headerList?.querySelector('a[aria-label="Cart"]')?.closest('li');
  if (headerList) {
    headerList.insertBefore(headerItem, cartItem || null);
    headerList.closest('.header__grid')?.classList.add('rz-header-with-saved');
  }
  headerButton.addEventListener('click', () => {
    renderSaved();
    if (!dialog.open) dialog.showModal();
  });

  function renderSaved() {
    const items = loadSaved();
    empty.hidden = items.length > 0;
    count.hidden = items.length === 0;
    count.textContent = items.length > 99 ? '99+' : String(items.length);
    headerButton.setAttribute('aria-label', 'Saved for later (' + items.length + ')');

    if (saveButton) {
      const saved = items.some(item => item.slug === productSlug);
      saveButton.setAttribute('aria-pressed', String(saved));
      saveButton.querySelector('span').textContent = saved ? 'Saved' : 'Save for later';
    }

    list.replaceChildren();
    for (const item of items) {
      const row = document.createElement('li');
      row.className = 'rz-saved-dialog__item';
      const link = document.createElement('a');
      link.href = locale + '/products/' + item.slug;
      link.textContent = item.title;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'rz-tools-chip';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + item.title + ' from saved');
      remove.addEventListener('click', () => {
        writeSaved(loadSaved().filter(saved => saved.slug !== item.slug));
        (list.querySelector('button') || dialog.querySelector('form button')).focus();
      });
      row.append(link, remove);
      list.append(row);
    }
  }

  if (summary && title && productSlug && slugPattern.test(productSlug)) {
    const tools = document.createElement('div');
    tools.className = 'rz-product-tools';

    const productSwitch = switches.find(group =>
      group.options.some(item => item.slug === productSlug)
    );

    if (productSwitch) {
      const nav = document.createElement('nav');
      nav.className = 'rz-details-switch';
      nav.setAttribute('aria-label', productSwitch.navigationLabel);
      const label = document.createElement('span');
      label.className = 'rz-details-switch__label';
      label.textContent = productSwitch.label;
      nav.append(label);

      for (const detail of productSwitch.options) {
        const link = document.createElement('a');
        link.className = 'rz-tools-chip';
        link.href = locale + '/products/' + detail.slug;
        link.textContent = detail.label;
        if (detail.slug === productSlug) link.setAttribute('aria-current', 'page');
        nav.append(link);
      }

      tools.append(nav);
    }

    const actions = document.createElement('div');
    actions.className = 'rz-product-actions';
    actions.innerHTML = '<button type="button" class="rz-tools-chip" data-rz-share>Share</button>' +
      '<button type="button" class="rz-tools-chip" data-rz-save aria-label="Save for later" aria-pressed="false">' +
      heart + '<span>Save for later</span></button>';
    saveButton = actions.querySelector('[data-rz-save]');

    feedback = document.createElement('div');
    feedback.setAttribute('role', 'status');
    const copyField = document.createElement('input');
    copyField.type = 'text';
    copyField.readOnly = true;
    copyField.hidden = true;
    copyField.setAttribute('aria-label', 'Product link');
    tools.append(actions, feedback, copyField);
    summary.after(tools);

    saveButton.addEventListener('click', () => {
      const saved = loadSaved();
      const alreadySaved = saved.some(item => item.slug === productSlug);
      writeSaved(alreadySaved
        ? saved.filter(item => item.slug !== productSlug)
        : [{ slug: productSlug, title }, ...saved]);
      feedback.textContent = alreadySaved
        ? 'Removed from saved items.'
        : (memoryOnly ? 'Saved for this visit.' : 'Saved for later.');
    });

    actions.querySelector('[data-rz-share]').addEventListener('click', async () => {
      feedback.textContent = '';
      copyField.hidden = true;
      const url = new URL(locale + '/products/' + productSlug, location.origin);
      const variant = new URLSearchParams(location.search).get('variant');
      if (variant) url.searchParams.set('variant', variant);

      const data = { title, url: url.href };
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(data);
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(url.href);
        feedback.textContent = 'Product link copied.';
      } catch {
        copyField.value = url.href;
        copyField.hidden = false;
        copyField.focus();
        copyField.select();
        feedback.textContent = 'Copy the selected product link.';
      }
    });
  }

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) renderSaved();
  });
  renderSaved();
})();
;
(() => {
  const root = document.documentElement;
  if (root.dataset.rzLoaderReady === 'true') return;
  root.dataset.rzLoaderReady = 'true';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storeVisit = 'rooterz.loader-visited.v1';
  const loaderPages = new Set(['/', '/cart', '/supporters', '/supporters/sign_in', '/supporters/sign_up']);
  const shouldLoad = path =>
    loaderPages.has(path.replace(/\/+$/, '') || '/') ||
    /^\/(?:[a-z]{2}(?:-[a-z]{2,3})?\/)?collections(?:\/|$)/i.test(path);

  let shownAt = 0;
  let completionTimer;
  let safetyTimer;
  let fadeTimer;

  function reset() {
    clearTimeout(completionTimer);
    clearTimeout(safetyTimer);
    clearTimeout(fadeTimer);
    delete root.dataset.rzLoading;
  }

  function fadeOut() {
    clearTimeout(completionTimer);
    clearTimeout(safetyTimer);
    if (root.dataset.rzLoading !== 'active') return;
    if (reducedMotion.matches) {
      reset();
      return;
    }
    root.dataset.rzLoading = 'exit';
    fadeTimer = setTimeout(reset, 170);
  }

  function show() {
    reset();
    try { sessionStorage.setItem(storeVisit, 'yes'); } catch {}
    shownAt = performance.now();
    root.dataset.rzLoading = 'active';
    safetyTimer = setTimeout(fadeOut, reducedMotion.matches ? 850 : 1200);
  }

  function contentReady() {
    if (root.dataset.rzLoading !== 'active') return;
    clearTimeout(completionTimer);
    const minimum = reducedMotion.matches ? 300 : 800;
    const remaining = Math.max(0, minimum - (performance.now() - shownAt));
    completionTimer = setTimeout(fadeOut, remaining);
  }

  let firstVisit = !document.referrer.startsWith(location.origin + '/');
  try {
    firstVisit = sessionStorage.getItem(storeVisit) !== 'yes';
  } catch {}

  if (firstVisit || shouldLoad(location.pathname)) {
    show();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', contentReady, { once: true });
    } else {
      contentReady();
    }
  }

  // Atiende las navegaciones de la tienda que actualizan la página con Turbo.
  document.addEventListener('turbo:visit', event => {
    if (!event.detail?.url) return;
    const target = new URL(event.detail.url, location.href);
    if (target.origin !== location.origin) return;
    if (shouldLoad(target.pathname)) show();
    else reset();
  });
  document.addEventListener('turbo:load', contentReady);

  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => {
    if (event.persisted && shouldLoad(location.pathname)) {
      show();
      contentReady();
    }
  });
})();
;
(() => {
  function addViewStore() {
    const heading = document.querySelector(
      '#fw-section-gallery-0 image-gallery .section-header > .section-header__heading'
    );
    if (!heading || heading.parentElement.querySelector('.rz-gallery-store-link')) return;

    const link = document.createElement('a');
    link.href = '/collections/all';
    link.className = 'button button--primary button--small rz-gallery-store-link';
    link.textContent = 'View store';

    heading.parentElement.classList.add('rz-gallery-store-row');
    heading.after(link);
  }

  addViewStore();
  document.addEventListener('turbo:load', addViewStore);
})();
