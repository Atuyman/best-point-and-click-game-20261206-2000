// Painted art: everything on screen is drawn in code — dusk sky, teal sea, the
// cottage, the lighthouse tower, the characters — no images, no external files.
import { CANVAS, DIALOGUE, INVENTORY, PALETTE, SCENE } from './config.js';
import { ITEMS } from './world.js';

/** Tiny deterministic pseudo-random generator, so the stars never move between runs. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(20261206);
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: rand() * CANVAS.width, y: rand() * 150, r: 0.6 + rand() * 1.4, tw: rand() * Math.PI * 2 });
  }
  return stars;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, dawn, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE.horizonY);
  if (dawn) {
    g.addColorStop(0, PALETTE.dawnTop);
    g.addColorStop(0.6, PALETTE.dawnMid);
    g.addColorStop(1, PALETTE.dawnHorizon);
  } else {
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyHorizon);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.width, SCENE.horizonY + 2);

  if (!dawn) {
    for (const s of STARS) {
      const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Low moon, pale over the sea.
    ctx.fillStyle = '#f2e7c8';
    ctx.beginPath();
    ctx.arc(1080, 66, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 231, 200, 0.25)';
    ctx.beginPath();
    ctx.arc(1080, 66, 38, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sun just clearing the horizon.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(300, 236, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.45)';
    ctx.beginPath();
    ctx.arc(300, 236, 52, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, dawn, t) {
  const g = ctx.createLinearGradient(0, SCENE.horizonY, 0, SCENE.groundY + 30);
  g.addColorStop(0, dawn ? '#e9a05e' : PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENE.horizonY, CANVAS.width, SCENE.groundY + 30 - SCENE.horizonY);

  ctx.strokeStyle = dawn ? 'rgba(255, 233, 176, 0.55)' : 'rgba(190, 230, 235, 0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = SCENE.horizonY + 12 + row * 18;
    for (let x = 20; x < CANVAS.width - 40; x += 90) {
      const wob = Math.sin(t * 1.2 + x * 0.02 + row * 2.1) * 4;
      ctx.beginPath();
      ctx.moveTo(x, y + wob);
      ctx.quadraticCurveTo(x + 18, y - 5 + wob, x + 36, y + wob);
      ctx.stroke();
    }
  }
  // Shimmering light path under the lamp / the rising sun.
  ctx.fillStyle = dawn ? 'rgba(255, 233, 176, 0.28)' : 'rgba(232, 163, 76, 0.20)';
  ctx.beginPath();
  ctx.moveTo(1120, SCENE.horizonY);
  ctx.lineTo(1180, SCENE.horizonY);
  ctx.lineTo(1260, SCENE.groundY + 26);
  ctx.lineTo(1040, SCENE.groundY + 26);
  ctx.closePath();
  ctx.fill();
}

function drawShip(ctx, t) {
  const bob = Math.sin(t * 0.9) * 2;
  const x = 300;
  const y = 258 + bob;
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(x - 46, y);
  ctx.lineTo(x + 46, y);
  ctx.lineTo(x + 34, y + 12);
  ctx.lineTo(x - 34, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 3, y - 34, 5, 34);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 32);
  ctx.lineTo(x + 30, y - 12);
  ctx.lineTo(x + 2, y - 12);
  ctx.closePath();
  ctx.fill();
}

function drawCliff(ctx) {
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, SCENE.groundY + 26);
  ctx.lineTo(0, 300);
  ctx.lineTo(90, 288);
  ctx.lineTo(210, 306);
  ctx.lineTo(330, 296);
  ctx.lineTo(470, 312);
  ctx.lineTo(620, 300);
  ctx.lineTo(780, 314);
  ctx.lineTo(940, 298);
  ctx.lineTo(1080, 310);
  ctx.lineTo(1280, 296);
  ctx.lineTo(1280, SCENE.groundY + 26);
  ctx.closePath();
  ctx.fill();
  // Painterly rock highlights.
  ctx.strokeStyle = PALETTE.cliffLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 306);
  ctx.lineTo(220, 298);
  ctx.moveTo(560, 312);
  ctx.lineTo(700, 302);
  ctx.moveTo(880, 306);
  ctx.lineTo(1000, 298);
  ctx.stroke();
  // Tufts of grass along the cliff edge.
  ctx.strokeStyle = '#4d7a52';
  ctx.lineWidth = 2;
  for (const gx of [60, 250, 430, 660, 840, 1180]) {
    ctx.beginPath();
    ctx.moveTo(gx, 308);
    ctx.lineTo(gx - 4, 296);
    ctx.moveTo(gx + 4, 308);
    ctx.lineTo(gx + 8, 295);
    ctx.stroke();
  }
}

function drawCottage(ctx, t) {
  const x = 380;
  const y = 232;
  // Walls.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x, y, 190, 98);
  // Stone texture strokes.
  ctx.strokeStyle = 'rgba(90, 70, 60, 0.35)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 22 + row * 22);
    ctx.lineTo(x + 184, y + 22 + row * 22);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 4);
  ctx.lineTo(x + 95, y - 46);
  ctx.lineTo(x + 206, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 4);
  ctx.lineTo(x + 95, y - 46);
  ctx.lineTo(x + 60, y + 4);
  ctx.closePath();
  ctx.fill();
  // Chimney + smoke curls.
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(x + 140, y - 52, 22, 40);
  ctx.strokeStyle = 'rgba(240, 235, 220, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 151, y - 56);
  ctx.quadraticCurveTo(x + 138 + Math.sin(t * 0.8) * 6, y - 76, x + 152, y - 92);
  ctx.stroke();
  // Warm windows.
  ctx.fillStyle = '#ffcf5e';
  ctx.fillRect(x + 24, y + 30, 30, 34);
  ctx.fillRect(x + 136, y + 30, 30, 34);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 24, y + 30, 30, 34);
  ctx.strokeRect(x + 136, y + 30, 30, 34);
  ctx.beginPath();
  ctx.moveTo(x + 39, y + 30);
  ctx.lineTo(x + 39, y + 64);
  ctx.moveTo(x + 151, y + 30);
  ctx.lineTo(x + 151, y + 64);
  ctx.stroke();
  // Door of the cottage.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + 82, y + 34, 34, 64);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(x + 108, y + 66, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawTower(ctx, flags, t) {
  const x = 1064;
  const top = 34;
  const base = SCENE.groundY + 26;
  // Tapered tower body.
  ctx.fillStyle = PALETTE.towerStone;
  ctx.beginPath();
  ctx.moveTo(x + 18, base);
  ctx.lineTo(x + 34, top + 52);
  ctx.lineTo(x + 92, top + 52);
  ctx.lineTo(x + 108, base);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(x + 26, top + 96, 74, 18);
  ctx.fillRect(x + 21, top + 168, 84, 18);
  // Gallery railing under the lamp room.
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x + 22, top + 40, 82, 8);
  // Lamp room: glass panes.
  const lit = flags.lampLit;
  ctx.fillStyle = lit ? PALETTE.lampGlow : PALETTE.lampGlassDark;
  ctx.fillRect(x + 30, top + 6, 66, 36);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 30, top + 6, 66, 36);
  ctx.beginPath();
  ctx.moveTo(x + 52, top + 6);
  ctx.lineTo(x + 52, top + 42);
  ctx.moveTo(x + 74, top + 6);
  ctx.lineTo(x + 74, top + 42);
  ctx.stroke();
  // Lamp-room roof cap.
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(x + 24, top + 6);
  ctx.lineTo(x + 63, top - 14);
  ctx.lineTo(x + 102, top + 6);
  ctx.closePath();
  ctx.fill();

  if (lit) {
    // Warm halo around the lamp.
    const halo = ctx.createRadialGradient(x + 63, top + 24, 8, x + 63, top + 24, 120);
    halo.addColorStop(0, 'rgba(255, 207, 94, 0.55)');
    halo.addColorStop(1, 'rgba(255, 207, 94, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x + 63, top + 24, 120, 0, Math.PI * 2);
    ctx.fill();
    // Sweeping beam, turning slowly out to sea.
    const angle = -0.35 + Math.sin(t * 0.45) * 0.55;
    ctx.save();
    ctx.translate(x + 63, top + 24);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 207, 94, 0.5)');
    beam.addColorStop(1, 'rgba(255, 207, 94, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -70);
    ctx.lineTo(-560, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawWorkbench(ctx, flags) {
  const x = 96;
  const y = 262;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, 150, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y + 12, 10, 56);
  ctx.fillRect(x + 132, y + 12, 10, 56);
  // Tools: a hammer and a coiled rope.
  ctx.strokeStyle = '#3a2f2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 96, y - 2);
  ctx.lineTo(x + 118, y - 2);
  ctx.stroke();
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(x + 112, y - 10, 12, 8);
  ctx.strokeStyle = '#c9b18c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 118, y - 4, 9, 0, Math.PI * 2);
  ctx.stroke();
  // The brass oil can, while it is still here.
  if (!flags.hasOilCan) {
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.moveTo(x + 34, y - 4);
    ctx.lineTo(x + 34, y - 30);
    ctx.lineTo(x + 62, y - 30);
    ctx.lineTo(x + 62, y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b95a';
    ctx.fillRect(x + 30, y - 34, 36, 6);
    ctx.strokeStyle = '#8a6a20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 62, y - 28);
    ctx.quadraticCurveTo(x + 84, y - 26, x + 80, y - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 34, y - 26);
    ctx.quadraticCurveTo(x + 20, y - 24, x + 22, y - 10);
    ctx.stroke();
  }
}

function drawRug(ctx, flags, t) {
  const x = 468;
  const y = 316;
  ctx.fillStyle = PALETTE.rugRed;
  ctx.beginPath();
  ctx.ellipse(x + 60, y + 8, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + 60, y + 8, 48, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 60, y + 8, 30, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  // A corner lifted, and the key glinting beneath it, once found.
  if (flags.keyRevealed && !flags.hasKey) {
    const glint = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255, 240, 180, ${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(x + 96, y + 2, 5 + glint * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c0c8d0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 96, y + 4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 100, y + 8);
    ctx.lineTo(x + 108, y + 12);
    ctx.stroke();
  }
}

function drawDoor(ctx, flags) {
  const x = 1076;
  const y = 196;
  const open = flags.doorOpen;
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(x, y + 118);
  ctx.lineTo(x, y + 26);
  ctx.quadraticCurveTo(x + 26, y - 6, x + 52, y + 26);
  ctx.lineTo(x + 52, y + 118);
  ctx.closePath();
  ctx.fill();
  if (open) {
    // Warm light spills out of the open lamp room.
    ctx.fillStyle = 'rgba(255, 207, 94, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 114);
    ctx.lineTo(x + 5, y + 28);
    ctx.quadraticCurveTo(x + 26, y + 2, x + 47, y + 28);
    ctx.lineTo(x + 47, y + 114);
    ctx.closePath();
    ctx.fill();
    // The door leaf, swung outward.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(x + 47, y + 114);
    ctx.lineTo(x + 47, y + 28);
    ctx.lineTo(x + 66, y + 40);
    ctx.lineTo(x + 66, y + 114);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.wood;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 114);
    ctx.lineTo(x + 5, y + 28);
    ctx.quadraticCurveTo(x + 26, y + 2, x + 47, y + 28);
    ctx.lineTo(x + 47, y + 114);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 8);
    ctx.lineTo(x + 26, y + 114);
    ctx.stroke();
    // Brass handle + keyhole.
    ctx.fillStyle = '#e8b95a';
    ctx.beginPath();
    ctx.arc(x + 40, y + 72, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(x + 22, y + 70, 4, 8);
  }
}

function drawCrank(ctx, flags) {
  // A brass winding pedestal standing on the cliff by the tower base.
  const x = 1000;
  const y = 282;
  ctx.fillStyle = '#4e3421';
  ctx.fillRect(x - 18, y + 16, 36, 18);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 6, y - 2, 12, 20);
  ctx.strokeStyle = '#8a6a20';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 20, y);
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  // A small brass plate on the pedestal.
  ctx.fillStyle = 'rgba(201, 151, 63, 0.85)';
  ctx.fillRect(x - 14, y + 22, 28, 8);
}

/** Nara, the young keeper's apprentice: yellow raincoat, red scarf, dark hair. */
function drawNara(ctx, nara, t) {
  const x = nara.x;
  const ground = SCENE.groundY;
  const bob = nara.walking ? Math.abs(Math.sin(nara.phase)) * 3 : Math.sin(t * 1.5) * 1;
  const y = ground - bob;
  const swing = nara.walking ? Math.sin(nara.phase) * 7 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(nara.facing, 1);
  // Legs (dark boots + trousers).
  ctx.strokeStyle = '#2b3542';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Raincoat: a bright yellow bell shape.
  ctx.fillStyle = PALETTE.naraCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.quadraticCurveTo(-18, -72, 0, -74);
  ctx.quadraticCurveTo(18, -72, 14, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(-14, -34, 28, 4);
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.naraScarf;
  ctx.fillRect(-12, -66, 24, 7);
  ctx.beginPath();
  ctx.moveTo(-10, -60);
  ctx.quadraticCurveTo(-24 - Math.sin(t * 3) * 3, -52, -20, -44);
  ctx.lineTo(-12, -48);
  ctx.closePath();
  ctx.fill();
  // Head + hood.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(2, -80, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.naraCoat;
  ctx.beginPath();
  ctx.arc(0, -82, 13, Math.PI * 0.85, Math.PI * 2.05);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(6, -81, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Old Bram, the retired keeper: blue coat, grey beard, cap, leaning on his cane. */
function drawBram(ctx, x, t) {
  const ground = SCENE.groundY;
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, ground);
  // Cane.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -58);
  ctx.lineTo(20, 0);
  ctx.stroke();
  // Long blue coat.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-20, -64, 0, -66);
  ctx.quadraticCurveTo(20, -64, 16, -6);
  ctx.closePath();
  ctx.fill();
  // Grey beard.
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(-9, -76);
  ctx.lineTo(9, -76);
  ctx.lineTo(0, -56);
  ctx.closePath();
  ctx.fill();
  // Face + cap.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -80, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b4a63';
  ctx.beginPath();
  ctx.arc(0, -84, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -86, 24, 4);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(-4, -81, 1.5, 0, Math.PI * 2);
  ctx.arc(4, -81, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspot(ctx, hs, hovered, t, dimmed) {
  const pulse = 0.6 + 0.4 * Math.sin(t * 3 + hs.x * 0.01);
  ctx.save();
  ctx.globalAlpha = dimmed ? 0.45 : 0.75 + pulse * 0.25;
  ctx.strokeStyle = PALETTE.hotspotRing;
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.arc(hs.x, hs.y, hs.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Small glowing dot at the centre.
  ctx.fillStyle = PALETTE.hotspotGlow;
  ctx.beginPath();
  ctx.arc(hs.x, hs.y, hovered ? 6 : 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Always-on label so the hotspot reads as usable at a glance.
  ctx.font = '600 13px "Trebuchet MS", "Segoe UI", sans-serif';
  const w = ctx.measureText(hs.label).width + 16;
  ctx.fillStyle = hovered ? 'rgba(28, 39, 51, 0.95)' : 'rgba(28, 39, 51, 0.78)';
  roundRect(ctx, hs.x - w / 2, hs.y - hs.r - 26, w, 20, 10);
  ctx.fill();
  ctx.fillStyle = hovered ? PALETTE.hotspotGlow : PALETTE.panelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hs.label, hs.x, hs.y - hs.r - 15);
}

function drawItemIcon(ctx, id, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'watch') {
    ctx.fillStyle = '#e8b95a';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size * 0.2);
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.16, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -size * 0.42, 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'note') {
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, -size * 0.36);
    ctx.lineTo(size * 0.3, -size * 0.36);
    ctx.lineTo(size * 0.3, size * 0.3);
    ctx.lineTo(-size * 0.1, size * 0.36);
    ctx.lineTo(-size * 0.3, size * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#33506b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.18, -size * 0.14);
    ctx.lineTo(size * 0.18, -size * 0.14);
    ctx.moveTo(-size * 0.18, 0);
    ctx.lineTo(size * 0.18, 0);
    ctx.moveTo(-size * 0.18, size * 0.14);
    ctx.lineTo(size * 0.05, size * 0.14);
    ctx.stroke();
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(-size * 0.28, -size * 0.2, size * 0.56, size * 0.52);
    ctx.fillStyle = '#e8b95a';
    ctx.fillRect(-size * 0.32, -size * 0.32, size * 0.64, size * 0.14);
    ctx.strokeStyle = '#8a6a20';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(size * 0.28, -size * 0.14);
    ctx.quadraticCurveTo(size * 0.48, -size * 0.1, size * 0.42, size * 0.08);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#c0c8d0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-size * 0.14, -size * 0.08, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.02, 0);
    ctx.lineTo(size * 0.36, size * 0.3);
    ctx.moveTo(size * 0.24, size * 0.2);
    ctx.lineTo(size * 0.3, size * 0.1);
    ctx.moveTo(size * 0.3, size * 0.26);
    ctx.lineTo(size * 0.36, size * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScene(ctx, world, hotspots, hoveredId, t) {
  const { flags, nara, bram } = world.state;
  const dawn = flags.lampLit;
  drawSky(ctx, dawn, t);
  drawSea(ctx, dawn, t);
  if (flags.lampLit) drawShip(ctx, t);
  drawCliff(ctx);
  drawCottage(ctx, t);
  drawTower(ctx, flags, t);
  drawWorkbench(ctx, flags);
  drawRug(ctx, flags, t);
  drawDoor(ctx, flags);
  drawCrank(ctx, flags);
  drawBram(ctx, bram.x, t);
  drawNara(ctx, nara, t);
  // Hotspots on top, so they always read as usable.
  for (const hs of hotspots) {
    const dimmed = (hs.id === 'oilcan' && flags.hasOilCan) || (hs.id === 'rug' && flags.hasKey);
    drawHotspot(ctx, hs, hoveredId === hs.id, t, dimmed);
  }
}

export function drawDialogueBar(ctx, dialogue) {
  const d = DIALOGUE;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, d.x, d.y, d.w, d.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, d.x, d.y, d.w, d.h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.speaker;
  ctx.fillText(dialogue.state.speaker, d.x + 18, d.y + 22);
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.panelText;
  ctx.fillText(dialogue.state.line, d.x + 18, d.y + 44);
  ctx.font = '12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', d.x + d.w - 14, d.y + 22);
}

export function drawInventory(ctx, world) {
  const inv = INVENTORY;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 10);
  ctx.stroke();
  ctx.font = '700 12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', inv.x + 14, inv.y + inv.h / 2);

  const slotSize = 34;
  const gap = 34;
  const startX = inv.x + 92;
  world.state.inventory.forEach((id, i) => {
    const sx = startX + i * (slotSize + gap);
    const sy = inv.y + (inv.h - slotSize) / 2;
    const selected = world.state.selectedId === id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.28)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, sx, sy, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.selected : 'rgba(157, 180, 189, 0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, sx, sy, slotSize, slotSize, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + slotSize / 2, sy + slotSize / 2 - 1, slotSize);
    ctx.font = '9px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillStyle = selected ? PALETTE.selected : PALETTE.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(ITEMS[id].name, sx + slotSize / 2, sy + slotSize + 8);
    ctx.textBaseline = 'middle';
  });

  ctx.font = '12px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const hint = world.state.selectedId
    ? `Holding: ${ITEMS[world.state.selectedId].name} — click a hotspot to use it`
    : 'Click an item to hold it, then click a hotspot';
  ctx.fillText(hint, inv.x + inv.w - 14, inv.y + inv.h / 2);
}

export function drawEndBanner(ctx, world, t) {
  const { flags } = world.state;
  if (!flags.lampLit) return;
  const pulse = 0.85 + 0.15 * Math.sin(t * 2);
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#1c2733';
  roundRect(ctx, 340, 96, 600, 108, 14);
  ctx.fill();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = PALETTE.lampGlow;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 96, 600, 108, 14);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = '700 34px Georgia, "Times New Roman", serif';
  ctx.fillText('The End', 640, 140);
  ctx.fillStyle = PALETTE.panelText;
  ctx.font = '19px Georgia, "Times New Roman", serif';
  ctx.fillText('Lowtide is safe tonight — the tide-ship found its way home.', 640, 172);
  ctx.font = '13px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.muted;
  const mins = Math.floor(world.state.endSeconds / 60);
  const secs = Math.floor(world.state.endSeconds % 60);
  ctx.fillText(`The lamp burned in ${mins}:${String(secs).padStart(2, '0')}  •  click “Play again” to light it once more`, 640, 194);
  ctx.restore();
  // Play again button (drawn on the canvas; main.js hit-tests it).
  ctx.fillStyle = PALETTE.lampGlow;
  roundRect(ctx, 560, 216, 160, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.font = '700 16px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▶  Play again', 640, 236);
  ctx.textBaseline = 'alphabetic';
}

export { drawItemIcon };
