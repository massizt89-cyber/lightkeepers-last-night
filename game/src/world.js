// The game's rules and state, with no drawing and no browser in it: the countdown to
// the ship, the three story puzzles, the keeper's memory, the walk-then-use queue.
// step() advances one fixed step and returns what happened as bit flags, so the caller
// can react (bell, thunder, dialogue) without the world knowing about screens or sound.
//
// The three puzzles, each solved from the story, never by combining everything:
//   1. PROVE THE SHIP — the telescope alone shows only a smudge. Show the Torn Chart
//      through it and the keeper believes you, and hands over the Brass Key.
//   2. LIGHT THE LAMP — the drum gives oil once unlocked; the Flint is soaked and must
//      be dried in the lightning at the storm window; then fire the lamp. Bottled
//      storm-light (3 threads) can light it instead.
//   3. AIM THE BEAM — the logbook gives the bearing of the gap (047). Turn the lens
//      housing to it before the ship arrives; the reef bearing (031) kills her.
import {
  BEARING_GAP,
  BEARING_REEF,
  FLASH_EVERY_MAX,
  FLASH_EVERY_MIN,
  FLASH_LENGTH,
  KEEPER_HOME_X,
  LIGHT_MAX,
  MINUTE_SECONDS,
  OIL_MAX,
  SHIP_MINUTES,
  STEP,
  WALK_SPEED,
  WALK_TO,
} from './config.js';
import { KEEPER, LINES, YOU } from './dialogue.js';

export const EVENT_BELL = 1;
export const EVENT_THUNDER = 2;
export const EVENT_OVER = 4;
export const EVENT_FLASH = 8;

export const VERB_LOOK = 'look';
export const VERB_USE = 'use';
export const VERB_TALK = 'talk';

export function createWorld(random) {
  const state = {
    screen: 'title',
    timeLeft: SHIP_MINUTES,
    elapsed: 0,
    oil: 0,
    oilUnlocked: false,
    lampFueled: false,
    lampLit: false,
    flintDry: false,
    stormLight: 0,
    aim: 'sea',
    logRead: false,
    shipProved: false,
    keyGiven: false,
    claimedShip: false,
    puzzlesSolved: 0,
    moves: 0,
    keeperX: KEEPER_HOME_X,
    walkTarget: KEEPER_HOME_X,
    walking: false,
    pending: null,
    selected: null,
    inventory: ['chart', 'flint'],
    dialogue: { speaker: '', text: '', until: 0 },
    flash: { active: false, t: 0, next: FLASH_EVERY_MIN + random() * 2 },
    flashCount: 0,
    end: null,
    best: { wins: 0, bestSeconds: 0 },
  };

  function reset() {
    state.screen = 'play';
    state.timeLeft = SHIP_MINUTES;
    state.elapsed = 0;
    state.oil = 0;
    state.oilUnlocked = false;
    state.lampFueled = false;
    state.lampLit = false;
    state.flintDry = false;
    state.stormLight = 0;
    state.aim = 'sea';
    state.logRead = false;
    state.shipProved = false;
    state.keyGiven = false;
    state.claimedShip = false;
    state.puzzlesSolved = 0;
    state.moves = 0;
    state.keeperX = KEEPER_HOME_X;
    state.walkTarget = KEEPER_HOME_X;
    state.walking = false;
    state.pending = null;
    state.selected = null;
    state.inventory = ['chart', 'flint'];
    state.dialogue = { speaker: '', text: '', until: 0 };
    state.flash = { active: false, t: 0, next: FLASH_EVERY_MIN + random() * 2 };
    state.flashCount = 0;
    state.end = null;
  }

  function say(speaker, text, seconds) {
    state.dialogue = { speaker, text, until: state.elapsed + (seconds ?? 7) };
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function give(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function puzzleSolved() {
    state.puzzlesSolved += 1;
    return EVENT_BELL;
  }

  /** The three story puzzles the title promises: prove the ship, light the lamp,
   * aim the beam at the gap. The step count above is finer; this is what the
   * ending reports, so the screen and the title always agree. */
  function storySolved() {
    return (state.shipProved ? 1 : 0) + (state.lampLit ? 1 : 0) + (state.lampLit && state.aim === 'gap' ? 1 : 0);
  }

  /** The keeper walks to a hotspot, then the queued action runs — one click, both. */
  function requestAction(hotspotId, itemId, verb) {
    if (state.screen !== 'play' || state.end) return;
    state.walkTarget = WALK_TO[hotspotId] ?? KEEPER_HOME_X;
    state.walking = Math.abs(state.keeperX - state.walkTarget) > 4;
    state.pending = { hotspot: hotspotId, item: itemId ?? null, verb: verb ?? VERB_USE };
    state.moves += 1;
  }

  function walkTo(x) {
    state.walkTarget = x;
    state.walking = Math.abs(state.keeperX - x) > 4;
    state.pending = null;
  }

  /** What a look (eye) reports, without changing anything. */
  function lookAt(hotspot) {
    if (hotspot === 'lamp') say(YOU, state.lampLit ? LINES.lookLampLit.text : state.lampFueled ? LINES.lookLampFueled.text : LINES.lookLampDark.text);
    else if (hotspot === 'drum') say(YOU, !state.oilUnlocked ? LINES.lookDrumLocked.text : state.lampFueled ? LINES.lookDrumEmpty.text : LINES.lookDrumOpen.text);
    else if (hotspot === 'logbook') say(YOU, LINES.lookLogbook.text);
    else if (hotspot === 'telescope') say(YOU, LINES.lookTelescope.text);
    else if (hotspot === 'window') say(YOU, LINES.lookWindow.text);
    else if (hotspot === 'keeper') say(YOU, LINES.lookKeeper.text);
    return 0;
  }

  /** What the keeper says when talked to — he remembers every earlier step. */
  function talkToKeeper() {
    if (state.lampLit) say(KEEPER, LINES.talkLampLit.text);
    else if (state.timeLeft < 10) say(KEEPER, LINES.talkNearEndDark.text);
    else if (state.logRead) say(KEEPER, LINES.talkAfterLogbook.text);
    else if (state.keyGiven) say(KEEPER, LINES.talkAfterKey.text);
    else if (state.shipProved) say(KEEPER, LINES.talkRememberClaim.text);
    else {
      state.claimedShip = true;
      say(KEEPER, LINES.talkClaim.text);
    }
    return 0;
  }

  /** The hand: use an item (or bare hands) on a hotspot. Returns event flags. */
  function useOn(hotspot, item) {
    let events = 0;
    if (hotspot === 'keeper') return talkToKeeper();
    if (item && item !== 'chart' && item !== 'flint' && item !== 'key') return 0;

    if (hotspot === 'telescope') {
      if (item === 'chart') {
        if (!state.shipProved) {
          state.shipProved = true;
          state.keyGiven = true;
          give('key');
          say(KEEPER, LINES.telescopeProve.text, 9);
          events |= puzzleSolved();
        } else say(KEEPER, LINES.telescopeAfter.text);
      } else if (item) say(YOU, LINES.wrongItem.text);
      else say(YOU, LINES.telescopeSmudge.text);
      return events;
    }

    if (hotspot === 'drum') {
      if (item === 'key' && !state.oilUnlocked) {
        state.oilUnlocked = true;
        state.oil = OIL_MAX;
        say(KEEPER, LINES.drumUnlocked.text, 8);
        events |= puzzleSolved();
      } else if (!state.oilUnlocked) say(KEEPER, LINES.drumLocked.text);
      else if (!state.lampFueled) {
        state.lampFueled = true;
        state.oil = 0;
        say(YOU, LINES.drumFueled.text, 8);
        events |= puzzleSolved();
      } else say(YOU, LINES.drumEmpty.text);
      return events;
    }

    if (hotspot === 'logbook') {
      if (!state.logRead) {
        state.logRead = true;
        // He teaches the bearing either way — but until the ship is proved, he
        // says plainly that the oil stays locked. The memory is in the line.
        say(KEEPER, state.shipProved ? LINES.logbookRead.text : LINES.logbookReadDoubt.text, 10);
        events |= puzzleSolved();
      } else say(KEEPER, LINES.logbookAgain.text, 9);
      return events;
    }

    if (hotspot === 'window') {
      if (item === 'flint' && !state.flintDry) {
        if (state.flash.active) {
          state.flintDry = true;
          if (state.stormLight < LIGHT_MAX) state.stormLight += 1;
          say(KEEPER, LINES.flintDryFlash.text, 9);
          events |= puzzleSolved();
        } else say(YOU, LINES.flintNoFlash.text);
      } else if (item === 'flint' && state.flintDry) {
        say(YOU, 'The flint is dry already. It wants the lamp now.');
      } else if (item) say(YOU, LINES.wrongItem.text);
      else if (state.flash.active) {
        if (state.stormLight < LIGHT_MAX) {
          // The first thread gets its own line: it teaches that three threads
          // can light the lamp without any flint at all.
          say(YOU, state.stormLight === 0 ? LINES.bottleFirst.text : LINES.bottleLight.text);
          state.stormLight += 1;
        } else say(YOU, LINES.bottleFull.text);
      } else say(YOU, 'The storm is holding its breath. Wait for the lightning.');
      return events;
    }

    if (hotspot === 'lamp') {
      if (!state.lampLit && item === 'flint') {
        if (!state.flintDry) say(KEEPER, LINES.flintWet.text, 8);
        else if (!state.lampFueled) say(KEEPER, LINES.lampNeedsOil.text);
        else {
          state.lampLit = true;
          say(KEEPER, LINES.lampLitFlint.text, 9);
          events |= puzzleSolved();
        }
      } else if (!state.lampLit && item === null && state.stormLight >= LIGHT_MAX) {
        state.lampLit = true;
        state.stormLight = 0;
        say(KEEPER, LINES.lampLitStorm.text, 9);
        events |= puzzleSolved();
      } else if (!state.lampLit && item === null) {
        say(YOU, state.lampFueled ? 'The lamp is oiled. It wants a spark — a dry flint, or three threads of bottled storm.' : 'The lamp is dark and dry. It wants oil first, then fire.');
      } else if (!state.lampLit && item) say(YOU, LINES.wrongItem.text);
      else {
        // The lamp burns: turn the lens housing. Only the logbook knows the bearing.
        if (!state.logRead) say(KEEPER, LINES.lampAimBlind.text, 8);
        else {
          state.aim = state.aim === 'sea' ? 'reef' : state.aim === 'reef' ? 'gap' : 'sea';
          if (state.aim === 'gap') say(KEEPER, LINES.lampAimGap.text, 8);
          else if (state.aim === 'reef') say(KEEPER, LINES.lampAimReef.text, 8);
          else say(KEEPER, LINES.lampAimSea.text, 8);
        }
      }
      return events;
    }
    return 0;
  }

  /** Run the queued walk-then-use action once the keeper has arrived. */
  function runPending() {
    const p = state.pending;
    state.pending = null;
    if (!p) return 0;
    if (p.verb === VERB_LOOK) return lookAt(p.hotspot);
    if (p.verb === VERB_TALK) return p.hotspot === 'keeper' ? talkToKeeper() : lookAt(p.hotspot);
    return useOn(p.hotspot, p.item);
  }

  /** The ship arrives: the ending the lamp and the aim have earned. */
  function finish() {
    const win = state.lampLit && state.aim === 'gap';
    const reason = win
      ? 'THE SHIP PASSES THE REEF'
      : !state.lampLit
        ? 'THE SHIP IS LOST IN THE DARK'
        : 'THE SHIP STRIKES THE REEF';
    state.end = { win, reason, seconds: Math.round(state.elapsed), puzzles: storySolved(), steps: state.puzzlesSolved, moves: state.moves };
    state.screen = 'over';
    if (win) {
      state.best.wins += 1;
      if (!state.best.bestSeconds || state.end.seconds < state.best.bestSeconds) state.best.bestSeconds = state.end.seconds;
    }
    if (win) say(KEEPER, 'She passes! The ship passes the reef! Forty years — and tonight we win.', 12);
    else if (!state.lampLit) say(KEEPER, 'The dark took her. I heard the bell buoy stop.', 12);
    else say(KEEPER, 'The light lied to her. The reef has her now.', 12);
    return EVENT_OVER;
  }

  /** One fixed step. Returns event flags (bell, thunder, flash, over). */
  function step(dt) {
    let events = 0;
    if (state.screen !== 'play' || state.end) return events;
    state.elapsed += dt;

    // The countdown: the ship does not wait for anyone.
    state.timeLeft = Math.max(0, state.timeLeft - dt / MINUTE_SECONDS);
    if (state.timeLeft <= 0) return finish();

    // Lightning: a flash builds, breaks, and fades on a seeded rhythm.
    const flash = state.flash;
    if (flash.active) {
      flash.t -= dt;
      if (flash.t <= 0) flash.active = false;
    } else {
      flash.next -= dt;
      if (flash.next <= 0) {
        flash.active = true;
        flash.t = FLASH_LENGTH;
        flash.next = FLASH_EVERY_MIN + random() * (FLASH_EVERY_MAX - FLASH_EVERY_MIN);
        state.flashCount += 1;
        events |= EVENT_FLASH | EVENT_THUNDER;
      }
    }

    // The keeper walks; the queued action runs the moment he arrives.
    if (state.walking) {
      const dir = Math.sign(state.walkTarget - state.keeperX);
      state.keeperX += dir * WALK_SPEED * dt;
      if ((dir > 0 && state.keeperX >= state.walkTarget) || (dir < 0 && state.keeperX <= state.walkTarget)) {
        state.keeperX = state.walkTarget;
        state.walking = false;
        events |= runPending();
      }
    } else if (state.pending) events |= runPending();

    if (state.dialogue.until && state.elapsed > state.dialogue.until) {
      state.dialogue = { speaker: '', text: '', until: 0 };
    }
    return events;
  }

  return { state, reset, step, say, has, give, requestAction, walkTo, lookAt, talkToKeeper, useOn, runPending, finish };
}

