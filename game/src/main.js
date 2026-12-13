// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between four
// screens: title, play, paused and over (win or lose, with a record and restart).
//
// ?seed=N fixes the storm. ?shot=start|play|end|dialogue (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for
// a screenshot. The game also exposes window.__lk (state + world) so a probe can
// read the real state and click the real hotspots.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { EVENT_BELL, EVENT_OVER, EVENT_THUNDER, createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { selectItem } from './inventory.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { LINES } from './dialogue.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const audio = createAudio();

const background = new Image();
background.src = './assets/lighthouse-room.jpg';

function readBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return { wins: 0, bestSeconds: 0 };
    const parsed = JSON.parse(raw);
    return { wins: parsed.wins | 0, bestSeconds: parsed.bestSeconds | 0 };
  } catch {
    return { wins: 0, bestSeconds: 0 };
  }
}

function saveBest(best) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    // Storage can be off (private windows): the record then lasts this visit only.
  }
}

world.state.best = readBest();

function runShot(name) {
  const scene = stageShot(name, world);
  const renderer = createRenderer(canvas, background);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.state.best, scene.mouse, scene.hover, 'use', world.state.elapsed);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  if (background.complete) requestAnimationFrame(paint);
  else background.addEventListener('load', () => requestAnimationFrame(paint), { once: true });
}

function runGame() {
  const renderer = createRenderer(canvas, background);
  const input = createInput(canvas, renderer.toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.best = best;
    world.say(LINES.intro.speaker, LINES.intro.text, 9);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. The ship comes in 47 minutes. Light the lamp.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    best = world.state.best;
    saveBest(best);
    const end = world.state.end;
    announce(end && end.win ? 'The ship passes the reef. You win.' : 'The ship is lost. Game over.');
  }

  /** One click: inventory first, then a hotspot (walk + use), then empty floor (walk). */
  function handleClick() {
    const click = input.takeClick();
    if (!click || screen !== SCREEN_PLAY) return;
    audio.ensure();
    if (click.y > FIELD.panelY + 112 && click.y < FIELD.panelY + 156) {
      const items = world.state.inventory;
      const index = Math.floor((click.x - 130) / 170);
      if (index >= 0 && index < items.length) {
        selectItem(world.state, items[index]);
        return;
      }
    }
    if (click.hotspot) {
      world.requestAction(click.hotspot, world.state.selected, input.verb());
    } else if (click.y < FIELD.sceneH) {
      world.walkTo(click.x);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    if (screen !== SCREEN_PLAY) return;
    const events = world.step(STEP);
    if (events & EVENT_BELL) audio.bell();
    if (events & EVENT_THUNDER) audio.thunder();
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, input.mouse(), input.hover(), input.verb(), world.state.elapsed);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Lightkeeper’s Last Night. Press Space or click to start.');
  requestAnimationFrame(frame);
}

// The probe hook: real state, real world, readable from the browser console.
window.__lk = { state: world.state, world };

if (shot) runShot(shot);
else runGame();
