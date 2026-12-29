window.OT = window.OT || {};

OT.Entities = {
  drawPlatform(ctx, p) {
    // Dark obsidian body
    ctx.fillStyle = p.moving ? "#2c1e3d" : "#181124";
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Glassy obsidian facet highlight
    ctx.fillStyle = "rgba(155, 114, 207, 0.14)";
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + 4);
    ctx.lineTo(p.x + p.w * 0.45, p.y + 4);
    ctx.lineTo(p.x + p.w * 0.3, p.y + p.h);
    ctx.lineTo(p.x + 6, p.y + p.h);
    ctx.closePath();
    ctx.fill();

    // Top edge rim
    ctx.fillStyle = p.moving ? "#ff9f43" : "#6c4b8f";
    ctx.fillRect(p.x, p.y, p.w, 4);
  },

  drawHazard(ctx, h) {
    ctx.fillStyle = "#ff4757";
    const spikeW = 16;
    const count = Math.max(1, Math.floor(h.w / spikeW));
    const step = h.w / count;

    for (let i = 0; i < count; i++) {
      const sx = h.x + i * step;
      ctx.beginPath();
      ctx.moveTo(sx, h.y + h.h);
      ctx.lineTo(sx + step / 2, h.y);
      ctx.lineTo(sx + step, h.y + h.h);
      ctx.closePath();
      ctx.fill();
    }
  },

  drawCrystal(ctx, c, time) {
    if (c.collected) return;
    const bob = Math.sin(time * 0.005 + c.x) * 4;
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2 + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#ff9f43";
    ctx.shadowColor = "#ff6b35";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  drawPortal(ctx, portal, unlocked, time) {
    const cx = portal.x + portal.w / 2;
    const cy = portal.y + portal.h / 2;
    const pulse = 1 + Math.sin(time * 0.006) * 0.08;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    ctx.strokeStyle = unlocked ? "#2ed573" : "#747d8c";
    ctx.lineWidth = 4;
    ctx.shadowColor = unlocked ? "#2ed573" : "transparent";
    ctx.shadowBlur = unlocked ? 16 : 0;

    ctx.beginPath();
    ctx.ellipse(0, 0, portal.w / 2, portal.h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = unlocked ? "rgba(46, 213, 115, 0.25)" : "rgba(116, 125, 140, 0.2)";
    ctx.fill();
    ctx.restore();
  }
};
