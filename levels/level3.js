window.OT = window.OT || {};

OT.Level3 = {
  name: "Magma Conduits",
  bgTop: "#1a0b16",
  bgBottom: "#3d161b",
  spawn: { x: 40, y: 430 },
  portal: { x: 885, y: 110, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 180, h: 50, type: "rocky" },
    { x: 230, y: 430, w: 120, h: 20, type: "obsidian" },
    { x: 410, y: 370, w: 120, h: 20, type: "unstable" },
    { x: 220, y: 290, w: 130, h: 20, moving: true, rangeX: 130, speed: 120 },
    { x: 520, y: 240, w: 140, h: 20, type: "lava", dangerous: true },
    { x: 720, y: 170, w: 240, h: 22, type: "obsidian" }
  ],
  hazards: [
    { x: 265, y: 414, w: 48, h: 16 },
    { x: 445, y: 354, w: 48, h: 16 },
    { x: 565, y: 224, w: 48, h: 16 }
  ],
  crystals: [
    { x: 280, y: 390 },
    { x: 460, y: 330 },
    { x: 320, y: 250 },
    { x: 580, y: 200 },
    { x: 770, y: 135 }
  ],
  embers: [
    { x: 130, y: 455, energy: 25, maxTime: 14 },
    { x: 425, y: 335, energy: 35, maxTime: 11 }
  ]
};
