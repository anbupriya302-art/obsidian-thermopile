window.OT = window.OT || {};

OT.Level5 = {
  name: "Thermopile Core",
  bgTop: "#1f0912",
  bgBottom: "#4a1216",
  spawn: { x: 40, y: 430 },
  portal: { x: 880, y: 90, w: 38, h: 52 },
  platforms: [
    { x: 0, y: 490, w: 160, h: 50 },
    { x: 210, y: 430, w: 110, h: 20, moving: true, rangeX: 120, speed: 145 },
    { x: 450, y: 370, w: 110, h: 20 },
    { x: 620, y: 300, w: 110, h: 20, moving: true, rangeX: 130, speed: 155 },
    { x: 420, y: 220, w: 120, h: 20 },
    { x: 620, y: 150, w: 110, h: 20, moving: true, rangeX: 100, speed: 150 },
    { x: 820, y: 150, w: 140, h: 22 }
  ],
  hazards: [
    { x: 480, y: 354, w: 48, h: 16 },
    { x: 455, y: 204, w: 48, h: 16 }
  ],
  crystals: [
    { x: 270, y: 390 },
    { x: 495, y: 330 },
    { x: 690, y: 260 },
    { x: 470, y: 180 },
    { x: 670, y: 110 },
    { x: 850, y: 115 }
  ]
};
