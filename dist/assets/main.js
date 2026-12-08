(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const status = document.getElementById('art-status');
  const motion = document.getElementById('wave-motion');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionChoice = null;
  try { motionChoice = sessionStorage.getItem('ansh-wave-motion'); } catch {}

  function reflectMotion() {
    const paused = motionChoice === null ? reducedMotion.matches : motionChoice === 'paused';
    window.WaveArt.setPaused(paused);
    motion.textContent = paused ? 'Play waves' : 'Pause waves';
  }

  function reflectTheme() {
    const dark = root.dataset.theme === 'dark';
    toggle.textContent = dark ? 'Light mode' : 'Dark mode';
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
  reflectMotion();
  motion.hidden = false;
  motion.addEventListener('click', () => {
    motionChoice = motion.textContent === 'Pause waves' ? 'paused' : 'playing';
    try { sessionStorage.setItem('ansh-wave-motion', motionChoice); } catch {}
    reflectMotion();
  });
  reducedMotion.addEventListener('change', reflectMotion);
})();
