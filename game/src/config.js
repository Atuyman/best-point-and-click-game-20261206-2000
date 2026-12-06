// Lowtide Light — every tuning number, colour and layout constant in one place.
// The playfield is a fixed 1280x480 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const CANVAS = { width: 1280, height: 480 };

/** The painted scene occupies the top of the canvas; the ground line the characters walk on. */
export const SCENE = { height: 356, groundY: 330, horizonY: 252 };

/** Dialogue bar (speaker + line) and inventory strip, both drawn on the canvas. */
export const DIALOGUE = { x: 16, y: 360, w: 1248, h: 56 };
export const INVENTORY = { x: 16, y: 418, w: 1248, h: 56 };

export const NARA = { speed: 170, height: 92, startX: 640 };
export const BRAM = { x: 330, height: 98 };

export const PALETTE = {
  // Dusk sky and sea.
  skyTop: '#16303f',
  skyMid: '#2a5566',
  skyHorizon: '#e8a34c',
  seaDeep: '#1d4b5c',
  seaLight: '#3f8a96',
  // Dawn sky (after the lamp lights).
  dawnTop: '#f7c873',
  dawnMid: '#f2a35e',
  dawnHorizon: '#ffe9b0',
  // Painted world.
  cliff: '#3a2f2b',
  cliffLight: '#5a463c',
  cottageWall: '#c9b18c',
  cottageRoof: '#7a4a3a',
  towerStone: '#ddd3bd',
  towerBand: '#a34a3c',
  lampGlassDark: '#22303a',
  lampGlow: '#ffcf5e',
  beam: 'rgba(255, 205, 94, 0.30)',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  rugRed: '#8e3b32',
  rugGold: '#d9a441',
  // Characters.
  naraCoat: '#f2c230',
  naraScarf: '#c0392b',
  bramCoat: '#33506b',
  bramBeard: '#d8d2c4',
  // UI.
  panel: '#1c2733',
  panelEdge: '#4a6a7a',
  panelText: '#f4ead2',
  speaker: '#ffcf5e',
  muted: '#9db4bd',
  hotspotGlow: '#ffd76a',
  hotspotRing: 'rgba(255, 215, 106, 0.9)',
  selected: '#ffd76a',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'lowtide-light.best-seconds';
