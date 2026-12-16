/* Short trains of curved wavefronts travel through an otherwise empty sky. */
(() => {
  'use strict';

  const canvas = document.getElementById('wave-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  // The first color is the leading edge, the last is the tail.
  const colors = {
    light: [
      ['#008fa5', '#17b8ae', '#3687e2', '#7554d5', '#dd79be'],
      ['#ed6b24', '#f49038', '#ed597c', '#ac58cc', '#6359d8'],
      ['#6756da', '#a05aff', '#de54b4', '#fc7079', '#f2af31'],
      ['#157bbf', '#3e82ed', '#24c5c6', '#13aa8d', '#a4c935'],
    ],
    dark: [
      ['#fffaca', '#71fff3', '#37caff', '#9365ff', '#ff6ecc'],
      ['#fff4c3', '#ffce60', '#ff736e', '#f451bf', '#9164fa'],
      ['#fff6ff', '#d09bff', '#ff72de', '#ff8c80', '#ffda77'],
      ['#f3fffc', '#75dcff', '#5c94ff', '#35f5c5', '#cfff85'],
    ],
  };

  const random = (min, max) => min + Math.random() * (max - min);
  const waves = [];
  let width, height;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = null;
  let lastTime = 0;
  let nextArrival = 0;
  let upperPass = true;
  let direction = Math.random() < 0.5 ? -1 : 1;
  let colorIndex = Math.floor(random(0, colors.light.length));

  function launch() {
    // Alternate a pass through the open sky with a steeper crossing.
    const sky = upperPass;
    upperPass = !upperPass;
    const size = Math.min(1.2, Math.max(0.58, width / 1100)) * random(0.86, 1.09);
    const margin = 76 * size;
    const left = direction > 0;
    const startX = left ? -margin : width + margin;
    const endX = width - startX;
    const top = Math.min(130, Math.max(74, height * 0.11));
    let from, to;
    if (sky) {
      const high = random(0.03, 0.4) * top;
      const low = random(0.74, 1.14) * top;
      from = [startX, high];
      to = [endX, low];
      if (Math.random() < 0.45) [from[1], to[1]] = [to[1], from[1]];
      direction *= -1;
    } else if (Math.random() < 0.55) {
      const near = width * random(0.05, 0.3);
      const far = width * random(0.01, 0.22);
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
    const spacing = random(19, 26);
    const length = spacing * random(9, 12);
    const speed = (distance + size * length) / random(3.8, 5.6);
    colorIndex = (colorIndex + 1 + Math.floor(Math.random() * 3)) % colors.light.length;
    waves.push({
      x: from[0], y: from[1], angle: Math.atan2(dy, dx),
      size, speed, length, spacing, colorIndex,
      distance: 0, end: distance + size * length,
      spread: random(32, 49), phase: random(0, 1),
      sparks: Array.from({ length: 32 }, () => ({
        offset: Math.random(), side: random(-1, 1), scale: random(0.9, 2.7),
      })),
    });
    nextArrival = random(1.42, 2.45);
  }

  // A thin crescent tapers at both tips. Its curvature tightens toward the head.
  function crest(x, radius, depth, thickness, ink, opacity) {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(x - depth, -radius);
    ctx.quadraticCurveTo(x + depth, 0, x - depth, radius);
    ctx.quadraticCurveTo(x + depth - 2 * thickness, 0, x - depth, -radius);
    ctx.fill();
  }

  function drawWave(wave, dark) {
    const palette = colors[dark ? 'dark' : 'light'][wave.colorIndex];
    const { length, spacing, spread } = wave;
    const travel = wave.distance / wave.size;
    ctx.save();
    ctx.translate(wave.x, wave.y);
    ctx.rotate(wave.angle);
    ctx.translate(wave.distance, 0);
    ctx.scale(wave.size, wave.size);

    // The envelope moves with the meteor. Crests run forward through it.
    const phase = (wave.phase + travel / (spacing * 4)) % 1;
    const glow = ctx.createLinearGradient(-length, 0, 0, 0);
    glow.addColorStop(0, palette[4] + '00');
    glow.addColorStop(0.58, palette[2] + '45');
    glow.addColorStop(1, palette[0] + 'ab');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(-36, -21, -length, 0);
    ctx.quadraticCurveTo(-36, 21, 3, 0);
    ctx.fill();

    for (let d = (1 - phase) * spacing; d < length; d += spacing) {
      const t = d / length;
      const power = Math.sin(Math.PI * Math.sqrt(t)) * (1 - t * 0.46);
      const radius = spread * (0.22 + 0.87 * Math.sin(Math.PI * Math.sqrt(t)));
      const depth = 0.79 * radius;
      const index = Math.floor(t * palette.length);
      const ink = palette[index];
      crest(-d, radius, depth, spacing * 0.85, ink, power * 0.32);
      crest(-d, radius * 0.97, depth * 0.94, 3.5 + power * 3.5, ink, power);
      crest(-d + 1, radius * 0.73, depth * 0.53, 2, palette[Math.max(0, index - 1)], power);
    }

    // A narrow streak and a few drifting pixels show the direction of travel.
    ctx.fillStyle = glow;
    ctx.globalAlpha = 1;
    ctx.fillRect(-length, -1, length, 2);
    for (const spark of wave.sparks) {
      const t = (spark.offset + travel / length * 0.58) % 1;
      ctx.globalAlpha = 0.8 * Math.sin(Math.PI * t);
      ctx.fillStyle = palette[Math.floor(t * palette.length)];
      const r = spark.scale;
      ctx.fillRect(-t * length * 1.23, spark.side * spread * (0.38 + t), r * 2.5, r);
    }
    ctx.globalAlpha = 1;
    const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, 23);
    flare.addColorStop(0, palette[0]);
    flare.addColorStop(1, palette[1] + '00');
    ctx.fillStyle = flare;
    ctx.fillRect(-23, -23, 46, 46);
    ctx.rotate(-wave.angle);
    ctx.fillStyle = palette[0];
    ctx.fillRect(-14, -1.6, 28, 3.2);
    ctx.fillRect(-1.6, -14, 3.2, 28);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = '#fffef0';
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.fillRect(-1, -9, 2, 18);
    ctx.fillRect(-9, -1, 18, 2);
    ctx.restore();
  }

  function redraw() {
    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.dataset.theme === 'dark';
    for (const wave of waves) drawWave(wave, dark);
  }

  function advance(seconds) {
    nextArrival -= seconds;
    if (nextArrival <= 0) launch();
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i];
      wave.distance += wave.speed * seconds;
      if (wave.distance > wave.end) waves.splice(i, 1);
    }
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
    if (paused && waves.length === 1 && waves[0].distance === 0) regenerate();
    updatePlayback();
  }

  function regenerate() {
    waves.length = 0;
    upperPass = true;
    direction = Math.random() < 0.5 ? -1 : 1;
    colorIndex = Math.floor(random(0, colors.light.length));
    launch();
    // Regenerating a paused scene should show a new packet immediately.
    const first = waves[0];
    first.distance = first.end * random(0.36, 0.65);
    nextArrival = random(0.15, 0.75);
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
