// Bramblewick Allotment: boots the game, runs the frame loop (clock, gardener, feedback) and paints each frame in
// layers: garden, weather, panels, HUD, night ledger. `?shot=<name>` loads a screenshot scenario and freezes time;
// `?new` starts a fresh garden instead of the saved one.
import { createGame, DAY_END } from './sim/game-state.js';
import { plotAt } from './sim/garden-actions.js';
import { loadGame } from './core/save-slot.js';
import { attachControls, sleep } from './play/controls.js';
import { updateGardener } from './play/gardener-motion.js';
import { drawGarden } from './render/garden-scene.js';
import { drawWeather } from './render/sky-and-weather.js';
import { drawHud } from './render/hud.js';
import { drawAlmanac, drawMarket, drawNightLedger, drawHelp } from './render/overlays.js';
import { drawParticles, spawnParticles } from './render/particles.js';
import { drawPlotInspector } from './render/plot-inspector.js';
import { buildScenario } from './shots/scenarios.js';
import { SEASONS } from './data/seasons.js';

const W = 1280, H = 800;
const MINUTES_PER_SECOND = 2.5; // a garden day (6 am to 2 am) lasts about eight minutes

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const view = { overlay: 'help', hits: [], toasts: [], particles: [], now: 0, wokeAt: -9, mouse: { x: 0, y: 0 }, mouseActive: false, hoverPlot: null, nightFade: 1 };
const session = { game: null, view, keys: new Set(), frozenT: null };

if (shot) {
  const s = buildScenario(shot);
  session.game = s.game;
  view.overlay = s.overlay;
  view.hoverPlot = s.hoverPlot;
  session.frozenT = 3.3;
  view.now = session.frozenT;
  if (s.toast) view.toasts.push({ text: s.toast, until: 1e9 });
  if (s.hoverPlot && s.game.player.pose === 'pour') { // the frozen frame catches the splash mid-air
    spawnParticles(view.particles, 'water', s.hoverPlot.x + 28, s.hoverPlot.y + 38, view.now - 0.22);
    s.game.fx.push({ x: s.hoverPlot.x + 28, y: s.hoverPlot.y + 4, text: 'Watered', color: '#bfe6ff', t0: view.now - 0.35, life: 1.1 });
  }
} else {
  session.game = (!params.has('new') && loadGame()) || createGame((Date.now() % 100000) + 1);
}

function fit() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  session.pixel = (W * scale * dpr) / W;
}
window.addEventListener('resize', fit);
fit();
attachControls(canvas, session);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const frozen = session.frozenT !== null;
  if (!frozen) {
    view.now += dt;
    update(dt);
  }
  render(frozen ? session.frozenT : view.now);
  requestAnimationFrame(frame);
}

function update(dt) {
  const { game } = session;
  if (!view.overlay) {
    game.clock += dt * MINUTES_PER_SECOND;
    if (game.clock >= DAY_END) sleep(session, true);
  }
  if (view.overlay === 'night') view.nightFade = Math.min(1, view.nightFade + dt * 2);
  updateGardener(game, session.keys, dt);
  view.hoverPlot = view.mouseActive && view.mouse.x < 1000 ? plotAt(game, view.mouse.x, view.mouse.y) : null;
  game.fx = game.fx.filter((p) => view.now - p.t0 < p.life);
  view.particles = view.particles.filter((p) => view.now - p.t0 < p.life);
}

function render(t) {
  const { game } = session;
  ctx.setTransform(session.pixel, 0, 0, session.pixel, 0, 0);
  view.hits = [];
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1000, H); ctx.clip();
  drawGarden(ctx, game, t, view);
  drawParticles(ctx, view.particles, t);
  drawWeather(ctx, game, t);
  if (!view.overlay) drawPlotInspector(ctx, game, view.hoverPlot);
  if (view.overlay === 'almanac') drawAlmanac(ctx, game, view, t);
  if (view.overlay === 'market') drawMarket(ctx, game, view);
  ctx.restore();
  const panelHits = view.overlay === 'market' ? view.hits.slice() : [];
  drawHud(ctx, game, view, t);
  view.hits.unshift(...panelHits);
  if (view.overlay === 'night') drawNightLedger(ctx, game, view);
  if (view.overlay === 'help') drawHelp(ctx);
  announce(game);
}

let lastAnnounce = '';
function announce(game) {
  const line = `${SEASONS[game.season].name} day ${game.day}, ${game.coins} coins`;
  if (line !== lastAnnounce) {
    lastAnnounce = line;
    document.getElementById('status').textContent = line;
  }
}

requestAnimationFrame(frame);
