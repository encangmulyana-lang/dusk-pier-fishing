// Deterministic showcase states for screenshots (?shot=cover|wait|catch|shop).
// Each one is the real game state, just dealt a good hand: fish on the line,
// a counted catch log, coins in the purse.
import { SPECIES } from './species.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function dealtLog() {
  return [
    { species: byId('sardine'), kg: 0.6, coins: 7 },
    { species: byId('mackerel'), kg: 1.3, coins: 13 },
    { species: byId('snapper'), kg: 2.1, coins: 24 },
    { species: byId('grouper'), kg: 3.4, coins: 40 },
    { species: byId('tuna'), kg: 6.8, coins: 74 },
    { species: byId('mackerel'), kg: 1.0, coins: 11 },
  ];
}

export function applyShot(state, name) {
  if (!name) return false;
  state.catches = dealtLog();
  state.catchValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  state.coins = 96;
  state.best = state.catches[4];
  state.timeLeft = 104;
  state.shotMode = true;

  if (name === 'cover') {
    // Mid-reel: a Bluefin Tuna thrashing on the line, tension in the amber.
    state.phase = 'reeling';
    state.hooked = { species: byId('tuna'), x: 742, y: 392, dir: 1, surging: false };
    state.lure = { x: 742, y: 392 };
    state.tension = 64;
    state.reelProgress = 58;
  } else if (name === 'wait') {
    // Bobber out, lantern lure glowing, school circling, a nibble starting.
    state.phase = 'waiting';
    state.lure = { x: 720, y: 512 };
    state.nibbling = true;
    const spots = [[640, 470], [800, 540], [690, 590], [830, 440], [560, 540]];
    spots.forEach(([x, y], i) => {
      if (state.school[i]) { state.school[i].x = x; state.school[i].y = y; }
    });
  } else if (name === 'catch') {
    // The Golden Koi card, catch #7 about to join the log.
    const koi = { species: byId('koi'), kg: 3.86, coins: 214 };
    state.phase = 'caught';
    state.lastCatch = koi;
    state.catches = [...state.catches, koi];
    state.catchValue += koi.coins;
    state.best = koi;
    state.phaseTime = 1;
    state.lure = null;
  } else if (name === 'shop') {
    state.phase = 'aim';
    state.shopOpen = true;
    state.upgrades.bait = true;
    state.coins = 141;
  } else {
    return false;
  }
  return true;
}
