// The screenshot scenes behind ?shot=start|play|end|dialogue. Each one plays the real
// rules forward from a fresh world — the keeper really walks, the lightning really has
// to break before the flint dries — so the frame is what a real game looks like and
// the same seed always gives the same frame.
import { STEP } from './config.js';
import { LINES } from './dialogue.js';
import { SCREEN_OVER, SCREEN_PLAY } from './render.js';

/** Walk to a hotspot and use it, stepping the world until the action has run. */
function drive(world, hotspot, item, verb) {
  const s = world.state;
  world.requestAction(hotspot, item, verb ?? 'use');
  for (let i = 0; i < 6000 && (s.walking || s.pending); i += 1) world.step(STEP);
}

/** Dry the flint the honest way: wait at the window until the lightning breaks. */
function dryFlint(world) {
  const s = world.state;
  for (let round = 0; round < 4 && !s.flintDry; round += 1) {
    drive(world, 'window', 'flint');
    if (s.flintDry) return;
    for (let i = 0; i < 6000 && !s.flash.active; i += 1) world.step(STEP);
  }
}

/** The full game, played through the real rules: prove, oil, fuel, read, dry, light, aim. */
function playThrough(world) {
  const s = world.state;
  drive(world, 'telescope', 'chart');
  drive(world, 'drum', 'key');
  drive(world, 'drum', null);
  drive(world, 'logbook', null);
  dryFlint(world);
  drive(world, 'lamp', 'flint');
  drive(world, 'lamp', null);
  drive(world, 'lamp', null);
  s.timeLeft = 23;
}

export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'play') {
    playThrough(world);
    s.dialogue = { speaker: LINES.lampLitFlint.speaker, text: LINES.lampLitFlint.text, until: 9999 };
    return { screen: SCREEN_PLAY, mouse: { x: 560, y: 180, inside: true }, hover: 'lamp' };
  }
  if (name === 'end') {
    playThrough(world);
    s.timeLeft = 0.05;
    for (let i = 0; i < 3600 && s.screen !== 'over'; i += 1) world.step(STEP);
    return { screen: SCREEN_OVER, mouse: { x: 640, y: 300, inside: true }, hover: null };
  }
  if (name === 'dialogue') {
    world.talkToKeeper();
    s.selected = 'chart';
    return { screen: SCREEN_PLAY, mouse: { x: 245, y: 380, inside: true }, hover: 'keeper' };
  }
  // start (the cover): a fresh game, lamp dark, the keeper's first line on screen.
  s.dialogue = { speaker: LINES.intro.speaker, text: LINES.intro.text, until: 9999 };
  s.selected = null;
  return { screen: SCREEN_PLAY, mouse: { x: 860, y: 370, inside: true }, hover: 'telescope' };
}
