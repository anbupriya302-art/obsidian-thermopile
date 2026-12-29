window.OT = window.OT || {};

OT.Game = (function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudCrystals = document.getElementById("hud-crystals");
  const hudTokens = document.getElementById("hud-tokens");
  const hudHeat = document.getElementById("hud-heat");
  const hudTimer = document.getElementById("hud-timer");
  const hudHealthFill = document.getElementById("hud-health-fill");
  const hudBtnSound = document.getElementById("hud-btn-sound");

  const overlays = {
    menu: document.getElementById("overlay-menu"),
    levelSelect: document.getElementById("overlay-level-select"),
    howToPlay: document.getElementById("overlay-how-to-play"),
    settings: document.getElementById("overlay-settings"),
    confirmReset: document.getElementById("overlay-confirm-reset"),
    exit: document.getElementById("overlay-exit"),
    pause: document.getElementById("overlay-pause"),
    levelComplete: document.getElementById("overlay-level-complete"),
    gameOver: document.getElementById("overlay-game-over"),
    victory: document.getElementById("overlay-victory")
  };

  let state = "menu";
  let currentLevelIndex = 0;
  let levelData = null;
  let player = null;
  let lastTime = 0;
  let feedbackPopups = [];
  let emberBursts = [];
  let wind = { phase: "calm", timer: 6, dir: 1 };
  let levelTimer = 0;
  let heatLevel = 0;
  let damageFlash = 0;

  function addFeedback(text, x, y, color) {
    feedbackPopups.push({
      text,
      x,
      y,
      color: color || "#ff9f43",
      life: 1.3
    });
  }

  function showOverlay(name) {
    Object.values(overlays).forEach((el) => el.classList.remove("active"));
    if (name && overlays[name]) {
      overlays[name].classList.add("active");
    }
  }

  function loadLevel(index) {
    currentLevelIndex = index;
    const raw = OT.Levels[index];
    // Deep clone mutable level objects
    levelData = {
      name: raw.name,
      bgTop: raw.bgTop || "#140e1f",
      bgBottom: raw.bgBottom || "#2a1629",
      disableWind: !!raw.disableWind,
      windStrength: raw.windStrength || 120,
      timeLimit: raw.timeLimit || 90,
      spawn: { ...raw.spawn },
      portal: { ...raw.portal },
      platforms: raw.platforms.map((p) => ({
        ...p,
        startX: p.x,
        startY: p.y,
        dir: 1,
        dx: 0,
        triggered: false,
        collapsed: false,
        collapseTimer: p.collapseDelay || 0.65,
        respawnTimer: 2.5
      })),
      hazards: raw.hazards.map((h) => ({ ...h })),
      crystals: raw.crystals.map((c) => ({ ...c, w: 18, h: 20, collected: false })),
      thermopiles: (raw.thermopiles || []).map((t) => ({
        w: 34,
        h: 44,
        active: false,
        heat: 0,
        harvested: false,
        ...t
      })),
      doors: (raw.doors || []).map((d) => ({
        w: 22,
        h: 76,
        required: d.required || 1,
        power: 0,
        open: false,
        openProgress: 0,
        ...d
      })),
      embers: (raw.embers || []).map((e) => ({
        w: 20,
        h: 20,
        energy: e.energy || 25,
        maxTime: e.maxTime || 14,
        timer: e.maxTime || 14,
        collected: false,
        ...e
      })),
      tokens: (raw.tokens || []).map((t) => ({
        w: 16,
        h: 16,
        vy: 0,
        collected: false,
        dropCooldown: 0,
        ...t
      }))
    };

    feedbackPopups = [];
    emberBursts = [];
    wind = { phase: "calm", timer: 6, dir: 1 };
    levelTimer = 0;
    heatLevel = 0;
    damageFlash = 0;

    player = new OT.Player(levelData.spawn.x, levelData.spawn.y);
    updateHUD();
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateHUD() {
    if (!levelData || !player) return;
    hudLevel.textContent = `${currentLevelIndex + 1}/${OT.Levels.length}`;
    const collected = levelData.crystals.filter((c) => c.collected).length;
    hudCrystals.textContent =
      collected === levelData.crystals.length
        ? "OPEN"
        : `${collected}/${levelData.crystals.length}`;
    hudTokens.textContent = `${player.energyTokens}`;
    hudHeat.textContent = `${heatLevel}`;
    const remaining = Math.max(0, (levelData.timeLimit || 90) - levelTimer);
    hudTimer.textContent = formatTime(remaining);
    hudTimer.style.color = remaining <= 15 ? "#ff4757" : "#ff9f43";
    hudHealthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    hudBtnSound.textContent = OT.Audio.isMuted() ? "🔇" : "🔊";
  }

  function updateMovingPlatforms(dt) {
    for (const p of levelData.platforms) {
      p.dx = 0;
      if (p.moving && p.rangeX && !p.collapsed) {
        const prevX = p.x;
        p.x += p.speed * p.dir * dt;
        if (p.x > p.startX + p.rangeX) {
          p.x = p.startX + p.rangeX;
          p.dir = -1;
        } else if (p.x < p.startX) {
          p.x = p.startX;
          p.dir = 1;
        }
        p.dx = p.x - prevX;
      }

      if (p.type === "unstable") {
        if (p.triggered && !p.collapsed) {
          p.collapseTimer -= dt;
          if (p.collapseTimer <= 0) {
            p.collapsed = true;
            p.respawnTimer = 2.5;
          }
        } else if (p.collapsed) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.collapsed = false;
            p.triggered = false;
            p.collapseTimer = p.collapseDelay || 0.65;
          }
        }
      }
    }
  }

  function update(dt) {
    if (OT.Input.wasPressed("KeyP") || OT.Input.wasPressed("Escape")) {
      if (state === "playing") {
        state = "paused";
        showOverlay("pause");
      } else if (state === "paused") {
        state = "playing";
        showOverlay(null);
      }
    }

    if (OT.Input.wasPressed("KeyR") && (state === "playing" || state === "paused")) {
      loadLevel(currentLevelIndex);
      state = "playing";
      showOverlay(null);
    }

    OT.Environment.update(dt, canvas.width, canvas.height, wind);

    if (state !== "playing") return;

    levelTimer += dt;
    const remainingTime = Math.max(0, (levelData.timeLimit || 90) - levelTimer);
    if (remainingTime <= 0) {
      OT.Audio.gameOver();
      state = "gameOver";
      showOverlay("gameOver");
      updateHUD();
      return;
    }

    // Periodic wind gust cycle (disabled in calm tutorial levels)
    if (!levelData.disableWind) {
      wind.timer -= dt;
      if (wind.timer <= 0) {
        if (wind.phase === "calm") {
          wind.phase = "warning";
          wind.timer = 2.2;
          wind.dir = Math.random() < 0.5 ? 1 : -1;
        } else if (wind.phase === "warning") {
          wind.phase = "gust";
          wind.timer = 3.5;
          OT.Audio.wind();
        } else {
          wind.phase = "calm";
          wind.timer = 6.0;
        }
      }
    } else {
      wind.phase = "calm";
    }

    updateMovingPlatforms(dt);
    const solidObstacles = levelData.platforms.concat(
      levelData.doors.filter((d) => !d.open)
    );
    player.update(dt, solidObstacles, canvas.width, canvas.height);

    // Update thermopile heat harvesting & interactions
    let handledTokenKey = false;
    for (const t of levelData.thermopiles) {
      if (t.active && !t.harvested && t.heat < 100) {
        t.heat = Math.min(100, t.heat + 85 * dt);
        if (t.heat >= 100) {
          addFeedback("HEAT HARVESTED!", t.x + t.w / 2, t.y - 14, "#ff9f43");
        }
      }

      const nearT =
        Math.abs(player.x + player.w / 2 - (t.x + t.w / 2)) < 54 &&
        Math.abs(player.y + player.h - (t.y + t.h)) < 48;

      if (nearT && OT.Input.interactPressed() && !t.active) {
        t.active = true;
        OT.Audio.thermopile();
        addFeedback("THERMOPILE ACTIVATED", t.x + t.w / 2, t.y - 14, "#ffb86c");
      }

      if (nearT && OT.Input.tokenPressed() && t.active && t.heat >= 100 && !t.harvested) {
        t.harvested = true;
        player.energyTokens += 1;
        handledTokenKey = true;
        OT.Audio.tokenPickup();
        addFeedback("+1 ENERGY TOKEN", t.x + t.w / 2, t.y - 14, "#2ed573");
      }
    }

    // Auxiliary doors & energy receivers
    for (const d of levelData.doors) {
      if (d.open) {
        if (d.openProgress < 1) {
          d.openProgress = Math.min(1, d.openProgress + dt * 2.2);
        }
        continue;
      }
      const nearD =
        Math.abs(player.x + player.w / 2 - (d.x + d.w / 2)) < 60 &&
        Math.abs(player.y + player.h - (d.y + d.h)) < 60;

      if (nearD && (OT.Input.tokenPressed() || OT.Input.interactPressed())) {
        handledTokenKey = true;
        if (player.energyTokens > 0) {
          player.energyTokens -= 1;
          d.power += 1;
          if (d.power >= d.required) {
            d.open = true;
            OT.Audio.doorOpen();
            addFeedback("DOOR UNLOCKED!", d.x + d.w / 2, d.y - 14, "#2ed573");
          } else {
            OT.Audio.click();
            addFeedback(`CHARGED ${d.power}/${d.required}`, d.x + d.w / 2, d.y - 14, "#ff9f43");
          }
        } else {
          OT.Audio.hurt();
          addFeedback(`NEED ${d.required - d.power} ENERGY`, d.x + d.w / 2, d.y - 14, "#ff4757");
        }
      }
    }

    // Drop token with F when not near a thermopile or door
    if (!handledTokenKey && OT.Input.tokenPressed() && player.energyTokens > 0) {
      player.energyTokens -= 1;
      levelData.tokens.push({
        x: player.x + player.w / 2 - 8,
        y: player.y + 4,
        w: 16,
        h: 16,
        vy: -140,
        collected: false,
        dropCooldown: 0.45
      });
      OT.Audio.tokenDrop();
      addFeedback("TOKEN DROPPED", player.x + player.w / 2, player.y - 10, "#ffb86c");
    }

    // Update world energy tokens (wind push, gravity, platform collision, pickup)
    for (const tok of levelData.tokens) {
      if (tok.collected) continue;
      if (tok.dropCooldown > 0) tok.dropCooldown -= dt;

      if (wind.phase === "gust") {
        tok.x += wind.dir * levelData.windStrength * dt;
      }

      tok.vy = Math.min(500, tok.vy + 900 * dt);
      tok.y += tok.vy * dt;
      for (const p of levelData.platforms) {
        if (!p.collapsed && OT.Utils.aabbOverlap(tok, p) && tok.vy > 0) {
          tok.y = p.y - tok.h;
          tok.vy = 0;
        }
      }

      if (tok.dropCooldown <= 0 && OT.Utils.aabbOverlap(player, tok)) {
        tok.collected = true;
        player.energyTokens += 1;
        player.triggerInteract();
        OT.Audio.tokenPickup();
        addFeedback("+1 TOKEN COLLECTED", tok.x + tok.w / 2, tok.y - 10, "#2ed573");
      }
    }

    // Update cooling embers
    for (const e of levelData.embers) {
      if (e.collected) continue;
      if (e.timer > 0) {
        e.timer = Math.max(0, e.timer - dt);
      }
      if (e.timer > 0 && OT.Utils.aabbOverlap(player, e)) {
        e.collected = true;
        heatLevel += e.energy;
        player.triggerInteract();
        OT.Audio.collect();
        addFeedback(`+${e.energy} HEAT`, e.x + e.w / 2, e.y - 10, "#ff9f43");
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI * 2 * i) / 10;
          emberBursts.push({
            x: e.x + e.w / 2,
            y: e.y + e.h / 2,
            vx: Math.cos(angle) * (40 + Math.random() * 50),
            vy: Math.sin(angle) * (40 + Math.random() * 50),
            life: 0.45
          });
        }
      }
    }

    // Update ember burst particles
    for (let i = emberBursts.length - 1; i >= 0; i--) {
      emberBursts[i].x += emberBursts[i].vx * dt;
      emberBursts[i].y += emberBursts[i].vy * dt;
      emberBursts[i].life -= dt;
      if (emberBursts[i].life <= 0) {
        emberBursts.splice(i, 1);
      }
    }

    // Update floating feedback popups
    for (let i = feedbackPopups.length - 1; i >= 0; i--) {
      feedbackPopups[i].y -= 28 * dt;
      feedbackPopups[i].life -= dt;
      if (feedbackPopups[i].life <= 0) {
        feedbackPopups.splice(i, 1);
      }
    }

    // Check crystals
    for (const c of levelData.crystals) {
      if (!c.collected && OT.Utils.aabbOverlap(player, c)) {
        c.collected = true;
        player.triggerInteract();
        OT.Audio.collect();
      }
    }

    if (damageFlash > 0) {
      damageFlash = Math.max(0, damageFlash - dt * 2.5);
    }

    // Check hazards
    for (const h of levelData.hazards) {
      if (OT.Utils.aabbOverlap(player, h)) {
        if (player.takeDamage(35)) {
          damageFlash = 0.65;
          addFeedback("-35 HP", player.x + player.w / 2, player.y - 10, "#ff4757");
        }
      }
    }

    // Check death
    if (player.health <= 0) {
      OT.Audio.gameOver();
      state = "gameOver";
      showOverlay("gameOver");
      updateHUD();
      return;
    }

    // Check portal
    const allCollected = levelData.crystals.every((c) => c.collected);
    if (allCollected && OT.Utils.aabbOverlap(player, levelData.portal)) {
      markLevelComplete(currentLevelIndex);
      OT.Audio.victory();
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36;
        const speed = 70 + Math.random() * 140;
        emberBursts.push({
          x: levelData.portal.x + levelData.portal.w / 2,
          y: levelData.portal.y + levelData.portal.h / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.4
        });
      }
      if (currentLevelIndex + 1 < OT.Levels.length) {
        state = "levelComplete";
        showOverlay("levelComplete");
      } else {
        state = "victory";
        showOverlay("victory");
      }
    }

    updateHUD();
  }

  function render(time) {
    if (!levelData) return;

    const cameraX = state === "playing" && player ? player.x * 0.35 : time * 0.025;
    OT.Environment.render(ctx, canvas.width, canvas.height, cameraX, time, levelData, wind);

    for (const p of levelData.platforms) {
      OT.Entities.drawPlatform(ctx, p, time);
    }
    for (const t of levelData.thermopiles) {
      OT.Entities.drawThermopile(ctx, t, time);
    }
    for (const d of levelData.doors) {
      OT.Entities.drawDoor(ctx, d);
    }
    for (const h of levelData.hazards) {
      OT.Entities.drawHazard(ctx, h);
    }
    for (const c of levelData.crystals) {
      OT.Entities.drawCrystal(ctx, c, time);
    }
    for (const e of levelData.embers) {
      OT.Entities.drawCoolingEmber(ctx, e, time);
    }
    for (const tok of levelData.tokens) {
      OT.Entities.drawToken(ctx, tok, time);
    }

    // Draw ember burst particles
    for (const b of emberBursts) {
      ctx.fillStyle = `rgba(255, 159, 67, ${b.life * 2})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    const allCollected = levelData.crystals.every((c) => c.collected);
    OT.Entities.drawPortal(ctx, levelData.portal, allCollected, time);

    if (player) {
      player.draw(ctx);
    }

    // Draw floating feedback popups
    ctx.save();
    ctx.font = "bold 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    for (const f of feedbackPopups) {
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();

    // Red damage flash vignette
    if (damageFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 45, 65, ${damageFlash * 0.45})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  function loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    render(timestamp);
    OT.Input.clearFrame();

    requestAnimationFrame(loop);
  }

  const STORAGE_KEY = "obsidian_thermopile_progress";

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.unlocked === "number" && Array.isArray(saved.completed)) {
        return {
          unlocked: saved.unlocked,
          completed: saved.completed,
          bestScores: saved.bestScores || {},
          settings: saved.settings || { muted: false, sfxVolume: 1, musicVolume: 0.5 }
        };
      }
    } catch (_) {}
    return {
      unlocked: 1,
      completed: [],
      bestScores: {},
      settings: { muted: false, sfxVolume: 1, musicVolume: 0.5 }
    };
  }

  let progress = loadProgress();

  // Apply saved audio preferences on startup
  OT.Audio.setMuted(progress.settings.muted);
  OT.Audio.setVolume(progress.settings.sfxVolume);
  OT.Audio.setMusicVolume(progress.settings.musicVolume);
  const btnToggleSoundInit = document.getElementById("btn-toggle-sound");
  if (btnToggleSoundInit) btnToggleSoundInit.textContent = progress.settings.muted ? "OFF" : "ON";
  const inputVolInit = document.getElementById("input-volume");
  if (inputVolInit) inputVolInit.value = Math.round(progress.settings.sfxVolume * 100);
  const inputMusicInit = document.getElementById("input-music-volume");
  if (inputMusicInit) inputMusicInit.value = Math.round(progress.settings.musicVolume * 100);

  function saveProgress() {
    try {
      progress.settings = {
        muted: OT.Audio.isMuted(),
        sfxVolume: OT.Audio.getVolume(),
        musicVolume: OT.Audio.getMusicVolume()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function markLevelComplete(idx) {
    if (!progress.completed.includes(idx)) {
      progress.completed.push(idx);
    }
    if (!progress.bestScores[idx] || heatLevel > progress.bestScores[idx]) {
      progress.bestScores[idx] = heatLevel;
    }
    const nextUnlocked = Math.min(OT.Levels.length, idx + 2);
    if (nextUnlocked > progress.unlocked) {
      progress.unlocked = nextUnlocked;
    }
    saveProgress();
    renderLevelSelect();
  }

  // Populate Level Select with locked / unlocked / completed indicators
  const levelGrid = document.getElementById("level-select-grid");

  function renderLevelSelect() {
    levelGrid.innerHTML = "";
    OT.Levels.forEach((lvl, idx) => {
      const isCompleted = progress.completed.includes(idx);
      const isUnlocked = idx + 1 <= progress.unlocked;
      const statusClass = isCompleted ? "completed" : isUnlocked ? "unlocked" : "locked";
      const statusText = isCompleted ? "✓ COMPLETED" : isUnlocked ? "● UNLOCKED" : "🔒 LOCKED";

      const card = document.createElement("button");
      card.className = `level-card menu-btn ${statusClass}`;
      card.disabled = !isUnlocked;
      card.innerHTML =
        `<span class="level-card-num">LEVEL ${idx + 1}</span>` +
        `<span class="level-card-name">${lvl.name}</span>` +
        `<span class="level-status">${statusText}</span>`;

      if (isUnlocked) {
        card.addEventListener("click", () => {
          OT.Audio.click();
          loadLevel(idx);
          state = "playing";
          showOverlay(null);
        });
        card.addEventListener("mouseenter", () => OT.Audio.hover());
      }
      levelGrid.appendChild(card);
    });
  }

  renderLevelSelect();

  // Menu & Sub-menu Button bindings
  document.getElementById("btn-continue").addEventListener("click", () => {
    OT.Audio.click();
    const targetIdx = Math.max(0, Math.min(OT.Levels.length - 1, progress.unlocked - 1));
    loadLevel(targetIdx);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("confirmReset");
  });

  document.getElementById("btn-confirm-reset").addEventListener("click", () => {
    OT.Audio.click();
    progress = {
      unlocked: 1,
      completed: [],
      bestScores: {},
      settings: { muted: false, sfxVolume: 1, musicVolume: 0.5 }
    };
    saveProgress();
    renderLevelSelect();
    showOverlay("menu");
  });

  document.getElementById("btn-cancel-reset").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("settings");
  });

  document.getElementById("btn-start").addEventListener("click", () => {
    OT.Audio.click();
    loadLevel(0);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-level-select").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("levelSelect");
  });

  document.getElementById("btn-how-to-play").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("howToPlay");
  });

  document.getElementById("btn-settings").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("settings");
  });

  document.getElementById("btn-exit").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("exit");
  });

  document.getElementById("btn-back-levels").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("menu");
  });

  document.getElementById("btn-back-howto").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("menu");
  });

  document.getElementById("btn-back-settings").addEventListener("click", () => {
    OT.Audio.click();
    saveProgress();
    showOverlay(state === "paused" ? "pause" : "menu");
  });

  document.getElementById("btn-return-menu").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("menu");
  });

  const btnToggleSound = document.getElementById("btn-toggle-sound");
  btnToggleSound.addEventListener("click", () => {
    const nextMuted = !OT.Audio.isMuted();
    OT.Audio.setMuted(nextMuted);
    btnToggleSound.textContent = nextMuted ? "OFF" : "ON";
    if (!nextMuted) OT.Audio.click();
  });

  document.getElementById("input-music-volume").addEventListener("input", (e) => {
    OT.Audio.startMusic();
    OT.Audio.setMusicVolume(Number(e.target.value) / 100);
  });

  document.getElementById("input-volume").addEventListener("input", (e) => {
    OT.Audio.setVolume(Number(e.target.value) / 100);
  });

  // Hover sound for all buttons
  document.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("mouseenter", () => OT.Audio.hover());
  });

  // Canvas mouse interaction for thermopiles & auxiliary doors (only during active gameplay)
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    if (state !== "playing" || !levelData) {
      canvas.style.cursor = "default";
      return;
    }
    const pos = getCanvasCoords(e);
    const overThermopile = levelData.thermopiles.some(
      (t) => pos.x >= t.x && pos.x <= t.x + t.w && pos.y >= t.y && pos.y <= t.y + t.h
    );
    const overDoor = levelData.doors.some(
      (d) => !d.open && pos.x >= d.x - 18 && pos.x <= d.x + d.w && pos.y >= d.y && pos.y <= d.y + d.h
    );
    canvas.style.cursor = overThermopile || overDoor ? "pointer" : "default";
  });

  canvas.addEventListener("click", (e) => {
    if (state !== "playing" || !levelData || !player) return;
    const pos = getCanvasCoords(e);

    // Click on thermopile to activate or harvest token
    for (const t of levelData.thermopiles) {
      if (pos.x >= t.x && pos.x <= t.x + t.w && pos.y >= t.y && pos.y <= t.y + t.h) {
        if (!t.active) {
          t.active = true;
          OT.Audio.thermopile();
          addFeedback("THERMOPILE ACTIVATED", t.x + t.w / 2, t.y - 14, "#ffb86c");
        } else if (t.heat >= 100 && !t.harvested) {
          t.harvested = true;
          player.energyTokens += 1;
          OT.Audio.tokenPickup();
          addFeedback("+1 ENERGY TOKEN", t.x + t.w / 2, t.y - 14, "#2ed573");
        }
        return;
      }
    }

    // Click on auxiliary door / receiver to transfer energy token
    for (const d of levelData.doors) {
      if (!d.open && pos.x >= d.x - 18 && pos.x <= d.x + d.w && pos.y >= d.y && pos.y <= d.y + d.h) {
        if (player.energyTokens > 0) {
          player.energyTokens -= 1;
          d.power += 1;
          if (d.power >= d.required) {
            d.open = true;
            OT.Audio.doorOpen();
            addFeedback("DOOR UNLOCKED!", d.x + d.w / 2, d.y - 14, "#2ed573");
          } else {
            OT.Audio.click();
            addFeedback(`CHARGED ${d.power}/${d.required}`, d.x + d.w / 2, d.y - 14, "#ff9f43");
          }
        } else {
          OT.Audio.hurt();
          addFeedback(`NEED ${d.required - d.power} ENERGY`, d.x + d.w / 2, d.y - 14, "#ff4757");
        }
        return;
      }
    }
  });

  // HUD Quick Action buttons
  document.getElementById("hud-btn-pause").addEventListener("click", () => {
    OT.Audio.click();
    if (state === "playing") {
      state = "paused";
      showOverlay("pause");
    } else if (state === "paused") {
      state = "playing";
      showOverlay(null);
    }
  });

  document.getElementById("hud-btn-restart").addEventListener("click", () => {
    OT.Audio.click();
    if (state === "playing" || state === "paused" || state === "gameOver") {
      loadLevel(currentLevelIndex);
      state = "playing";
      showOverlay(null);
    }
  });

  hudBtnSound.addEventListener("click", () => {
    const nextMuted = !OT.Audio.isMuted();
    OT.Audio.setMuted(nextMuted);
    btnToggleSound.textContent = nextMuted ? "OFF" : "ON";
    hudBtnSound.textContent = nextMuted ? "🔇" : "🔊";
    if (!nextMuted) OT.Audio.click();
  });

  document.getElementById("btn-resume").addEventListener("click", () => {
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-restart-pause").addEventListener("click", () => {
    OT.Audio.click();
    loadLevel(currentLevelIndex);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-pause-settings").addEventListener("click", () => {
    OT.Audio.click();
    showOverlay("settings");
  });

  const btnPauseMusic = document.getElementById("btn-pause-music");
  btnPauseMusic.addEventListener("click", () => {
    OT.Audio.startMusic();
    const curVol = OT.Audio.getMusicVolume();
    if (curVol > 0) {
      OT.Audio.setMusicVolume(0);
      btnPauseMusic.textContent = "MUSIC OFF";
    } else {
      OT.Audio.setMusicVolume(0.5);
      btnPauseMusic.textContent = "MUSIC ON";
    }
    OT.Audio.click();
  });

  document.getElementById("btn-pause-menu").addEventListener("click", () => {
    OT.Audio.click();
    state = "menu";
    showOverlay("menu");
  });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    loadLevel(currentLevelIndex + 1);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    OT.Audio.click();
    loadLevel(currentLevelIndex);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-restart-gameover").addEventListener("click", () => {
    OT.Audio.click();
    loadLevel(currentLevelIndex);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-gameover-menu").addEventListener("click", () => {
    OT.Audio.click();
    state = "menu";
    showOverlay("menu");
  });

  document.getElementById("btn-play-again").addEventListener("click", () => {
    loadLevel(0);
    state = "playing";
    showOverlay(null);
  });

  // Initialize
  loadLevel(0);
  requestAnimationFrame((t) => {
    lastTime = t;
    requestAnimationFrame(loop);
  });

  return {
    getState: () => state
  };
})();
