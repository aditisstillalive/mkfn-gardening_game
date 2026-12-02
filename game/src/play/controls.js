// Keyboard and mouse to game commands: tools, seeds, plots, the well, market, almanac, sleep. Mouse positions
// arrive in the game's own 1280 x 800 coordinates (the canvas scales to the window).
import { unlockAudio, SFX } from '../core/audio.js';
import { saveGame } from '../core/save-slot.js';
import { CROPS } from '../data/crops.js';
import { PROPS } from '../data/garden-layout.js';
import { SEASONS } from '../data/seasons.js';
import { TOOLS } from '../data/progression.js';
import { plotAt, useTool, refillCan } from '../sim/garden-actions.js';
import { endDay } from '../sim/day-cycle.js';
import { buySeeds, buyUpgrade, deliverOrder, sellCrop } from '../sim/market.js';
import { report, toast } from './feedback.js';
import { walkToPlot, walkTo, facingPoint } from './gardener-motion.js';

export function attachControls(canvas, session) {
  const { view } = session;
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 800 };
  };
  canvas.addEventListener('mousemove', (e) => {
    view.mouse = toGame(e);
    view.mouseActive = true;
  });
  canvas.addEventListener('mouseleave', () => { view.mouseActive = false; });
  canvas.addEventListener('mousedown', (e) => {
    unlockAudio();
    view.mouse = toGame(e);
    click(session, view.mouse);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { // scrolls the market's price board
    if (view.overlay !== 'market') return;
    e.preventDefault();
    view.boardTop = Math.max(0, (view.boardTop ?? 0) + Math.sign(e.deltaY));
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!e.repeat) key(session, e.code);
    session.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => session.keys.delete(e.code));
  window.addEventListener('blur', () => session.keys.clear());
}

function key(session, code) {
  const { game, view } = session;
  if (view.overlay === 'help') { view.overlay = null; return; }
  if (view.overlay === 'night') { if (code === 'Space' || code === 'Enter' || code === 'Escape') wake(session); return; }
  if (code === 'Escape') { view.overlay = null; return; }
  if (code === 'Tab') { view.overlay = view.overlay === 'almanac' ? null : 'almanac'; SFX.click(); return; }
  if (code === 'KeyM') { view.overlay = view.overlay === 'market' ? null : 'market'; SFX.click(); return; }
  if (code === 'KeyH') { view.overlay = 'help'; return; }
  const tool = TOOLS.find((t) => `Digit${t.key}` === code);
  if (tool) { game.tool = tool.id; SFX.click(); return; }
  if (code === 'KeyQ' || code === 'KeyR') { cycleSeed(game, code === 'KeyQ' ? -1 : 1); game.tool = 'seeds'; SFX.click(); return; }
  if (code === 'KeyZ' || code === 'Enter') { sleep(session); return; }
  if ((code === 'Space' || code === 'KeyE') && !view.overlay) {
    const aim = view.mouseActive && view.mouse.x < 1000 ? view.mouse : facingPoint(game);
    if (nearWell(aim)) { report(game, view, refillCan(game), PROPS.well); return; }
    const plot = plotAt(game, aim.x, aim.y);
    if (plot) act(session, plot);
  }
}

function click(session, at) {
  const { game, view } = session;
  if (view.overlay === 'help') { view.overlay = null; return; }
  if (view.overlay === 'night') { wake(session); return; }
  const hit = [...view.hits].reverse().find((h) => at.x >= h.x && at.x <= h.x + h.w && at.y >= h.y && at.y <= h.y + h.h);
  if (hit) { command(session, hit.action); return; }
  if (view.overlay) { if (at.x < 1000) view.overlay = null; return; }
  if (at.x >= 1000) return;
  if (nearWell(at)) { walkTo(game, PROPS.well.x + 56, PROPS.well.y + 24); report(game, view, refillCan(game), PROPS.well); return; }
  const c = PROPS.cart, b = PROPS.board;
  if ((at.x > c.x && at.x < c.x + c.w && at.y > c.y && at.y < c.y + c.h) || (at.x > b.x && at.x < b.x + b.w && at.y > b.y && at.y < b.y + b.h)) { view.overlay = 'market'; SFX.click(); return; }
  if (at.x > 880 && at.y < 100) { sleep(session); return; } // the cottage door
  const plot = plotAt(game, at.x, at.y);
  if (plot) act(session, plot);
  else walkTo(game, at.x, at.y);
}

function act(session, plot) {
  const { game, view } = session;
  if (!game.beds[plot.bed].locked) walkToPlot(game, plot);
  report(game, view, useTool(game, plot), plot);
}

function command(session, a) {
  const { game, view } = session;
  if (a.type === 'tool') { game.tool = a.id; SFX.click(); }
  else if (a.type === 'seed') { game.seedSel = a.id; game.tool = 'seeds'; SFX.click(); }
  else if (a.type === 'sell') {
    const r = sellCrop(game, a.id, 999);
    if (r) { SFX.coins(); toast(view, `Sold ${r.n} for ${r.total}c`); }
  } else if (a.type === 'buy') {
    const r = buySeeds(game, a.id, a.qty);
    if (r) { SFX.coins(); toast(view, `Bought ${r.qty} seeds for ${r.cost}c`); } else { SFX.fail(); toast(view, 'Not enough coins', true); }
  } else if (a.type === 'upgrade') {
    if (buyUpgrade(game, a.id)) { SFX.coins(); toast(view, 'Upgrade built!'); }
  } else if (a.type === 'deliver') {
    const o = deliverOrder(game, a.id);
    if (o) { SFX.coins(); toast(view, `Order delivered: +${o.reward}c`); }
  }
}

function cycleSeed(game, dir) {
  const season = SEASONS[game.season].id;
  const list = CROPS.filter((c) => (game.seeds[c.id] ?? 0) > 0 || c.seasons.includes(season)).map((c) => c.id);
  const i = list.indexOf(game.seedSel);
  game.seedSel = list[(i + dir + list.length) % list.length];
}

const nearWell = (p) => Math.hypot(p.x - PROPS.well.x, p.y - PROPS.well.y + 10) < 48;

export function sleep(session, dozed = false) {
  const { game, view } = session;
  if (view.overlay === 'night') return;
  endDay(game);
  saveGame(game);
  view.overlay = 'night';
  view.nightFade = 0;
  SFX.night();
  if (dozed) toast(view, 'You dozed off in the garden at 2 am', true);
}

function wake(session) {
  const { game, view } = session;
  view.overlay = null;
  view.wokeAt = view.now;
  game.player.x = 500; game.player.y = 330; game.player.dir = 'down'; game.player.tx = null;
  toast(view, `Good morning: ${SEASONS[game.season].name} ${game.day}`);
}
