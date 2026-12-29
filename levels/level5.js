window.OT = window.OT || {};

OT.Level5 = {
  name: "Heart of Obsidian",
  bgTop: "#1a050b",
  bgBottom: "#591114",
  windStrength: 170,
  timeLimit: 75,
  spawn: { x: 40, y: 430 },
  portal: { x: 890, y: 90, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 180, h: 50, type: "rocky" },
    { x: 220, y: 430, w: 110, h: 20, type: "unstable", collapseDelay: 0.4 },
    { x: 370, y: 370, w: 150, h: 20, type: "obsidian" },
    { x: 560, y: 320, w: 110, h: 20, type: "moving", moving: true, rangeX: 100, speed: 155 },
    { x: 340, y: 240, w: 150, h: 20, type: "obsidian" },
    { x: 160, y: 200, w: 130, h: 20, type: "unstable", collapseDelay: 0.4 },
    { x: 530, y: 180, w: 110, h: 20, type: "lava", dangerous: true },
    { x: 680, y: 150, w: 280, h: 24, type: "obsidian" }
  ],
  hazards: [
    { x: 420, y: 354, w: 32, h: 16 },
    { x: 390, y: 224, w: 32, h: 16 }
  ],
  crystals: [
    { x: 265, y: 390 },
    { x: 480, y: 330 },
    { x: 215, y: 160 },
    { x: 445, y: 200 },
    { x: 740, y: 115 }
  ],
  embers: [
    { x: 115, y: 455, energy: 40, maxTime: 10 },
    { x: 385, y: 335, energy: 40, maxTime: 9 },
    { x: 190, y: 165, energy: 45, maxTime: 9 }
  ],
  tokens: [
    { x: 460, y: 345 }
  ],
  thermopiles: [
    { x: 140, y: 446 },
    { x: 465, y: 326 },
    { x: 355, y: 196 }
  ],
  doors: [
    { x: 700, y: 74, required: 1 },
    { x: 825, y: 74, required: 2 }
  ]
};
