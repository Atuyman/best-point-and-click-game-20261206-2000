// The world: hotspots, inventory items, and the puzzle state machine.
// Beginning: dark lamp, locked door. Middle: oil can, key, unlock, pour, wind.
// End: the lamp lights, dawn breaks, the ship appears.
import { BRAM, NARA, SCENE } from './config.js';
import { createDialogue, stageFor } from './dialogue.js';

export const ITEMS = {
  watch: { id: 'watch', name: 'Pocket Watch', desc: "Bram's old watch. It still ticks." },
  note: { id: 'note', name: 'Folded Note', desc: '\u201COil the lamp. Mind the crank.\u201D — B.' },
  oilcan: { id: 'oilcan', name: 'Brass Oil Can', desc: 'Heavy, and full. It smells of lamp oil.' },
  key: { id: 'key', name: 'Iron Key', desc: 'Cold iron, worn smooth by a keeper’s hand.' },
};

/**
 * Hotspots. `approachX` is where Nara walks to before acting; `r` is the click
 * radius. The lamp only becomes a hotspot once the lamp-room door stands open.
 */
export const HOTSPOTS = [
  { id: 'oilcan', label: 'Brass Oil Can', x: 168, y: 238, r: 36, approachX: 218 },
  { id: 'rug', label: 'Worn Rug', x: 528, y: 322, r: 42, approachX: 528 },
  { id: 'door', label: 'Lamp-room Door', x: 1108, y: 214, r: 46, approachX: 1024 },
  { id: 'crank', label: 'Clockwork Crank', x: 1000, y: 286, r: 32, approachX: 1024 },
  { id: 'lamp', label: 'The Lamp', x: 1124, y: 96, r: 38, approachX: 1024 },
];

export function createWorld() {
  const dialogue = createDialogue();
  const state = {
    flags: {
      hasOilCan: false,
      keyRevealed: false,
      hasKey: false,
      doorUnlocked: false,
      doorOpen: false,
      oilPoured: false,
      crankWound: false,
      lampLit: false,
    },
    inventory: ['watch', 'note'],
    selectedId: null,
    nara: { x: NARA.startX, targetX: NARA.startX, walking: false, phase: 0, facing: -1 },
    bram: { x: BRAM.x },
    pendingAction: null,
    ended: false,
    endSeconds: 0,
    playSeconds: 0,
  };

  function reset() {
    state.flags = {
      hasOilCan: false,
      keyRevealed: false,
      hasKey: false,
      doorUnlocked: false,
      doorOpen: false,
      oilPoured: false,
      crankWound: false,
      lampLit: false,
    };
    state.inventory = ['watch', 'note'];
    state.selectedId = null;
    state.nara = { x: NARA.startX, targetX: NARA.startX, walking: false, phase: 0, facing: -1 };
    state.pendingAction = null;
    state.ended = false;
    state.endSeconds = 0;
    state.playSeconds = 0;
    dialogue.setBramStage(0);
    dialogue.state.index = 0;
    dialogue.state.speaker = 'Old Bram';
    dialogue.state.line = 'The lamp is dark, Nara. The tide-ship comes at dawn — no light, no harbour.';
  }

  /** Hotspots the player can see and click right now. */
  function visibleHotspots() {
    return HOTSPOTS.filter((h) => h.id !== 'lamp' || state.flags.doorOpen);
  }

  /** Click a hotspot: Nara walks over, then the action runs on arrival. */
  function clickHotspot(id) {
    const hotspot = HOTSPOTS.find((h) => h.id === id);
    if (!hotspot) return false;
    if (id === 'lamp' && !state.flags.doorOpen) return false;
    state.nara.targetX = hotspot.approachX;
    state.pendingAction = id;
    return true;
  }

  /** Click bare ground: just walk there. */
  function walkTo(x) {
    state.nara.targetX = Math.max(60, Math.min(1240, x));
    state.pendingAction = null;
  }

  function finishLamp() {
    state.flags.crankWound = true;
    state.flags.lampLit = true;
    state.ended = true;
    state.endSeconds = state.playSeconds;
    dialogue.setBramStage(5);
  }

  function performAction(id) {
    const f = state.flags;
    if (id === 'oilcan') {
      if (!f.hasOilCan) {
        f.hasOilCan = true;
        state.inventory.push('oilcan');
        dialogue.setBramStage(stageFor(f));
        return 'pickup';
      }
      dialogue.naraSays('The workbench is tidy now. The oil can is already in my satchel.');
      return 'talk';
    }
    if (id === 'rug') {
      if (!f.keyRevealed) {
        f.keyRevealed = true;
        dialogue.naraSays('Something glints under the rug — an iron key!');
        return 'reveal';
      }
      if (!f.hasKey) {
        f.hasKey = true;
        state.inventory.push('key');
        dialogue.setBramStage(stageFor(f));
        return 'pickup';
      }
      dialogue.naraSays('Just an old rug now. Bram was right — keepers hide things in plain sight.');
      return 'talk';
    }
    if (id === 'door') {
      if (!f.hasKey) {
        dialogue.naraSays('Locked tight. The key must be somewhere in the cottage.');
        return 'talk';
      }
      if (!f.doorUnlocked) {
        f.doorUnlocked = true;
        dialogue.bramSays('That key still turns! In you go, Nara.');
        return 'unlock';
      }
      if (!f.doorOpen) {
        f.doorOpen = true;
        dialogue.setBramStage(stageFor(f));
        return 'open';
      }
      dialogue.naraSays('The lamp room stands open. The lamp is waiting.');
      return 'talk';
    }
    if (id === 'crank') {
      if (!f.doorOpen) {
        dialogue.naraSays('The crank is locked fast — its mechanism turns with the lamp-room door.');
        return 'talk';
      }
      if (!f.oilPoured) {
        dialogue.naraSays('The lamp is dry. I must pour the oil before I wind the crank.');
        return 'talk';
      }
      if (!f.crankWound) {
        finishLamp();
        return 'light';
      }
      return 'talk';
    }
    if (id === 'lamp') {
      if (!f.doorOpen) return 'talk';
      if (!f.oilPoured) {
        if (f.hasOilCan) {
          f.oilPoured = true;
          dialogue.setBramStage(stageFor(f));
          return 'pour';
        }
        dialogue.naraSays('The lamp is dry — I need the oil can from the workbench.');
        return 'talk';
      }
      dialogue.naraSays('The lamp is full and waiting. Now the crank.');
      return 'talk';
    }
    return 'talk';
  }

  /**
   * Use the selected inventory item on a hotspot (select-then-click play).
   * Returns an event name for the sound layer: 'pickup' | 'reveal' | 'unlock' |
   * 'open' | 'pour' | 'light' | 'talk' | 'wrong'.
   */
  function useSelectedOn(id) {
    const selected = state.selectedId;
    if (!selected) return clickHotspot(id) ? 'walk' : 'wrong';
    if (selected === 'oilcan' && id === 'lamp') {
      state.nara.targetX = HOTSPOTS.find((h) => h.id === 'lamp').approachX;
      state.pendingAction = 'lamp';
      return 'walk';
    }
    if (selected === 'key' && id === 'door') {
      state.nara.targetX = HOTSPOTS.find((h) => h.id === 'door').approachX;
      state.pendingAction = 'door';
      return 'walk';
    }
    if (selected === 'watch') {
      dialogue.naraSays('Nearly dawn. The tide-ship will be here soon — I must hurry.');
      state.selectedId = null;
      return 'talk';
    }
    if (selected === 'note') {
      dialogue.naraSays('“Oil the lamp. Mind the crank.” Bram’s handwriting, as always.');
      state.selectedId = null;
      return 'talk';
    }
    dialogue.naraSays(`The ${ITEMS[selected].name.toLowerCase()} doesn’t fit there.`);
    state.selectedId = null;
    return 'wrong';
  }

  function update(dt) {
    if (!state.ended) state.playSeconds += dt;
    const n = state.nara;
    const dx = n.targetX - n.x;
    if (Math.abs(dx) > 3) {
      n.walking = true;
      n.facing = dx > 0 ? 1 : -1;
      const step = NARA.speed * dt;
      n.x += Math.abs(dx) < step ? dx : Math.sign(dx) * step;
      n.phase += dt * 9;
    } else {
      n.walking = false;
      if (state.pendingAction) {
        const action = state.pendingAction;
        state.pendingAction = null;
        return performAction(action);
      }
    }
    return null;
  }

  return {
    state,
    dialogue,
    reset,
    visibleHotspots,
    clickHotspot,
    walkTo,
    useSelectedOn,
    performAction,
    update,
    groundY: SCENE.groundY,
  };
}
