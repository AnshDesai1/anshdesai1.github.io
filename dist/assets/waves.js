/* A pixel-art field map of a pulsed point radiator. */
(() => {
  'use strict';

  const views = ['wave-canvas', 'wave-strip'].map(id => {
    const canvas = document.getElementById(id);
    const context = canvas && canvas.getContext('2d', {alpha: false});
    return context ? {canvas, context, strip: id === 'wave-strip'} : null;
  }).filter(Boolean);
  if (!views.length) return;

  // Each family has a ground, a negative field, a positive field and a hot crest.
  const inks = [
    {
      light: ['e8e6dd', '246787', '6585be', 'f4b265', 'fff0b4'],
      dark:  ['131831', '195ab7', '27c5d0', 'e86ec2', 'fff0a9'],
    }, {
      light: ['e5e8df', '317d84', '9777b7', 'ec9479', 'ffe3a2'],
      dark:  ['111d31', '3559ac', '6ce1c2', 'd673e1', 'ffdfb2'],
    }, {
      light: ['e8e5df', '525a9b', '439fa9', 'eaa079', 'fff0b2'],
      dark:  ['18172e', '4543a6', '46cedf', 'ff80ae', 'ffdf91'],
    },
  ];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const phaseCount = 512;
  const phaseMask = phaseCount - 1;
  const levels = 32;
  const frameTime = 1000 / 12;
  const tau = Math.PI * 2;
  const range = (low, high) => low + Math.random() * (high - low);
  const unit = value => Math.max(0, Math.min(1, value));
  const rgb = hex => [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
  const mix = (a, b, weight) => a.map((v, i) => Math.round(v + (b[i] - v) * weight));

  // Pack via the platform's actual byte order once per table entry.
  const bytes = new Uint8Array(4);
  const word = new Uint32Array(bytes.buffer);
  function packed(channels) {
    bytes.set(channels);
    bytes[3] = 255;
    return word[0];
  }

  function makeScene() {
    return {
      family: inks[Math.floor(Math.random() * inks.length)],
      reversed: Math.random() < 0.5,
      originX: range(0.09, 0.22),
      originY: range(0.32, 0.74),
      aim: range(-0.4, 0.4),
      shear: range(-0.32, 0.32),
      aspect: range(1.22, 1.8),
      aperture: range(0.5, 1.0),
      wavesAcross: range(8.8, 13),
      wavesPerPacket: Math.floor(range(3, 6)),
      offset: Math.random() * phaseCount,
      speed: range(0.30, 0.47),
    };
  }

  let scene = makeScene();
  let table;
  let isDark;
  let elapsed = 0;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = null;
  let lastTick = 0;

  function makeTable() {
    const colors = scene.family[isDark ? 'dark' : 'light'].map(rgb);
    const [ground, trough, field, warm, crest] = colors;
    const gridOffset = levels * phaseCount;
    const data = new Uint32Array(gridOffset * 2);
    for (let p = 0; p < phaseCount; p++) {
      // A group of crests and its envelope travel together away from the source.
      const group = p / phaseCount;
      const cycle = (group * scene.wavesPerPacket) % 1;
      const envelope = 0.32 + 0.68 * Math.sin(Math.PI * group) ** 2;
      const ridge = Math.cos(tau * cycle);
      const wake = (1 + Math.cos(tau * (cycle + 0.22))) * 0.5;
      const signedColor = ridge > 0 ? mix(field, warm, unit((ridge - 0.34) * 1.7)) : trough;
      const hotColor = mix(signedColor, crest, unit((ridge - 0.86) * 7) * envelope);
      const shape = 0.05 + 0.95 * Math.pow(Math.abs(ridge), 1.8);
      const contrast = envelope * shape * (0.75 + 0.25 * wake);
      for (let l = 0; l < levels; l++) {
        const strength = l / (levels - 1);
        // Limited shade steps and screen-door transitions keep the sprite-era texture.
        const shade = Math.round(unit(strength * contrast * 1.65) * 8) / 8;
        const underprint = mix(ground, field, Math.round(strength * 5) / 33);
        const value = mix(underprint, hotColor, shade);
        // A fine keyline on the advancing rim separates neighboring wavefronts.
        const rim = cycle > 0.075 && cycle < 0.105;
        const ink = rim ? mix(value, trough, 0.43 * strength * envelope) : value;
        const index = l * phaseCount + p;
        data[index] = packed(ink);
        data[gridOffset + index] = packed(mix(ink, trough, 0.17 * (1 - shade)));
      }
    }
    return {data, source: [trough, field, warm, crest].map(packed)};
  }

  function prepare(view) {
    const rect = view.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      view.image = null;
      return;
    }
    const density = Math.max(view.strip ? 2 : 2.7, rect.width / (view.strip ? 470 : 630), rect.height / 400);
    const w = Math.max(1, Math.round(rect.width / density));
    const h = Math.max(1, Math.round(rect.height / density));
    if (view.image && view.image.width === w && view.image.height === h && view.scene === scene) return;
    view.canvas.width = w;
    view.canvas.height = h;
    view.canvas.style.imageRendering = 'pixelated';
    view.image = view.context.createImageData(w, h);
    view.pixels = new Uint32Array(view.image.data.buffer);
    view.radii = new Uint16Array(w * h);
    view.gains = new Uint16Array(w * h);
    view.scene = scene;

    // Both portraits use the same emitter, beam profile and oblique projection.
    // The narrow strip looks along the radiation lobe at a closer vertical scale.
    const ox = Math.round((scene.reversed ? 1 - scene.originX : scene.originX) * (w - 1));
    const oy = Math.round(scene.originY * (h - 1));
    view.source = {x: ox, y: oy};
    const scaleY = scene.aspect * (view.strip ? 1.65 : 1);
    const wavelength = Math.max(7, w / scene.wavesAcross);
    const phaseScale = phaseCount / (wavelength * scene.wavesPerPacket);
    const gridSize = Math.round(wavelength * 0.85);
    const ax = Math.cos(scene.aim);
    const ay = Math.sin(scene.aim);

    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i++) {
        const u = (scene.reversed ? -1 : 1) * (x - ox);
        const v = (y - oy) * scaleY + scene.shear * u;
        const radius = Math.sqrt(u * u + v * v);
        const direction = (ax * u + ay * v) / Math.max(1, radius);
        const main = Math.exp(-1.7 * (1 - direction) / scene.aperture);
        const side = Math.exp(-((direction + 0.5) ** 2) / 0.045);
        const spread = 1 / Math.sqrt(1 + radius / (w * 0.62));
        const intensity = spread * (0.18 + 1.06 * main + 0.36 * side);
        const grain = (bayer[(y % 4) * 4 + x % 4] - 7.5) / 9;
        const level = Math.round(unit(intensity + grain * 0.04) * (levels - 1));
        // Stationary range marks let the eye follow pulses moving across the plot.
        const gx = Math.abs(x - ox) % gridSize;
        const gy = Math.abs(y - oy) % gridSize;
        const mark = (gx === 0 && (gy <= 1 || gy === gridSize - 1)) ||
                     (gy === 0 && (gx <= 1 || gx === gridSize - 1));
        view.gains[i] = ((mark ? levels : 0) + level) * phaseCount;
        view.radii[i] = Math.round(radius * phaseScale) & phaseMask;
      }
    }
  }

  const emitter = [
    '    a    ',
    '    a    ',
    '   aba   ',
    '  abcca  ',
    'aabcdcbaa',
    '  accba  ',
    '   aba   ',
    '    a    ',
    '    a    ',
  ];
  function paint(view, shift) {
    if (!view.image) return;
    const {pixels, radii, gains, image, source} = view;
    const colors = table.data;
    for (let i = 0; i < pixels.length; i++) {
      pixels[i] = colors[gains[i] + ((radii[i] - shift) & phaseMask)];
    }
    // A fixed, luminous pixel dipole gives the expanding fronts a visible origin.
    for (let j = 0; j < emitter.length; j++) {
      const y = source.y + j - 4;
      if (y < 0 || y >= image.height) continue;
      for (let k = 0; k < emitter[j].length; k++) {
        const ink = emitter[j].charCodeAt(k) - 97;
        const x = source.x + k - 4;
        if (ink >= 0 && x >= 0 && x < image.width) pixels[y * image.width + x] = table.source[ink];
      }
    }
    view.context.putImageData(image, 0, 0);
  }

  function render() {
    const shift = Math.round(scene.offset + elapsed * scene.speed * phaseCount / scene.wavesPerPacket);
    for (const view of views) paint(view, shift);
  }

  function redraw() {
    const dark = document.documentElement.dataset.theme === 'dark';
    if (!table || isDark !== dark) {
      isDark = dark;
      table = makeTable();
    }
    for (const view of views) prepare(view);
    render();
  }

  function regenerate() {
    scene = makeScene();
    elapsed = 0;
    table = null;
    redraw();
  }

  function tick() {
    const now = performance.now();
    elapsed += Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;
    render();
  }

  function updatePlayback() {
    const running = !paused && !document.hidden;
    if (running && timer === null) {
      lastTick = performance.now();
      timer = window.setInterval(tick, frameTime);
    } else if (!running && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function setPaused(value) {
    paused = Boolean(value);
    updatePlayback();
  }

  window.WaveArt = {regenerate, redraw, setPaused};
  window.addEventListener('themechange', redraw);
  window.addEventListener('resize', redraw);
  document.addEventListener('visibilitychange', updatePlayback);
  redraw();
  updatePlayback();
})();
