/* Deep-space Retina glowing twinkle starfield & occasional silky meteors.
 * Strictly sits behind UI cards (z-index: -998) and pauses completely when
 * light mode, /music/, read-mode, or background tab is active. */
(function () {
  if (window.__penryDarkUniverseInit) return;
  window.__penryDarkUniverseInit = true;

  const canvas = document.getElementById('universe');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const PALETTE = [
    { rgb: [125, 211, 252], weight: 0.34 }, // ice-cyan
    { rgb: [241, 245, 249], weight: 0.28 }, // starlight white
    { rgb: [246, 196, 83], weight: 0.20 },  // warm amber (#f2b94b family)
    { rgb: [165, 180, 252], weight: 0.18 }  // indigo-violet
  ];

  const SPRITE_SIZE = 64;
  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function buildSprite(rgb) {
    const off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const octx = off.getContext('2d');
    const c = SPRITE_SIZE / 2;
    const grad = octx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.12, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.92)`);
    grad.addColorStop(0.32, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.34)`);
    grad.addColorStop(0.65, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.08)`);
    grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return off;
  }

  const sprites = PALETTE.map((p) => buildSprite(p.rgb));

  function pickPaletteIndex() {
    let r = Math.random();
    for (let i = 0; i < PALETTE.length; i++) {
      r -= PALETTE[i].weight;
      if (r <= 0) return i;
    }
    return 0;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  // Edge-biased X distribution so narrow side margins on 1440px screens sparkle visibly
  function sampleStarX(w) {
    if (Math.random() < 0.52) {
      const band = Math.random();
      if (band < 0.42) return rand(0, w * 0.14);
      if (band < 0.84) return rand(w * 0.86, w);
      return rand(0, w);
    }
    return rand(0, w);
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let meteors = [];
  let rafId = 0;
  let lastTs = 0;
  let elapsed = 0;
  let nextMeteorAt = rand(1.4, 2.4);

  function createStar() {
    const tierRoll = Math.random();
    let radius;
    let baseAlpha;
    let amp;
    let beacon = false;

    if (tierRoll < 0.08) {
      beacon = true;
      radius = rand(7.5, 11.5);
      baseAlpha = rand(0.56, 0.72);
      amp = rand(0.22, 0.28);
    } else if (tierRoll < 0.45) {
      radius = rand(4.5, 7.2);
      baseAlpha = rand(0.32, 0.54);
      amp = rand(0.16, 0.26);
    } else {
      radius = rand(2.4, 4.4);
      baseAlpha = rand(0.16, 0.34);
      amp = rand(0.08, 0.18);
    }

    const colorIdx = pickPaletteIndex();
    return {
      x: sampleStarX(width),
      y: rand(0, height),
      vx: rand(-4, 8),
      vy: rand(-7, -1.5),
      radius,
      baseAlpha,
      amp,
      beacon,
      colorIdx,
      phase: rand(0, Math.PI * 2),
      speed: rand(0.55, 1.55)
    };
  }

  function spawnMeteor() {
    const goRight = Math.random() < 0.65;
    const angleDeg = goRight ? rand(28, 38) : rand(142, 152);
    const angle = (angleDeg * Math.PI) / 180;
    const distance = rand(340, 560);
    const duration = rand(0.65, 1.05);
    const speed = distance / duration;
    const startX = goRight
      ? rand(width * 0.04, width * 0.68)
      : rand(width * 0.32, width * 0.96);
    const startY = rand(height * 0.04, height * 0.48);
    const warm = Math.random() < 0.35;

    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      tailLen: rand(110, 155),
      age: 0,
      duration,
      rgb: warm ? [246, 196, 83] : [125, 211, 252],
      spriteIdx: warm ? 2 : 0
    });
  }

  function resize() {
    width = window.innerWidth || 1440;
    height = window.innerHeight || 900;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.round(Math.min(145, Math.max(80, (width * height) / 11000)));
    if (stars.length === 0) {
      for (let i = 0; i < target; i++) stars.push(createStar());
    } else if (stars.length < target) {
      while (stars.length < target) stars.push(createStar());
    } else if (stars.length > target) {
      stars.length = target;
    }

    for (let i = 0; i < stars.length; i++) {
      if (stars[i].x > width) stars[i].x = rand(0, width);
      if (stars[i].y > height) stars[i].y = rand(0, height);
    }

    if (shouldRender()) {
      renderFrame(0);
    }
  }

  function shouldRender() {
    if (document.hidden) return false;
    if (document.documentElement.getAttribute('data-theme') !== 'dark') return false;
    const body = document.body;
    if (body) {
      if (body.dataset && body.dataset.type === 'music') return false;
      if (body.classList && body.classList.contains('read-mode')) return false;
    }
    return true;
  }

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function drawStar(s, time) {
    const alpha = Math.max(
      0.06,
      Math.min(0.96, s.baseAlpha + s.amp * Math.sin(time * s.speed + s.phase))
    );
    const d = s.radius * 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprites[s.colorIdx], s.x - s.radius, s.y - s.radius, d, d);

    if (s.beacon && alpha > 0.55) {
      const rgb = PALETTE[s.colorIdx].rgb;
      const spike = 7.5;
      ctx.globalAlpha = alpha * 0.3;
      ctx.strokeStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(s.x - spike, s.y);
      ctx.lineTo(s.x + spike, s.y);
      ctx.moveTo(s.x, s.y - spike);
      ctx.lineTo(s.x, s.y + spike);
      ctx.stroke();
    }
  }

  function drawMeteor(m) {
    const progress = m.age / m.duration;
    if (progress <= 0 || progress >= 1) return;
    const env = Math.sin(Math.PI * progress);
    const speedMag = Math.hypot(m.vx, m.vy) || 1;
    const ux = m.vx / speedMag;
    const uy = m.vy / speedMag;
    const tailX = m.x - ux * m.tailLen;
    const tailY = m.y - uy * m.tailLen;

    const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255,255,255,${(0.92 * env).toFixed(3)})`);
    grad.addColorStop(
      0.24,
      `rgba(${m.rgb[0]},${m.rgb[1]},${m.rgb[2]},${(0.48 * env).toFixed(3)})`
    );
    grad.addColorStop(1, `rgba(${m.rgb[0]},${m.rgb[1]},${m.rgb[2]},0)`);

    ctx.globalAlpha = 1;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    const headR = 9;
    ctx.globalAlpha = 0.9 * env;
    ctx.drawImage(sprites[m.spriteIdx], m.x - headR, m.y - headR, headR * 2, headR * 2);
  }

  function renderFrame(dt) {
    ctx.clearRect(0, 0, width, height);
    elapsed += dt;

    const margin = 16;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (dt > 0) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -margin) s.x = width + margin;
        else if (s.x > width + margin) s.x = -margin;
        if (s.y < -margin) s.y = height + margin;
        else if (s.y > height + margin) s.y = -margin;
      }
      drawStar(s, elapsed);
    }

    if (dt > 0) {
      if (elapsed >= nextMeteorAt && meteors.length < 2) {
        spawnMeteor();
        nextMeteorAt = elapsed + rand(4.5, 8.5);
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.age >= m.duration) {
          meteors.splice(i, 1);
        } else {
          drawMeteor(m);
        }
      }
    }

    ctx.globalAlpha = 1;
  }

  function tick(ts) {
    rafId = 0;
    if (!shouldRender()) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    renderFrame(dt);
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  }

  function syncState() {
    if (!shouldRender()) {
      stopLoop();
      ctx.clearRect(0, 0, width, height);
      return;
    }
    if (isReducedMotion()) {
      stopLoop();
      renderFrame(0);
      return;
    }
    if (!rafId) {
      lastTs = 0;
      nextMeteorAt = elapsed + rand(1.4, 2.4);
      rafId = window.requestAnimationFrame(tick);
    }
  }

  resize();
  syncState();

  let resizeTimer = 0;
  window.addEventListener(
    'resize',
    function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', syncState);
  document.addEventListener('pjax:complete', syncState);

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncState).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    if (document.body) {
      new MutationObserver(syncState).observe(document.body, {
        attributes: true,
        attributeFilter: ['data-type', 'class']
      });
    }
  }

  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', syncState);
  }
})();
