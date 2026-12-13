// Every line anyone says, and what the keeper remembers. The keeper is the game's
// memory: his lines change after each puzzle, and he calls back what you told him.
// Dialogue lines are data, not logic — the world decides when each one is spoken.
import { BEARING_GAP, BEARING_REEF } from './config.js';

export const KEEPER = 'OLD MAREN';
export const YOU = 'YOU';
export const NARRATOR = '';

export const LINES = {
  intro: {
    speaker: KEEPER,
    text: 'Forty years I kept this light. Tonight the storm means to take it — and a ship with it. The ship comes in 47 minutes, and my lamp is dark.',
  },
  lookLampDark: {
    speaker: YOU,
    text: 'The great lens, dark as a well. Without oil and fire it is only glass — and the ship is coming.',
  },
  lookLampFueled: {
    speaker: YOU,
    text: 'The lamp is oiled and ready. It only wants a spark.',
  },
  lookLampLit: {
    speaker: YOU,
    text: 'She burns! The beam is out on the water. Now point her true.',
  },
  lookDrumLocked: {
    speaker: YOU,
    text: 'The oil drum, padlocked. Maren keeps the key — and he does not hand it to strangers.',
  },
  lookDrumOpen: {
    speaker: YOU,
    text: 'Three flasks of lamp oil, black and thick. Enough to wake the light.',
  },
  lookDrumEmpty: {
    speaker: YOU,
    text: 'The drum is empty now. Every drop is in the lamp, where it belongs.',
  },
  lookLogbook: {
    speaker: YOU,
    text: 'The logbook, forty years of wrecks and weather in one tired hand.',
  },
  lookTelescope: {
    speaker: YOU,
    text: 'Brass, salt-pitted, pointed at the storm. Something is out there — or nothing is.',
  },
  lookWindow: {
    speaker: YOU,
    text: 'Rain hammers the glass. Lightning walks the sea, and somewhere in it, a ship.',
  },
  lookKeeper: {
    speaker: YOU,
    text: 'Old Maren, keeper of this light for forty years. His hands shake, but his eyes do not.',
  },
  telescopeSmudge: {
    speaker: YOU,
    text: 'A smudge on the water. A ship? A wave? A trick of the storm? I cannot swear to it.',
  },
  telescopeProve: {
    speaker: KEEPER,
    text: 'The chart... the bearing matches. That is no smudge — that is the Meridian, and she is making for the reef. Take the key, child. The oil drum is yours.',
  },
  telescopeAfter: {
    speaker: KEEPER,
    text: 'I have seen her now. I will not forget her shape.',
  },
  drumLocked: {
    speaker: KEEPER,
    text: 'Padlocked, and it stays that way until I know that ship is real. I have poured oil for ghosts before. Never again.',
  },
  drumUnlocked: {
    speaker: KEEPER,
    text: 'Three flasks. Pour them into the lamp — every drop. A half-lit lamp is a lie to a sailor.',
  },
  drumFueled: {
    speaker: YOU,
    text: 'The lamp drinks the oil. Three flasks, gone into the dark glass.',
  },
  drumEmpty: {
    speaker: YOU,
    text: 'Empty. The lamp has all of it now.',
  },
  logbookRead: {
    speaker: KEEPER,
    text: `The logbook knows the water. The reef bears ${BEARING_REEF} — that is where ships die. The gap bears ${BEARING_GAP}. Point her at ${BEARING_GAP} and the Meridian lives.`,
  },
  logbookAgain: {
    speaker: KEEPER,
    text: `Reef ${BEARING_REEF}. Gap ${BEARING_GAP}. I wrote it in the book so I would not have to trust my memory — and now I am telling you the same.`,
  },
  logbookReadDoubt: {
    speaker: KEEPER,
    text: `The logbook knows the water. The reef bears ${BEARING_REEF} — that is where ships die. The gap bears ${BEARING_GAP}. But the oil stays locked until you prove that ship is real. I pour no oil for ghosts.`,
  },
  flintWet: {
    speaker: KEEPER,
    text: 'That flint is soaked through. Hold it in the lightning at the window — the storm will dry it, if you are quick.',
  },
  flintDryFlash: {
    speaker: KEEPER,
    text: 'There! The lightning took the wet out of it. The flint is dry — and I bottled a thread of the storm besides.',
  },
  flintNoFlash: {
    speaker: YOU,
    text: 'No lightning now. I must wait for the flash — and be quick when it comes.',
  },
  bottleLight: {
    speaker: YOU,
    text: 'I bottle a thread of the storm. It hums in the glass like a trapped wasp.',
  },
  bottleFirst: {
    speaker: YOU,
    text: 'The first thread of storm-light, bottled. It hums in the glass like a trapped wasp — three of these could wake the lamp without any flint at all.',
  },
  bottleFull: {
    speaker: YOU,
    text: 'Three threads already. The lantern will hold no more.',
  },
  lampNeedsOil: {
    speaker: KEEPER,
    text: 'Strike all you like — a dry lamp makes no light. Oil first, then fire.',
  },
  lampLitFlint: {
    speaker: KEEPER,
    text: 'There she burns! Forty years, and the light still answers. Now point her true — the logbook knows the way.',
  },
  lampLitStorm: {
    speaker: KEEPER,
    text: 'The bottled storm catches! The lamp burns blue-white, brighter than any oil flame. Now point her true!',
  },
  lampAimReef: {
    speaker: KEEPER,
    text: `${BEARING_REEF} — that is the reef, child! Turn her away!`,
  },
  lampAimGap: {
    speaker: KEEPER,
    text: `${BEARING_GAP}. The gap. Hold her there, and do not let her wander.`,
  },
  lampAimSea: {
    speaker: KEEPER,
    text: 'Out to open sea. Pretty, and useless. The ship needs the gap.',
  },
  lampAimBlind: {
    speaker: KEEPER,
    text: 'The housing turns, but which way? The logbook knows the bearing — read it before you guess with lives.',
  },
  talkClaim: {
    speaker: KEEPER,
    text: 'You say there is a ship out there? I have chased smudges for forty years, child. Prove it — the telescope and your chart — and I will believe you. I remember what you tell me.',
  },
  talkRememberClaim: {
    speaker: KEEPER,
    text: 'You told me there was a ship, and I doubted you. Then you proved it. I remember both — the doubt, and the proof.',
  },
  talkAfterKey: {
    speaker: KEEPER,
    text: 'Oil is in the drum. The lamp drinks deep — do not spill a drop. Then dry your flint in the lightning.',
  },
  talkAfterLogbook: {
    speaker: KEEPER,
    text: `You know the bearing now — ${BEARING_GAP}, the gap. Light the lamp and point her there, and the Meridian lives. Forget it, and she follows the dark to the reef.`,
  },
  talkLampLit: {
    speaker: KEEPER,
    text: 'She burns, she burns. Point her at the gap — 047 — and hold her there until the ship is past.',
  },
  talkIdle: {
    speaker: KEEPER,
    text: 'The storm does not wait, and neither does the ship. What do you need — the lamp, the oil, or the truth?',
  },
  talkNearEndDark: {
    speaker: KEEPER,
    text: 'The ship is close now. Light the lamp or lose her — there is no third way left.',
  },
  wrongItem: {
    speaker: YOU,
    text: 'That will not work here. The storm, the lamp and the book each want their own thing.',
  },
  endWin: {
    speaker: KEEPER,
    text: 'She passes! The ship passes the reef! Forty years — and tonight we win.',
  },
  endDark: {
    speaker: KEEPER,
    text: 'The dark took her. I heard the bell buoy stop.',
  },
  endReef: {
    speaker: KEEPER,
    text: 'The light lied to her. The reef has her now.',
  },
};
