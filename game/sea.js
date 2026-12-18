// Tidebound backdrop: drifting lanterns, stars and slow waves on canvas.
export function startSea(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const lanterns = [];
  const stars = [];
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 90; i++) {
    stars.push({ x: Math.random(), y: Math.random() * 0.55, r: Math.random() * 1.6 + 0.4, tw: Math.random() * 6.28 });
  }
  for (let i = 0; i < 26; i++) {
    lanterns.push({
      x: Math.random(), y: 0.35 + Math.random() * 0.6,
      s: 3 + Math.random() * 7, drift: 0.004 + Math.random() * 0.01,
      phase: Math.random() * 6.28,
    });
  }
  let t = 0;
  function frame() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);
    for (const star of stars) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 2 + star.tw));
      ctx.fillStyle = `rgba(210,235,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r, 0, 6.29);
      ctx.fill();
    }
    // Moon with a halo, top right.
    const moon = ctx.createRadialGradient(w * 0.86, h * 0.13, 8, w * 0.86, h * 0.13, 130);
    moon.addColorStop(0, 'rgba(255,244,205,0.95)');
    moon.addColorStop(0.22, 'rgba(255,230,170,0.35)');
    moon.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(w * 0.86, h * 0.13, 130, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(w * 0.86, h * 0.13, 27, 0, 6.29);
    ctx.fill();
    // Three slow wave bands along the bottom.
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      const base = h * (0.86 + band * 0.05);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 18) {
        ctx.lineTo(x, base + Math.sin(x * 0.008 + t * (1.4 + band * 0.5) + band * 2) * (7 + band * 3));
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = `rgba(${14 + band * 8},${58 + band * 16},${92 + band * 18},${0.32 + band * 0.14})`;
      ctx.fill();
    }
    // Paper lanterns drifting on the water.
    for (const l of lanterns) {
      l.x += l.drift * 0.0016;
      if (l.x > 1.03) l.x = -0.03;
      const x = l.x * w;
      const y = l.y * h + Math.sin(t * 2 + l.phase) * 5;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, l.s * 4.2);
      glow.addColorStop(0, 'rgba(255,205,110,0.85)');
      glow.addColorStop(0.4, 'rgba(255,160,60,0.28)');
      glow.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, l.s * 4.2, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.ellipse(x, y, l.s * 0.72, l.s, 0, 0, 6.29);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}

// A burst of sparks over the board when a lantern flares or a duel is won.
export function sparkBurst(canvas, count) {
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.42;
  const sparks = Array.from({ length: count || 70 }, () => {
    const angle = Math.random() * 6.29;
    const speed = 1.4 + Math.random() * 4.4;
    return { x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.6, life: 1 };
  });
  let frames = 0;
  function tick() {
    frames++;
    for (const s of sparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.055; s.life -= 0.016;
      if (s.life <= 0) continue;
      ctx.fillStyle = `rgba(255,${190 + Math.floor(Math.random() * 50)},90,${s.life})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.6 * s.life + 0.6, 0, 6.29);
      ctx.fill();
    }
    if (frames < 70) requestAnimationFrame(tick);
  }
  tick();
}
