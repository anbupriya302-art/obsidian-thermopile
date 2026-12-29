window.OT = window.OT || {};

OT.Player = class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.w = 28;
    this.h = 40;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.walkSpeed = 240;
    this.runSpeed = 360;
    this.jumpForce = -620;
    this.gravity = 1250;
    this.onGround = false;
    this.health = 100;
    this.maxHealth = 100;
    this.invulnTimer = 0;

    // Animation state
    this.facing = 1; // 1 = right, -1 = left
    this.animState = "idle"; // idle, walk, run, jump, fall, interact
    this.animTimer = 0;
    this.interactTimer = 0;

    // Smooth platformer feel
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.energyTokens = 0;
    this.stepTimer = 0;
  }

  triggerInteract() {
    this.interactTimer = 0.28;
  }

  update(dt, platforms, canvasWidth, canvasHeight) {
    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
    }
    if (this.interactTimer > 0) {
      this.interactTimer -= dt;
    }
    this.animTimer += dt;

    // Horizontal movement with smooth acceleration/deceleration
    let move = 0;
    if (OT.Input.left()) move -= 1;
    if (OT.Input.right()) move += 1;

    if (move !== 0) {
      this.facing = move;
    }

    const isRunning = OT.Input.run() && move !== 0;
    const targetVx = move * (isRunning ? this.runSpeed : this.walkSpeed);
    const accel = this.onGround ? 2200 : 1500;
    const decel = this.onGround ? 2600 : 900;

    if (move !== 0) {
      if (this.vx < targetVx) {
        this.vx = Math.min(targetVx, this.vx + accel * dt);
      } else if (this.vx > targetVx) {
        this.vx = Math.max(targetVx, this.vx - accel * dt);
      }
    } else {
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - decel * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + decel * dt);
      }
    }

    // Coyote time & Jump buffer
    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer -= dt;
    }

    if (OT.Input.jumpPressed()) {
      this.jumpBufferTimer = 0.12;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      OT.Audio.jump();
    }

    // Variable jump height (release jump early for shorter hop)
    const holdingJump =
      OT.Input.isDown("Space") ||
      OT.Input.isDown("ArrowUp") ||
      OT.Input.isDown("KeyW");
    if (!holdingJump && this.vy < -180) {
      this.vy += this.gravity * 1.4 * dt;
    }

    // Manual interact (E) & token collect/release (F)
    if (OT.Input.interactPressed() || OT.Input.tokenPressed()) {
      this.triggerInteract();
    }

    // Gravity
    this.vy += this.gravity * dt;
    if (this.vy > 800) this.vy = 800;

    // Move X & resolve collisions
    this.x += this.vx * dt;
    this.x = OT.Utils.clamp(this.x, 0, canvasWidth - this.w);
    for (const p of platforms) {
      if (p.collapsed) continue;
      if (OT.Utils.aabbOverlap(this, p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else if (this.vx < 0) this.x = p.x + p.w;
      }
    }

    // Move Y & resolve collisions
    this.y += this.vy * dt;
    if (this.y < 0) {
      this.y = 0;
      if (this.vy < 0) this.vy = 0;
    }
    this.onGround = false;
    for (const p of platforms) {
      if (p.collapsed) continue;
      if (OT.Utils.aabbOverlap(this, p)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          if (p.dx) {
            this.x = OT.Utils.clamp(this.x + p.dx, 0, canvasWidth - this.w);
          }
          if (p.type === "unstable" && !p.triggered) {
            p.triggered = true;
          }
          if (p.type === "lava" || p.dangerous) {
            this.takeDamage(25);
          }
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Fall off bottom of playable environment
    if (this.y > canvasHeight + 40) {
      this.takeDamage(100);
    }

    // Update animation state
    if (this.interactTimer > 0) {
      this.animState = "interact";
    } else if (!this.onGround) {
      this.animState = this.vy < 0 ? "jump" : "fall";
    } else if (Math.abs(this.vx) > 10) {
      this.animState = isRunning ? "run" : "walk";
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        OT.Audio.walk();
        this.stepTimer = isRunning ? 0.22 : 0.34;
      }
    } else {
      this.animState = "idle";
      this.stepTimer = 0;
    }
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0 && amount < 100) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 0.8;
    OT.Audio.hurt();
    return true;
  }

  draw(ctx) {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      return;
    }

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(this.facing, 1);

    // Animation offsets
    let bob = 0;
    let legSwing = 0;
    let armSwing = 0;
    let lean = 0;

    if (this.animState === "idle") {
      bob = Math.sin(this.animTimer * 3.5) * 1.5;
    } else if (this.animState === "walk") {
      bob = Math.abs(Math.sin(this.animTimer * 9)) * -2;
      legSwing = Math.sin(this.animTimer * 9) * 5;
      armSwing = -legSwing * 0.8;
    } else if (this.animState === "run") {
      bob = Math.abs(Math.sin(this.animTimer * 15)) * -3;
      legSwing = Math.sin(this.animTimer * 15) * 8;
      armSwing = -legSwing;
      lean = 0.12;
    } else if (this.animState === "jump") {
      legSwing = -3;
      armSwing = -7;
    } else if (this.animState === "fall") {
      legSwing = 3;
      armSwing = -5;
    } else if (this.animState === "interact") {
      armSwing = -9;
      lean = 0.08;
    }

    ctx.rotate(lean);

    // Scarf / Cloak trailing behind
    ctx.fillStyle = "#ff6b35";
    const scarfWave = Math.sin(this.animTimer * 8) * 2;
    ctx.beginPath();
    ctx.moveTo(-6, -4 + bob);
    ctx.lineTo(-16 - (this.animState === "run" ? 5 : 0), 2 + scarfWave);
    ctx.lineTo(-13, 8 + scarfWave);
    ctx.lineTo(-5, 2 + bob);
    ctx.closePath();
    ctx.fill();

    // Back leg
    ctx.fillStyle = "#2b1d38";
    ctx.fillRect(-5 - legSwing * 0.5, 8, 6, 11);

    // Front leg
    ctx.fillStyle = "#3e2b52";
    ctx.fillRect(0 + legSwing * 0.5, 8, 6, 11);

    // Torso (adventurer coat)
    ctx.fillStyle = "#4a355c";
    ctx.fillRect(-8, -6 + bob, 16, 16);

    // Thermal core chestplate
    ctx.fillStyle = "#ff9f43";
    ctx.fillRect(-3, -2 + bob, 6, 6);

    // Head / Obsidian Hood
    ctx.fillStyle = "#261a33";
    ctx.fillRect(-8, -19 + bob, 16, 13);

    // Glowing Visor
    ctx.fillStyle = this.animState === "interact" ? "#2ed573" : "#ff9f43";
    ctx.fillRect(0, -15 + bob, 7, 4);

    // Front arm
    ctx.fillStyle = "#d6c8e0";
    ctx.fillRect(2 + armSwing * 0.4, -4 + bob + (this.animState === "interact" ? -3 : 0), 5, 10);

    ctx.restore();
  }
};
