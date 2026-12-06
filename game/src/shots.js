// Deterministic screenshot states behind ?shot=1..4. Each one sets the exact game
// state directly (no simulated play, no randomness), so the same shot always
// renders the same frame: the scene, the hotspots, a dialogue line and the
// inventory strip are visible in every shot.
import { stageFor } from './dialogue.js';

/**
 * Set `world` to the named shot and return the fixed clock value the renderer
 * should paint with (a fixed time keeps the hotspot pulse identical every run).
 */
export function stageShot(name, world) {
  world.reset();
  const f = world.state.flags;
  const nara = world.state.nara;

  if (name === '2') {
    // After picking up the oil can and the key: four items, Bram remembers.
    f.hasOilCan = true;
    f.keyRevealed = true;
    f.hasKey = true;
    world.state.inventory = ['watch', 'note', 'oilcan', 'key'];
    nara.x = 300;
    nara.targetX = 300;
    nara.facing = 1;
    world.dialogue.setBramStage(stageFor(f));
  } else if (name === '3') {
    // Lamp-room door open, Nara at the lamp, pouring the oil.
    f.hasOilCan = true;
    f.keyRevealed = true;
    f.hasKey = true;
    f.doorUnlocked = true;
    f.doorOpen = true;
    f.oilPoured = true;
    world.state.inventory = ['watch', 'note', 'oilcan', 'key'];
    world.state.selectedId = 'oilcan';
    nara.x = 1024;
    nara.targetX = 1024;
    nara.facing = 1;
    world.dialogue.setBramStage(stageFor(f));
  } else if (name === '4') {
    // The ending: lamp lit, dawn breaking, beam sweeping, the ship on the horizon.
    f.hasOilCan = true;
    f.keyRevealed = true;
    f.hasKey = true;
    f.doorUnlocked = true;
    f.doorOpen = true;
    f.oilPoured = true;
    f.crankWound = true;
    f.lampLit = true;
    world.state.ended = true;
    world.state.endSeconds = 187;
    world.state.inventory = ['watch', 'note', 'oilcan', 'key'];
    nara.x = 1024;
    nara.targetX = 1024;
    nara.facing = 1;
    world.dialogue.setBramStage(stageFor(f));
  } else {
    // Shot 1 (and anything else): the opening. Watch + note, Bram's first line.
    nara.x = 640;
    nara.targetX = 640;
    nara.facing = -1;
    world.dialogue.setBramStage(0);
  }
  return { time: 1.0 };
}
