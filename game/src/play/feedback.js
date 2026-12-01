// Turns every outcome into feedback the same frame it happens: a floating pop over the plot, a toast for
// failures, a sound, and the gardener's pose (pour, dig, pick).
import { SFX } from '../core/audio.js';
import { PLOT } from '../data/garden-layout.js';
import { spawnParticles } from '../render/particles.js';

const COLORS = { till: '#f3d9a8', sow: '#c8f0a0', water: '#bfe6ff', refill: '#bfe6ff', harvest: '#ffe27a', compost: '#e0c8a0', coins: '#ffe27a' };
const POSES = { water: ['pour', 0.75], till: ['dig', 0.35], harvest: ['pick', 0.3], sow: ['pick', 0.25], compost: ['dig', 0.3] };

export function report(game, view, outcome, at = null) {
  if (!outcome) return;
  if (!outcome.ok) {
    toast(view, outcome.text, true);
    SFX.fail();
    return;
  }
  SFX[outcome.kind]?.();
  if (at) {
    const x = at.x + (at.c !== undefined ? PLOT / 2 : 0), y = at.y + (at.c !== undefined ? PLOT / 3 : 0);
    spawnParticles(view.particles, outcome.kind, x, y + 20, view.now);
    game.fx.push({ x, y, text: outcome.text, color: COLORS[outcome.kind] ?? '#fff', t0: view.now, life: 1.1, crop: outcome.crop ?? null });
    if (game.fx.length > 30) game.fx.shift();
  }
  const pose = POSES[outcome.kind];
  if (pose) {
    game.player.pose = pose[0];
    game.player.poseT = 0;
    game.player.poseLen = pose[1];
    game.player.target = at && at.c !== undefined ? { x: at.x + PLOT / 2, y: at.y + PLOT * 0.6 } : null;
  }
}

export function toast(view, text, bad = false) {
  view.toasts.push({ text, bad, until: view.now + 2.2 });
  if (view.toasts.length > 8) view.toasts.shift();
}
