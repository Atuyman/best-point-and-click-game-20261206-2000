// Boot and the one loop: input is read every frame, the world advances, and the
// renderer paints the scene, the dialogue bar and the inventory strip.
// ?shot=1..4 stages that screenshot scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, CANVAS } from './config.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawDialogueBar, drawEndBanner, drawInventory, drawScene } from './art.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;
const ctx = canvas.getContext('2d');

const world = createWorld();
const input = createInput(canvas);
const audio = createAudio();
// Exposed for debugging and for the screenshot/verification harness.
window.__game = world;

const PLAY_AGAIN = { x: 560, y: 216, w: 160, h: 38 };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

/** Inventory slot hit-test: slots start at x=108, 34px wide, 34px apart. */
function slotAt(p) {
  const inv = world.state.inventory;
  for (let i = 0; i < inv.length; i += 1) {
    const sx = 108 + i * 68;
    if (p.x >= sx && p.x <= sx + 34 && p.y >= 429 && p.y <= 474) return inv[i];
  }
  return null;
}

function playEventSound(event) {
  if (!event) return;
  if (event === 'pickup' || event === 'reveal') audio.pickup();
  else if (event === 'unlock' || event === 'open' || event === 'pour') audio.blip(520);
  else if (event === 'light') audio.chime();
  else if (event === 'talk' || event === 'wrong') audio.blip(330);
}

function firstGesture() {
  if (audio.ensure()) {
    audio.startAmbient();
    audio.startMelody();
  }
}

function handleClick(p) {
  firstGesture();
  const s = world.state;
  // Play again, once the story is over.
  if (s.ended && p.x >= PLAY_AGAIN.x && p.x <= PLAY_AGAIN.x + PLAY_AGAIN.w
      && p.y >= PLAY_AGAIN.y && p.y <= PLAY_AGAIN.y + PLAY_AGAIN.h) {
    world.reset();
    audio.blip(660);
    announce('A new night at Lowtide Light. The lamp is dark.');
    return;
  }
  const region = input.regionOf(p);
  if (region === 'inventory') {
    const id = slotAt(p);
    if (id) {
      s.selectedId = s.selectedId === id ? null : id;
      audio.blip(740);
    }
    return;
  }
  if (region === 'dialogue') {
    world.dialogue.advance();
    audio.blip(660);
    return;
  }
  // Scene: a hotspot, or bare ground to walk to.
  const hotspots = world.visibleHotspots();
  for (const hs of hotspots) {
    const dx = p.x - hs.x;
    const dy = p.y - hs.y;
    if (dx * dx + dy * dy <= hs.r * hs.r) {
      audio.blip(660);
      const event = world.useSelectedOn(hs.id);
      playEventSound(event === 'walk' ? null : event);
      announce(`${hs.label}. ${world.dialogue.state.line}`);
      return;
    }
  }
  world.walkTo(p.x);
}

function hoveredHotspot() {
  const { x, y } = input.state;
  if (x < 0 || y < 0 || y > 356) return null;
  for (const hs of world.visibleHotspots()) {
    const dx = x - hs.x;
    const dy = y - hs.y;
    if (dx * dx + dy * dy <= hs.r * hs.r) return hs.id;
  }
  return null;
}

function draw(t) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  const hovered = hoveredHotspot();
  drawScene(ctx, world, world.visibleHotspots(), hovered, t);
  drawDialogueBar(ctx, world.dialogue);
  drawInventory(ctx, world);
  drawEndBanner(ctx, world, t);
  const { x, y } = input.state;
  const playAgainHovered = world.state.ended
    && x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w
    && y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h;
  input.updateCursor(hovered, playAgainHovered);
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    draw(scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let best = readBest();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const t = now / 1000;
    for (const click of input.takeClicks()) handleClick(click);
    const event = world.update(dt);
    if (event === 'light') {
      if (best === 0 || world.state.endSeconds < best) {
        best = world.state.endSeconds;
        saveBest(best);
      }
      announce('The lamp is lit. Lowtide is safe tonight.');
    }
    playEventSound(event);
    draw(t);
  }

  announce('Lowtide Light. Click the glowing hotspots to help Nara light the lamp.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
