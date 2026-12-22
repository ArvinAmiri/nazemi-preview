(() => {
  const header = document.querySelector('.site-header');
  const desktopNav = header.querySelector('.desktop-nav');
  const dropdowns = [...desktopNav.querySelectorAll('.nav-dropdown')];
  const dock = document.querySelector('.dock');
  const dialog = document.querySelector('#navigation-dialog');
  const sheetTitle = document.querySelector('#sheet-title');
  const sheetMenus = [...dialog.querySelectorAll('[data-sheet]')];
  const main = document.querySelector('main');
  const root = document.documentElement;
  const sections = [...main.querySelectorAll(':scope > section[id]')];
  const navItems = [...document.querySelectorAll('[data-sections]')].map((element) => ({
    element,
    ids: element.dataset.sections.split(' '),
    desktop: desktopNav.contains(element),
    disclosure: element.matches('summary'),
  }));
  const navLinks = [...document.querySelectorAll('.nav-dropdown-links a, .sheet-menu a')].map((element) => ({
    element,
    id: element.hash.slice(1),
  }));
  const desktop = matchMedia('(min-width: 60rem)');
  const canObserveSizes = 'ResizeObserver' in window;
  let pressStartedOutside = false;
  let activeSection;
  let activeDesktopItem;
  let clearance;
  let readingLine;
  let lastScrollPoint;
  let sectionTops;
  let frame = 0;

  function focusSection(id) {
    const section = document.getElementById(id);
    if (!section) return;

    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  }

  for (const dropdown of dropdowns) {
    const summary = dropdown.querySelector('summary');
    summary.addEventListener('click', () => {
      dropdowns.filter((other) => other !== dropdown).forEach((other) => { other.open = false; });
    });
    dropdown.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !dropdown.open) return;

      event.preventDefault();
      dropdown.open = false;
      summary.focus();
    });
    dropdown.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        dropdown.open = false;
        focusSection(link.hash.slice(1));
      });
    });
  }

  document.addEventListener('pointerdown', (event) => {
    for (const dropdown of dropdowns) {
      if (!dropdown.contains(event.target)) dropdown.open = false;
    }
  });

  desktopNav.addEventListener('focusout', (event) => {
    for (const dropdown of dropdowns) {
      if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) dropdown.open = false;
    }
  });

  dock.querySelectorAll('[data-panel]').forEach((button) => {
    button.addEventListener('click', () => {
      button.focus({ preventScroll: true });
      for (const menu of sheetMenus) {
        menu.hidden = menu.dataset.sheet !== button.dataset.panel;
        if (!menu.hidden) sheetTitle.textContent = menu.getAttribute('aria-label');
      }
      dialog.showModal();
    });
  });

  dialog.addEventListener('pointerdown', (event) => {
    pressStartedOutside = event.target === dialog;
  });

  dialog.addEventListener('click', (event) => {
    if (pressStartedOutside && event.target === dialog) dialog.close();
    pressStartedOutside = false;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    dialog.close();
    focusSection(link.hash.slice(1));
  });

  function syncNavigation() {
    frame = 0;
    const position = scrollY;
    const resize = !sectionTops || !canObserveSizes;
    let updatedClearance = clearance;
    if (resize) {
      updatedClearance = (desktop.matches ? header.getBoundingClientRect().bottom : 0) + 16;
      readingLine = desktop.matches ? updatedClearance + 18 : Math.min(innerHeight * 0.22, 130);
      lastScrollPoint = root.scrollHeight - innerHeight - 2;
      sectionTops = sections.map((section) => section.getBoundingClientRect().top + position);
    }

    let index = 0;
    while (index + 1 < sectionTops.length && sectionTops[index + 1] <= position + readingLine) {
      index++;
    }
    const current = position >= lastScrollPoint ? sections.at(-1).id : sections[index].id;
    const changed = current !== activeSection;
    const nextDesktopItem = changed ? navItems.find((item) => item.desktop && item.ids.includes(current))?.element : activeDesktopItem;
    const updateMarker = desktop.matches && nextDesktopItem && (resize || nextDesktopItem !== activeDesktopItem);
    // Measure the indicator before changing any style or active attribute.
    const marker = updateMarker ? nextDesktopItem.getBoundingClientRect() : null;
    const markerX = marker ? marker.left - desktopNav.getBoundingClientRect().left - desktopNav.clientLeft : 0;

    if (updatedClearance !== clearance) {
      clearance = updatedClearance;
      root.style.setProperty('--header-clearance', `${clearance}px`);
    }
    if (changed) {
      for (const { element, ids, disclosure } of navItems) {
        const active = ids.includes(current);
        if (disclosure) element.toggleAttribute('data-active', active);
        else if (active) element.setAttribute('aria-current', 'location');
        else element.removeAttribute('aria-current');
      }
      for (const { element, id } of navLinks) {
        if (id === current) element.setAttribute('aria-current', 'location');
        else element.removeAttribute('aria-current');
      }
    }
    if (marker) {
      if (activeSection && changed) desktopNav.classList.add('is-changing-section');
      desktopNav.style.setProperty('--indicator-x', `${markerX}px`);
      desktopNav.style.setProperty('--indicator-width', `${marker.width}px`);
      desktopNav.classList.add('has-indicator');
    }
    activeSection = current;
    activeDesktopItem = nextDesktopItem;
  }

  function scheduleSync() {
    if (!frame) frame = requestAnimationFrame(syncNavigation);
  }

  function invalidateGeometry() {
    sectionTops = undefined;
    scheduleSync();
  }

  desktop.addEventListener('change', () => {
    dropdowns.forEach((dropdown) => { dropdown.open = false; });
    if (desktop.matches && dialog.open) dialog.close();
    desktopNav.classList.remove('is-changing-section');
    invalidateGeometry();
  });
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', invalidateGeometry, { passive: true });
  window.addEventListener('hashchange', scheduleSync);
  if (canObserveSizes) {
    const sizes = new ResizeObserver(invalidateGeometry);
    sizes.observe(header);
    sizes.observe(main);
    sections.forEach((section) => sizes.observe(section));
  }

  syncNavigation();
  document.fonts?.ready.then(invalidateGeometry);
})();
