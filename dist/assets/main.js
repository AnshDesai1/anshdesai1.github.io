(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const status = document.getElementById('art-status');

  function reflectTheme() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name="theme-color"]').content = dark ? '#151823' : '#fbfaf6';
  }

  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ansh-theme', root.dataset.theme); } catch {}
    reflectTheme();
    window.dispatchEvent(new Event('themechange'));
    status.textContent = root.dataset.theme === 'dark' ? 'Dark theme selected.' : 'Light theme selected.';
  });

  document.getElementById('regenerate').addEventListener('click', () => {
    window.WaveArt.regenerate();
    status.textContent = 'Generated a new wave field.';
  });

  reflectTheme();
  document.getElementById('art-controls').hidden = false;
})();
