// Dusk Pier: Lantern Catch — game state, input and the cast/hook/reel loop.
import { pickSpecies, rollCatch } from './species.js';
import { W, H, SURFACE_Y, FLOOR_Y, seedSchool, updateSchool, splash, bubbles, sparkle, updateParticles } from './world.js';
import { drawScene, drawOverlay, drawShop, drawTitle, drawDayEnd, SHOP_ITEMS } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 7);
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

const DAY_SECONDS = 180;

function freshState() {
  return {
    phase: 'title', // title aim charging flying waiting bite reeling caught snapped escaped dayend
    phaseTime: 0,
    timeLeft: DAY_SECONDS,
    coins: 25,
    catches: [],
    catchValue: 0,
    best: null,
    lastCatch: null,
    aimX: 720,
    power: 0,
    powerDir: 1,
    lure: null,
    lureDepth: 0.45,
    castFrom: null,
    castTo: null,
    castT: 0,
    biteTimer: 0,
    nibbleTimer: 0,
    nibbling: false,
    hooked: null,
    tension: 0,
    reelProgress: 0,
    holding: false,
    reelClick: 0,
    upgrades: { bait: false, line: false, lantern: false },
    shopOpen: false,
    paused: false,
    school: seedSchool(rand),
    particles: [],
    floaters: [],
    rodTip: { x: 472, y: 168 },
    shotMode: false,
  };
}

let state = freshState();
applyShot(state, params.get('shot'));

function say(msg) { statusEl.textContent = msg; }

function floater(str, x, y, color = '#ffd94e', size = 30) {
  state.floaters.push({ str, x, y, color, size, age: 0, life: 1.5 });
}

function toAim() {
  state.phase = 'aim';
  state.phaseTime = 0;
  state.lure = null;
  state.hooked = null;
  state.tension = 0;
  state.reelProgress = 0;
  state.nibbling = false;
}

function startDay() {
  const keepShot = state.shotMode;
  state = freshState();
  state.shotMode = keepShot;
  state.phase = 'aim';
  say('A new day at Dusk Pier. Hold space to charge your cast.');
}

function cast() {
  const reach = 430 + (state.power / 100) * 520;
  state.castFrom = { ...state.rodTip };
  state.castTo = { x: Math.min(965, Math.max(430, reach)), y: SURFACE_Y };
  state.castT = 0;
  state.phase = 'flying';
  state.phaseTime = 0;
  sfx.cast();
}

function landLure() {
  state.lure = { x: state.castTo.x, y: SURFACE_Y + 30 };
  state.lureDepth = 0.3 + rand() * 0.35;
  state.phase = 'waiting';
  state.phaseTime = 0;
  state.biteTimer = 2.2 + rand() * 4.5;
  state.nibbleTimer = 0.8 + rand() * 1.4;
  splash(state.particles, state.lure.x, SURFACE_Y, 26);
  sfx.splash();
  say('Lure in the water. Waiting for a bite.');
}

function startBite() {
  state.phase = 'bite';
  state.phaseTime = 0;
  state.nibbling = false;
  splash(state.particles, state.lure.x, SURFACE_Y, 34, '#ffffff', 1.25);
  sfx.bite();
  say('Bite! Press space now!');
}

function hookFish() {
  const depth01 = (state.lure.y - SURFACE_Y) / (FLOOR_Y - SURFACE_Y);
  const species = pickSpecies(rand, depth01, state.upgrades.bait ? 1 : 0);
  state.hooked = {
    species,
    x: state.lure.x,
    y: Math.max(SURFACE_Y + 46, state.lure.y),
    dir: rand() < 0.5 ? -1 : 1,
    surging: false,
    surgeTimer: 1.2 + rand() * 1.6,
    kg: 0,
    coins: 0,
  };
  const rolled = rollCatch(rand, species);
  state.hooked.kg = rolled.kg;
  state.hooked.coins = state.upgrades.lantern ? Math.round(rolled.coins * 1.5) : rolled.coins;
  state.phase = 'reeling';
  state.phaseTime = 0;
  state.tension = 26;
  state.reelProgress = 4;
  splash(state.particles, state.hooked.x, SURFACE_Y, 40, '#ffffff', 1.4);
  bubbles(state.particles, state.hooked.x, state.hooked.y, 16);
  sfx.hook();
  say(`Hooked a ${species.name}! Hold to reel, release in the red.`);
}

function landCatch() {
  const h = state.hooked;
  const caught = { species: h.species, kg: h.kg, coins: h.coins };
  state.catches.push(caught);
  state.catchValue += caught.coins;
  state.lastCatch = caught;
  if (!state.best || caught.coins > state.best.coins) state.best = caught;
  state.phase = 'caught';
  state.phaseTime = 0;
  state.lure = null;
  state.hooked = null;
  splash(state.particles, 560, SURFACE_Y, 44, '#ffffff', 1.5);
  sparkle(state.particles, 640, 300, caught.species.rarity === 'Legendary' ? 60 : 28);
  sfx.caught(caught.species.coins >= 60);
  floater(`+${caught.coins} coins`, 640, 210);
  say(`Caught ${caught.species.name}, ${caught.kg.toFixed(1)} kilograms, ${caught.coins} coins. Catch number ${state.catches.length}.`);
}

function press() {
  if (state.shopOpen) return;
  switch (state.phase) {
    case 'title': startDay(); break;
    case 'dayend': startDay(); break;
    case 'aim':
      state.phase = 'charging';
      state.phaseTime = 0;
      state.power = 6;
      state.powerDir = 1;
      break;
    case 'waiting':
      // Reel in early, no penalty.
      toAim();
      break;
    case 'bite': hookFish(); break;
    case 'caught': toAim(); break;
    case 'snapped': case 'escaped': toAim(); break;
    default: break;
  }
}

function release() {
  if (state.phase === 'charging') cast();
}

function buy(index) {
  const item = SHOP_ITEMS[index];
  if (!item) return;
  if (state.upgrades[item.key]) { sfx.deny(); return; }
  if (state.coins < item.price) {
    // Sell the catch first if that covers it — the shopkeeper is kind.
    if (state.coins + state.catchValue >= item.price && state.catchValue > 0) {
      state.coins += state.catchValue;
      state.catchValue = 0;
      floater('Catch sold!', 640, 240, '#8fd8c8', 34);
      sfx.coin();
    } else {
      sfx.deny();
      floater('Not enough coins', 640, 240, '#ff8a7a', 30);
      return;
    }
  }
  state.coins -= item.price;
  state.upgrades[item.key] = true;
  sfx.buy();
  floater(`${item.name}!`, 640, 240, '#3ecf8e', 36);
  say(`Bought ${item.name}.`);
}

function toggleShop() {
  if (state.phase === 'title' || state.phase === 'dayend') return;
  state.shopOpen = !state.shopOpen;
  if (state.shopOpen && state.catchValue > 0) {
    // Walking into the shop sells the day's catch so far.
    state.coins += state.catchValue;
    floater(`Sold catch +${state.catchValue}`, 640, 240, '#ffd94e', 34);
    state.catchValue = 0;
    sfx.coin();
  }
}

function update(dt, t) {
  state.phaseTime += dt;
  updateParticles(state.particles, dt);
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    state.floaters[i].age += dt;
    if (state.floaters[i].age > state.floaters[i].life) state.floaters.splice(i, 1);
  }
  const lureForSchool = (state.phase === 'waiting' || state.phase === 'bite') ? state.lure : null;
  updateSchool(state.school, dt, lureForSchool, t);

  if (state.shotMode || state.paused || state.shopOpen) return;
  if (state.phase !== 'title' && state.phase !== 'dayend') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'dayend';
      state.phaseTime = 0;
      sfx.dayEnd();
      say(`Day over. ${state.catches.length} fish caught.`);
      return;
    }
  }

  switch (state.phase) {
    case 'charging': {
      state.power += state.powerDir * dt * 95;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 4) { state.power = 4; state.powerDir = 1; }
      state.aimX = Math.min(965, 430 + (state.power / 100) * 520);
      break;
    }
    case 'flying': {
      state.castT += dt / 0.85;
      const f = Math.min(1, state.castT);
      state.lure = {
        x: state.castFrom.x + (state.castTo.x - state.castFrom.x) * f,
        y: state.castFrom.y + (state.castTo.y - state.castFrom.y) * f - Math.sin(f * Math.PI) * 130,
      };
      if (f >= 1) landLure();
      break;
    }
    case 'waiting': {
      const targetY = SURFACE_Y + 40 + state.lureDepth * (FLOOR_Y - SURFACE_Y - 90);
      state.lure.y += (targetY - state.lure.y) * Math.min(1, dt * 1.6);
      if (keys.has('w') || keys.has('arrowup')) state.lureDepth = Math.max(0.05, state.lureDepth - dt * 0.4);
      if (keys.has('s') || keys.has('arrowdown')) state.lureDepth = Math.min(0.95, state.lureDepth + dt * 0.4);
      if (Math.random() < dt * 2.2) bubbles(state.particles, state.lure.x, state.lure.y, 2);
      state.nibbleTimer -= dt;
      state.biteTimer -= dt;
      if (state.nibbleTimer <= 0 && state.biteTimer > 0.7) {
        state.nibbling = true;
        state.nibbleTimer = 0.9 + rand() * 1.3;
        splash(state.particles, state.lure.x, SURFACE_Y, 7, '#ffffff', 0.55);
        sfx.nibble();
        setTimeout(() => { state.nibbling = false; }, 420);
      }
      if (state.biteTimer <= 0) startBite();
      break;
    }
    case 'bite': {
      state.lure.y += dt * 26;
      if (state.phaseTime > 0.95) {
        state.phase = 'escaped';
        state.phaseTime = 0;
        state.lure = null;
        sfx.snap();
        say('Too slow, it stole the bait.');
      }
      break;
    }
    case 'reeling': {
      const h = state.hooked;
      h.surgeTimer -= dt;
      if (h.surgeTimer <= 0) {
        h.surging = !h.surging;
        h.surgeTimer = h.surging ? 0.8 + rand() * 0.9 : 1.3 + rand() * 1.8;
        if (h.surging) {
          h.dir = rand() < 0.5 ? -1 : 1;
          splash(state.particles, h.x, SURFACE_Y, 22, '#ffffff', 1.1);
        }
      }
      const strength = h.species.strength;
      if (state.holding) {
        state.reelProgress += dt * (h.surging ? 3.2 : 13) / Math.sqrt(strength);
        state.tension += dt * (h.surging ? 46 : 24) * strength * (state.upgrades.line ? 0.55 : 1);
        state.reelClick -= dt;
        if (state.reelClick <= 0) { sfx.reel(); state.reelClick = 0.09; }
      } else {
        state.tension -= dt * 38;
        state.reelProgress -= dt * (h.surging ? 5.5 : 1.6) * strength;
      }
      if (h.surging && !state.holding) state.tension += dt * 7 * strength;
      state.tension = Math.max(0, state.tension);
      state.reelProgress = Math.max(0, Math.min(100, state.reelProgress));
      // The fish is dragged toward the pier as progress grows.
      const homeX = 470;
      h.x += ((homeX + (1 - state.reelProgress / 100) * 330) - h.x) * Math.min(1, dt * 1.8);
      h.x += h.dir * (h.surging ? 66 : 18) * dt;
      h.x = Math.max(430, Math.min(960, h.x));
      h.y += ((SURFACE_Y + 66 + (1 - state.reelProgress / 100) * 190) - h.y) * Math.min(1, dt * 1.5);
      h.y += Math.sin(t * 7) * 26 * dt;
      state.lure = { x: h.x + h.dir * -h.species.size * 0.55, y: h.y - 6 };
      if (Math.random() < dt * 7) bubbles(state.particles, h.x, h.y, 2);
      if (state.tension >= 100) {
        state.phase = 'snapped';
        state.phaseTime = 0;
        splash(state.particles, h.x, SURFACE_Y, 38, '#ffffff', 1.4);
        state.hooked = null;
        state.lure = null;
        sfx.snap();
        say('The line snapped!');
      } else if (state.reelProgress >= 100) {
        landCatch();
      }
      break;
    }
    case 'caught': case 'snapped': case 'escaped': {
      if (state.phaseTime > 4.5) toAim();
      break;
    }
    default: break;
  }
}

// ---- Input: keyboard + mouse, same press/hold verbs ----
const keys = new Set();
let spaceHeld = false;
let mouseHeld = false;

function syncHolding() { state.holding = spaceHeld || mouseHeld; }

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) e.preventDefault();
  if (e.repeat) return;
  keys.add(key);
  if (key === 'm') { setMuted(!isMuted()); floater(isMuted() ? 'Muted' : 'Sound on', 640, 130, '#bfe8ff', 24); return; }
  if (key === 'p') { state.paused = !state.paused; return; }
  if (key === 'b' || key === 'escape') { toggleShop(); return; }
  if (state.shopOpen && ['1', '2', '3'].includes(key)) { buy(Number(key) - 1); return; }
  if (key === 'arrowleft' && state.phase === 'aim') state.aimX = Math.max(440, state.aimX - 36);
  if (key === 'arrowright' && state.phase === 'aim') state.aimX = Math.min(960, state.aimX + 36);
  if (key === ' ' || key === 'enter') {
    spaceHeld = true;
    syncHolding();
    press();
  }
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keys.delete(key);
  if (key === ' ' || key === 'enter') {
    spaceHeld = false;
    syncHolding();
    release();
  }
});

function pointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * W,
    y: (e.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener('pointermove', (e) => {
  const p = pointerPos(e);
  if (state.phase === 'aim') state.aimX = Math.max(440, Math.min(960, p.x));
});
canvas.addEventListener('pointerdown', (e) => {
  const p = pointerPos(e);
  if (state.shopOpen) {
    const idx = SHOP_ITEMS.findIndex((_, i) => p.y >= 232 + i * 104 && p.y <= 320 + i * 104 && p.x >= 340 && p.x <= 940);
    if (idx >= 0) buy(idx);
    return;
  }
  mouseHeld = true;
  syncHolding();
  press();
});
window.addEventListener('pointerup', () => {
  if (mouseHeld) {
    mouseHeld = false;
    syncHolding();
    release();
  }
});
canvas.addEventListener('wheel', (e) => {
  if (state.phase === 'waiting') {
    state.lureDepth = Math.max(0.05, Math.min(0.95, state.lureDepth + Math.sign(e.deltaY) * 0.08));
  }
}, { passive: true });

// ---- Frame loop: fixed logical 1280x720, letterboxed by CSS size ----
function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!state.paused) update(dt, t);
  const sx = canvas.width / W;
  const sy = canvas.height / H;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  drawScene(ctx, state, t);
  if (state.phase === 'title') drawTitle(ctx, state, t);
  else if (state.phase === 'dayend') { drawOverlay(ctx, state, t); drawDayEnd(ctx, state); }
  else drawOverlay(ctx, state, t);
  if (state.shopOpen) drawShop(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say('Dusk Pier Lantern Catch. Click or press space to fish.');
