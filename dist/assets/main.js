(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const updateLabel = () => {
    toggle.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'dark' ? '#141f25' : '#f4f1e9';
  };
  updateLabel();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ansh-theme', root.dataset.theme); } catch {}
    updateLabel();
    window.dispatchEvent(new Event('themechange'));
  });
  document.getElementById('regenerate').addEventListener('click', () => {
    window.WaveArt?.regenerate();
    document.getElementById('art-status').textContent = 'Generated a new wave-scattering pattern.';
  });
})();
