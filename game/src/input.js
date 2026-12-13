// Pointer and keyboard input. One click does both jobs the genre promises: the
// keeper walks to what was clicked, then uses it — walk and use in a single click.
// Right-click (or keys 1/2/3) cycles the answering cursor: eye (look), hand (use),
// mouth (talk). Clicking empty floor just walks there. The canvas hides the system
// cursor; the renderer draws the verb cursor instead, so screenshots show it.
import { FIELD, HOTSPOTS } from './config.js';
import { VERB_LOOK, VERB_TALK, VERB_USE } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const VERBS = [VERB_USE, VERB_LOOK, VERB_TALK];

export function createInput(canvas, toLogical) {
  let mouse = { x: FIELD.width / 2, y: 240, inside: false };
  let verbIndex = 0;
  let actions = 0;
  let click = null;
  let hoverId = null;

  function updateHover() {
    hoverId = null;
    if (!mouse.inside || mouse.y > FIELD.sceneH) return;
    for (const spot of HOTSPOTS) {
      if (mouse.x >= spot.x && mouse.x < spot.x + spot.w && mouse.y >= spot.y && mouse.y < spot.y + spot.h) {
        hoverId = spot.id;
        return;
      }
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    mouse = { x: p.x, y: p.y, inside: true };
    updateHover();
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
    hoverId = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    mouse = { x: p.x, y: p.y, inside: true };
    updateHover();
    if (event.button === 2) {
      verbIndex = (verbIndex + 1) % VERBS.length;
      return;
    }
    if (event.button !== 0) return;
    actions |= ACTION_CONFIRM;
    click = { x: p.x, y: p.y, hotspot: hoverId };
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Digit1') verbIndex = 0;
    else if (event.code === 'Digit2') verbIndex = 1;
    else if (event.code === 'Digit3') verbIndex = 2;
    else if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });

  return {
    verb() {
      return VERBS[verbIndex];
    },
    verbName() {
      return [ 'HAND — use', 'EYE — look', 'MOUTH — talk' ][verbIndex];
    },
    mouse() {
      return mouse;
    },
    hover() {
      return hoverId;
    },
    setMouse(x, y) {
      mouse = { x, y, inside: true };
      updateHover();
    },
    /** The click since the last call, or null; the loop consumes it once. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
