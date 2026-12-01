// Weather you can see over the garden: drifting cloud shadows, rain and storm sheets with lightning, snow, falling
// leaves, bees and butterflies on fair days, and the light of the hour from dawn gold to lantern-blue night.
import { hash2 } from '../core/rng.js';
import { VIEW } from '../data/garden-layout.js';
import { SEASONS } from '../data/seasons.js';
import { ellipse } from './palette.js';

export function drawWeather(ctx, game, t) {
  const kind = game.weather.today;
  const season = SEASONS[game.season].id;
  cloudShadows(ctx, t, kind === 'sun' || kind === 'heat' ? 0.1 : 0.2);
  if (kind === 'sun' || kind === 'heat' || kind === 'cloud') critters(ctx, t, season);
  if (season === 'autumn') leaves(ctx, t);
  if (kind === 'rain' || kind === 'storm') rain(ctx, t, kind === 'storm' ? 380 : 220);
  if (kind === 'snow') snow(ctx, t);
  if (kind === 'frost') { ctx.fillStyle = 'rgba(220,238,255,0.14)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  if (kind === 'heat') { ctx.fillStyle = 'rgba(255,190,90,0.08)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  if (kind === 'storm' && (t % 7) < 0.12) { ctx.fillStyle = 'rgba(255,255,240,0.35)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  daylight(ctx, game);
}

function cloudShadows(ctx, t, alpha) {
  ctx.fillStyle = `rgba(30,40,60,${alpha})`;
  for (let i = 0; i < 4; i++) {
    const x = ((hash2(i, 71) * 1400 + t * 14) % 1500) - 250, y = 120 + hash2(i, 72) * 520;
    for (let k = 0; k < 4; k++) { ellipse(ctx, x + k * 46, y + Math.sin(k * 2.1) * 14, 70, 34); ctx.fill(); }
  }
}

function rain(ctx, t, n) {
  ctx.fillStyle = 'rgba(40,60,90,0.18)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.strokeStyle = 'rgba(200,225,245,0.6)'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (hash2(i, 81) * VIEW.w + t * 120) % VIEW.w, y = (hash2(i, 82) * VIEW.h + t * 700) % VIEW.h;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,240,255,0.55)';
  for (let i = 0; i < 40; i++) { // splashes
    const ph = (t * 2 + hash2(i, 83)) % 1;
    ellipse(ctx, hash2(i, 84) * VIEW.w, hash2(i, 85) * VIEW.h, 2 + ph * 6, 1 + ph * 2); ctx.stroke();
  }
}

function snow(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 180; i++) {
    const x = (hash2(i, 91) * VIEW.w + Math.sin(t + i) * 20) % VIEW.w, y = (hash2(i, 92) * VIEW.h + t * 40) % VIEW.h;
    ellipse(ctx, x, y, 1.6 + hash2(i, 93) * 1.6, 1.6 + hash2(i, 93) * 1.6); ctx.fill();
  }
}

function leaves(ctx, t) {
  for (let i = 0; i < 18; i++) {
    const x = (hash2(i, 101) * VIEW.w + t * 30 + Math.sin(t + i) * 30) % VIEW.w, y = (hash2(i, 102) * VIEW.h + t * 35) % VIEW.h;
    ctx.fillStyle = ['#d9743a', '#c9502a', '#e6a23a'][i % 3];
    ellipse(ctx, x, y, 4, 2.2, t * 2 + i); ctx.fill();
  }
}

function critters(ctx, t, season) {
  if (season === 'winter') return;
  for (let i = 0; i < 4; i++) { // butterflies
    const x = 140 + hash2(i, 111) * 700 + Math.sin(t * 0.6 + i) * 90, y = 160 + hash2(i, 112) * 380 + Math.sin(t * 1.3 + i * 2) * 40;
    const flap = Math.abs(Math.sin(t * 12 + i));
    ctx.fillStyle = ['#f4f0f8', '#f7c22a', '#e8a0c8', '#9ad0f0'][i];
    ellipse(ctx, x - 3, y, 4 * flap + 1, 5, -0.4); ctx.fill();
    ellipse(ctx, x + 3, y, 4 * flap + 1, 5, 0.4); ctx.fill();
    ctx.fillStyle = '#3a2a1f'; ctx.fillRect(x - 0.6, y - 3, 1.2, 6);
  }
  for (let i = 0; i < 5; i++) { // bees
    const x = 100 + hash2(i, 121) * 800 + Math.cos(t * 1.8 + i) * 30, y = 150 + hash2(i, 122) * 400 + Math.sin(t * 2.6 + i) * 18;
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(ctx, x - 1, y - 3, 2.6, 1.8, -0.5); ctx.fill();
    ctx.fillStyle = '#f2b72a'; ellipse(ctx, x, y, 3.4, 2.4); ctx.fill();
    ctx.fillStyle = '#2a1e14'; ctx.fillRect(x - 0.5, y - 2.4, 1.3, 4.8);
  }
}

/** Morning gold, bright noon, amber dusk, blue night with lit lanterns of fireflies. */
function daylight(ctx, game) {
  const h = game.clock / 60;
  let col = null;
  if (h < 8) col = `rgba(255,190,120,${(8 - h) * 0.07})`;
  else if (h > 17 && h < 20) col = `rgba(240,140,70,${(h - 17) * 0.07})`;
  else if (h >= 20) col = `rgba(30,40,90,${Math.min(0.5, 0.2 + (h - 20) * 0.06)})`;
  if (col) { ctx.fillStyle = col; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  if (h >= 20) {
    for (let i = 0; i < 24; i++) {
      const x = hash2(i, 131) * VIEW.w + Math.sin(game.clock * 0.05 + i) * 10, y = 100 + hash2(i, 132) * 560;
      ctx.fillStyle = 'rgba(250,240,150,0.85)'; ellipse(ctx, x, y, 2, 2); ctx.fill();
      ctx.fillStyle = 'rgba(250,240,150,0.18)'; ellipse(ctx, x, y, 7, 7); ctx.fill();
    }
  }
}
