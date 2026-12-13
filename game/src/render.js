// Drawing only: the world's state and the current screen in, pixels out. The painted
// background is the scene; the keeper is a canvas silhouette with rim light (warm
// from the storm lantern, cold from the window); hotspots glow when hovered and carry
// a small glint so they read as usable; the beam, the lightning and the lamp glow are
// all drawn here. The 1280x720 field is scaled to fit the window, centred, the
// margin filled with the backdrop colour.
import { FIELD, FONT, FONT_UI, HOTSPOTS, PALETTE } from './config.js';
import { drawItemIcon, listItems } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const LAMP_CENTRE = { x: 430, y: 250 };
// The beam's true direction: the ship rides low on the right, under the storm
// window, so the gap (047) points down-right at her — never up out of the frame —
// and the reef (031) points lower still, at the rocks below her.
const BEAM_ANGLE = { sea: 0.02, reef: 0.30, gap: 0.12 };

export function createRenderer(canvas, background) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dx = (clientX - rect.left) * (canvas.width / rect.width);
    const dy = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (dx - view.x) / view.scale, y: (dy - view.y) / view.scale };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font ?? FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  /** The painted room, cropped to the 1280x560 scene band, plus storm light. */
  function drawScene(state, time) {
    if (background.complete && background.naturalWidth > 0) {
      context.drawImage(background, 0, 80, 1280, 560, 0, 0, FIELD.width, FIELD.sceneH);
    } else {
      context.fillStyle = '#1b2a3a';
      context.fillRect(0, 0, FIELD.width, FIELD.sceneH);
    }
    // Rain streaks over the glass, drifting with time.
    context.strokeStyle = 'rgba(180, 210, 235, 0.10)';
    context.lineWidth = 1;
    context.beginPath();
    for (let i = 0; i < 40; i += 1) {
      const rx = (i * 173 + time * 12) % 1280;
      const ry = (i * 97 + time * 260) % FIELD.sceneH;
      context.moveTo(rx, ry);
      context.lineTo(rx - 6, ry + 26);
    }
    context.stroke();
    // The storm lantern on the right wall is the game's second lantern — the
    // title's "2 Lanterns" made visible. It always burns low, and every thread
    // of bottled storm-light makes it burn brighter and lights one more of the
    // three glass threads inside it, so the HUD number has a picture.
    const lanternGlow = context.createRadialGradient(1188, 430, 6, 1188, 430, 95);
    const glowAlpha = 0.10 + 0.13 * state.stormLight;
    lanternGlow.addColorStop(0, `rgba(255, 190, 90, ${glowAlpha})`);
    lanternGlow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    context.fillStyle = lanternGlow;
    context.beginPath();
    context.arc(1188, 430, 95, 0, Math.PI * 2);
    context.fill();
    for (let i = 0; i < state.stormLight; i += 1) {
      const tx = 1172 + i * 16;
      const ty = 430 - (i === 1 ? 8 : 0);
      context.fillStyle = 'rgba(255, 236, 180, 0.95)';
      context.beginPath();
      context.arc(tx, ty, 3.5, 0, Math.PI * 2);
      context.fill();
    }
    // The sky gathers itself a breath before the lightning: a faint brightening
    // while the next flash is less than a second away, so the flint can be readied.
    if (!state.flash.active && state.flash.next < 1.0) {
      context.fillStyle = `rgba(210, 230, 255, ${0.07 * (1 - state.flash.next)})`;
      context.fillRect(0, 0, FIELD.width, FIELD.sceneH);
    }
    if (state.flash.active) {
      context.fillStyle = `rgba(210, 230, 255, ${0.22 * (state.flash.t / 1.2)})`;
      context.fillRect(0, 0, FIELD.width, FIELD.sceneH);
      drawBolt(1010, 60, 1085, 300);
    }
  }

  function drawBolt(x1, y1, x2, y2) {
    context.strokeStyle = 'rgba(240, 246, 255, 0.9)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x1 + 26, y1 + 70);
    context.lineTo(x1 - 8, y1 + 120);
    context.lineTo(x2 + 14, y2 - 40);
    context.lineTo(x2, y2);
    context.stroke();
  }

  /** The beam, when the lamp burns: a wedge of light out of the lens, by aim. */
  function drawBeam(state) {
    if (!state.lampLit) return;
    const angle = BEAM_ANGLE[state.aim] ?? 0;
    const len = 760;
    const spread = 0.16;
    const x2 = LAMP_CENTRE.x + Math.cos(angle) * len;
    const y2 = LAMP_CENTRE.y + Math.sin(angle) * len;
    context.save();
    context.globalCompositeOperation = 'lighter';
    const grad = context.createLinearGradient(LAMP_CENTRE.x, LAMP_CENTRE.y, x2, y2);
    grad.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    grad.addColorStop(1, 'rgba(255, 220, 130, 0)');
    context.fillStyle = grad;
    context.beginPath();
    context.moveTo(LAMP_CENTRE.x, LAMP_CENTRE.y);
    const px = -Math.sin(angle);
    const py = Math.cos(angle);
    context.lineTo(x2 + px * len * spread, y2 + py * len * spread);
    context.lineTo(x2 - px * len * spread, y2 - py * len * spread);
    context.closePath();
    context.fill();
    context.restore();
    const glow = context.createRadialGradient(LAMP_CENTRE.x, LAMP_CENTRE.y, 10, LAMP_CENTRE.x, LAMP_CENTRE.y, 260);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.5)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(LAMP_CENTRE.x, LAMP_CENTRE.y, 260, 0, Math.PI * 2);
    context.fill();
    // The burning lens itself: a white-gold core, so the lamp reads as lit even
    // where the beam has left the frame — plus warm spill on the floor below it.
    const core = context.createRadialGradient(LAMP_CENTRE.x, LAMP_CENTRE.y, 4, LAMP_CENTRE.x, LAMP_CENTRE.y, 120);
    core.addColorStop(0, 'rgba(255, 246, 214, 0.95)');
    core.addColorStop(0.35, 'rgba(255, 214, 120, 0.55)');
    core.addColorStop(1, 'rgba(255, 214, 120, 0)');
    context.fillStyle = core;
    context.beginPath();
    context.arc(LAMP_CENTRE.x, LAMP_CENTRE.y, 120, 0, Math.PI * 2);
    context.fill();
    const spill = context.createRadialGradient(LAMP_CENTRE.x, FIELD.sceneH - 40, 10, LAMP_CENTRE.x, FIELD.sceneH - 40, 260);
    spill.addColorStop(0, 'rgba(255, 200, 110, 0.20)');
    spill.addColorStop(1, 'rgba(255, 200, 110, 0)');
    context.fillStyle = spill;
    context.beginPath();
    context.ellipse(LAMP_CENTRE.x, FIELD.sceneH - 40, 260, 60, 0, 0, Math.PI * 2);
    context.fill();
  }

  /** Old Maren: a dark silhouette in a raincoat and wide-brim hat, rim-lit warm on the
   * lantern side and cold on the window side, bobbing a little as he walks. */
  function drawKeeper(state, time) {
    const x = state.keeperX;
    const bob = state.walking ? Math.sin(time * 14) * 3 : Math.sin(time * 2) * 1.5;
    const feet = FIELD.sceneH;
    const top = 268 + bob * 0.3;
    context.save();
    // His shadow on the floorboards, so he stands IN the room instead of on it.
    context.fillStyle = 'rgba(0, 0, 0, 0.45)';
    context.beginPath();
    context.ellipse(x, feet - 4, 62, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.keeper;
    // Hat: wide brim, domed crown.
    context.beginPath();
    context.ellipse(x, top + 14, 52, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(x, top + 4, 30, 18, 0, Math.PI, 0);
    context.fill();
    // Head, in shadow under the brim.
    context.beginPath();
    context.arc(x, top + 30, 17, 0, Math.PI * 2);
    context.fill();
    // Coat: shoulders to boots, slightly flared, one arm forward.
    context.beginPath();
    context.moveTo(x - 34, top + 52);
    context.quadraticCurveTo(x - 44, top + 160, x - 38, feet);
    context.lineTo(x + 38, feet);
    context.quadraticCurveTo(x + 44, top + 160, x + 34, top + 52);
    context.quadraticCurveTo(x, top + 40, x - 34, top + 52);
    context.fill();
    // Boots.
    context.fillRect(x - 38, feet - 12, 30, 12);
    context.fillRect(x + 8, feet - 12, 30, 12);
    // A rope belt and two coat folds, so the silhouette is a coat, not a slab.
    context.strokeStyle = 'rgba(242, 181, 68, 0.55)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x - 40, top + 148);
    context.quadraticCurveTo(x, top + 156, x + 40, top + 148);
    context.stroke();
    context.strokeStyle = 'rgba(127, 178, 217, 0.35)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x - 18, top + 70);
    context.quadraticCurveTo(x - 24, top + 160, x - 20, feet - 14);
    context.moveTo(x + 16, top + 70);
    context.quadraticCurveTo(x + 22, top + 160, x + 18, feet - 14);
    context.stroke();
    // Rim light: warm amber on the lantern (right) side, cold blue on the left.
    context.strokeStyle = PALETTE.rimWarm;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, top + 30, 17, -0.6, 1.2);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 34, top + 56);
    context.quadraticCurveTo(x + 44, top + 160, x + 38, feet - 10);
    context.stroke();
    context.strokeStyle = PALETTE.rimCold;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, top + 30, 17, Math.PI - 1.0, Math.PI + 0.8);
    context.stroke();
    context.beginPath();
    context.moveTo(x - 34, top + 56);
    context.quadraticCurveTo(x - 44, top + 160, x - 38, feet - 10);
    context.stroke();
    context.restore();
  }

  /** The hotspot glints (so they read as usable) and the hovered one's glow + label. */
  function drawHotspots(state, hover, time) {
    const pulse = 0.55 + Math.sin(time * 2.4) * 0.25;
    for (const spot of HOTSPOTS) {
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      context.save();
      context.globalAlpha = 0.35 + pulse * 0.3;
      context.fillStyle = PALETTE.amber;
      context.beginPath();
      context.arc(cx, cy, 5, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 0.25;
      context.beginPath();
      context.arc(cx, cy, 10 + pulse * 4, 0, Math.PI * 2);
      context.fill();
      context.restore();
      if (hover === spot.id) {
        context.save();
        context.strokeStyle = PALETTE.amber;
        context.lineWidth = 2;
        context.setLineDash([8, 6]);
        roundRect(spot.x, spot.y, spot.w, spot.h, 10);
        context.stroke();
        context.setLineDash([]);
        context.fillStyle = 'rgba(20, 16, 10, 0.85)';
        const label = spot.label;
        context.font = `13px ${FONT_UI}`;
        const tw = context.measureText(label).width;
        roundRect(cx - tw / 2 - 12, spot.y - 26, tw + 24, 22, 6);
        context.fill();
        context.fillStyle = PALETTE.amber;
        context.textAlign = 'center';
        context.fillText(label, cx, spot.y - 10);
        context.restore();
      }
    }
  }

  function wrapLines(value, maxWidth, size) {
    context.font = `${size}px ${FONT}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (context.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  /** The bottom panel: HUD numbers, the dialogue line, the inventory strip. */
  function drawPanel(state, verb, time) {
    const y0 = FIELD.panelY;
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, y0, FIELD.width, FIELD.height - y0);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, y0, FIELD.width, 2);

    // HUD row: the numbers that matter (FOOTFALL's lesson — the screen is dense).
    const minutes = Math.ceil(state.timeLeft);
    const shipText = `SHIP IN ${minutes} MIN`;
    // Under ten minutes the countdown blinks: the ship is close, and the
    // screen must say so before the keeper does.
    const shipColor = minutes <= 10
      ? (Math.floor(time * 2) % 2 === 0 ? PALETTE.danger : '#ff8a80')
      : PALETTE.text;
    text(shipText, 24, y0 + 30, 20, minutes <= 10 ? shipColor : PALETTE.text, 'left', FONT_UI);
    text(`OIL ${state.oil}/${3}`, 300, y0 + 30, 20, PALETTE.text, 'left', FONT_UI);
    text(`STORM-LIGHT ${state.stormLight}/3`, 430, y0 + 30, 20, PALETTE.text, 'left', FONT_UI);
    if (state.lampLit) {
      const aimText = state.aim === 'gap' ? 'BEAM 047° — THE GAP' : state.aim === 'reef' ? 'BEAM 031° — THE REEF' : 'BEAM — OPEN SEA';
      text(aimText, 660, y0 + 30, 20, state.aim === 'gap' ? PALETTE.amber : PALETTE.muted, 'left', FONT_UI);
    } else {
      text('LIGHT THE LAMP OR LOSE THE SHIP', 660, y0 + 30, 20, PALETTE.amber, 'left', FONT_UI);
    }
    text(state.flintDry ? 'FLINT: DRY' : 'FLINT: WET', 1120, y0 + 30, 20, state.flintDry ? PALETTE.amber : PALETTE.muted, 'left', FONT_UI);

    // Dialogue: who speaks, and what they say — always on screen while it lasts.
    const d = state.dialogue;
    if (d.text) {
      if (d.speaker) text(d.speaker, 24, y0 + 62, 14, PALETTE.amber, 'left', FONT_UI);
      const lines = wrapLines(d.text, 1232, 18);
      lines.forEach((line, i) => text(line, 24, y0 + 88 + i * 22, 18, PALETTE.text, 'left'));
    } else {
      text('Click a hotspot — the keeper walks there and uses it. Right-click changes the cursor.', 24, y0 + 76, 16, PALETTE.muted, 'left');
    }

    // Inventory strip: every object, drawn, named, selectable.
    const items = listItems(state);
    text('INVENTORY', 24, y0 + 146, 12, PALETTE.muted, 'left', FONT_UI);
    items.forEach((item, i) => {
      const sx = 130 + i * 170;
      const sy = y0 + 112;
      context.fillStyle = state.selected === item.id ? '#3a2f1a' : '#241d14';
      roundRect(sx, sy, 160, 44, 6);
      context.fill();
      context.strokeStyle = state.selected === item.id ? PALETTE.amber : PALETTE.panelEdge;
      context.lineWidth = state.selected === item.id ? 2 : 1;
      context.stroke();
      drawItemIcon(context, item.id, sx + 6, sy + 6, 32, 32, state);
      text(item.name, sx + 46, sy + 28, 14, PALETTE.text, 'left', FONT_UI);
    });
    const verbLabel = { use: 'HAND — use', look: 'EYE — look', talk: 'MOUTH — talk' }[verb] ?? verb;
    text(`CURSOR: ${verbLabel}`, 980, y0 + 146, 12, PALETTE.muted, 'left', FONT_UI);
  }

  function dim(alpha) {
    context.fillStyle = `rgba(6, 8, 14, ${alpha})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawTitle(state, best, time) {
    dim(0.62);
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, FIELD.panelY, FIELD.width, FIELD.height - FIELD.panelY);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, FIELD.panelY, FIELD.width, 2);
    text('THE LIGHTKEEPER’S', FIELD.width / 2, 190, 56, PALETTE.text, 'center');
    text('LAST NIGHT', FIELD.width / 2, 252, 56, PALETTE.amber, 'center');
    text('1 Lighthouse · 3 Puzzles · 5 Hotspots · 2 Lanterns · 1 Ship', FIELD.width / 2, 300, 20, PALETTE.parchment, 'center', FONT_UI);
    const hook = '“The lamp is dead, the ship is an hour out, and the only light left is the storm itself —';
    const hook2 = 'catch it, or the reef takes her.”';
    text(hook, FIELD.width / 2, 348, 19, PALETTE.muted, 'center');
    text(hook2, FIELD.width / 2, 374, 19, PALETTE.muted, 'center');
    const blink = Math.floor(time * 1.4) % 2 === 0;
    if (blink) text('CLICK TO BEGIN — or press SPACE', FIELD.width / 2, 440, 22, PALETTE.amber, 'center', FONT_UI);
    const record = best.wins > 0
      ? `KEEPER’S RECORD: ${best.wins} SHIP${best.wins > 1 ? 'S' : ''} SAVED · BEST ${formatTime(best.bestSeconds)}`
      : 'KEEPER’S RECORD: NO SHIP SAVED YET';
    text(record, FIELD.width / 2, 500, 15, PALETTE.muted, 'center', FONT_UI);
    text('A painted point-and-click · mouse + keyboard · right-click changes the cursor', FIELD.width / 2, 530, 14, PALETTE.muted, 'center', FONT_UI);
  }

  function drawOver(state, best, time) {
    const end = state.end ?? { win: false, reason: '', seconds: 0, puzzles: 0, moves: 0 };
    // A win leaves the lit scene showing through; a loss darkens it further.
    dim(end.win ? 0.55 : 0.72);
    text(end.win ? 'THE SHIP PASSES THE REEF' : end.reason, FIELD.width / 2, 200, 40, end.win ? PALETTE.amber : PALETTE.danger, 'center');
    const sub = end.win
      ? 'The beam held on the gap, and the Meridian slipped past the rocks into open water.'
      : end.reason === 'THE SHIP IS LOST IN THE DARK'
        ? 'No light answered her. The bell buoy rang, and then it stopped.'
        : 'The beam pointed at the reef, and she followed the only light she could see.';
    text(sub, FIELD.width / 2, 248, 19, PALETTE.parchment, 'center');
    text(`Time ${formatTime(end.seconds)} · Puzzles ${end.puzzles}/3 · Moves ${end.moves}`, FIELD.width / 2, 300, 18, PALETTE.text, 'center', FONT_UI);
    const record = best.wins > 0
      ? `KEEPER’S RECORD: ${best.wins} SHIP${best.wins > 1 ? 'S' : ''} SAVED · BEST ${formatTime(best.bestSeconds)}`
      : 'KEEPER’S RECORD: NO SHIP SAVED YET';
    text(record, FIELD.width / 2, 336, 15, PALETTE.muted, 'center', FONT_UI);
    // What the keeper remembers: the night's story in one line, from the real flags.
    const remembered = [
      state.shipProved ? 'the chart proved the Meridian' : 'the ship was never proved',
      state.lampLit ? 'the lamp burned' : 'the lamp stayed dark',
      state.lampLit && state.aim === 'gap' ? 'the beam held 047 — the gap'
        : state.lampLit && state.aim === 'reef' ? 'the beam lied at 031 — the reef'
          : 'the beam never found its mark',
    ].join(' · ');
    text(`THE KEEPER REMEMBERS: ${remembered}`, FIELD.width / 2, 380, 15, PALETTE.muted, 'center', FONT_UI);

    // The bottom panel is not left empty: the keeper's closing line, what he
    // carried to the end, and how to keep the light again.
    const y0 = FIELD.panelY;
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, y0, FIELD.width, FIELD.height - y0);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, y0, FIELD.width, 2);
    const d = state.dialogue;
    if (d.text) {
      if (d.speaker) text(d.speaker, 24, y0 + 26, 14, PALETTE.amber, 'left', FONT_UI);
      const lines = wrapLines(d.text, 1232, 18);
      lines.forEach((line, i) => text(line, 24, y0 + 52 + i * 22, 18, PALETTE.text, 'left'));
    }
    const items = listItems(state);
    text('CARRIED TO THE END', 24, y0 + 146, 12, PALETTE.muted, 'left', FONT_UI);
    items.forEach((item, i) => {
      const sx = 200 + i * 170;
      const sy = y0 + 112;
      context.fillStyle = '#241d14';
      roundRect(sx, sy, 160, 44, 6);
      context.fill();
      context.strokeStyle = PALETTE.panelEdge;
      context.lineWidth = 1;
      context.stroke();
      drawItemIcon(context, item.id, sx + 6, sy + 6, 32, 32, state);
      text(item.name, sx + 46, sy + 28, 14, PALETTE.text, 'left', FONT_UI);
    });
    // Always on: the ending is also a screenshot, and a blinking hint may be
    // caught on its off beat. In live play the title screen still blinks.
    text('SPACE — KEEP THE LIGHT AGAIN', 980, y0 + 146, 14, PALETTE.amber, 'left', FONT_UI);
  }

  function drawPaused() {
    dim(0.6);
    text('PAUSED', FIELD.width / 2, 330, 48, PALETTE.text, 'center');
    text('The storm waits for no one — but it will wait for you. Press P to resume.', FIELD.width / 2, 380, 18, PALETTE.muted, 'center');
  }

  /** The answering cursor: an eye, a hand, or a mouth, drawn where the mouse is. */
  function drawCursor(mouse, verb) {
    if (!mouse.inside || mouse.y > FIELD.sceneH) return;
    const x = mouse.x;
    const y = mouse.y;
    context.save();
    context.strokeStyle = PALETTE.amber;
    context.fillStyle = PALETTE.amber;
    context.lineWidth = 2;
    if (verb === 'look') {
      context.beginPath();
      context.ellipse(x, y, 14, 8, 0, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(x, y, 4.5, 0, Math.PI * 2);
      context.fill();
    } else if (verb === 'talk') {
      context.beginPath();
      context.moveTo(x - 12, y);
      context.quadraticCurveTo(x, y + 8, x + 12, y);
      context.quadraticCurveTo(x, y - 8, x - 12, y);
      context.stroke();
      context.beginPath();
      context.moveTo(x - 12, y);
      context.quadraticCurveTo(x, y - 8, x + 12, y);
      context.stroke();
    } else {
      context.beginPath();
      context.moveTo(x - 8, y + 10);
      context.lineTo(x - 8, y - 2);
      context.lineTo(x - 4, y - 8);
      context.lineTo(x - 1, y - 3);
      context.lineTo(x + 3, y - 9);
      context.lineTo(x + 6, y - 3);
      context.lineTo(x + 9, y - 6);
      context.lineTo(x + 10, y + 2);
      context.lineTo(x + 8, y + 10);
      context.closePath();
      context.stroke();
    }
    context.restore();
  }

  /** Paint one frame: the scene, then the HUD/dialogue/inventory, then the screen. */
  function draw(state, screen, best, mouse, hover, verb, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene(state, time);
    drawBeam(state);
    drawKeeper(state, time);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHotspots(state, hover, time);
      drawPanel(state, verb, time);
      if (mouse) drawCursor(mouse, verb);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, best, time);
    else if (screen === SCREEN_OVER) drawOver(state, best, time);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
