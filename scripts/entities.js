window.OT = window.OT || {};

OT.Entities = {
  drawPlatform(ctx, p, time) {
    if (p.collapsed) return;

    const type = p.type || (p.moving ? "moving" : "obsidian");
    let shakeX = 0;
    if (type === "unstable" && p.triggered) {
      shakeX = Math.sin((time || 0) * 0.08) * 2.5;
    }

    const px = p.x + shakeX;
    const py = p.y;

    if (type === "rocky") {
      // Rough volcanic basalt surface
      ctx.fillStyle = "#2b232a";
      ctx.fillRect(px, py, p.w, p.h);
      ctx.fillStyle = "#473a42";
      for (let x = 6; x < p.w - 10; x += 18) {
        ctx.fillRect(px + x, py + 6, 10, 5);
      }
      ctx.fillStyle = "#7a6670";
      ctx.fillRect(px, py, p.w, 4);
    } else if (type === "lava") {
      // Dangerous glowing lava platform
      ctx.fillStyle = "#3b1214";
      ctx.fillRect(px, py, p.w, p.h);
      ctx.fillStyle = "#ff4500";
      ctx.fillRect(px, py, p.w, 5);
      ctx.fillStyle = "#ff9f43";
      for (let x = 8; x < p.w - 12; x += 22) {
        ctx.fillRect(px + x, py + 9, 12, 3);
      }
    } else if (type === "unstable") {
      // Unstable translucent glass ledge
      ctx.fillStyle = p.triggered ? "rgba(255, 107, 53, 0.35)" : "rgba(120, 200, 255, 0.28)";
      ctx.fillRect(px, py, p.w, p.h);
      ctx.strokeStyle = p.triggered ? "#ff6b35" : "#74d4ff";
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, p.w, p.h);
      // Cracks
      ctx.beginPath();
      ctx.moveTo(px + p.w * 0.3, py);
      ctx.lineTo(px + p.w * 0.4, py + p.h * 0.6);
      ctx.lineTo(px + p.w * 0.55, py + p.h);
      ctx.stroke();
    } else {
      // Dark obsidian glass (solid or moving)
      ctx.fillStyle = p.moving ? "#2c1e3d" : "#181124";
      ctx.fillRect(px, py, p.w, p.h);

      // Glassy obsidian facet highlight
      ctx.fillStyle = "rgba(155, 114, 207, 0.16)";
      ctx.beginPath();
      ctx.moveTo(px + 6, py + 4);
      ctx.lineTo(px + p.w * 0.45, py + 4);
      ctx.lineTo(px + p.w * 0.3, py + p.h);
      ctx.lineTo(px + 6, py + p.h);
      ctx.closePath();
      ctx.fill();

      // Top edge rim
      ctx.fillStyle = p.moving ? "#ff9f43" : "#6c4b8f";
      ctx.fillRect(px, py, p.w, 4);
    }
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
  },

  drawThermopile(ctx, t, time) {
    // Base pedestal
    ctx.fillStyle = "#261d33";
    ctx.fillRect(t.x, t.y, t.w, t.h);
    ctx.strokeStyle = t.active ? "#ff9f43" : "#6c4b8f";
    ctx.lineWidth = 2;
    ctx.strokeRect(t.x, t.y, t.w, t.h);

    // Vitric-edge glass core
    const fillRatio = t.heat / 100;
    const coreH = (t.h - 10) * fillRatio;
    ctx.fillStyle = t.harvested ? "#747d8c" : "#ff6b35";
    if (coreH > 0) {
      ctx.fillRect(t.x + 6, t.y + t.h - 5 - coreH, t.w - 12, coreH);
    }

    // Cooling ember glow when active
    if (t.active && !t.harvested) {
      const pulse = 0.5 + Math.sin(time * 0.01) * 0.3;
      ctx.fillStyle = `rgba(255, 159, 67, ${pulse})`;
      ctx.fillRect(t.x + 4, t.y - 6, t.w - 8, 4);
    }
  },

  drawDoor(ctx, d) {
    const req = d.required || 1;
    const pwr = d.power || 0;
    const openProg = d.openProgress || 0;

    // Sliding door panel
    const remainingH = d.h * (1 - openProg);
    if (remainingH > 2) {
      ctx.fillStyle = "#2f1b25";
      ctx.fillRect(d.x, d.y, d.w, remainingH);
      ctx.strokeStyle = d.open ? "#2ed573" : "#ff4757";
      ctx.lineWidth = 2;
      ctx.strokeRect(d.x, d.y, d.w, remainingH);

      // Energy lock bar
      if (!d.open) {
        ctx.fillStyle = "#ff4757";
        ctx.fillRect(d.x + d.w / 2 - 3, d.y + remainingH / 2 - 6, 6, 12);
      }
    }

    // Energy receiver & switch beside the door
    const rx = d.x - 16;
    const ry = d.y + d.h - 26;
    ctx.fillStyle = "#1d1529";
    ctx.fillRect(rx, ry, 12, 26);
    ctx.strokeStyle = d.open ? "#2ed573" : "#6c4b8f";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, 12, 26);

    // Charge pips
    for (let i = 0; i < req; i++) {
      const pipY = ry + 20 - i * 8;
      ctx.fillStyle = i < pwr ? "#2ed573" : "#4a355c";
      ctx.fillRect(rx + 3, pipY, 6, 5);
    }
  },

  drawCoolingEmber(ctx, e, time) {
    if (e.collected) return;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const ratio = Math.max(0, e.timer / e.maxTime);
    const active = ratio > 0;

    ctx.save();
    // Remaining heat ring indicator
    if (active) {
      ctx.strokeStyle = "rgba(255, 159, 67, 0.3)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = ratio > 0.35 ? "#ff9f43" : "#ff4757";
      ctx.beginPath();
      ctx.arc(cx, cy, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    // Ember core
    const pulse = active ? 1 + Math.sin(time * 0.008 + e.x) * 0.15 : 1;
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = active ? (ratio > 0.35 ? "#ff9f43" : "#ff4757") : "#574b54";
    ctx.shadowColor = active ? "#ff5500" : "transparent";
    ctx.shadowBlur = active ? 12 * ratio : 0;

    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawToken(ctx, tok, time) {
    if (tok.collected) return;
    const bob = Math.sin(time * 0.006 + tok.x) * 3;
    const cx = tok.x + tok.w / 2;
    const cy = tok.y + tok.h / 2 + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#2ed573";
    ctx.shadowColor = "#2ed573";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};
