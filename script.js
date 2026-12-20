(() => {
  const canvas = document.getElementById("embers");
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;

  const embers = [];
  const rand = (min, max) => min + Math.random() * (max - min);

  function createEmber(randomY = false) {
    const size = rand(1.1, 3.2);
    return {
      x: rand(0, width),
      y: randomY ? rand(0, height) : height + rand(10, 60),
      size,
      speedY: rand(22, 68) * (0.7 + size * 0.16),
      driftAmp: rand(10, 32),
      driftFreq: rand(0.6, 1.8),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.35, 0.9),
      hue: rand(18, 42),
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(48, Math.max(22, Math.round((width * height) / 26000)));
    while (embers.length < targetCount) {
      embers.push(createEmber(true));
    }
    if (embers.length > targetCount) {
      embers.length = targetCount;
    }
  }

  function step(now) {
    const dt = Math.min((now - lastTime) / 1000 || 0.016, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < embers.length; i += 1) {
      const e = embers[i];
      e.y -= e.speedY * dt;
      e.phase += e.driftFreq * dt;

      const x = e.x + Math.sin(e.phase) * e.driftAmp;
      const topFade = Math.min(1, Math.max(0, e.y / (height * 0.28)));
      const a = e.alpha * topFade;

      if (e.y < -20) {
        embers[i] = createEmber(false);
        continue;
      }

      const glowRadius = e.size * 3.4;
      const grad = ctx.createRadialGradient(x, e.y, 0, x, e.y, glowRadius);
      grad.addColorStop(0, `hsla(${e.hue}, 100%, 72%, ${a})`);
      grad.addColorStop(0.4, `hsla(${Math.max(8, e.hue - 10)}, 100%, 52%, ${a * 0.42})`);
      grad.addColorStop(1, `hsla(${Math.max(6, e.hue - 12)}, 100%, 40%, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, e.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(step);
  }

  function start() {
    if (rafId !== null) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(step);
  }

  function stop() {
    if (rafId === null) return;
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }

  resize();
  start();

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });
})();
