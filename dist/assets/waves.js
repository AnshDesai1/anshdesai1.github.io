/* Original, static wave-field artwork. No network requests or dependencies. */
(() => {
  'use strict';

  const canvas = document.getElementById('wave-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  let seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  let resizeFrame = 0;

  const randomSource = (initial) => {
    let state = initial;
    return () => {
      state += 0x6D2B79F5;
      let n = state;
      n = Math.imul(n ^ (n >>> 15), n | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  };

  function redraw() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const random = randomSource(seed);
    const dark = document.documentElement.dataset.theme === 'dark';
    const mobile = width < 720;
    const palette = dark
      ? ['96,174,189', '110,149,202', '180,146,126']
      : ['43,123,132', '65,104,153', '163,103,77'];
    const centerX = width * (mobile ? 0.94 : 0.88) + (random() - 0.5) * width * 0.045;
    const centerY = height * (0.24 + random() * 0.13);
    const radius = Math.min(width * (mobile ? 0.09 : 0.035), 58);
    const wavelength = (mobile ? 36 : 42) + random() * 13;
    const waveNumber = Math.PI * 2 / wavelength;
    const angle = -0.29 + random() * 0.12;
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    const phase = random() * Math.PI * 2;
    const cell = mobile ? 4 : 5;
    const columns = Math.ceil(width / cell) + 1;
    const rows = Math.ceil(height / cell) + 1;
    const values = new Float32Array(columns * rows);

    // The real component of an incident plane wave plus an outgoing
    // cylindrical wave. A smooth shadow behind the scatterer gives the
    // wavefronts a distinct bending and interference pattern.
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const dx = x * cell - centerX;
        const dy = y * cell - centerY;
        const u = cosAngle * dx + sinAngle * dy;
        const v = -sinAngle * dx + cosAngle * dy;
        const distance = Math.hypot(u, v);
        if (distance < radius) {
          values[y * columns + x] = NaN;
          continue;
        }
        const shadowWidth = radius * 1.1 + Math.max(u, 0) * 0.17;
        const shadow = u > 0
          ? 0.67 * Math.exp(-(v * v) / (shadowWidth * shadowWidth)) * (1 - Math.exp(-u / radius))
          : 0;
        const directionality = 0.82 + 0.18 * Math.cos(2 * Math.atan2(v, u));
        const scattered = 0.88 * Math.sqrt(radius / (distance + radius * 0.35)) * directionality;
        values[y * columns + x] = (1 - shadow) * Math.cos(waveNumber * (u + radius) + phase)
          + scattered * Math.cos(waveNumber * (distance - radius) + phase + 1.25);
      }
    }

    // Bucket line segments by color and opacity, keeping drawing inexpensive.
    const paths = Array.from({ length: palette.length }, () =>
      Array.from({ length: 10 }, () => new Path2D()));

    function addSegment(a, b, x, y) {
      const nx = x / width;
      const edge = Math.pow(Math.abs(nx - 0.5) * 2, 2.1);
      const corner = Math.max(0, 1 - Math.hypot((x - centerX) / width, (y - centerY) / height) * 2.1);
      // Keep the central reading column very quiet and let the field emerge
      // at either margin, with the scatterer visible just outside it.
      const strength = Math.min(0.9, 0.045 + edge * 0.68 + corner * edge * 0.2);
      const opacityBucket = Math.min(9, Math.floor(strength * 10));
      const colorIndex = x < width * 0.43 ? 0 : y > height * 0.59 ? 2 : 1;
      paths[colorIndex][opacityBucket].moveTo(a[0], a[1]);
      paths[colorIndex][opacityBucket].lineTo(b[0], b[1]);
    }

    // Marching squares extracts the field's zero contours. Using the actual
    // superposed field makes the waves meet and scatter organically.
    for (let y = 0; y < rows - 1; y += 1) {
      for (let x = 0; x < columns - 1; x += 1) {
        const topLeft = values[y * columns + x];
        const topRight = values[y * columns + x + 1];
        const bottomRight = values[(y + 1) * columns + x + 1];
        const bottomLeft = values[(y + 1) * columns + x];
        if (![topLeft, topRight, bottomRight, bottomLeft].every(Number.isFinite)) continue;
        const corners = [topLeft, topRight, bottomRight, bottomLeft];
        const points = [
          [x * cell, y * cell],
          [(x + 1) * cell, y * cell],
          [(x + 1) * cell, (y + 1) * cell],
          [x * cell, (y + 1) * cell],
        ];
        const crossings = [];
        for (let edge = 0; edge < 4; edge += 1) {
          const next = (edge + 1) % 4;
          if ((corners[edge] >= 0) === (corners[next] >= 0)) continue;
          const t = corners[edge] / (corners[edge] - corners[next]);
          crossings.push([
            points[edge][0] + t * (points[next][0] - points[edge][0]),
            points[edge][1] + t * (points[next][1] - points[edge][1]),
          ]);
        }
        if (crossings.length === 2) {
          addSegment(crossings[0], crossings[1], (x + 0.5) * cell, (y + 0.5) * cell);
        } else if (crossings.length === 4) {
          const centerPositive = (topLeft + topRight + bottomRight + bottomLeft) >= 0;
          const pairs = centerPositive === (topLeft >= 0) ? [[0, 1], [2, 3]] : [[0, 3], [1, 2]];
          pairs.forEach(([a, b]) => addSegment(crossings[a], crossings[b], (x + 0.5) * cell, (y + 0.5) * cell));
        }
      }
    }

    context.lineWidth = dark ? 0.85 : 0.7;
    context.lineCap = 'round';
    for (let color = 0; color < palette.length; color += 1) {
      for (let opacity = 0; opacity < 10; opacity += 1) {
        const alpha = (opacity + 0.4) / 10 * (dark ? 0.48 : 0.39);
        context.strokeStyle = `rgba(${palette[color]},${alpha})`;
        context.stroke(paths[color][opacity]);
      }
    }

    // A restrained material boundary makes the scattering geometry legible.
    const rim = context.createRadialGradient(centerX, centerY, radius * 0.72, centerX, centerY, radius);
    rim.addColorStop(0, `rgba(${palette[0]},0)`);
    rim.addColorStop(1, `rgba(${palette[0]},${dark ? 0.055 : 0.035})`);
    context.fillStyle = rim;
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = `rgba(${palette[0]},${dark ? 0.34 : 0.27})`;
    context.lineWidth = 0.9;
    context.stroke();
    context.beginPath();
    context.arc(centerX, centerY, radius + 4, angle - 0.9, angle + 0.9);
    context.strokeStyle = `rgba(${palette[1]},${dark ? 0.19 : 0.14})`;
    context.lineWidth = 0.6;
    context.stroke();
  }

  function regenerate() {
    seed = (seed + 0x9e3779b9) >>> 0;
    redraw();
  }

  window.WaveArt = { regenerate, redraw };
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(redraw);
  }, { passive: true });
  window.addEventListener('themechange', redraw);
  document.addEventListener('themechange', redraw);
  redraw();
})();
