// The living water: ambient fish, bubbles, splash particles, floating text.
import { SPECIES } from './species.js';

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 302;
export const FLOOR_Y = 700;

export function makeFish(rand, species, x, y) {
  return {
    species,
    x, y,
    dir: rand() < 0.5 ? -1 : 1,
    speed: 22 + rand() * 38,
    phase: rand() * Math.PI * 2,
    scale: 0.8 + rand() * 0.5,
    curious: 0,
  };
}

export function seedSchool(rand) {
  const school = [];
  const ambient = SPECIES.filter((s) => !s.boot);
  for (let i = 0; i < 11; i++) {
    const sp = ambient[Math.floor(rand() * Math.min(ambient.length, 5))];
    const y = SURFACE_Y + 46 + sp.depth * (FLOOR_Y - SURFACE_Y - 90) + (rand() - 0.5) * 60;
    school.push(makeFish(rand, sp, 420 + rand() * 560, Math.min(FLOOR_Y - 40, Math.max(SURFACE_Y + 40, y))));
  }
  return school;
}

// Ambient fish cruise; when a lure is in the water the nearest ones drift to it.
export function updateSchool(school, dt, lure, t) {
  for (const f of school) {
    f.phase += dt * 6;
    let vx = f.dir * f.speed;
    let vy = Math.sin(t * 1.3 + f.phase) * 9;
    if (lure) {
      const dx = lure.x - f.x;
      const dy = lure.y - f.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 300 && dist > 46) {
        vx += (dx / dist) * 55;
        vy += (dy / dist) * 42;
        f.dir = dx >= 0 ? 1 : -1;
      } else if (dist <= 46) {
        // Circle the lure, tempted.
        vx = Math.cos(t * 2.2 + f.phase) * 34;
        vy = Math.sin(t * 2.2 + f.phase) * 20;
        f.dir = vx >= 0 ? 1 : -1;
      }
    }
    f.x += vx * dt;
    f.y += vy * dt;
    if (f.x < 395) { f.x = 395; f.dir = 1; }
    if (f.x > 985) { f.x = 985; f.dir = -1; }
    f.y = Math.max(SURFACE_Y + 34, Math.min(FLOOR_Y - 34, f.y));
  }
}

export function makeParticles() { return []; }

export function splash(particles, x, y, count, color = '#dff4ff', power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
    const sp = (60 + Math.random() * 190) * power;
    particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.55 + Math.random() * 0.5,
      age: 0,
      size: 2 + Math.random() * 4,
      color,
      gravity: 520,
    });
  }
}

export function bubbles(particles, x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 14,
      vy: -(26 + Math.random() * 44),
      life: 1.1 + Math.random(),
      age: 0,
      size: 2 + Math.random() * 5,
      color: 'rgba(200,240,255,0.75)',
      gravity: -30,
      bubble: true,
    });
  }
}

export function sparkle(particles, x, y, count, color = '#ffd94e') {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 130;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + Math.random() * 0.6, age: 0,
      size: 2 + Math.random() * 3.5, color, gravity: 120,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.bubble && p.y > SURFACE_Y + 4 && p.vy > 0) p.age = p.life;
  }
}
