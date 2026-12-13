// THE LIGHTKEEPER'S LAST NIGHT — config.js
// Every tuning number, colour and hotspot in one place. The playfield is a fixed
// 1280x720 logical area: the painted background fills the top 560 px, and the
// bottom 160 px hold the HUD row, the dialogue line and the inventory strip.
// No rule below depends on the window size; the renderer scales the field.

export const FIELD = { width: 1280, height: 720, sceneH: 560, panelY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The ship arrives in 47 game-minutes; one game-minute passes every 2.5 real seconds. */
export const SHIP_MINUTES = 47;
export const MINUTE_SECONDS = 2.5;

/** How fast the keeper walks to a clicked hotspot, in logical pixels per second. */
export const WALK_SPEED = 300;

/** Oil flasks the drum holds, and storm-light threads the window can bottle. */
export const OIL_MAX = 3;
export const LIGHT_MAX = 3;

/** Lightning: a flash every 5–9 seconds, lasting a little over a second, so the
 * flint can be dried without pixel-perfect timing. */
export const FLASH_EVERY_MIN = 5;
export const FLASH_EVERY_MAX = 9;
export const FLASH_LENGTH = 1.2;

/** Bearings the logbook teaches: the reef that kills, the gap that saves. */
export const BEARING_REEF = '031';
export const BEARING_GAP = '047';

export const PALETTE = {
  backdrop: '#0a0e16',
  panel: '#171310',
  panelEdge: '#6b5636',
  parchment: '#e8dcc0',
  text: '#f2e9d0',
  muted: '#b8ab8d',
  amber: '#f2b544',
  amberDim: '#a67c2e',
  lantern: '#ffcf6e',
  danger: '#e5534b',
  sea: '#2e4a5e',
  keeper: '#141a26',
  rimWarm: '#ffcf6e',
  rimCold: '#7fb2d9',
  beam: 'rgba(255, 214, 120, 0.55)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", Verdana, sans-serif';

/** Where the keeper's record is kept between visits (this browser only). */
export const BEST_KEY = 'lightkeeper.best';

/**
 * The five hotspots, in the order the input checks them (smallest / frontmost first).
 * Rects are in scene coordinates (1280x560); the keeper is the sixth, talking target.
 * The storm lantern on the right wall belongs to the window: the lightning that dries
 * the flint is caught there, so the count of hotspots stays honest at five.
 */
export const HOTSPOTS = [
  { id: 'keeper', label: 'OLD MAREN', hint: 'Talk', x: 185, y: 250, w: 120, h: 310, npc: true },
  { id: 'drum', label: 'OIL DRUM', hint: 'Locked', x: 4, y: 468, w: 190, h: 92 },
  { id: 'lamp', label: 'THE GREAT LAMP', hint: 'Dark', x: 180, y: 8, w: 500, h: 492 },
  { id: 'logbook', label: 'LOGBOOK', hint: 'Read', x: 860, y: 425, w: 250, h: 95 },
  { id: 'telescope', label: 'TELESCOPE', hint: 'Look', x: 760, y: 290, w: 210, h: 165 },
  { id: 'window', label: 'STORM WINDOW', hint: 'Lightning', x: 880, y: 40, w: 320, h: 420 },
];

/** The keeper's home spot and the walk targets in front of each hotspot. */
export const KEEPER_HOME_X = 245;
export const WALK_TO = {
  keeper: 245,
  drum: 150,
  lamp: 430,
  logbook: 980,
  telescope: 860,
  window: 1040,
};
