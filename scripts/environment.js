window.OT = window.OT || {};

OT.Environment = (function () {
  const ashParticles = [];
  const embers = [];
  const ASH_COUNT = 45;
  const EMBER_COUNT = 28;

  function initParticles(width, height) {
    ashParticles.length = 0;
    embers.length = 0;

    for (let i = 0; i < ASH_COUNT; i++) {
      ashParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.2,
        vx: -12 - Math.random() * 18,
        vy: -8 - Math.random() * 14,
        alpha: 0.25 + Math.random() * 0.4
      });
    }

    for (let i = 0; i < EMBER_COUNT; i++) {
      embers.push({
        x: Math.random() * width,
        y: height * (0.4 + Math.random() * 0.6),
        r: 1.5 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * 24,
        vy: -25 - Math.random() * 35,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function update(dt, width, height, wind) {
    if (ashParticles.length === 0) {
      initParticles(width, height);
    }

    const windVx = wind && wind.phase === "gust" ? wind.dir * 160 : 0;

    for (const a of ashParticles) {
      a.x += (a.vx + windVx) * dt;
      a.y += a.vy * dt;
      if (a.x < -10) a.x = width + 10;
      if (a.x > width + 10) a.x = -10;
      if (a.y < -10) a.y = height + 10;
    }

    for (const e of embers) {
      e.x += (e.vx + windVx * 0.7 + Math.sin(e.phase) * 10) * dt;
      e.y += e.vy * dt;
      e.phase += dt * 3;
      if (e.y < -10) {
        e.y = height + 5;
        e.x = Math.random() * width;
      }
      if (e.x < -10) e.x = width + 10;
      if (e.x > width + 10) e.x = -10;
    }
  }

  function drawMountainLayer(ctx, width, height, offsetX, baseHeight, color, peaks) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);

    const span = width / (peaks.length - 1);
    const shift = ((offsetX % width) + width) % width;

    for (let rep = -1; rep <= 1; rep++) {
      for (let i = 0; i < peaks.length; i++) {
        const px = i * span - shift + rep * width;
        const py = height - baseHeight - peaks[i];
        ctx.lineTo(px, py);
      }
    }

    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawLava(ctx, width, height, time) {
    const lavaY = height - 22;
    const grad = ctx.createLinearGradient(0, lavaY - 18, 0, height);
    grad.addColorStop(0, "rgba(255, 85, 0, 0)");
    grad.addColorStop(0.5, "rgba(255, 72, 0, 0.45)");
    grad.addColorStop(1, "#ff4500");

    ctx.fillStyle = grad;
    ctx.fillRect(0, lavaY - 18, width, 40);

    // Glowing lava surface wave
    ctx.fillStyle = "#ff9f43";
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 24) {
      const wave = Math.sin(x * 0.03 + time * 0.004) * 3;
      ctx.lineTo(x, lavaY + wave);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Animated lava flow bubbles & heat shimmer
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 170 + time * 0.025) % width);
      const by = lavaY + 4 + Math.sin(time * 0.006 + i * 2) * 2;
      const br = 3 + Math.abs(Math.sin(time * 0.004 + i)) * 3;
      ctx.fillStyle = "rgba(255, 220, 120, 0.55)";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising smoke wisps from lava horizon
    ctx.fillStyle = "rgba(40, 24, 48, 0.18)";
    for (let i = 0; i < 5; i++) {
      const sx = ((i * 210 + Math.sin(time * 0.001 + i) * 30) % width + width) % width;
      const sy = lavaY - 20 - ((time * 0.03 + i * 40) % 90);
      ctx.beginPath();
      ctx.arc(sx, sy, 22 + Math.sin(time * 0.002 + i) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function render(ctx, width, height, cameraX, time, levelData, wind) {
    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, (levelData && levelData.bgTop) || "#120c1c");
    skyGrad.addColorStop(1, (levelData && levelData.bgBottom) || "#301522");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Distant volcanic horizon glow
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.9,
      40,
      width * 0.5,
      height * 0.9,
      width * 0.65
    );
    glow.addColorStop(0, "rgba(255, 90, 20, 0.28)");
    glow.addColorStop(1, "rgba(255, 90, 20, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 2. Parallax rocky mountain layers
    drawMountainLayer(
      ctx,
      width,
      height,
      cameraX * 0.12,
      140,
      "#1c1326",
      [40, 110, 75, 150, 90, 130, 60, 120, 40]
    );
    drawMountainLayer(
      ctx,
      width,
      height,
      cameraX * 0.28,
      90,
      "#150e1f",
      [30, 85, 55, 115, 65, 95, 45, 80, 30]
    );
    drawMountainLayer(
      ctx,
      width,
      height,
      cameraX * 0.45,
      45,
      "#0f0a17",
      [20, 55, 35, 70, 40, 60, 25, 50, 20]
    );

    // 3. Glowing lava at the quarry floor
    drawLava(ctx, width, height, time);

    // 4. Floating ash particles
    for (const a of ashParticles) {
      ctx.fillStyle = `rgba(210, 195, 220, ${a.alpha})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Glowing embers
    for (const e of embers) {
      const flicker = 0.55 + Math.sin(e.phase * 2) * 0.45;
      ctx.save();
      ctx.fillStyle = `rgba(255, 140, 40, ${flicker})`;
      ctx.shadowColor = "#ff5500";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Wind gust streaks & warning indicator
    if (wind && wind.phase === "gust") {
      ctx.save();
      ctx.strokeStyle = "rgba(220, 205, 240, 0.22)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const y = ((i * 53 + time * 0.04) % (height - 40)) + 20;
        const x = ((time * 0.45 * wind.dir + i * 130) % width + width) % width;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + wind.dir * 55, y);
        ctx.stroke();
      }
      ctx.restore();
    } else if (wind && wind.phase === "warning") {
      const pulse = 0.55 + Math.sin(time * 0.015) * 0.45;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#ff9f43";
      ctx.font = "bold 14px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      const arrow = wind.dir > 0 ? ">>>" : "<<<";
      ctx.fillText(`WIND GUST APPROACHING ${arrow}`, width / 2, 28);
      ctx.restore();
    }
  }

  return {
    update,
    render
  };
})();
