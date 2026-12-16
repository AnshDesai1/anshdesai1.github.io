(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const status = document.getElementById('theme-status');

  function reflectTheme() {
    const dark = root.dataset.theme === 'dark';
    toggle.textContent = dark ? 'Light mode' : 'Dark mode';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#151823' : '#fbfaf6';
  }

  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ansh-theme', root.dataset.theme); } catch {}
    reflectTheme();
    status.textContent = root.dataset.theme === 'dark' ? 'Dark theme selected.' : 'Light theme selected.';
  });

  reflectTheme();
  toggle.hidden = false;
})();
