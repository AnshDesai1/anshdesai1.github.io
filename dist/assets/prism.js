(() => {
  const canvas = document.getElementById('prism');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, asin, tan, abs, min, max, PI } = Math;
  const rad = PI / 180;
  const slope = tan(30 * rad);
  const clamp = x => min(1, max(0, x));
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const threshold = (x, y) => (bayer[(x & 3) + 4 * (y & 3)] + 0.5) / 16;

  // Keep colors discrete, including at the boundaries between spectral bands.
  function palette(list) {
    return list.split(' ').map(hex => {
      const color = parseInt(hex, 16);
      return [color >> 16, color >> 8 & 255, color & 255];
    });
  }
  const light = {
    sky: palette('f7f3e7 e8dfc7 b7c6d1 7995ab'),
    glass: palette('fffdf0 e4f1ef bed6df 93b3c9 6a8eab 405f81'),
    spectrum: palette('db7167 ed9a5f efc655 8dbe81 41bcb9 6096d4 897ace b080ba'),
    glow: palette('fffcdf ffffff'),
  };
  const dark = {
    sky: palette('111521 1c2336 293d58 456181'),
    glass: palette('e7ffff 95def0 5698b8 395782 273957 7dc3e1'),
    spectrum: palette('ff727b ffaa64 ffda71 83dc8a 49e0da 5dacf9 9685ff d081e4'),
    glow: palette('feefbd ffffff'),
  };
  let width, height, image, sky, colors, apexX, apexY, size;

  function pixel(x, y, color) {
    const i = 4 * (y * width + x);
    image.data[i] = color[0];
    image.data[i + 1] = color[1];
    image.data[i + 2] = color[2];
    image.data[i + 3] = 255;
  }

  // A warped field of light and shade, quantized on a stationary screen.
  // Cache this layer so only the prism and its rays need to be animated.
  function paintSky() {
    const scale = min(width, height) / 6;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const u = x / scale, v = y / scale;
        const a = u + 0.52 * sin(1.8 * v + sin(u * 2)) + 0.15 * cos(4 * v - u);
        const b = v + 0.49 * cos(1.7 * u - v) + 0.13 * sin(4 * u + v);
        const field = sin(2.2 * a + b) + cos(2.6 * b - a) + 0.24 * sin(5 * a + 3 * b);
        const ribbon = 1 / (1 + 33 * field * field);
        const shade = 0.78 + 0.31 * cos(a - b) + 0.26 * sin(3 * a) + 1.21 * ribbon;
        pixel(x, y, colors.sky[Math.floor(shade + threshold(x, y))]);
      }
    }
    sky = image.data.slice();
  }

  // The front face is an equilateral triangle with a short extrusion up and left.
  // Coordinates are relative to the apex, measured in units of prism height.
  function paintGlass(t) {
    const dx = 0.14, dy = 0.065;
    const edge = 1 / size;
    for (let y = Math.floor(apexY - size * dy); y <= apexY + size; y++) {
      const v = (y - apexY) / size;
      for (let x = Math.floor(apexX - size * (slope + dx)); x <= apexX + size * slope; x++) {
        const u = (x - apexX) / size;
        const d = threshold(x, y);
        const side = (slope * v - abs(u)) * 0.866;
        let shade;
        if (side < 0) {
          const across = -(u + slope * v) / (dx + slope * dy);
          const along = v + dy * across;
          if (across < 0 || across > 1 || along < 0 || along > 1) continue;
          shade = 2 + 1.7 * across + 0.5 * sin(14 * along + 0.5 * t);
          if (across > 1 - edge / dx || along < edge || along > 1 - edge) shade = 5;
          else if (across > 0.74 || across < 0.18) shade = 1;
        } else {
          const bevel = min(side, 1 - v);
          const sheen = u + 0.51 * v - 0.055 * sin(0.55 * t);
          shade = 1.05 + 1.45 * v + 0.52 * sin(7 * u + 2 * v);
          if (u > slope * (v + dy) - dx) shade += 1.1;
          if (v > 1 - dy) shade += 0.9;
          if ((sheen > 0.2 && sheen < 0.29) || abs(sheen - 0.34) < 0.012) shade -= 1.25;
          if (bevel < edge) shade = 5;
          else if (bevel < edge * 2) shade = 0;
          else if (bevel < edge * 3) shade = 2;
        }
        pixel(x, y, colors.glass[max(0, min(5, Math.floor(shade + d)))]);
      }
    }
  }

  // Snell's law at each air/glass interface. The index range is deliberately
  // exaggerated to make the dispersion legible even on a small pixel grid.
  function trace(entry, angle, index) {
    const inside = PI / 6 + asin(sin(angle - PI / 6) / index);
    const out = -PI / 6 + asin(index * sin(inside + PI / 6));
    const y = entry * (1 + slope * tan(inside)) / (1 - slope * tan(inside));
    const x = y * slope;
    return { exit: x, at: u => u < x ? y + (u - x) * tan(inside) : y + (u - x) * tan(out) };
  }

  function paintLight(t) {
    const angle = (-39 + 3.6 * sin(t * 0.39)) * rad;
    const entry = 0.575 + 0.064 * sin(t * 0.62);
    const left = -entry * slope;
    const red = trace(entry, angle, 1.415);
    const violet = trace(entry, angle, 1.655);
    const radius = max(1.65, size * 0.032);
    const period = width * 0.235;
    const exit = apexX + violet.exit * size;
    for (let x = 0; x < width; x++) {
      const u = (x - apexX) / size;
      const incoming = u < left;
      // A traveling ripple starts at the exit face. The two edges move
      // slightly out of phase so the fan widens and narrows as it flows.
      const cycles = max(0, x - exit) / period;
      const phase = 2 * PI * (cycles - t / 7);
      const amplitude = 0.105 * period * (1 - Math.exp(-2.3 * cycles));
      const top = apexY + size * (incoming ? entry + (u - left) * tan(angle) : red.at(u))
        + amplitude * sin(phase);
      const bottom = incoming ? top : apexY + size * violet.at(u) + amplitude * sin(phase - 0.62);
      const split = bottom - top;
      const mid = (top + bottom) / 2;
      const half = split / 2 + radius;
      const pulse = (0.5 + 0.5 * cos(u * 4 - 2.5 * t)) ** 5;
      const aura = incoming ? radius * (3 + pulse) : radius * 2.5 + split * 0.1;
      for (let y = max(0, Math.floor(mid - half - aura)); y <= min(height - 1, mid + half + aura); y++) {
        const d = threshold(x, y);
        const distance = abs(y - mid);
        const outside = distance - half;
        if (incoming) {
          if (outside <= 0) pixel(x, y, colors.glow[distance < radius * (0.72 + 0.28 * pulse) ? 1 : 0]);
          else if (outside <= 1.25) pixel(x, y, colors.glass[4]);
          else if (d < (1 - (outside - 1.25) / aura) ** 2) pixel(x, y, colors.glass[3]);
          continue;
        }
        const f = clamp((y - mid) / (2 * half) + 0.5);
        const band = f * (colors.spectrum.length - 1);
        const hue = colors.spectrum[Math.floor(band + threshold(y, x + 1))];
        if (outside > 0) {
          if (d < 0.77 * (1 - outside / aura) ** 2) pixel(x, y, hue);
        } else if (split < radius || d > split / (radius * 5)) {
          pixel(x, y, colors.glow[d < 0.45 + 0.5 * pulse ? 1 : 0]);
        } else {
          const shine = 0.36 + 0.16 * sin(band * 5 - phase) + 0.08 * pulse;
          if (d > shine) pixel(x, y, hue);
        }
      }
    }
  }

  function draw(t) {
    image.data.set(sky);
    paintGlass(t);
    paintLight(t);
    ctx.putImageData(image, 0, 0);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const unit = max(w < 940 ? 2 : 3, Math.ceil(max(w, h) / 600));
    width = canvas.width = Math.ceil(w / unit);
    height = canvas.height = Math.ceil(h / unit);
    image = ctx.createImageData(width, height);
    const margin = (w - 700) / 2;
    const room = max(74, min(130, h * 0.11));
    const wide = margin >= 165;
    size = wide ? min(margin * 0.64, h * 0.27, 265) / unit : (room - 6) / unit;
    // On compact screens the incoming ray should clear the heading.
    const compactX = max(room * 0.85 + 14, margin + 0.46 * room);
    apexX = (wide ? margin * 0.55 : compactX) / unit;
    apexY = (wide ? max(18, h * 0.038) : 12) / unit;
    colors = document.documentElement.dataset.theme === 'dark' ? dark : light;
    paintSky();
    draw(time);
  }

  let time = 0, last = 0, frame;
  function animate(now) {
    if (now - last >= 1000 / 15) {
      time += min(100, now - last) / 1000;
      last = now;
      draw(time);
    }
    frame = requestAnimationFrame(animate);
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(animate);
  }
  new MutationObserver(resize).observe(document.documentElement, {attributeFilter: ['data-theme']});
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  resize();
  syncMotion();
})();
