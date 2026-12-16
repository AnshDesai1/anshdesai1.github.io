(() => {
  const canvas = document.getElementById('prism');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, asin, tan, abs, min, max, exp, PI } = Math;
  const deg = PI / 180;
  const clamp = value => min(1, max(0, value));
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const threshold = (x, y) => (bayer[(x & 3) + 4 * (y & 3)] - 7.5) / 16;

  // Wavelength in micrometers and the RGB contribution of each part of white light.
  const spectrum = [
    [0.68, [0.44, 0.055, 0.055]], [0.61, [0.39, 0.16, 0.065]],
    [0.57, [0.28, 0.285, 0.08]], [0.53, [0.09, 0.39, 0.14]],
    [0.49, [0.045, 0.23, 0.27]], [0.455, [0.05, 0.12, 0.38]],
    [0.42, [0.075, 0.085, 0.35]],
  ];
  const white = [1, 0.97, 0.89];
  const cool = [0.25, 0.41, 0.88];
  const amber = [0.85, 0.46, 0.2];
  let width, height, image, ground, energy, dark, size, tilt, swing, originX, originY;

  // Local coordinates put the tip of the glass at (0, 0) and its heel at (left, 1).
  const left = tan(9 * deg), right = tan(41 * deg);
  const cornerY = 0.685, cornerX = right * cornerY;
  const baseSlope = (cornerY - 1) / (cornerX - left);
  const baseNormal = PI / 2 + Math.atan(baseSlope);
  function project(x, y) {
    return [originX + size * (x * cos(tilt) - y * sin(tilt)),
            originY + size * (y * cos(tilt) + x * sin(tilt))];
  }

  // Cache the unlit scene. The bevels and narrow back face use the same geometry
  // as the ray intersections, with a slight offset for the thickness of the glass.
  function paintGround() {
    const c = cos(tilt), s = sin(tilt);
    const edge = 1 / size;
    const shiftLeft = 0.09 - 0.045 * left;
    const shiftRight = 0.755 * (0.09 - 0.045 * right);
    const shiftBase = 0.81 * (0.045 - 0.09 * baseSlope);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const u = ((x - originX) * c + (y - originY) * s) / size;
        const v = ((y - originY) * c - (x - originX) * s) / size;
        const d = threshold(x, y);
        const r2 = (u - 0.3) ** 2 + (v - 0.55) ** 2;
        const haze = 1 / (1 + r2 * 0.4);
        const ambient = haze + 0.12 * cos(x / width * 5 + y / height * 2);
        const i = (y * width + x) * 4;
        const shade = dark ? 21 + 9 * ambient : 241 - 27 * ambient;
        let rgb = dark ? [shade, shade + 2, shade + 5 + haze * 6]
                       : [shade, shade + haze * 3, shade - 5 + haze * 11];
        const a = u - left * v, b = (right * v - u) * 0.755;
        const base = (1 + baseSlope * (u - left) - v) * 0.81;
        const rim = min(a, b, base);
        const depth = max(-b / shiftRight, -base / shiftBase);
        if (rim >= 0) {
          const reflection = clamp(0.16 + 0.58 * v + 0.24 * u + d * 0.15);
          rgb = [178 + 61 * reflection, 151 + 74 * reflection, 121 + 83 * reflection];
          if (a < shiftLeft) rgb = [190, 178, 170];
          if (base < shiftBase) rgb = [174, 166, 158];
          if (b < 0.045) rgb = [229, 199, 166];
          if (rim < edge) rgb = [247, 230, 205];
          if (abs(a - shiftLeft) < 0.5 * edge || abs(base - shiftBase) < 0.5 * edge) rgb = [229, 219, 206];
        } else if (depth >= 0 && depth <= 1 && a >= depth * shiftLeft) {
          const glint = 0.47 + 0.38 * cos(8 * depth + 4 * u) + d * 0.15;
          rgb = [92 + 140 * glint, 88 + 133 * glint, 95 + 116 * glint];
          if (depth > 0.86) rgb = [229, 224, 215];
        }
        for (let k = 0; k < 3; k++) ground[i + k] = rgb[k] + d * (dark ? 4 : 6);
        ground[i + 3] = 255;
      }
    }
  }

  // Rasterize a finite-width ray by walking along its dominant screen axis.
  // Accumulate light before applying the display curve so overlapping rays mix.
  function beam(from, angle, length, radius, spread, intensity, color) {
    const [x, y] = project(...from);
    const dx = cos(angle + tilt), dy = sin(angle + tilt);
    const vertical = abs(dy) > abs(dx);
    const start = vertical ? y : x, across = vertical ? x : y;
    const step = vertical ? dy : dx, drift = vertical ? dx : dy;
    const rows = vertical ? height : width, columns = vertical ? width : height;
    const end = start + step * length;
    const first = max(0, Math.ceil(min(start, end)));
    const last = min(rows - 1, Math.floor(max(start, end)));
    for (let i = first; i <= last; i++) {
      const distance = (i - start) / step;
      const center = across + distance * drift;
      const sigma = radius + spread * distance;
      const extent = 3 * sigma / abs(step);
      const light = intensity / (1 + 1.1 * distance / width);
      const lower = max(0, Math.ceil(center - extent));
      const upper = min(columns - 1, Math.floor(center + extent));
      for (let j = lower; j <= upper; j++) {
        const offset = (j - center) * step / sigma;
        const power = light * exp(-0.5 * offset * offset);
        const index = 4 * (vertical ? i * width + j : j * width + i);
        energy[index] += power * color[0];
        energy[index + 1] += power * color[1];
        energy[index + 2] += power * color[2];
      }
    }
  }

  function paintLight(t) {
    const far = width + height;
    const radius = max(1.05, size * 0.024);
    const entry = 0.59 + 0.032 * sin(t * 0.48);
    const source = [entry * left, entry];
    const angle = (-8.6 + swing * sin(0.34 * t)) * deg;
    const brightness = 1 + 0.055 * sin(0.54 * t);
    beam(source, angle + PI, far, radius * 2.6, 0.01, 0.85, cool);
    beam(source, angle + PI, far, radius, 0.003, 3.5 * brightness, white);

    // Cauchy dispersion and Snell's law on the two sloping faces. Let the
    // beams separate naturally with distance from their individual exit points.
    for (const [wavelength, color] of spectrum) {
      const n = 1.558 + 0.0138 / (wavelength * wavelength);
      const inside = -9 * deg + asin(sin(angle + 9 * deg) / n);
      const exitY = entry * (1 - left * tan(inside)) / (1 - right * tan(inside));
      const exit = [exitY * right, exitY];
      const outgoing = -41 * deg + asin(n * sin(inside + 41 * deg));
      beam(source, inside, size * (exit[0] - source[0]) / cos(inside), radius, 0.012, 0.8, color);
      beam(exit, outgoing, far, radius * 1.13, 0.009, 1.48 * brightness, color);
      beam(exit, outgoing, far, radius * 3.5, 0.036, 0.15, color);

      // Weaker reflection from the far face, then the base, back through the left face.
      const bounce = 98 * deg - inside;
      const length = (1 + baseSlope * (exit[0] - left) - exitY) / (sin(bounce) - baseSlope * cos(bounce));
      const heel = [exit[0] + length * cos(bounce), exitY + length * sin(bounce)];
      const back = 2 * baseNormal - PI - bounce;
      const y = (heel[1] - heel[0] * tan(back)) / (1 - left * tan(back));
      const reflected = PI - 9 * deg + asin(n * sin(back - PI + 9 * deg));
      beam(exit, bounce, length * size, radius, 0.01, 0.38, color);
      beam(heel, back, size * (left * y - heel[0]) / cos(back), radius, 0.01, 0.28, color);
      beam([left * y, y], reflected, far, radius, 0.045, 0.21, color);
    }

    // Dim, defocused edge reflections give the glass a sense of depth.
    const glint = [entry * 0.79, entry * 0.91];
    const bottom = [left + 0.06, 1];
    beam(glint, angle, far, radius * 2, 0.033, 0.51, cool);
    beam(glint, angle + 0.045, far, radius, 0.016, 0.18, amber);
    beam(glint, angle + 1.04, far, radius, 0.009, 0.46, [0.82, 0.23, 0.15]);
    beam(glint, angle + 1.07, far, radius, 0.005, 0.51, [1, 0.83, 0.47]);
    beam(bottom, angle + 1.19, far, radius * 1.35, 0.039, 0.56, cool);
    beam(bottom, angle + 2.03, far, radius * 1.7, 0.029, 0.19, cool);
    beam(bottom, angle + 2.12, far, radius * 1.2, 0.015, 0.19, amber);
    beam(bottom, angle + 2.94, far, radius * 1.7, 0.038, 0.25, amber);
    beam(source, angle + 4.39, far, radius * 2.6, 0.125, 0.8, [0.13, 0.28, 0.86]);
    beam(source, angle + 4.28, far, radius * 1.5, 0.042, 0.49, [0.87, 0.14, 0.21]);
    beam(source, angle + 4.22, far, radius, 0.041, 1.12, white);
  }

  function draw(t) {
    energy.fill(0);
    paintLight(t);
    image.data.set(ground);
    for (let i = 0; i < energy.length; i += 4) {
      const peak = max(energy[i], energy[i + 1], energy[i + 2]);
      if (!peak) continue;
      const d = threshold(i / 4 % width, Math.floor(i / 4 / width));
      for (let k = i; k < i + 3; k++) {
        const channel = energy[k];
        const value = dark
          ? ground[k] + (255 - ground[k]) * (1 - exp(-channel))
          : ground[k] + (255 - ground[k]) * clamp(channel - 0.4)
            - 131 * (peak - channel) / (0.55 + peak) - 51 * peak * exp(-2 * peak);
        image.data[k] = ground[k] + 21 * Math.round((value - ground[k]) / 21 + d);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function resize() {
    const w = max(1, canvas.clientWidth), h = max(1, canvas.clientHeight);
    const unit = max(w < 940 ? 2 : 3, Math.ceil(max(w, h) / 600));
    width = canvas.width = Math.ceil(w / unit);
    height = canvas.height = Math.ceil(h / unit);
    image = ctx.createImageData(width, height);
    ground = new Uint8ClampedArray(image.data.length);
    energy = new Float32Array(image.data.length);
    const margin = (w - 700) / 2;
    const room = max(74, min(130, h * 0.11));
    const wide = margin >= 165;
    size = wide ? min(margin * 0.47, h * 0.21, 215) / unit : (room - 14) / unit;
    // On smaller screens keep the refracted beam within the space above the text.
    tilt = (wide ? 0 : -18.15) * deg;
    swing = wide ? 1.65 : 0.7;
    originX = (wide ? margin * 0.34 : max(room * 0.69, margin * 0.94)) / unit;
    originY = (wide ? h * 0.12 : 12) / unit;
    dark = document.documentElement.dataset.theme === 'dark';
    paintGround();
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
