window.OT = window.OT || {};

OT.Level3 = {
  name: "Shattered Thermopile",
  bgTop: "#1a0b16",
  bgBottom: "#3d161b",
  windStrength: 120,
  timeLimit: 85,
  spawn: { x: 40, y: 430 },
  portal: { x: 890, y: 110, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 180, h: 50, type: "rocky" },
    { x: 220, y: 430, w: 120, h: 20, type: "unstable", collapseDelay: 0.45 },
    { x: 380, y: 370, w: 130, h: 20, type: "obsidian" },
    { x: 190, y: 290, w: 140, h: 20, type: "unstable", collapseDelay: 0.5 },
    { x: 390, y: 230, w: 120, h: 20, moving: true, rangeX: 110, speed: 125 },
    { x: 560, y: 240, w: 100, h: 20, type: "lava", dangerous: true },
    { x: 690, y: 170, w: 270, h: 22, type: "obsidian" }
  ],
  hazards: [
    { x: 430, y: 354, w: 32, h: 16 }
  ],
  crystals: [
    { x: 270, y: 390 },
    { x: 455, y: 330 },
    { x: 240, y: 250 },
    { x: 740, y: 135 }
  ],
  embers: [
    { x: 120, y: 455, energy: 30, maxTime: 16 },
    { x: 410, y: 335, energy: 35, maxTime: 13 },
    { x: 210, y: 255, energy: 35, maxTime: 12 }
  ],
  thermopiles: [
    { x: 140, y: 446 },
    { x: 300, y: 246 }
  ],
  doors: [
    { x: 480, y: 294, required: 1 },
    { x: 820, y: 94, required: 1 }
  ]
};
