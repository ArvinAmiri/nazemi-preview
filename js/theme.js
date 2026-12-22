(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'nazemi-theme';
  let choice;
  let switches = [];

  const supported = (value) => value === 'light' || value === 'dark';

  try {
    const saved = localStorage.getItem(storageKey);
    if (supported(saved)) choice = saved;
  } catch {
    // The theme still works for the current page when storage is unavailable.
  }

  function applyTheme() {
    const theme = choice ?? (systemTheme.matches ? 'dark' : 'light');
    const dark = theme === 'dark';
    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme;
      meta.content = dark ? '#080f20' : '#edf3ff';
    }
    const state = String(dark);
    for (const control of switches) {
      if (control.getAttribute('aria-checked') !== state) control.setAttribute('aria-checked', state);
    }
  }

  // This script runs before the stylesheets, so the first paint uses the resolved theme.
  applyTheme();

  document.addEventListener('DOMContentLoaded', () => {
    switches = [...document.querySelectorAll('[data-theme-toggle]')];
    for (const control of switches) {
      control.addEventListener('click', () => {
        choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try {
          localStorage.setItem(storageKey, choice);
        } catch {
          // Keep the user's choice for the current page.
        }
        applyTheme();
      });
    }
    applyTheme();
    requestAnimationFrame(() => { root.classList.add('theme-ready'); });
  });

  systemTheme.addEventListener('change', applyTheme);
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    choice = supported(event.newValue) ? event.newValue : undefined;
    applyTheme();
  });
})();
