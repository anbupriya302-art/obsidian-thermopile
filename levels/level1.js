window.OT = window.OT || {};

OT.Level1 = {
  name: "The First Ember",
  bgTop: "#161024",
  bgBottom: "#2f192b",
  disableWind: true,
  timeLimit: 120,
  spawn: { x: 50, y: 430 },
  portal: { x: 860, y: 330, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 460, h: 50, type: "rocky" },
    { x: 500, y: 440, w: 180, h: 24, type: "obsidian" },
    { x: 700, y: 390, w: 260, h: 150, type: "obsidian" }
  ],
  hazards: [],
  crystals: [
    { x: 220, y: 455 },
    { x: 575, y: 405 }
  ],
  embers: [
    { x: 160, y: 455, energy: 25, maxTime: 30 },
    { x: 280, y: 455, energy: 25, maxTime: 30 }
  ],
  thermopiles: [
    { x: 360, y: 446 }
  ],
  doors: [
    { x: 750, y: 314, required: 1 }
  ]
};
