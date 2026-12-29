window.OT = window.OT || {};

OT.Game = (function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudZone = document.getElementById("hud-zone");
  const hudCrystals = document.getElementById("hud-crystals");
  const hudHealthFill = document.getElementById("hud-health-fill");

  const overlays = {
    menu: document.getElementById("overlay-menu"),
    levelSelect: document.getElementById("overlay-level-select"),
    howToPlay: document.getElementById("overlay-how-to-play"),
    settings: document.getElementById("overlay-settings"),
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
      crystals: raw.crystals.map((c) => ({ ...c, w: 18, h: 20, collected: false }))
    };

    player = new OT.Player(levelData.spawn.x, levelData.spawn.y);
    updateHUD();
  }

  function updateHUD() {
    if (!levelData || !player) return;
    hudLevel.textContent = `${currentLevelIndex + 1} / ${OT.Levels.length}`;
    hudZone.textContent = levelData.name;
    const collected = levelData.crystals.filter((c) => c.collected).length;
    hudCrystals.textContent = `${collected} / ${levelData.crystals.length}`;
    hudHealthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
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

    OT.Environment.update(dt, canvas.width, canvas.height);

    if (state !== "playing") return;

    updateMovingPlatforms(dt);
    player.update(dt, levelData.platforms, canvas.width, canvas.height);

    // Check crystals
    for (const c of levelData.crystals) {
      if (!c.collected && OT.Utils.aabbOverlap(player, c)) {
        c.collected = true;
        player.triggerInteract();
        OT.Audio.collect();
      }
    }

    // Check hazards
    for (const h of levelData.hazards) {
      if (OT.Utils.aabbOverlap(player, h)) {
        player.takeDamage(35);
      }
    }

    // Check death
    if (player.health <= 0) {
      state = "gameOver";
      showOverlay("gameOver");
      updateHUD();
      return;
    }

    // Check portal
    const allCollected = levelData.crystals.every((c) => c.collected);
    if (allCollected && OT.Utils.aabbOverlap(player, levelData.portal)) {
      OT.Audio.portal();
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
    OT.Environment.render(ctx, canvas.width, canvas.height, cameraX, time, levelData);

    for (const p of levelData.platforms) {
      OT.Entities.drawPlatform(ctx, p, time);
    }
    for (const h of levelData.hazards) {
      OT.Entities.drawHazard(ctx, h);
    }
    for (const c of levelData.crystals) {
      OT.Entities.drawCrystal(ctx, c, time);
    }

    const allCollected = levelData.crystals.every((c) => c.collected);
    OT.Entities.drawPortal(ctx, levelData.portal, allCollected, time);

    if (player) {
      player.draw(ctx);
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

  // Populate Level Select
  const levelGrid = document.getElementById("level-select-grid");
  OT.Levels.forEach((lvl, idx) => {
    const card = document.createElement("button");
    card.className = "level-card menu-btn";
    card.innerHTML = `<span class="level-card-num">LEVEL ${idx + 1}</span><span class="level-card-name">${lvl.name}</span>`;
    card.addEventListener("click", () => {
      OT.Audio.click();
      loadLevel(idx);
      state = "playing";
      showOverlay(null);
    });
    levelGrid.appendChild(card);
  });

  // Menu & Sub-menu Button bindings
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
    showOverlay("menu");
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

  document.getElementById("input-volume").addEventListener("input", (e) => {
    OT.Audio.setVolume(Number(e.target.value) / 100);
  });

  document.getElementById("btn-resume").addEventListener("click", () => {
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-restart-pause").addEventListener("click", () => {
    loadLevel(currentLevelIndex);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    loadLevel(currentLevelIndex + 1);
    state = "playing";
    showOverlay(null);
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    loadLevel(currentLevelIndex);
    state = "playing";
    showOverlay(null);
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
