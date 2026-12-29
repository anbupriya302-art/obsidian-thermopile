window.OT = window.OT || {};

OT.Level2 = {
  name: "Basalt Chasm",
  bgTop: "#110d1c",
  bgBottom: "#301725",
  spawn: { x: 40, y: 430 },
  portal: { x: 880, y: 150, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 200, h: 50, type: "rocky" },
    { x: 250, y: 440, w: 130, h: 22, moving: true, rangeX: 110, speed: 90 },
    { x: 520, y: 380, w: 160, h: 22, type: "rocky" },
    { x: 320, y: 300, w: 140, h: 22, type: "unstable" },
    { x: 540, y: 220, w: 130, h: 22, moving: true, rangeX: 120, speed: 110 },
    { x: 810, y: 210, w: 150, h: 24, type: "obsidian" }
  ],
  hazards: [
    { x: 570, y: 364, w: 48, h: 16 },
    { x: 370, y: 284, w: 32, h: 16 }
  ],
  crystals: [
    { x: 310, y: 400 },
    { x: 600, y: 340 },
    { x: 380, y: 260 },
    { x: 640, y: 180 }
  ],
  embers: [
    { x: 140, y: 455, energy: 25, maxTime: 15 },
    { x: 540, y: 345, energy: 30, maxTime: 12 }
  ]
};
