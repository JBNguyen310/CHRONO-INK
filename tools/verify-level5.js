// Playwright bot for Trang V: plays the intended route (no ghosts — [R] is locked), the ending, and the edge cases.
// Run: node tools/verify-level5.js   (needs index.html built by tools/build.py)
const { chromium } = require('playwright');
const path = require('path');

const BOT = () => {
  const C = window.CHRONO, G = C.G, DT = C.DT;
  const P = () => G.player, W = () => G.level;
  const cx = () => P().x + P().w / 2, cy = () => P().y + P().h / 2, feet = () => P().y + P().h;
  const step = (n = 1) => { for (let i = 0; i < n; i++) { C.step(1); if (P().dead) return false; } return true; };
  const until = (cond, max = 1200) => { for (let i = 0; i < max; i++) { if (cond()) return true; C.step(1); } return cond(); };
  const release = () => { C.hold('left', false); C.hold('right', false); C.hold('jump', false); };
  const tap = a => { C.tap(a); C.step(1); };
  const runTo = (x, max = 1500) => {
    const dir = x > cx() ? 'right' : 'left'; C.hold(dir, true);
    const ok = until(() => P().dead || (dir === 'right' ? cx() >= x : cx() <= x), max);
    C.hold(dir, false); until(() => Math.abs(P().vx) < 1 || P().dead, 120); return ok && !P().dead;
  };
  // jump towards dir, keep steering until the centre passes `releaseAt`, then land
  const hop = (dir, releaseAt) => {
    C.hold(dir, true); C.hold('jump', true); C.tap('jump'); C.step(1);
    until(() => P().dead || (dir === 'right' ? cx() >= releaseAt : cx() <= releaseAt), 200); C.hold(dir, false);
    until(() => P().dead || (P().grounded && P().vy === 0), 200); C.hold('jump', false); step(6);
    return !P().dead;
  };
  const laser = id => W().lasers.find(l => l.id === id);
  const ph = l => ((W().clock + (l.offset || 0)) % l.period + l.period) % l.period;
  const soul = i => W().souls[i - 1];
  // ride the wind column: bang-bang steering towards the middle of the shaft
  const ride = (until_, max = 900) => { const mid = W().wind.x + W().wind.w / 2;
    for (let i = 0; i < max; i++) { if (P().dead || until_()) break;
      const want = cx() < mid - 8 ? 'right' : cx() > mid + 8 ? 'left' : null;
      C.hold('left', want === 'left'); C.hold('right', want === 'right'); C.step(1); }
    C.hold('left', false); C.hold('right', false); return !P().dead; };
  const place = (x, feetY) => { const p = P(); p.x = x - p.w / 2; p.y = feetY - p.h; p.vx = p.vy = 0; step(5); };
  const fresh = () => { release(); C.startLevel(5); G.dialog = null; G.dialogQ = []; step(5); };
  window.BOT = { C, G, DT, P, W, cx, cy, feet, step, until, release, tap, runTo, hop, laser, ph, soul, ride, place, fresh };
};

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CHRONO && CHRONO.G.scene === 'title', null, { timeout: 20000 });
  await page.evaluate(BOT);
  const run = fn => page.evaluate(fn);
  const shot = async name => { if (process.env.SHOTS) { await page.evaluate(() => CHRONO.render()); await page.screenshot({ path: path.resolve(process.env.SHOTS, name + '.png') }); } };

  /* ---------------- FULL ROUTE ---------------- */
  const zone1 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, tap, runTo, hop, soul } = BOT;
    const out = []; try { C.manual(true); C.startLevel(5); step(10);
    // [R] is refused
    tap('rec'); step(2);
    out.push(`[R] pressed: recording=${!!G.rec} ghosts=${G.ghosts.length} refusal shown=${G.floaters.some(f => f.denied)} HUD shake=${G.rLock.shake > 0}`);
    runTo(1100); C.hold('left', true); until(() => P().grounded && feet() > 1000, 200); C.hold('left', false);
    runTo(900); out.push(`down into the pit: on the step feet=${feet()}`);
    hop('left', 790); out.push(`→ pillar A: feet=${feet()} x=${cx().toFixed(0)} alive=${!P().dead}`);
    hop('left', 600); out.push(`→ pillar B (narrow): feet=${feet()} x=${cx().toFixed(0)} alive=${!P().dead}`);
    hop('left', 470); out.push(`→ pillar C: feet=${feet()} x=${cx().toFixed(0)} alive=${!P().dead}`);
    runTo(440); step(30);
    out.push(`Self 1 merged=${soul(1).merged} souls=${W().soulCount}/3 dialog="${G.dialog && G.dialog.text}"`);
    hop('left', 270); runTo(240); step(10); out.push(`→ pillar D, memory 1=${W().memories[0].got}`);
    hop('right', 420); hop('right', 570); hop('right', 750); hop('right', 900);
    out.push(`back on the step: feet=${feet()} x=${cx().toFixed(0)} alive=${!P().dead}`);
    runTo(1010); hop('right', 1045); hop('right', 1110);
    out.push(`ZONE1 back in the hall: feet=${feet()} deaths=${G.stats.deaths} souls=${W().soulCount}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 1: spike pit —\n  ' + zone1.join('\n  '));

  const zone2 = await run(() => {
    const { C, G, P, W, cx, cy, feet, step, until, runTo, hop, soul, ride } = BOT;
    const out = []; try {
    runTo(1096); hop('left', 990); out.push(`hall → corridor: feet=${feet()} x=${cx().toFixed(0)}`);
    runTo(860); step(20); out.push(`lamp 2 lit=${W().checkpoints[1].active}`);
    C.hold('left', true); until(() => cx() < 700, 200); C.hold('left', false);
    const t0 = W().clock; let maxSway = 0, centred = false;
    ride(() => { if (Math.abs(cx() - 600) < 10) centred = true; if (centred) maxSway = Math.max(maxSway, Math.abs(cx() - 600)); return cy() <= W().wind.top + 12; });
    out.push(`rode the wind to the top in ${(W().clock - t0).toFixed(2)} s, held within ${maxSway.toFixed(0)} px of the middle against the sway, alive=${!P().dead}`);
    C.hold('left', true); until(() => P().dead || (P().grounded && feet() === 400), 300); C.hold('left', false);
    runTo(200); step(10); out.push(`lever K pulled=${W().levers[0].on} (cage open=${W().gates[0].open})`);
    runTo(100); step(10); out.push(`memory 2=${W().memories[1].got}`);
    C.hold('right', true); until(() => P().dead || (cx() > 760 && P().grounded), 600); C.hold('right', false);
    out.push(`crossed the column to the cage ledge: feet=${feet()} alive=${!P().dead}`);
    runTo(1000); step(30); out.push(`Self 2 merged=${soul(2).merged} souls=${W().soulCount}/3`);
    C.hold('right', true); until(() => P().dead || (P().grounded && feet() === 1000 && cx() > 1100), 400); C.hold('right', false);
    out.push(`ZONE2 dropped back into the hall: feet=${feet()} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 2: wind tower —\n  ' + zone2.join('\n  '));

  const zone3 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, runTo, hop, laser, ph, soul } = BOT;
    const out = []; try {
    const LA = laser('LA'), LB = laser('LB');
    runTo(2040);
    until(() => ph(LA) >= 1.1 && ph(LA) < 1.12, 400); hop('right', 2110); out.push(`→ S1: feet=${feet()} alive=${!P().dead}`);
    runTo(2140); until(() => ph(LA) >= 1.1 && ph(LA) < 1.12, 400); hop('right', 2265);
    out.push(`→ S2 across beam LA while it was off: feet=${feet()} alive=${!P().dead}`);
    runTo(2300); until(() => ph(LB) >= 1.1 && ph(LB) < 1.12, 400); hop('right', 2425);
    out.push(`→ S3 across beam LB while it was off: feet=${feet()} alive=${!P().dead}`);
    C.hold('right', true); until(() => W().glassBroken || P().dead, 120);
    out.push(`pushed into the crack: glass broken=${W().glassBroken}`);
    until(() => P().dead || (P().grounded && feet() === 1000), 300); runTo(2740); C.hold('right', false); step(30);
    out.push(`Self 3 merged=${soul(3).merged} souls=${W().soulCount}/3`);
    until(() => W().lock.open, 300); step(2);
    out.push(`3/3: gate open=${W().lock.open} door=${W().door.open} lasers live=${LA.live || LB.live} aura=${W().aura.toFixed(2)}`);
    runTo(1500); step(5);
    out.push(`walked into the Central Gate: complete=${!!G.complete} time=${G.stats.time.toFixed(1)} deaths=${G.stats.deaths} memories=${G.stats.memories}/2`);
    until(() => G.scene === 'ending', 400); out.push(`scene → ${G.scene}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 3: mirror glass —\n  ' + zone3.join('\n  '));

  await shot('l5_ending_lines');
  const ending = await run(() => {
    const { C, G, until, tap } = BOT; const out = []; try {
    const E = G.end; let lines = 0;
    for (let i = 0; i < 40 && E.phase === 'lines'; i++) { tap('confirm'); if (E.chars >= 1) lines = E.idx + 1; C.step(30); }
    out.push(`typed ${lines} ending lines, phase=${E.phase}`);
    C.step(Math.round(5.2 / C.DT)); C.render();
    out.push(`final frame: buttons=${E.btns.map(b => b.i).join(',')} selected=${E.sel}`);
    tap('right'); tap('confirm'); out.push(`[→][Enter] → page picker open=${E.choose}`);
    tap('pause'); out.push(`[Esc] → picker open=${E.choose}`);
    tap('left'); tap('confirm'); out.push(`[←][Enter] CHƠI LẠI TỪ ĐẦU → scene=${G.scene} page="${G.cut && G.cut.page}"`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Ending —\n  ' + ending.join('\n  '));

  /* ---------------- EDGE CASES ---------------- */
  const cheats = await run(() => {
    const { C, G, P, W, cx, cy, feet, step, until, release, runTo, hop, laser, ph, place, fresh, ride } = BOT;
    const out = [];
    // A: let the wind carry Zero without steering
    try { let dead = 0, n = 0;
      for (const t0 of [0, 0.6, 1.2, 1.8]) { fresh(); W().clock = t0; place(760, 920); C.hold('left', true); until(() => cx() < 700, 100); C.hold('left', false);
        until(() => P().dead || cy() <= W().wind.top + 12, 900); n++; if (P().dead) dead++; }
      fresh(); place(760, 920); C.hold('left', true); until(() => cx() < 700, 100); C.hold('left', false);
      const ok = ride(() => cy() <= W().wind.top + 12);
      out.push(`A wind without steering: died ${dead}/${n} times (cause spike) · steering to the middle: alive=${ok} → ${dead > 0 && ok ? 'needs steering ✓' : '✗'}`);
    } catch (e) { out.push('A ERR ' + e.message); }
    // B: the wind lifts Zero, it never pins it into a wall
    try { fresh(); place(760, 920); C.hold('left', true); let stuck = 0, lastY = 1e9;
      for (let i = 0; i < 600 && !P().dead; i++) { C.step(1); if (i % 60 === 59) { if (Math.abs(P().y - lastY) < 0.5 && cy() > W().wind.top + 40) stuck++; lastY = P().y; } }
      release(); out.push(`B holding left into the west wall in the wind: stuck checks=${stuck} dead=${P().dead}(${P().cause}) → ${stuck === 0 ? 'never pinned ✓' : '✗'}`);
    } catch (e) { out.push('B ERR ' + e.message); }
    // C: the glass does not break from the floor
    try { fresh(); place(2440, 1000); W().lasers.forEach(l => { l.offIf = 'flag:never'; l.period = 1e9; l.on = 0; });
      C.hold('right', true); step(120); release();
      out.push(`C push the glass at floor level: broken=${W().glassBroken} → ${!W().glassBroken ? 'only the crack breaks ✓' : '✗'}`);
    } catch (e) { out.push('C ERR ' + e.message); }
    // D: crossing a lit beam kills
    try { fresh(); place(2140, 900); const LA = laser('LA'); until(() => ph(LA) < 0.02, 400); hop('right', 2265);
      out.push(`D jump S1 → S2 while LA is lit: dead=${P().dead} cause=${P().cause} → ${P().dead && P().cause === 'laser' ? 'blocked ✓' : '✗'}`);
    } catch (e) { out.push('D ERR ' + e.message); }
    // E: the gate stays shut with two Selves
    try { fresh(); W().souls[0].merged = W().souls[1].merged = true; W().soulCount = 2; place(1440, 1000); runTo(1500); step(200);
      out.push(`E at the gate with 2/3: open=${W().lock.open} complete=${!!G.complete} → ${!W().lock.open && !G.complete ? 'locked ✓' : '✗'}`);
    } catch (e) { out.push('E ERR ' + e.message); }
    // F: falling into the pit respawns at the lamp, merged Selves stay merged
    try { fresh(); W().souls[0].merged = true; W().soulCount = 1; place(660, 1300); until(() => P().dead, 200); until(() => !P().dead, 300);
      out.push(`F fall into the spikes: died, respawned x=${cx().toFixed(0)}, souls still ${W().soulCount}/3 → ${W().soulCount === 1 ? 'kept ✓' : '✗'}`);
    } catch (e) { out.push('F ERR ' + e.message); }
    // G: the cage holds Self 2 until lever K
    try { fresh(); place(860, 400); C.hold('right', true); step(120); release();
      out.push(`G walk into the closed cage: x=${cx().toFixed(0)} (bars at 930) merged=${W().souls[1].merged} → ${!W().souls[1].merged ? 'caged ✓' : '✗'}`);
    } catch (e) { out.push('G ERR ' + e.message); }
    // H: the soul lock is exact — open 1.3 s after the third merge, no earlier
    try { fresh(); W().souls[0].merged = W().souls[1].merged = true; W().soulCount = 2; place(2700, 1000); W().glassBroken = true;
      C.hold('right', true); until(() => W().souls[2].merged, 300); release(); const t0 = W().clock; until(() => W().lock.open, 400);
      const dt = W().clock - t0; out.push(`H third merge → locks burst at 0.9 s, gate open after ${dt.toFixed(2)} s → ${Math.abs(dt - 1.3) < 0.02 ? '✓' : '✗'}`);
    } catch (e) { out.push('H ERR ' + e.message); }
    return out;
  });
  console.log('— Edge cases —\n  ' + cheats.join('\n  '));
  console.log('page errors:', errors.length ? errors : 'none');
  await b.close();
})();
