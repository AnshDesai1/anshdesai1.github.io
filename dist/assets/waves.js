/* An oblique false-color portrait of propagating electromagnetic wave packets. */
(() => {
  'use strict';

  const backdrop = document.getElementById('wave-canvas');
  const strip = document.getElementById('wave-strip');
  if (!backdrop && !strip) return;

  // Each diverging ramp maps the signed electric field to a limited set of inks.
  // The two halves of a cycle have distinct hues, like false-color field plots.
  const palettes = [
    {
      light: ['114e72', '197c9a', '4bb5c0', '9ed4ce', 'e5e7dc', 'd6c9df', 'bb8dba', 'dc817a', 'f1ad6e', 'fbe5a7'],
      dark:  ['d6fffd', '50e7ed', '169bce', '304985', '181731', '52367b', 'ae418b', 'f26a9b', 'ffa76b', 'fff2af'],
    },
    {
      light: ['393d82', '466bb0', '78abcd', 'bcdcd5', 'e9e9da', 'e1ccbf', 'd48c94', 'ba6398', 'e18e83', 'ffe2aa'],
      dark:  ['defcf4', '75ffe0', '32aed0', '28538b', '131c36', '493287', '804fd3', 'f36dc1', 'ff9a93', 'ffedb2'],
    },
    {
      light: ['214c73', '2b838d', '78b7a3', 'c6d8b6', 'e9e9df', 'd2cbe3', 'a28ec9', '796dc0', 'bb7daf', 'fbb494'],
      dark:  ['f4f7c1', '8ff9cf', '1eb6b5', '165680', '111935', '353278', '6552be', 'bd6ae9', 'fc86b4', 'ffdcbd'],
    },
  ];

  const bayer = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
  ];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const between = (lo, hi) => lo + Math.random() * (hi - lo);
  const color = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));

  // Sample several overlapping paraxial Gaussian beams. Their envelopes travel
  // along different directions, each waist diffracts, and the curved phase
  // fronts and Gouy shift follow the propagation distance from that waist.
  function packet(x, y, angle, amplitude) {
    const waist = between(0.22, 0.49);
    const k = between(23, 36);
    return {
      x, y, amplitude, k, waist,
      cosine: Math.cos(angle),
      sine: Math.sin(angle),
      rayleigh: k * waist * waist / 2,
      phase: between(0, 2 * Math.PI),
      length: between(1.45, 2.80),
    };
  }

  function newScene() {
    const angle = between(-1.3, 1.3);
    const mainY = between(-0.29, 0.29);
    const crossing = (Math.random() < 0.5 ? 1 : -1) * between(0.38, 1.22);
    return {
      palette: palettes[Math.floor(Math.random() * palettes.length)],
      tilt: between(-0.28, 0.28),
      relief: between(0.14, 0.21),
      packets: [
        packet(between(-0.8, -0.2), mainY, angle, 0.87),
        packet(between(0.24, 0.86), -mainY, angle + crossing, 0.84),
        packet(between(-0.48, 0.48), between(-0.7, 0.7), angle - crossing, between(0.27, 0.47)),
      ],
    };
  }

  function electricField(x, y, packets) {
    let field = 0;
    for (const beam of packets) {
      const dx = x - beam.x;
      const dy = y - beam.y;
      const along = dx * beam.cosine + dy * beam.sine;
      const across = -dx * beam.sine + dy * beam.cosine;
      const spread = 1 + (along / beam.rayleigh) ** 2;
      const envelope = Math.exp(-(across ** 2) / (beam.waist ** 2 * spread)
                                - (along / beam.length) ** 2);
      const curvature = along / (along * along + beam.rayleigh ** 2);
      const phase = beam.k * (along + 0.5 * across * across * curvature)
                  - 0.5 * Math.atan(along / beam.rayleigh) + beam.phase;
      field += beam.amplitude * envelope * Math.cos(phase) / Math.sqrt(Math.sqrt(spread));
    }
    return field;
  }

  function draw(canvas, isStrip) {
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    // Draw directly into a low-resolution framebuffer. CSS scales the original
    // square pixels, preserving hard breaks, limited shades, and ordered dither.
    const cell = Math.max(isStrip ? 2 : 3, bounds.width / (isStrip ? 480 : 600));
    const w = Math.max(1, Math.round(bounds.width / cell));
    const h = Math.max(1, Math.round(bounds.height / cell));
    canvas.style.imageRendering = 'pixelated';
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) return;

    const dark = document.documentElement.dataset.theme === 'dark';
    const scale = scene.palette[dark ? 'dark' : 'light'].map(color);
    const image = ctx.createImageData(w, h);
    const pixels = image.data;
    const heights = new Float32Array(w);
    const lastY = new Int32Array(w);
    const rise = Math.max(2, Math.min(w * 0.12, h * scene.relief));
    const depth = isStrip ? Math.min(1.40, 3.6 * h / w) : Math.max(1.45, 3 * h / w);
    const span = isStrip ? 2.8 : 3.35;
    const pad = Math.ceil(rise * 2) + 3;
    lastY.fill(-1);

    // Paint a relief map back to front. Steep faces occlude the field behind
    // them, so crest highlights, shaded troughs and interference nodes have depth.
    for (let row = -pad; row <= h + pad; row++) {
      const worldY = ((row + 0.5) / h - 0.5) * depth;
      let previous = 0;
      for (let col = 0; col < w; col++) {
        const worldX = ((col + 0.5) / w - 0.5) * span + worldY * scene.tilt;
        const field = electricField(worldX, worldY, scene.packets);
        const height = Math.tanh(field * 1.3);
        const slopeX = col ? (height - previous) * rise : 0;
        const slopeY = (height - heights[col]) * rise;
        heights[col] = previous = height;
        const screenY = Math.min(h - 1, Math.round(row - height * rise));
        if (screenY <= lastY[col]) continue;

        const tone = clamp(4 + height * 5.3, 0, 9);
        const diffuse = clamp((slopeX * -0.35 + slopeY * -0.65) /
                          Math.sqrt(1 + slopeX * slopeX + slopeY * slopeY), -0.82, 0.82);
        for (let y = lastY[col] + 1; y <= screenY; y++) {
          const threshold = bayer[(col & 3) + 4 * (y & 3)] / 16;
          const ink = scale[clamp(Math.floor(tone + (threshold - 0.5) * 0.45 + 0.5), 0, 9)];
          const shade = Math.round((1 + diffuse * (dark ? 0.24 : 0.19)) * 14) / 14;
          const i = 4 * (y * w + col);
          pixels[i] = ink[0] * shade;
          pixels[i + 1] = ink[1] * shade;
          pixels[i + 2] = ink[2] * shade;
          pixels[i + 3] = 255;
        }
        lastY[col] = screenY;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  let scene = newScene();
  let frame = 0;
  function redraw() {
    if (backdrop) draw(backdrop, false);
    if (strip) draw(strip, true);
  }
  function regenerate() {
    scene = newScene();
    redraw();
  }
  function scheduleDraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(redraw);
  }

  window.WaveArt = {redraw, regenerate};
  window.addEventListener('resize', scheduleDraw, {passive: true});
  window.addEventListener('themechange', redraw);
  redraw();
})();
