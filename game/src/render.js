// All drawing: sunset sky, pier and fisherman, layered water, fish, HUD,
// catch log, shop and end-of-day panels. Canvas only, no image assets.
import { W, H, SURFACE_Y, FLOOR_Y } from './world.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(16,18,44,0.82)') {
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// One fish, drawn facing +x, centred on origin. size = body length.
export function drawFish(ctx, sp, size, phase, opts = {}) {
  const s = size;
  const wig = Math.sin(phase) * 0.16;
  ctx.save();
  if (sp.glow) { ctx.shadowColor = '#ffcf3f'; ctx.shadowBlur = 26; }
  if (sp.boot) {
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.moveTo(-s * 0.18, -s * 0.55);
    ctx.lineTo(s * 0.16, -s * 0.55);
    ctx.lineTo(s * 0.16, s * 0.18);
    ctx.lineTo(s * 0.62, s * 0.3);
    ctx.quadraticCurveTo(s * 0.72, s * 0.52, s * 0.4, s * 0.52);
    ctx.lineTo(-s * 0.18, s * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = sp.stripe;
    ctx.fillRect(-s * 0.18, -s * 0.55, s * 0.34, s * 0.14);
    ctx.restore();
    return;
  }
  if (sp.eel) {
    ctx.strokeStyle = sp.body;
    ctx.lineWidth = s * 0.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = -s * 0.7 + (i / 20) * s * 1.4;
      const py = Math.sin(phase + i * 0.55) * s * 0.16;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = sp.stripe;
    for (let i = 0; i < 5; i++) {
      const px = -s * 0.5 + i * s * 0.28;
      const py = Math.sin(phase + (i * 4 + 4) * 0.55) * s * 0.16;
      ctx.beginPath(); ctx.arc(px, py, s * 0.055, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.05, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16102e';
    ctx.beginPath(); ctx.arc(s * 0.65, -s * 0.05, s * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Tail
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(-s * 0.42, 0);
  ctx.rotate(wig);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-s * 0.34, -s * 0.3);
  ctx.quadraticCurveTo(-s * 0.22, 0, -s * 0.34, s * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Body
  const grad = ctx.createLinearGradient(0, -s * 0.3, 0, s * 0.3);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-s * 0.48, 0);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.34, s * 0.3, -s * 0.2);
  ctx.quadraticCurveTo(s * 0.58, -s * 0.06, s * 0.58, 0);
  ctx.quadraticCurveTo(s * 0.58, s * 0.08, s * 0.3, s * 0.22);
  ctx.quadraticCurveTo(-s * 0.1, s * 0.34, -s * 0.48, 0);
  ctx.fill();
  // Stripes
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp.stripe;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 3; i++) {
    const px = -s * 0.22 + i * s * 0.22;
    ctx.beginPath();
    ctx.ellipse(px, 0, s * 0.05, s * 0.3, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, -s * 0.27);
  ctx.quadraticCurveTo(s * 0.08, -s * 0.46, s * 0.26, -s * 0.22);
  ctx.quadraticCurveTo(s * 0.05, -s * 0.18, -s * 0.12, -s * 0.27);
  ctx.fill();
  ctx.save();
  ctx.translate(s * 0.18, s * 0.1);
  ctx.rotate(0.6 + wig);
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, s * 0.07, s * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Eye + mouth
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(s * 0.38, -s * 0.07, s * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14102a';
  ctx.beginPath(); ctx.arc(s * 0.405, -s * 0.07, s * 0.04, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,42,0.65)';
  ctx.lineWidth = Math.max(1.5, s * 0.025);
  ctx.beginPath();
  ctx.arc(s * 0.52, s * 0.03, s * 0.07, 0.3, 1.9);
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, '#2b1b5e');
  sky.addColorStop(0.42, '#7a2e6d');
  sky.addColorStop(0.72, '#e85d4f');
  sky.addColorStop(1, '#ffb35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SURFACE_Y);
  // Sun low over the water
  const sunX = 760, sunY = SURFACE_Y - 46;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,230,160,0.95)');
  glow.addColorStop(0.25, 'rgba(255,180,90,0.55)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
  // Stars fading in up top
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W;
    const y = (i * 67) % 110;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.globalAlpha = tw * (1 - y / 130);
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // Clouds
  ctx.fillStyle = 'rgba(66,32,86,0.75)';
  const cloud = (x, y, s) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 48 * s, y + 6 * s, 52 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 52 * s, y + 7 * s, 46 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(210 + Math.sin(t * 0.05) * 8, 74, 1);
  cloud(560, 48, 0.75);
  cloud(1030, 92, 1.15);
  cloud(880, 150, 0.6);
  // Distant headland + lighthouse
  ctx.fillStyle = '#3a2158';
  ctx.beginPath();
  ctx.moveTo(852, SURFACE_Y);
  ctx.quadraticCurveTo(930, SURFACE_Y - 82, 1030, SURFACE_Y - 58);
  ctx.quadraticCurveTo(1150, SURFACE_Y - 40, W, SURFACE_Y - 28);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  const lx = 934, ly = SURFACE_Y - 62;
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(lx - 9, ly - 64, 18, 64);
  ctx.fillStyle = '#d64541';
  ctx.fillRect(lx - 9, ly - 48, 18, 12);
  ctx.fillRect(lx - 9, ly - 24, 18, 12);
  ctx.fillStyle = '#2b1b4a';
  ctx.fillRect(lx - 12, ly - 78, 24, 14);
  const beam = ctx.createRadialGradient(lx, ly - 71, 2, lx, ly - 71, 90);
  beam.addColorStop(0, 'rgba(255,240,170,0.95)');
  beam.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.arc(lx, ly - 71, 90, 0, Math.PI * 2); ctx.fill();
  // Birds
  ctx.strokeStyle = 'rgba(30,16,54,0.9)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 5; i++) {
    const bx = 300 + i * 86 + Math.sin(t * 0.4 + i) * 14;
    const by = 96 + (i % 3) * 26 + Math.cos(t * 0.9 + i * 2) * 5;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, t) {
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  water.addColorStop(0, '#1b7f9e');
  water.addColorStop(0.3, '#14607f');
  water.addColorStop(0.7, '#0d3d63');
  water.addColorStop(1, '#082a4a');
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // Sun glitter path
  ctx.fillStyle = 'rgba(255,196,96,0.5)';
  for (let i = 0; i < 34; i++) {
    const y = SURFACE_Y + 8 + i * 11;
    const spread = 26 + i * 4.4;
    const x = 760 + Math.sin(t * 2.2 + i * 2.7) * spread * 0.55;
    const len = 16 + ((i * 37) % 40);
    ctx.globalAlpha = 0.55 - i * 0.013;
    rr(ctx, x - len / 2, y, len, 3.4, 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Light rays underwater
  ctx.fillStyle = 'rgba(150,225,255,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 470 + i * 130 + Math.sin(t * 0.3 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 44, SURFACE_Y);
    ctx.lineTo(x + 130, FLOOR_Y);
    ctx.lineTo(x + 30, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  // Sea floor, rocks, kelp, coral
  ctx.fillStyle = '#0a3350';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 6);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, FLOOR_Y - 12 + Math.sin(x * 0.02) * 8, x + 80, FLOOR_Y + 4);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#123f5e';
  for (const [x, s] of [[470, 46], [640, 30], [880, 54], [420, 24]]) {
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 4, s, s * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const x = 430 + i * 66;
    const sway = Math.sin(t * 1.1 + i * 1.3) * 10;
    ctx.strokeStyle = i % 2 ? '#1e8a6e' : '#27a37c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 8);
    ctx.quadraticCurveTo(x + sway, FLOOR_Y - 44, x + sway * 1.7, FLOOR_Y - 86 - (i % 3) * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8a70';
  for (const x of [545, 955]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 13 - 18, FLOOR_Y - 4 - (i % 2) * 12, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Surface waves
  ctx.strokeStyle = 'rgba(220,248,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.028 + t * 2.4) * 3.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160,225,250,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + 13 + Math.sin(x * 0.022 + t * 1.8 + 2) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawPier(ctx, t, rodTip, state) {
  // Posts into the water
  ctx.fillStyle = '#4a2e1c';
  for (const x of [36, 150, 262, 352]) ctx.fillRect(x, SURFACE_Y - 6, 20, 150);
  ctx.fillStyle = 'rgba(10,40,66,0.55)';
  for (const x of [36, 150, 262, 352]) ctx.fillRect(x, SURFACE_Y + 26, 20, 124);
  // Deck planks
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#8a5a34' : '#7a4e2c';
    ctx.fillRect(i * 40, SURFACE_Y - 22, 38, 20);
  }
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(0, SURFACE_Y - 4, 400, 8);
  // Lantern post
  const lx = 84;
  ctx.fillStyle = '#3c2617';
  ctx.fillRect(lx - 4, SURFACE_Y - 168, 8, 146);
  ctx.fillRect(lx - 4, SURFACE_Y - 168, 44, 7);
  const flicker = 0.9 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  const lampGlow = ctx.createRadialGradient(lx + 36, SURFACE_Y - 138, 4, lx + 36, SURFACE_Y - 138, 105 * flicker);
  lampGlow.addColorStop(0, 'rgba(255,214,120,0.85)');
  lampGlow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(lx + 36, SURFACE_Y - 138, 105 * flicker, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e1c10';
  rr(ctx, lx + 22, SURFACE_Y - 162, 28, 38, 5); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  rr(ctx, lx + 27, SURFACE_Y - 156, 18, 26, 4); ctx.fill();
  // Bucket + crate
  ctx.fillStyle = '#c94f3d';
  ctx.beginPath();
  ctx.moveTo(196, SURFACE_Y - 58); ctx.lineTo(238, SURFACE_Y - 58);
  ctx.lineTo(231, SURFACE_Y - 22); ctx.lineTo(203, SURFACE_Y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a63d2d';
  ctx.fillRect(193, SURFACE_Y - 64, 48, 8);
  ctx.fillStyle = '#9c6b3a';
  ctx.fillRect(128, SURFACE_Y - 62, 44, 40);
  ctx.strokeStyle = '#6e4823'; ctx.lineWidth = 3;
  ctx.strokeRect(128, SURFACE_Y - 62, 44, 40);
  ctx.beginPath();
  ctx.moveTo(128, SURFACE_Y - 62); ctx.lineTo(172, SURFACE_Y - 22);
  ctx.moveTo(172, SURFACE_Y - 62); ctx.lineTo(128, SURFACE_Y - 22);
  ctx.stroke();

  // Fisherman (side view, warm silhouette with rim light)
  const fx = 308, fy = SURFACE_Y - 22;
  const lean = state.phase === 'reeling' ? -0.14 - state.tension * 0.0012 : state.phase === 'charging' ? 0.1 : 0.03;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(lean);
  // Legs + boots
  ctx.strokeStyle = '#26355e';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-14, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(18, -4); ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(-26, -8, 24, 8);
  ctx.fillRect(10, -8, 24, 8);
  // Coat
  ctx.fillStyle = '#e0a32e';
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.quadraticCurveTo(16, -134, 20, -104);
  ctx.lineTo(16, -58);
  ctx.quadraticCurveTo(0, -50, -14, -58);
  ctx.lineTo(-18, -104);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c78d22';
  ctx.fillRect(-17, -84, 36, 7);
  // Head + hat
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(4, -144, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7d74';
  ctx.beginPath(); ctx.ellipse(4, -154, 26, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -156, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd94e';
  ctx.fillRect(-11, -159, 30, 5);
  // Arms to the rod grip
  ctx.strokeStyle = '#e0a32e';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(8, -118); ctx.lineTo(38, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -106); ctx.lineTo(30, -84); ctx.stroke();
  ctx.fillStyle = '#f2b98a';
  ctx.beginPath(); ctx.arc(39, -95, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: bends with tension / cast charge
  const grip = { x: fx + 40, y: fy - 96 };
  const bend = state.phase === 'reeling' ? state.tension * 0.55
    : state.phase === 'charging' ? -state.power * 0.35
    : state.phase === 'waiting' || state.phase === 'bite' ? 9 : 4;
  const tip = rodTip;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 16);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, Math.min(grip.y, tip.y) - 34 + bend, tip.x, tip.y + bend * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#d8dee8';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a94a8';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 9, 3.5, 0, Math.PI * 2); ctx.fill();
  return { x: tip.x, y: tip.y + bend * 0.4 };
}

export function drawScene(ctx, state, t) {
  drawSky(ctx, t);
  drawWater(ctx, t);
  // Ambient school
  for (const f of state.school) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir * f.scale, f.scale);
    ctx.globalAlpha = 0.92;
    drawFish(ctx, f.species, f.species.size, f.phase);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  const tip = drawPier(ctx, t, state.rodTip, state);

  // Line + lure / hooked fish
  const lure = state.lure;
  if (lure && state.phase !== 'aim' && state.phase !== 'charging') {
    ctx.strokeStyle = state.phase === 'reeling' && state.tension > 78 ? '#ff5a4e' : 'rgba(245,250,255,0.92)';
    ctx.lineWidth = state.phase === 'reeling' ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = state.phase === 'reeling' ? 6 : 42;
    ctx.quadraticCurveTo((tip.x + lure.x) / 2, Math.max(tip.y, lure.y) - sag, lure.x, lure.y);
    ctx.stroke();
  }
  if (state.phase === 'reeling' && state.hooked) {
    const h = state.hooked;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(-h.dir, 1);
    ctx.rotate(Math.sin(t * 9) * 0.22);
    drawFish(ctx, h.species, h.species.size * 1.25, t * 14);
    ctx.restore();
    // Splash ring where it thrashes near the surface
    if (h.y < SURFACE_Y + 90) {
      ctx.strokeStyle = 'rgba(230,250,255,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(h.x, SURFACE_Y + 4, 46 + Math.sin(t * 7) * 10, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (lure && (state.phase === 'waiting' || state.phase === 'bite' || state.phase === 'flying')) {
    // Bobber on the surface + lure below
    if (state.phase !== 'flying') {
      const bobY = SURFACE_Y + Math.sin(t * 2.6) * 3 + (state.phase === 'bite' ? 9 : 0);
      ctx.strokeStyle = 'rgba(245,250,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lure.x, bobY); ctx.lineTo(lure.x, lure.y); ctx.stroke();
      ctx.fillStyle = '#e64541';
      ctx.beginPath(); ctx.arc(lure.x, bobY, 10, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(lure.x, bobY, 10, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(lure.x, bobY + 5, 24 + Math.sin(t * 3) * 5, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Glowing lantern lure
    const lg = ctx.createRadialGradient(lure.x, lure.y, 2, lure.x, lure.y, 40);
    lg.addColorStop(0, 'rgba(255,220,130,0.95)');
    lg.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94e';
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07b1f';
    ctx.fillRect(lure.x - 2, lure.y - 13, 4, 7);
  }
  if (state.phase === 'bite') {
    const bx = lure.x, by = SURFACE_Y - 66 + Math.sin(t * 10) * 5;
    ctx.fillStyle = '#ffd94e';
    ctx.beginPath(); ctx.arc(bx, by, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b23c26'; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, '!', bx, by + 2, 42, '#b23c26', 'center', '900');
  }

  // Particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    text(ctx, f.str, f.x, f.y - f.age * 46, f.size, f.color, 'center', '900');
  }
  ctx.globalAlpha = 1;
}

function drawLog(ctx, state) {
  const x = 1006, y = 86, w = 258, h = 402;
  panel(ctx, x, y, w, h);
  text(ctx, "TODAY'S CATCH", x + w / 2, y + 30, 23, '#ffd97a', 'center', '900');
  text(ctx, `${state.catches.length} fish  ·  ${state.catchValue} coins`, x + w / 2, y + 60, 19, '#bfe8ff', 'center');
  ctx.strokeStyle = 'rgba(255,205,120,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 18, y + 80); ctx.lineTo(x + w - 18, y + 80); ctx.stroke();
  const rows = state.catches.slice(-6).reverse();
  if (rows.length === 0) {
    text(ctx, 'No fish yet.', x + w / 2, y + 130, 19, '#9fb4d8', 'center');
    text(ctx, 'Cast into the sunset!', x + w / 2, y + 160, 19, '#9fb4d8', 'center');
  }
  rows.forEach((c, i) => {
    const ry = y + 112 + i * 40;
    ctx.save();
    ctx.translate(x + 40, ry);
    drawFish(ctx, c.species, 44, i * 1.7);
    ctx.restore();
    text(ctx, c.species.name, x + 74, ry - 9, 17.5, '#ffffff');
    text(ctx, `${c.kg.toFixed(1)} kg · ${c.coins} coins`, x + 74, ry + 13, 15.5, '#ffd97a');
  });
  text(ctx, 'B  Shop & Sell', x + w / 2, y + h - 24, 17, '#8fd8c8', 'center');
}

function drawHud(ctx, state) {
  panel(ctx, 16, 14, 560, 58, 'rgba(16,18,44,0.78)');
  // Coin
  ctx.fillStyle = '#ffd94e';
  ctx.beginPath(); ctx.arc(48, 43, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c78d22'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'c', 48, 44, 19, '#8a5a10', 'center', '900');
  text(ctx, `${state.coins}`, 72, 43, 27, '#ffe9a8', 'left', '900');
  text(ctx, `CAUGHT ${state.catches.length}`, 196, 43, 23, '#ffffff', 'left', '900');
  const mins = Math.max(0, Math.floor(state.timeLeft / 60));
  const secs = Math.max(0, Math.floor(state.timeLeft % 60));
  const urgent = state.timeLeft < 30;
  text(ctx, `DAY ${mins}:${String(secs).padStart(2, '0')}`, 392, 43, 23, urgent ? '#ff8a7a' : '#bfe8ff', 'left', '900');
  // Best catch
  if (state.best) {
    panel(ctx, 592, 14, 398, 58, 'rgba(16,18,44,0.66)');
    text(ctx, `BEST  ${state.best.species.name} ${state.best.kg.toFixed(1)} kg`, 790, 43, 19, '#ffd97a', 'center');
  }
  drawLog(ctx, state);
}

function prompt(ctx, str, sub) {
  panel(ctx, 330, H - 96, 620, sub ? 78 : 56, 'rgba(16,18,44,0.85)');
  text(ctx, str, 640, H - (sub ? 70 : 68), 29, '#ffffff', 'center', '900');
  if (sub) text(ctx, sub, 640, H - 38, 18, '#bfe8ff', 'center');
}

export function drawOverlay(ctx, state, t) {
  drawHud(ctx, state);
  if (state.shopOpen) return; // the shop panel replaces the prompts
  const phase = state.phase;

  if (phase === 'aim') {
    // Aim arc preview
    const from = state.rodTip;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 1; i <= 9; i++) {
      const f = i / 9;
      const x = from.x + (state.aimX - from.x) * f;
      const y = from.y + (SURFACE_Y - from.y) * f - Math.sin(f * Math.PI) * 92;
      ctx.globalAlpha = 0.9 - f * 0.55;
      ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffd94e'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(state.aimX, SURFACE_Y + 4, 30 + Math.sin(t * 4) * 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    prompt(ctx, 'HOLD SPACE / MOUSE to charge your cast', 'Mouse or ← → aim · deeper water hides rarer fish');
  }
  if (phase === 'charging') {
    const w = 460, x = 640 - w / 2, y = H - 118;
    panel(ctx, x - 18, y - 40, w + 36, 96);
    text(ctx, 'CAST POWER', 640, y - 16, 20, '#ffd97a', 'center', '900');
    rr(ctx, x, y + 4, w, 26, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#3ecf8e'); grad.addColorStop(0.65, '#ffd94e'); grad.addColorStop(1, '#ff5a4e');
    rr(ctx, x, y + 4, Math.max(26, w * state.power / 100), 26, 13);
    ctx.fillStyle = grad; ctx.fill();
    text(ctx, 'RELEASE TO CAST!', 640, y + 48, 19, '#ffffff', 'center', '900');
  }
  if (phase === 'waiting') {
    prompt(ctx, state.nibbling ? 'Something is nibbling…' : 'Waiting for a bite…', 'W / S or wheel: raise / sink the lure · SPACE: reel in early');
  }
  if (phase === 'bite') {
    prompt(ctx, 'BITE! PRESS SPACE / CLICK NOW!', '');
  }
  if (phase === 'reeling' && state.hooked) {
    const w = 560, x = 640 - w / 2;
    panel(ctx, x - 20, H - 158, w + 40, 140);
    text(ctx, `HOOKED: ${state.hooked.species.name.toUpperCase()}`, 640, H - 132, 25, '#ffd97a', 'center', '900');
    // Tension bar
    text(ctx, 'LINE TENSION', x, H - 102, 16, '#ffb0a0', 'left', '900');
    rr(ctx, x, H - 92, w, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const tc = state.tension > 78 ? '#ff5a4e' : state.tension > 52 ? '#ffb35c' : '#3ecf8e';
    rr(ctx, x, H - 92, Math.max(24, w * state.tension / 100), 24, 12);
    ctx.fillStyle = tc; ctx.fill();
    ctx.strokeStyle = '#ff5a4e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w - 4, H - 96); ctx.lineTo(x + w - 4, H - 64); ctx.stroke();
    // Reel progress
    text(ctx, 'REELING IN', x, H - 52, 16, '#bfe8ff', 'left', '900');
    rr(ctx, x, H - 42, w, 20, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    rr(ctx, x, H - 42, Math.max(20, w * state.reelProgress / 100), 20, 10);
    ctx.fillStyle = '#4fc3e8'; ctx.fill();
    text(ctx, state.hooked.surging ? 'IT SURGES — LET GO!' : 'HOLD to reel · RELEASE when tension is red',
      640, H - 168 + 2, 19, state.hooked.surging ? '#ff8a7a' : '#ffffff', 'center', '900');
  }
  if (phase === 'caught' && state.lastCatch) {
    const c = state.lastCatch;
    const pop = Math.min(1, state.phaseTime * 3.2);
    const scale = 0.7 + 0.3 * pop;
    ctx.save();
    ctx.translate(640, 330);
    ctx.scale(scale, scale);
    panel(ctx, -280, -196, 560, 392, 'rgba(18,20,52,0.94)');
    text(ctx, c.species.rarity.toUpperCase() + ' CATCH!', 0, -152, 30,
      c.species.rarity === 'Legendary' ? '#ffd94e' : '#8fd8c8', 'center', '900');
    ctx.save();
    ctx.translate(0, -52 + Math.sin(t * 3) * 6);
    drawFish(ctx, c.species, 210, t * 7);
    ctx.restore();
    text(ctx, c.species.name, 0, 52, 40, '#ffffff', 'center', '900');
    text(ctx, `${c.kg.toFixed(2)} kg`, 0, 96, 27, '#bfe8ff', 'center');
    text(ctx, `+ ${c.coins} coins`, 0, 138, 31, '#ffd94e', 'center', '900');
    ctx.restore();
    prompt(ctx, `Catch #${state.catches.length} logged!  SPACE / CLICK to cast again`, '');
  }
  if (phase === 'snapped') {
    prompt(ctx, 'THE LINE SNAPPED! It got away…', 'Ease off when tension hits red · Strong Line helps (B)');
  }
  if (phase === 'escaped') {
    prompt(ctx, 'Too slow — it stole the bait!', 'Strike the instant the ! flashes');
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(8,8,28,0.62)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', 640, 320, 64, '#ffffff', 'center', '900');
    text(ctx, 'P to resume · M mute · B shop', 640, 384, 24, '#bfe8ff', 'center');
  }
}

export const SHOP_ITEMS = [
  { key: 'bait', name: 'Golden Bait', desc: 'Rare fish bite far more often', price: 60 },
  { key: 'line', name: 'Strong Line', desc: 'Tension rises much slower', price: 55 },
  { key: 'lantern', name: 'Lucky Lantern', desc: '+50% coins on every catch', price: 80 },
];

export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(8,8,28,0.66)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 96, 700, 528, 'rgba(18,20,52,0.97)');
  text(ctx, 'PIER SHOP', 640, 146, 44, '#ffd97a', 'center', '900');
  text(ctx, `Coins: ${state.coins}   ·   Catch value: ${state.catchValue}   ·   Fish: ${state.catches.length}`,
    640, 192, 22, '#bfe8ff', 'center');
  SHOP_ITEMS.forEach((item, i) => {
    const y = 232 + i * 104;
    const owned = state.upgrades[item.key];
    const afford = state.coins >= item.price;
    rr(ctx, 340, y, 600, 88, 14);
    ctx.fillStyle = owned ? 'rgba(62,207,142,0.2)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = owned ? '#3ecf8e' : 'rgba(255,205,120,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, `${i + 1}. ${item.name}`, 368, y + 30, 27, '#ffffff', 'left', '900');
    text(ctx, item.desc, 368, y + 62, 19, '#bfe8ff');
    text(ctx, owned ? 'OWNED' : `${item.price} coins`, 912, y + 44, 25,
      owned ? '#3ecf8e' : afford ? '#ffd94e' : '#ff8a7a', 'right', '900');
  });
  text(ctx, 'Press 1 / 2 / 3 to buy  ·  B or ESC to return to fishing', 640, 580, 21, '#ffffff', 'center', '900');
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,8,34,0.44)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'DUSK PIER', 640, 148, 92, '#ffe9a8', 'center', '900');
  text(ctx, 'L A N T E R N   C A T C H', 640, 214, 34, '#8fd8c8', 'center', '900');
  panel(ctx, 340, 262, 600, 252, 'rgba(16,18,44,0.9)');
  const lines = [
    'HOLD SPACE / MOUSE — charge & cast',
    'Strike when the ! flashes to hook',
    'HOLD to reel, RELEASE in the red',
    'Log, sell & upgrade at the pier shop (B)',
    'One sunset. Three minutes. Golden Koi?',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 308 + i * 42, 24, i === 4 ? '#ffd97a' : '#ffffff', 'center', i === 4 ? '900' : '700'));
  const pulse = 1 + Math.sin(t * 4) * 0.04;
  ctx.save();
  ctx.translate(640, 586);
  ctx.scale(pulse, pulse);
  rr(ctx, -220, -34, 440, 68, 34);
  ctx.fillStyle = '#e85d4f';
  ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'CLICK / SPACE TO FISH', 0, 2, 29, '#ffffff', 'center', '900');
  ctx.restore();
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(8,8,28,0.68)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 84, 680, 552, 'rgba(18,20,52,0.97)');
  text(ctx, 'THE SUN HAS SET', 640, 140, 46, '#ffd97a', 'center', '900');
  text(ctx, `You caught ${state.catches.length} fish worth ${state.catchValue} coins`,
    640, 192, 26, '#ffffff', 'center', '900');
  if (state.best) {
    ctx.save();
    ctx.translate(640, 282);
    drawFish(ctx, state.best.species, 170, 2);
    ctx.restore();
    text(ctx, `Best catch: ${state.best.species.name} — ${state.best.kg.toFixed(2)} kg (${state.best.coins} coins)`,
      640, 372, 24, '#ffd97a', 'center', '900');
  }
  const bySpecies = new Map();
  for (const c of state.catches) {
    const row = bySpecies.get(c.species.name) || { n: 0, coins: 0, species: c.species };
    row.n += 1; row.coins += c.coins;
    bySpecies.set(c.species.name, row);
  }
  [...bySpecies.values()].slice(0, 5).forEach((row, i) => {
    const y = 424 + i * 38;
    ctx.save(); ctx.translate(430, y); drawFish(ctx, row.species, 42, i); ctx.restore();
    text(ctx, `${row.species.name} × ${row.n}`, 468, y, 21, '#ffffff');
    text(ctx, `${row.coins} coins`, 850, y, 21, '#ffd97a', 'right');
  });
  text(ctx, `Final coins: ${state.coins + state.catchValue}   ·   SPACE / CLICK for a new day`,
    640, 600, 23, '#8fd8c8', 'center', '900');
}
