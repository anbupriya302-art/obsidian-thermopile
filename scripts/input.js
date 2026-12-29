window.OT = window.OT || {};

OT.Input = (function () {
  const keys = {};
  const justPressed = {};

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
      e.preventDefault();
    }
    if (!keys[code]) {
      justPressed[code] = true;
    }
    keys[code] = true;
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  return {
    isDown(code) {
      return !!keys[code];
    },
    wasPressed(code) {
      return !!justPressed[code];
    },
    clearFrame() {
      for (const k in justPressed) {
        delete justPressed[k];
      }
    },
    left() {
      return this.isDown("ArrowLeft") || this.isDown("KeyA");
    },
    right() {
      return this.isDown("ArrowRight") || this.isDown("KeyD");
    },
    run() {
      return this.isDown("ShiftLeft") || this.isDown("ShiftRight");
    },
    jumpPressed() {
      return (
        this.wasPressed("Space") ||
        this.wasPressed("ArrowUp") ||
        this.wasPressed("KeyW")
      );
    },
    interactPressed() {
      return this.wasPressed("KeyE");
    },
    tokenPressed() {
      return this.wasPressed("KeyF");
    }
  };
})();
