window.OT = window.OT || {};

OT.Level1 = {
  name: "Ashfall Outskirts",
  bgTop: "#140e1f",
  bgBottom: "#2b1629",
  spawn: { x: 50, y: 420 },
  portal: { x: 880, y: 170, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 320, h: 50 },
    { x: 370, y: 450, w: 180, h: 24 },
    { x: 600, y: 390, w: 180, h: 24 },
    { x: 420, y: 310, w: 150, h: 24 },
    { x: 640, y: 230, w: 320, h: 24 }
  ],
  hazards: [
    { x: 430, y: 434, w: 48, h: 16 }
  ],
  crystals: [
    { x: 250, y: 455 },
    { x: 680, y: 355 },
    { x: 485, y: 275 }
  ],
  thermopiles: [
    { x: 140, y: 446 }
  ],
  doors: [
    { x: 780, y: 154 }
  ],
  embers: [
    { x: 200, y: 455, energy: 25, maxTime: 16 },
    { x: 510, y: 415, energy: 30, maxTime: 14 },
    { x: 640, y: 355, energy: 35, maxTime: 12 }
  ]
};
