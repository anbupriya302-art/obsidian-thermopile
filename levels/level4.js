window.OT = window.OT || {};

OT.Level4 = {
  name: "Inferno Split Quarry",
  bgTop: "#140812",
  bgBottom: "#3a1019",
  windStrength: 145,
  timeLimit: 80,
  spawn: { x: 40, y: 310 },
  portal: { x: 890, y: 245, w: 38, h: 52 },
  platforms: [
    // Starting hub
    { x: 0, y: 360, w: 140, h: 32, type: "rocky" },

    // Upper lane
    { x: 180, y: 260, w: 190, h: 20, type: "obsidian" },
    { x: 410, y: 210, w: 120, h: 20, type: "unstable", collapseDelay: 0.45 },
    { x: 570, y: 200, w: 180, h: 20, type: "obsidian" },

    // Lower lane
    { x: 180, y: 450, w: 190, h: 24, type: "rocky" },
    { x: 410, y: 430, w: 120, h: 20, type: "lava", dangerous: true },
    { x: 570, y: 410, w: 180, h: 22, type: "moving", moving: true, rangeX: 60, speed: 120 },

    // Converging exit ledge
    { x: 790, y: 305, w: 170, h: 30, type: "obsidian" }
  ],
  hazards: [
    { x: 255, y: 244, w: 32, h: 16 },
    { x: 255, y: 434, w: 32, h: 16 }
  ],
  crystals: [
    { x: 320, y: 220 },
    { x: 640, y: 160 },
    { x: 320, y: 410 },
    { x: 660, y: 370 }
  ],
  embers: [
    { x: 210, y: 225, energy: 35, maxTime: 11 },
    { x: 210, y: 415, energy: 35, maxTime: 11 }
  ],
  tokens: [
    { x: 610, y: 175 },
    { x: 610, y: 385 }
  ],
  thermopiles: [
    { x: 310, y: 216 },
    { x: 310, y: 406 }
  ],
  doors: [
    { x: 710, y: 124, required: 1 },
    { x: 825, y: 229, required: 1 }
  ]
};
