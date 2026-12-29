window.OT = window.OT || {};

OT.Level2 = {
  name: "Glasswind Crossing",
  bgTop: "#110d1c",
  bgBottom: "#301725",
  windStrength: 95,
  timeLimit: 95,
  spawn: { x: 40, y: 430 },
  portal: { x: 880, y: 150, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 220, h: 50, type: "rocky" },
    { x: 260, y: 440, w: 130, h: 22, type: "unstable" },
    { x: 430, y: 390, w: 170, h: 22, type: "obsidian" },
    { x: 240, y: 310, w: 140, h: 22, type: "unstable" },
    { x: 450, y: 240, w: 130, h: 22, moving: true, rangeX: 120, speed: 105 },
    { x: 710, y: 210, w: 250, h: 24, type: "obsidian" }
  ],
  hazards: [
    { x: 520, y: 374, w: 32, h: 16 }
  ],
  crystals: [
    { x: 320, y: 400 },
    { x: 580, y: 350 },
    { x: 300, y: 270 }
  ],
  embers: [
    { x: 130, y: 455, energy: 25, maxTime: 18 },
    { x: 460, y: 355, energy: 30, maxTime: 15 },
    { x: 280, y: 275, energy: 35, maxTime: 14 }
  ],
  tokens: [
    { x: 490, y: 365 }
  ],
  thermopiles: [
    { x: 160, y: 446 },
    { x: 330, y: 266 }
  ],
  doors: [
    { x: 800, y: 134, required: 2 }
  ]
};
