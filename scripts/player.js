window.OT = window.OT || {};

OT.Player = class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.w = 28;
    this.h = 38;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.speed = 270;
    this.jumpForce = -520;
    this.gravity = 1350;
    this.onGround = false;
    this.health = 100;
    this.maxHealth = 100;
    this.invulnTimer = 0;
  }

  update(dt, platforms, canvasWidth, canvasHeight) {
    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
    }

    // Horizontal movement
    let move = 0;
    if (OT.Input.left()) move -= 1;
    if (OT.Input.right()) move += 1;
    this.vx = move * this.speed;

    // Jump
    if (OT.Input.jumpPressed() && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
      OT.Audio.jump();
    }

    // Gravity
    this.vy += this.gravity * dt;
    if (this.vy > 800) this.vy = 800;

    // Move X & resolve collisions
    this.x += this.vx * dt;
    this.x = OT.Utils.clamp(this.x, 0, canvasWidth - this.w);
    for (const p of platforms) {
      if (OT.Utils.aabbOverlap(this, p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else if (this.vx < 0) this.x = p.x + p.w;
      }
    }

    // Move Y & resolve collisions
    this.y += this.vy * dt;
    this.onGround = false;
    for (const p of platforms) {
      if (OT.Utils.aabbOverlap(this, p)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          if (p.dx) {
            this.x = OT.Utils.clamp(this.x + p.dx, 0, canvasWidth - this.w);
          }
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Fall off bottom
    if (this.y > canvasHeight + 40) {
      this.takeDamage(100);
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
    // Body
    ctx.fillStyle = "#e8d5b7";
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // Visor / Thermal core
    ctx.fillStyle = "#ff6b35";
    ctx.fillRect(this.x + 5, this.y + 8, this.w - 10, 8);

    // Trim
    ctx.strokeStyle = "#4a355c";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.w, this.h);
  }
};
