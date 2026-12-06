// Mouse input: hover tracking, click queue, and cursor states. The canvas is a
// fixed logical area scaled to the window, so client coordinates are mapped back
// through the canvas bounding rect.
import { CANVAS, DIALOGUE, INVENTORY } from './config.js';

export function createInput(canvas) {
  const state = {
    x: -1,
    y: -1,
    hoveredId: null,
    clicks: [],
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS.width,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    state.x = p.x;
    state.y = p.y;
  });
  canvas.addEventListener('mouseleave', () => {
    state.x = -1;
    state.y = -1;
    state.hoveredId = null;
  });
  canvas.addEventListener('click', (event) => {
    state.clicks.push(toLogical(event));
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function takeClicks() {
    const clicks = state.clicks;
    state.clicks = [];
    return clicks;
  }

  function regionOf(p) {
    if (p.y >= INVENTORY.y && p.y <= INVENTORY.y + INVENTORY.h) return 'inventory';
    if (p.y >= DIALOGUE.y && p.y <= DIALOGUE.y + DIALOGUE.h) return 'dialogue';
    return 'scene';
  }

  /** Point the cursor at a hotspot, the Play again button, or the default arrow. */
  function updateCursor(hoveredId, playAgainHovered) {
    canvas.style.cursor = hoveredId || playAgainHovered ? 'pointer' : 'default';
  }

  return { state, takeClicks, regionOf, updateCursor };
}
