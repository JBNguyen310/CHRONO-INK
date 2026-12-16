// Playwright bot for Trang II: plays the intended solution and tries the cheats.
// Run: node tools/verify-level2.js   (needs index.html built by tools/build.py)
const { chromium } = require('playwright');
const path = require('path');

const BOT = () => {
  const C = window.CHRONO, G = C.G, DT = 1 / 120;
  const P = () => G.player, W = () => G.level;
  const cx = () => P().x + P().w / 2, feet = () => P().y + P().h;
  const step = (n = 1) => { for (let i = 0; i < n; i++) { C.step(1); if (P().dead) return false; } return true; };
  const until = (cond, max = 1200) => { for (let i = 0; i < max; i++) { if (cond()) return true; C.step(1); } return cond(); };
  const release = () => { C.hold('left', false); C.hold('right', false); C.hold('jump', false); };
  const tap = a => { C.tap(a); C.step(1); };
  const jump = () => { C.hold('jump', true); C.tap('jump'); C.step(1); };
  const runTo = (x, max = 1500) => {               // run until centre reaches x, then brake
    const dir = x > cx() ? 'right' : 'left'; C.hold(dir, true);
    const ok = until(() => P().dead || (dir === 'right' ? cx() >= x : cx() <= x), max);
    C.hold(dir, false); until(() => Math.abs(P().vx) < 1 || P().dead, 120); return ok && !P().dead;
  };
  const settle = () => until(() => P().grounded || P().dead, 300);
  const hop = () => { jump(); until(() => P().vy >= 0 || P().dead, 200); C.hold('jump', false); };   // full-height jump
  window.BOT = { C, G, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle };
};

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CHRONO && CHRONO.G.scene === 'title', null, { timeout: 20000 });
  await page.evaluate(BOT);
  const run = fn => page.evaluate(fn);
  const shot = async name => { await page.evaluate(() => CHRONO.render()); await page.screenshot({ path: path.resolve(process.env.SHOTS || '/tmp', name + '.png') }); };

  /* ---------------- FULL SOLUTION ---------------- */
  const log = await run(() => {
    const { C, G, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle } = BOT;
    const out = []; try { C.manual(true); C.startLevel(2); step(10);
    const S = W().seesaw, [stoneA, stoneB] = W().stones, [f1, f2] = W().falls;
    // ---- Zone 1: ghost 1 at the wall base ----
    tap('rec'); runTo(625); step(30); tap('rec');                 // blocked by the wall, then rewind
    const g1 = G.ghosts[0];
    until(() => g1.phase === 'stone', 1500); out.push(`g1 petrified at x=${g1.x.toFixed(0)} feet=${(g1.y + g1.h).toFixed(0)}`);
    runTo(625); hop(); settle();
    out.push(`on g1 head: ${P().ground === g1}`);
    // ---- ghost 2: wait a beat on g1's head, jump, stop recording at the apex ----
    tap('rec'); step(120); jump(); until(() => P().vy >= 0, 200); tap('rec'); release();
    const g2 = G.ghosts[1];
    // after rewind Zero stands on g1 again: hop straight up onto g2's head before it jumps
    hop(); until(() => P().grounded && P().ground === g2, 200);
    out.push(`on g2 head before launch: ${P().ground === g2}`);
    until(() => g2.phase === 'stone', 400);
    out.push(`g2 petrified in mid-air, feet=${(g2.y + g2.h).toFixed(0)} (floor 1320) → Zero feet ${feet().toFixed(0)}`);
    C.hold('right', true); jump(); until(() => P().grounded || P().dead, 300); step(30); release();
    out.push(`ZONE1 top reached: ${feet() === 1000 && cx() > 640}  (feet ${feet().toFixed(0)}, x ${cx().toFixed(0)}) cp1=${W().checkpoints[0].active}`);
    // ---- Zone 2: record the stone push ----
    runTo(722); step(20);
    tap('rec'); C.hold('right', true);
    until(() => P().x + P().w >= 752, 100); hop();
    until(() => P().grounded, 200);
    if (P().standStone) { release(); runTo(1000); C.hold('right', true); }
    until(() => stoneA.x >= 1239.5 || P().dead, 900); step(20); release(); tap('rec');
    out.push(`stone restored by rewind: x=${stoneA.x.toFixed(0)}  ghosts=${G.ghosts.length}`);
    // Zero drops down the well into the corridor and waits at the pit edge
    C.hold('right', true); until(() => feet() === 1320 && cx() > 800, 300); release(); runTo(1222); step(5);
    out.push(`waiting at pit edge x=${cx().toFixed(0)} feet=${feet()}`);
    until(() => stoneA.x >= 1239.5, 900);
    out.push(`stone on grate x=${stoneA.x.toFixed(0)}, fall1 blocked by stone: ${f1.blocker === stoneA}, ink stops at y=${f1.end.toFixed(0)}`);
    until(() => !f2.running && f2.head - f2.tail < 1, 900);   // fall 2 just switched off
    C.hold('right', true); jump(); until(() => (P().grounded && cx() > 1370) || P().dead, 200); release();
    out.push(`ZONE2 crossed: ${!P().dead && cx() > 1370} (stone corrosion ${stoneA.corr.toFixed(2)}s)`);
    runTo(1570); out.push(`cp2=${W().checkpoints[1].active}`);
    // ---- Zone 3: cross the seesaw to the right bank ----
    C.hold('right', true); until(() => cx() >= 1825, 400); jump(); until(() => P().grounded && feet() === 1240, 200);
    jump(); until(() => P().grounded && feet() === 1160, 200); release();
    C.hold('right', true); until(() => P().x + P().w >= 2650 || P().dead, 600); jump();
    until(() => (P().grounded && feet() === 1160 && cx() > 2690) || P().dead, 200); release();
    out.push(`right bank: ${!P().dead && cx() > 2690} x=${cx().toFixed(0)}`);
    // jump over the stone, then push it left onto the board's right end
    C.hold('right', true); until(() => P().x + P().w >= stoneB.x - 12, 200); jump(); until(() => P().grounded && cx() > stoneB.x + 50, 200); release(); step(10);
    C.hold('left', true); until(() => stoneB.ground === S || P().dead, 600); step(60); release(); step(80);
    out.push(`stone on seesaw: ${stoneB.ground === S} x=${stoneB.x.toFixed(0)} angle=${(S.angle * 180 / Math.PI).toFixed(1)}°`);
    // walk up to the raised left tip
    C.hold('left', true); until(() => cx() <= 2282 || P().dead, 600); release(); settle(); step(30);
    out.push(`left tip: feet=${feet().toFixed(0)} angle=${(S.angle * 180 / Math.PI).toFixed(1)}° onBoard=${P().ground === S}`);
    // record the ghost that jumps to the shelf and holds the button
    tap('rec'); C.hold('left', true); jump(); until(() => P().grounded || P().dead, 200); release();
    runTo(2200); step(30); const onShelf = feet() === 960; tap('rec');
    out.push(`shelf reached in recording: ${onShelf}`);
    const g3 = G.ghosts[G.ghosts.length - 1];
    until(() => W().door.open, 300); out.push(`door opened by ghost: ${W().door.open} (g3 ${g3.phase})`);
    // run down the board, hop the stone, exit
    C.hold('right', true); until(() => P().x + P().w >= stoneB.x - 26 || P().dead, 400); jump();
    until(() => G.complete || P().dead, 600); release();
    out.push(`LEVEL 2 COMPLETE: ${!!G.complete}  time ${G.stats.time.toFixed(1)}s ghosts ${G.stats.ghosts} deaths ${G.stats.deaths} memories ${G.stats.memories}/2`);
    } catch (e) { out.push('ERROR ' + e.message); }
    return out;
  });
  console.log('=== FULL SOLUTION ===\n' + log.join('\n'));
  await shot('l2_complete');

  /* ---------------- CHEATS ---------------- */
  const cheats = await run(() => {
    const { C, G, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle } = BOT;
    const out = []; try {
    // highest point Zero's feet reach within n ticks of a jump, and whether it ended on the wall top
    const climb = (n = 160) => { let best = feet(); C.hold('right', true); jump();
      for (let i = 0; i < n; i++) { C.step(1); best = Math.min(best, feet()); } release();
      return { best, top: feet() === 1000 && cx() > 640 }; };
    // A: ride ONE ghost that jumps from the floor and petrifies at its apex
    C.startLevel(2); step(10); runTo(560);
    tap('rec'); runTo(625); step(145); hop(); tap('rec');
    const a1 = G.ghosts[G.ghosts.length - 1];
    runTo(625); hop(); until(() => P().grounded, 200);
    const rode = P().ground === a1;
    until(() => a1.phase === 'stone', 400); let r = climb();
    out.push(`A ride 1 ghost (rode=${rode}, Zero feet ${feet().toFixed(0)} before jump): best feet ${r.best.toFixed(0)} vs wall top 1000 → ${r.top ? 'REACHED (bad)' : 'blocked'}`);
    // B: stack two STANDING ghosts, jump from the top one
    C.startLevel(2); step(10); runTo(560);
    tap('rec'); runTo(625); step(30); tap('rec');
    const b1 = G.ghosts[G.ghosts.length - 1]; until(() => b1.phase === 'stone', 600);
    tap('rec'); runTo(625); hop(); settle(); step(40); tap('rec');
    const b2 = G.ghosts[G.ghosts.length - 1]; until(() => b2.phase === 'stone', 600);
    runTo(625); hop(); settle(); hop(); settle();
    const onTop = P().ground === b2; r = climb();
    out.push(`B standing stack of 2 (on top ghost=${onTop}): best feet ${r.best.toFixed(0)} → ${r.top ? 'REACHED (bad)' : 'blocked'}`);
    // F: how forgiving is "press R at the top of the jump" for ghost 2? (±0.15 s should still work)
    const tol = [];
    for (const k of [-18, 0, 18]) {
      C.startLevel(2); step(10); tap('rec'); runTo(625); step(30); tap('rec');
      const t1 = G.ghosts[0]; until(() => t1.phase === 'stone', 1500); runTo(625); hop(); settle();
      tap('rec'); step(120); jump();
      if (k < 0) until(() => P().vy >= k / 120 * 2200, 200); else { until(() => P().vy >= 0, 200); step(k); }
      tap('rec'); release(); const t2 = G.ghosts[G.ghosts.length - 1];
      hop(); until(() => P().grounded, 200); until(() => t2.phase === 'stone', 400);
      C.hold('right', true); jump(); until(() => P().grounded || P().dead, 300); step(30); release();
      tol.push(`${k >= 0 ? '+' : ''}${(k / 120).toFixed(2)}s:${feet() === 1000 ? 'ok' : 'FAIL'}`);
    }
    out.push(`F ghost-2 apex timing tolerance: ${tol.join('  ')}`);
    // C: cross the pit without blocking fall 1, at every phase of the cycle
    let survived = 0, tries = 0;
    for (let ph = 0; ph < 5.5; ph += 0.1) {
      C.startLevel(2); step(2); const p = P(); p.x = 1212 - 1; p.y = 1320 - p.h; p.vx = 0; G.respawn = { x: 1226, y: 1320 };
      W().clock = ph; W().falls.forEach(f => { f.running = false; f.head = f.tail = f.top; });
      step(2); C.hold('right', true); jump();
      until(() => P().dead || (P().grounded && cx() > 1372), 200); release(); tries++;
      if (!P().dead && cx() > 1372) survived++;
    }
    out.push(`C pit without stone: survived ${survived}/${tries} phase offsets (want 0)`);
    // D: shelf straight from the bank (no seesaw)
    C.startLevel(2); step(2); { const p = P(); p.x = 2100; p.y = 1160 - p.h; }
    step(5); best = feet(); C.hold('right', true); jump(); until(() => { best = Math.min(best, feet()); return P().grounded && P().vy === 0 && best < feet(); }, 200); release();
    out.push(`D bank → shelf: best feet ${best.toFixed(0)} vs shelf 960 → ${feet() === 960 ? 'REACHED (bad)' : 'blocked'}`);
    // E: press the button yourself, then run for the door
    C.startLevel(2); step(2); { const p = P(); p.x = 2186; p.y = 960 - p.h; }
    step(20); const pressed = W().door.open; C.hold('right', true);
    until(() => G.complete || P().dead || cx() > 2950, 900); release();
    out.push(`E solo button (door open while standing: ${pressed}) → ${G.complete ? 'EXITED (bad)' : 'door closed / blocked'}`);
    } catch (e) { out.push('ERROR ' + e.message); }
    return out;
  });
  console.log('=== CHEATS ===\n' + cheats.join('\n'));
  console.log('page errors:', errors.length ? errors : 'none');
  await b.close();
})();
