window.OT = window.OT || {};

OT.Level4 = {
  name: "Obsidian Spire",
  bgTop: "#0e0c18",
  bgBottom: "#241936",
  spawn: { x: 45, y: 430 },
  portal: { x: 460, y: 80, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 220, h: 50 },
    { x: 280, y: 430, w: 120, h: 20, moving: true, rangeX: 150, speed: 130 },
    { x: 580, y: 370, w: 140, h: 20 },
    { x: 760, y: 300, w: 140, h: 20 },
    { x: 560, y: 220, w: 120, h: 20, moving: true, rangeX: 140, speed: 140 },
    { x: 390, y: 140, w: 180, h: 22 }
  ],
  hazards: [
    { x: 625, y: 354, w: 48, h: 16 },
    { x: 805, y: 284, w: 48, h: 16 }
  ],
  crystals: [
    { x: 360, y: 390 },
    { x: 640, y: 330 },
    { x: 820, y: 260 },
    { x: 640, y: 180 },
    { x: 420, y: 105 }
  ]
};
