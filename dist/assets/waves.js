/* A single train of curved wavefronts crosses the page at a time. */
(() => {
  'use strict';

  const canvas = document.getElementById('wave-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const colors = {
    light: [
      ['#008fa5', '#17b8ae', '#3687e2', '#7554d5', '#dd79be'],
      ['#ed6b24', '#f49038', '#ed597c', '#ac58cc', '#6359d8'],
      ['#6756da', '#a05aff', '#de54b4', '#fc7079', '#f2af31'],
      ['#157bbf', '#3e82ed', '#24c5c6', '#13aa8d', '#a4c935'],
    ],
    dark: [
      ['#75ffbd', '#71fff3', '#37caff', '#9365ff', '#ff6ecc'],
      ['#ff9975', '#ffce60', '#ff736e', '#f451bf', '#9164fa'],
      ['#9585ff', '#d09bff', '#ff72de', '#ff8c80', '#ffda77'],
      ['#9d99ff', '#75dcff', '#5c94ff', '#35f5c5', '#cfff85'],
    ],
  };

  const random = (min, max) => min + Math.random() * (max - min);
  let wave;
  let width, height;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = null;
  let lastTime = 0;
  let upperPass = true;
  let direction = Math.random() < 0.5 ? -1 : 1;
  let colorIndex = Math.floor(random(0, colors.light.length));

  function launch() {
    // Alternate a pass above the heading with a steeper crossing.
    const acrossTop = upperPass;
    upperPass = !upperPass;
    const spacing = random(25, 31);
    const length = spacing * random(6.5, 7.5);
    const halfAngle = random(0.67, 0.78);
    const reach = length * Math.sin(halfAngle);
    const top = Math.min(130, Math.max(74, height * 0.11));
    const scale = Math.min(1.2, Math.max(0.58, width / 1100)) * random(0.86, 1.09);
    // Keep the widest fronts in view on passes along the top edge.
    const size = acrossTop ? Math.min(scale, 1.1 * top / reach) : scale;
    const margin = (acrossTop ? 12 : 76) * size;
    const left = direction > 0;
    const startX = left ? -margin : width + margin;
    const endX = width - startX;
    let from, to;
    if (acrossTop) {
      const high = random(0.88, 0.96) * reach * size;
      const low = random(1.04, 1.18) * reach * size;
      from = [startX, high];
      to = [endX, low];
      if (Math.random() < 0.45) [from[1], to[1]] = [to[1], from[1]];
      direction *= -1;
    } else if (Math.random() < 0.55) {
      // Leave room on the outside of a vertical pass for the full fan.
      const inset = Math.min(width * 0.3, reach * size + 10);
      const near = random(inset, width * 0.3);
      const far = random(inset, Math.max(inset, width * 0.22));
      from = [left ? near : width - near, -margin];
      to = [left ? far : width - far, height + margin];
      if (Math.random() < 0.35) [from, to] = [to, from];
    } else {
      from = [startX, height * random(0.12, 0.83)];
      to = [endX, height * random(0.45, 1.12)];
    }

    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const distance = Math.hypot(dx, dy);
    const duration = random(8, 10);
    colorIndex = (colorIndex + 1 + Math.floor(Math.random() * 3)) % colors.light.length;
    wave = {
      x: from[0], y: from[1], angle: Math.atan2(dy, dx),
      size, length, spacing, halfAngle, colorIndex,
      elapsed: 0, duration, gap: random(0.6, 1.3),
      speed: (distance + size * length) / duration,
      phase: Math.random(),
    };
  }

  function drawWave(wave, dark) {
    const palette = colors[dark ? 'dark' : 'light'][wave.colorIndex];
    const { length, spacing, halfAngle } = wave;
    const distance = wave.elapsed * wave.speed;
    const travel = distance / wave.size;
    ctx.save();
    ctx.translate(wave.x, wave.y);
    ctx.rotate(wave.angle);
    ctx.translate(distance - length * wave.size, 0);
    ctx.scale(wave.size, wave.size);

    // Concentric fronts grow from a shared origin and fade at the outer radius.
    const phase = (wave.phase + travel / (spacing * 4)) % 1;
    const ink = ctx.createRadialGradient(0, 0, 0, 0, 0, length);
    palette.forEach((color, i) => ink.addColorStop(1 - i / (palette.length - 1), color));
    ctx.strokeStyle = ink;
    ctx.lineCap = 'round';

    for (let radius = phase * spacing; radius < length; radius += spacing) {
      const power = Math.min(1, radius / spacing - 0.35, (length - radius) / spacing);
      if (power <= 0) continue;
      const thickness = 4 + 5 * radius / length;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -halfAngle, halfAngle);
      ctx.lineWidth = thickness * 1.9;
      ctx.globalAlpha = power * 0.18;
      ctx.stroke();
      ctx.lineWidth = thickness;
      ctx.globalAlpha = power;
      ctx.stroke();
    }
    ctx.restore();
  }

  function redraw() {
    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.dataset.theme === 'dark';
    if (wave && wave.elapsed < wave.duration) drawWave(wave, dark);
  }

  function advance(seconds) {
    wave.elapsed += seconds;
    if (wave.elapsed >= wave.duration + wave.gap) launch();
  }

  function animate(time) {
    const delta = time - lastTime;
    if (delta >= 1000 / 30 - 1) {
      advance(Math.min(0.1, delta / 1000));
      lastTime = time;
      redraw();
    }
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback() {
    if (paused || document.hidden) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (frame === null) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function setPaused(value) {
    paused = value;
    if (paused && wave.elapsed === 0) regenerate();
    updatePlayback();
  }

  function regenerate() {
    upperPass = true;
    direction = Math.random() < 0.5 ? -1 : 1;
    colorIndex = Math.floor(random(0, colors.light.length));
    launch();
    // Regenerating a paused scene should show a new packet immediately.
    wave.elapsed = wave.duration * random(0.36, 0.65);
    redraw();
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const oldWidth = width;
    width = bounds.width;
    height = bounds.height;
    const pixel = Math.max(1.5, Math.max(width, height) / 960);
    canvas.width = Math.ceil(width / pixel);
    canvas.height = Math.ceil(height / pixel);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    if (oldWidth && oldWidth !== width) regenerate();
    else redraw();
  }

  window.WaveArt = {regenerate, redraw, setPaused};
  window.addEventListener('resize', resize);
  window.addEventListener('themechange', redraw);
  document.addEventListener('visibilitychange', updatePlayback);
  resize();
  if (paused) regenerate();
  else {
    launch();
    updatePlayback();
  }
})();
