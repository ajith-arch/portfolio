/*
 * Home hero portrait: two stacked layers + a drifting liquid shape.
 *   bottom  black-and-white image  (#basePortrait)
 *   top     colour image, painted on a canvas (#liquidCanvas)
 * Liquid blobs are cut out of the colour layer, so black-and-white shows
 * through wherever the liquid passes. Blobs sweep across on their own and
 * follow the cursor on hover. Without canvas or with reduced motion the
 * plain colour image stays in place.
 */
(() => {
  'use strict';
  const wrapper = document.getElementById('portraitWrap');
  const canvas = document.getElementById('liquidCanvas');
  const colorImage = document.getElementById('colorPortrait');
  const bwImage = document.getElementById('basePortrait');
  if (!wrapper || !canvas || !colorImage) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- frame coordinates in the corners ---- */
  const setAxis = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  function updateCoordinates() {
    const w = Math.round(window.innerWidth), h = Math.round(window.innerHeight);
    setAxis('axisTopRight', w + ',0');
    setAxis('axisBottomLeft', '0,' + h);
    setAxis('axisBottomRight', w + ',' + h);
  }
  updateCoordinates();
  window.addEventListener('resize', updateCoordinates, { passive: true });

  /* ---- liquid ---- */
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx || reduced) return;

  let w = 0, h = 0, radius = 0, t = 0, raf = 0, last = 0, active = false;
  let offscreen = false, hovering = false, opacity = 0;
  let mouse = { x: -999, y: -999 }, smooth = { x: -999, y: -999 };
  let sweeps = [], nextCycleAt = 0;

  const sweepConfigs = [
    { yRatio: .22, yArc: .025, dir: 1,  duration: 2800, delay: 700,  timeOff: 47, scale: .90 },
    { yRatio: .36, yArc: .020, dir: -1, duration: 2300, delay: 2400, timeOff: 23, scale: .85 },
    { yRatio: .54, yArc: .020, dir: 1,  duration: 2000, delay: 4200, timeOff: 71, scale: .85 },
    { yRatio: .68, yArc: .020, dir: -1, duration: 2000, delay: 5600, timeOff: 95, scale: .85 }
  ];

  function resize() {
    const r = wrapper.getBoundingClientRect();
    w = r.width; h = r.height;
    if (w <= 0 || h <= 0) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.min(w, h) * .19;
    return true;
  }
  function schedule(now) {
    sweeps = sweepConfigs.map(c => ({ ...c, startTime: now + c.delay, done: false, x: 0, y: 0, opacity: 0, radius: 0 }));
    nextCycleAt = 0;
  }
  const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  const sweepAlpha = v => v < .12 ? v / .12 : v > .5 ? Math.max(0, 1 - (v - .5) / .5) : 1;
  const noise = (a, time) =>
    .28 * Math.sin(2 * a + time * .6 + Math.sin(time * .25) * .7) +
    .22 * Math.sin(3 * a - time * .45 + 2.5) + .10 * Math.sin(5 * a + time * .35 + 4.2);

  function blob(x, y, r, time) {
    const n = 32, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, ri = r * (1 + noise(a, time));
      pts.push({ x: x + Math.cos(a) * ri, y: y + Math.sin(a) * ri });
    }
    ctx.beginPath();
    ctx.moveTo((pts[n - 1].x + pts[0].x) / 2, (pts[n - 1].y + pts[0].y) / 2);
    for (let i = 0; i < n; i++) {
      const nx = (i + 1) % n;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[nx].x) / 2, (pts[i].y + pts[nx].y) / 2);
    }
    ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(colorImage, 0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-out';
    for (const s of sweeps) {
      if (s.done || s.opacity < .005) continue;
      ctx.globalAlpha = s.opacity;
      blob(s.x, s.y, s.radius, t + s.timeOff);
      ctx.fill();
    }
    if (opacity > .005) {
      ctx.globalAlpha = Math.min(1, opacity);
      blob(smooth.x, smooth.y, radius, t);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function loop(now) {
    if (!active || document.hidden || offscreen) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    if (now - last < 1000 / 40) return;
    const dt = Math.min(last ? now - last : 16.67, 60);
    last = now;
    t += dt * .003;
    const follow = 1 - Math.pow(.2, dt / 16.67);
    const fade = 1 - Math.pow(.88, dt / 16.67);
    smooth.x += (mouse.x - smooth.x) * follow;
    smooth.y += (mouse.y - smooth.y) * follow;
    opacity += ((hovering ? 1 : 0) - opacity) * fade;

    if (!nextCycleAt) {
      for (const s of sweeps) {
        if (s.done) continue;
        const elapsed = now - s.startTime;
        if (elapsed < 0) continue;
        const raw = Math.min(elapsed / s.duration, 1), p = ease(raw);
        s.x = (s.dir > 0 ? .12 + .76 * p : .88 - .76 * p) * w;
        s.y = (s.yRatio + Math.sin(raw * Math.PI) * s.yArc) * h;
        s.opacity = sweepAlpha(raw);
        s.radius = radius * s.scale;
        if (raw >= 1) s.done = true;
      }
      if (sweeps.every(s => s.done)) nextCycleAt = now + 1400;
    } else if (now >= nextCycleAt) schedule(now);
    draw();
  }

  function wake() {
    if (active && !raf && !document.hidden && !offscreen) { last = 0; raf = requestAnimationFrame(loop); }
  }

  function locate(e) {
    const b = wrapper.getBoundingClientRect();
    mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
  }
  if (canHover) {
    wrapper.addEventListener('pointerenter', e => { if (!active) return; locate(e); smooth = { ...mouse }; hovering = true; });
    wrapper.addEventListener('pointermove', e => {
      if (!active) return;
      if (!hovering) { locate(e); smooth = { ...mouse }; hovering = true; } else locate(e);
    });
    wrapper.addEventListener('pointerleave', () => { hovering = false; });
  }
  window.addEventListener('resize', () => { if (active && resize()) draw(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      for (const en of entries) { offscreen = !en.isIntersecting; if (!offscreen) wake(); }
    }).observe(wrapper);
  }
  // Pause once the hero has faded away behind the work.
  window.addEventListener('scroll', () => {
    const gone = (window.scrollY || window.pageYOffset) > window.innerHeight * .9;
    if (gone !== offscreen && !('IntersectionObserver' in window)) { offscreen = gone; if (!gone) wake(); }
  }, { passive: true });

  function start() {
    if (!resize() || !colorImage.naturalWidth) return;
    active = true;
    schedule(performance.now());
    draw();                                   // full colour frame first
    wrapper.classList.add('is-liquid');       // then swap the image for the canvas
    raf = requestAnimationFrame(loop);
  }

  const ready = img => new Promise(res => {
    if (img.complete && img.naturalWidth) return res();
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
  });
  Promise.all([ready(colorImage), ready(bwImage)]).then(() => {
    (colorImage.decode ? colorImage.decode().catch(() => {}) : Promise.resolve()).then(start);
  });
})();
