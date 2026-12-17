// Playwright bot for Trang IV: plays the intended solution and tries the cheats.
// Run: node tools/verify-level4.js   (needs index.html built by tools/build.py)
const { chromium } = require('playwright');
const path = require('path');

const BOT = () => {
  const C = window.CHRONO, G = C.G, DT = C.DT;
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
  const ph = (o) => ((W().clock + (o.offset || 0)) % o.period + o.period) % o.period;
  const laser = id => W().lasers.find(l => l.id === id);
  const btn = id => W().buttons.find(b => b.id === id);
  const mover = id => W().movers.find(m => m.id === id);
  const lever = id => W().levers.find(l => l.id === id);
  const gate = id => W().gates.find(g => g.id === id);
  const M = () => W().monsters[0];
  const mx = () => M().x + M().w / 2, mfeet = () => M().y + M().h;
  const place = (x, feetY) => { const p = P(); p.x = x - p.w / 2; p.y = feetY - p.h; p.vx = p.vy = 0; step(5); };
  const fresh = () => { release(); C.startLevel(4); G.dialog = null; G.dialogQ = []; step(5); };
  window.BOT = { C, G, DT, P, W, cx, feet, step, until, release, tap, jump, runTo, ph, laser, btn, mover, lever, gate, M, mx, mfeet, place, fresh };
};

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CHRONO && CHRONO.G.scene === 'title', null, { timeout: 20000 });
  await page.evaluate(BOT);
  const run = fn => page.evaluate(fn);
  const shot = async name => { await page.evaluate(() => { CHRONO.G.dialog = null; CHRONO.G.dialogQ = []; CHRONO.render(); });
    if (process.env.SHOTS) await page.screenshot({ path: path.resolve(process.env.SHOTS, name + '.png') }); };

  /* ---------------- FULL SOLUTION ---------------- */
  const zone1 = await run(() => {
    const { C, G, P, W, cx, step, until, tap, runTo } = BOT;
    const out = []; try { C.manual(true); C.startLevel(4); step(10);
    const [G1, G2] = W().gears;
    runTo(300);
    // ghost 1: run straight into the first pair of gears — the recording ends on contact
    tap('rec'); C.hold('right', true); until(() => !G.rec || P().dead, 900); C.hold('right', false);
    out.push(`ghost 1 recorded into G1 (auto-rewind): ghosts=${G.ghosts.length} Zero back at x=${cx().toFixed(0)} alive=${!P().dead}`);
    // ghost 2: follow ghost 1 through the jammed G1 and into G2
    tap('rec'); C.hold('right', true); until(() => !G.rec || P().dead, 900); C.hold('right', false);
    out.push(`ghost 2 recorded through G1 into G2: ghosts=${G.ghosts.length} alive=${!P().dead}`);
    const t0 = W().clock; C.hold('right', true); until(() => cx() >= 840 || P().dead, 900); C.hold('right', false);
    out.push(`dash through both jams: alive=${!P().dead} t=${(W().clock - t0).toFixed(2)} s · G1 jammed ${(W().clock - G1.jamAt).toFixed(2)} s ago, G2 ${(W().clock - G2.jamAt).toFixed(2)} s ago`);
    step(30); out.push(`ZONE1 cp1=${W().checkpoints[0].active} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 1: gear mill —\n  ' + zone1.join('\n  '));

  const zone2 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, tap, jump, runTo, mover, M, mx, mfeet } = BOT;
    const out = []; try {
    until(() => !W().gears[0].jam && !W().gears[1].jam, 900);
    runTo(860); step(30);
    out.push(`at the cave mouth: Glitch ${M().state} at x=${mx().toFixed(0)}`);
    // the decoy: drop into the hole, run to the dead end of the tunnel, rewind before it bites
    tap('rec'); C.hold('right', true); until(() => cx() >= 1000 || P().dead, 300); C.hold('right', false);
    until(() => (P().grounded && feet() > 1300) || P().dead, 300);
    C.hold('left', true); until(() => cx() <= 690 || P().dead, 400); C.hold('left', false);
    until(() => P().dead || (mfeet() > 1300 && Math.abs(mx() - cx()) < 260), 600);
    out.push(`decoy recorded (${G.rec.t.toFixed(2)} s), Glitch in the tunnel at x=${mx().toFixed(0)}, Zero alive=${!P().dead}`);
    tap('rec');
    const t1 = W().clock;
    until(() => mfeet() > 1150 || P().dead, 800);
    out.push(`after the rewind the Glitch chases the ghost into the hole at +${(W().clock - t1).toFixed(2)} s (target: ${M().target === P() ? 'Zero' : 'ghost'})`);
    C.hold('right', true); until(() => cx() >= 935 || P().dead, 300); jump(); until(() => P().grounded || P().dead, 200); C.hold('jump', false);
    until(() => cx() >= 1615 || P().dead, 600); C.hold('right', false);
    const pis = mover('piston'); const tOn = W().clock - t1;
    let leftArena = -1;
    until(() => { if (leftArena < 0 && P().y + P().h / 2 < 960) leftArena = W().clock - t1; return pis.y <= 680 || P().dead; }, 600);
    out.push(`on the piston at +${tOn.toFixed(2)} s, out of the Glitch's reach at +${leftArena.toFixed(2)} s (ghost eaten at +${(W().lastEatAt - t1).toFixed(2)} s; Glitch now ${M().state} at x=${mx().toFixed(0)})`);
    runTo(1720); step(40);
    out.push(`ZONE2 key 1=${W().keys[0].got} cp2=${W().checkpoints[1].active} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 2: decoy pit —\n  ' + zone2.join('\n  '));
  await shot('l4_zone2');

  const zone3 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, tap, runTo, mover, lever, btn, gate, ph } = BOT;
    const out = []; try {
    runTo(1800); until(() => (P().grounded && feet() === 1000) || P().dead, 300);
    const L1 = mover('L1'); runTo(2180);
    // ghost 1: from lift 1 to lever S1 (held)
    tap('rec'); runTo(2000); step(10); tap('rec');
    until(() => L1.y === 640 && P().grounded, 900);
    out.push(`lift 1 up (ghost 1 holds S1=${lever('S1').on}), Zero on the walkway: feet=${feet()}`);
    // ghost 2: stand on S2
    runTo(2290); tap('rec'); step(15); tap('rec'); step(5);
    const T = gate('T'); until(() => T.open >= 1, 200);
    out.push(`ghost 2 holds S2=${btn('S2').pressed}, gate T open=${T.open}`);
    // the pendulum wave: start the dash on the beat
    const P1 = W().pends[0]; until(() => { const q = ph(P1); return q >= 2.15 && q < 2.16; }, 500);
    const t0 = W().clock; C.hold('right', true); until(() => cx() >= 2900 || P().dead, 600); C.hold('right', false);
    out.push(`dash through 3 pendulums started at phase 2.15 s: alive=${!P().dead} (${(W().clock - t0).toFixed(2)} s), S3 pulled=${lever('S3').on}`);
    const L2 = mover('L2'); runTo(2960); until(() => L2.y === 400 || P().dead, 400);
    runTo(3060); step(30);
    out.push(`ZONE3 key 2=${W().keys[1].got} cp3=${W().checkpoints[2].active} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 3: chain corridor —\n  ' + zone3.join('\n  '));
  await shot('l4_zone3');

  const zone4 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, tap, jump, runTo, laser } = BOT;
    const out = []; try {
    const L4 = laser('L4'), S = W().seesaw;
    until(() => L4.live, 500); until(() => !L4.live, 500);
    C.hold('right', true); until(() => (P().grounded && feet() > 500) || P().dead, 300); C.hold('right', false);
    out.push(`dropped past the laser: alive=${!P().dead}`);
    runTo(3340);
    tap('rec'); runTo(3180); step(10); tap('rec');                 // the ghost weighs the left end down
    until(() => Math.abs(S.angle + S.maxA) < 1e-6 && P().grounded, 300);
    runTo(3346); out.push(`riding the raised tip: feet=${feet().toFixed(1)} (beam at y ${L4.y})`);
    until(() => L4.live, 500); until(() => !L4.live, 500);
    C.hold('right', true); jump(); until(() => P().grounded || P().dead, 200); C.hold('jump', false); C.hold('right', false); step(20);
    out.push(`jumped through the beam's gap onto ledge M: alive=${!P().dead} feet=${feet()}`);
    runTo(3452); C.hold('right', true); jump(); step(5); until(() => P().grounded || P().dead, 200); C.hold('jump', false); C.hold('right', false); step(10);
    out.push(`highest ledge: keys=${W().keyCount}/3`);
    C.hold('left', true); until(() => cx() < 3498, 120); C.hold('left', false); until(() => P().grounded && feet() === 440, 120);
    C.hold('right', true); until(() => feet() === 640 || P().dead, 300); C.hold('right', false);
    until(() => W().lock.open || P().dead, 400);
    out.push(`triple lock: ${W().lock.broken}/3 chains broken, open=${W().lock.open}`);
    runTo(3518); step(10);
    out.push(`COMPLETE=${!!G.complete} time=${G.stats.time.toFixed(1)} ghosts=${G.stats.ghosts} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 4: triple lock —\n  ' + zone4.join('\n  '));
  await shot('l4_complete');

  /* ---------------- CHEATS & EDGE CASES ---------------- */
  const cheats = await run(() => {
    const { C, G, P, W, cx, feet, step, until, release, tap, jump, runTo, ph, laser, gate, M, mx, mfeet, place, fresh } = BOT;
    const out = [];
    // A: Zero walks into the gears
    try { fresh(); place(300, 1080); const d0 = G.stats.deaths; C.hold('right', true); until(() => P().dead, 300); release();
      out.push(`A walk into G1: died=${G.stats.deaths > d0} cause=${P().cause} → ${P().cause === 'gear' ? 'blocked ✓' : '✗'}`); } catch (e) { out.push('A ERR ' + e.message); }
    // B: the jam lasts exactly JAM_TIME, and the bite is deadly again the very tick it ends
    try { fresh(); place(300, 1080); const G1 = W().gears[0];
      tap('rec'); C.hold('right', true); until(() => !G.rec, 900); release();
      until(() => G1.jam, 600); const at = G1.jamAt; let ticks = 0; until(() => { if (G1.jam) { ticks++; return false; } return true; }, 700);
      const held = ticks * C.DT;
      fresh(); const H1 = W().gears[0]; place(300, 1080); tap('rec'); C.hold('right', true); until(() => !G.rec, 900); release(); until(() => H1.jam, 600);
      until(() => C.JAM_TIME - (W().clock - H1.jamAt) <= 0.05, 600);
      place(H1.x, 1080); const aliveInGap = !P().dead;
      until(() => !H1.jam || P().dead, 60);
      out.push(`B jam held ${held.toFixed(3)} s (JAM_TIME ${C.JAM_TIME}) · Zero in the gap 0.05 s before: alive=${aliveInGap}, when it bites: dead=${P().dead} (${P().cause}) → ${Math.abs(held - C.JAM_TIME) < C.DT + 1e-9 && aliveInGap && P().dead ? 'exact ✓' : '✗'}`);
    } catch (e) { out.push('B ERR ' + e.message); }
    // C: only one ghost — G2 still bites
    try { fresh(); place(300, 1080); tap('rec'); C.hold('right', true); until(() => !G.rec, 900); release();
      C.hold('right', true); until(() => P().dead || cx() > 840, 600); release();
      out.push(`C one ghost, run through both: dead=${P().dead} cause=${P().cause} → ${P().dead && P().cause === 'gear' ? 'blocked ✓' : '✗'}`); } catch (e) { out.push('C ERR ' + e.message); }
    // D: no decoy — straight for the piston
    try { fresh(); place(860, 1080); W().checkpoints[0].active = true; step(30);
      C.hold('right', true); until(() => cx() >= 935 || P().dead, 300); jump(); until(() => P().dead || cx() >= 1615, 600); release();
      out.push(`D no decoy, dash for the piston: dead=${P().dead} cause=${P().cause} best x=${cx().toFixed(0)} → ${P().dead && P().cause === 'glitch' ? 'caught ✓' : '✗'}`); } catch (e) { out.push('D ERR ' + e.message); }
    // E: jump over the Glitch (it pounces)
    try { fresh(); place(1100, 1080); C.hold('right', true); until(() => P().dead || mx() - cx() < 150, 300); jump(); until(() => P().dead || cx() > mx() + 60, 200); release(); step(120);
      out.push(`E jump over the charging Glitch: dead=${P().dead} cause=${P().cause} → ${P().dead ? 'caught ✓' : '✗'}`); } catch (e) { out.push('E ERR ' + e.message); }
    // F: it never leaves its page (lure it to the cave mouth, step back out)
    try { fresh(); place(1060, 1080); let dir = 'left'; C.hold(dir, true);
      until(() => { if (cx() < 990 && dir === 'left') { C.hold('left', false); dir = 'right'; C.hold('right', true); } else if (cx() > 1060 && dir === 'right') { C.hold('right', false); dir = 'left'; C.hold('left', true); } return P().dead || (M().state !== 'patrol' && mx() - cx() < 200); }, 1500); release();
      const lured = M().state; runTo(860); let minX = 1e9;
      const ar = C.LEVEL4.glitches[0].arena; let outside = 0;
      for (let i = 0; i < 900; i++) { C.step(1); const m = M(), mcx = m.x + m.w / 2, mcy = m.y + m.h / 2;
        if (!ar.some(r => mcx >= r[0] && mcx <= r[0] + r[2] && mcy >= r[1] - 40 && mcy <= r[1] + r[3])) outside++;
        if (mcy < 1080) minX = Math.min(minX, m.x); }
      out.push(`F lure to the mouth (${lured}) and back off: frames outside its arena=${outside}, min x on the cave floor=${minX > 1e8 ? "— (stayed in the pit)" : minX.toFixed(0)} (edge 920), Zero alive=${!P().dead} → ${outside === 0 && minX >= 920 && !P().dead ? 'stays ✓' : '✗'}`); } catch (e) { out.push('F ERR ' + e.message); }
    // G: gate T without ghost 2
    try { fresh(); for (const pd of W().pends) pd.len = 12; place(2400, 640); C.hold('right', true); step(300); release();
      out.push(`G gate T without S2: best x=${cx().toFixed(0)} (gate at 2860) → ${cx() < 2860 ? 'blocked ✓' : '✗'}`); } catch (e) { out.push('G ERR ' + e.message); }
    // H: the pendulum wave — sweep the start phase of a straight dash
    try { const res = [];
      for (let k = 0; k < 64; k++) { fresh(); const T = gate('T'); T.cond = 'flag:openT'; W().flags.openT = true; place(2300, 640); step(40);
        const q = k * 0.05, P1 = W().pends[0]; until(() => Math.abs(ph(P1) - q) < C.DT / 2 + 1e-9, 500);
        C.hold('right', true); until(() => P().dead || cx() >= 2850, 500); release(); res.push(P().dead ? '.' : '#'); }
      const okN = res.filter(r => r === '#').length;
      out.push(`H dash start phase 0→3.2 s (step 0.05): ${res.join('')} → ${okN}/64 phases survive (≈${(okN * 0.05).toFixed(2)} s per 3.2 s cycle), wrong phase dies ✓`); } catch (e) { out.push('H ERR ' + e.message); }
    // I: zone 4 without the seesaw ghost
    try { let best = 1e9;
      for (const x0 of [3160, 3200, 3260, 3320, 3380, 3420]) { fresh(); W().lasers[0].offIf = 'flag:always'; W().flags.always = true; place(x0, 640);
        C.hold('right', true); jump(); for (let i = 0; i < 90; i++) { C.step(1); best = Math.min(best, feet()); } release(); }
      fresh(); W().lasers[0].offIf = 'flag:always'; W().flags.always = true; place(3060, 400); C.hold('right', true); jump(); for (let i = 0; i < 120; i++) { C.step(1); if (cx() > 3400 && P().grounded) best = Math.min(best, feet()); } release();
      out.push(`I no ghost on the seesaw: best feet reached ${best.toFixed(0)} near ledge M (440) → ${best > 470 ? 'blocked ✓' : 'check'}`); } catch (e) { out.push('I ERR ' + e.message); }
    // J: jumping off the raised tip while the beam is lit
    try { fresh(); place(3340, 640); const S = W().seesaw, L4 = W().lasers[0];
      tap('rec'); runTo(3180); step(10); tap('rec'); until(() => Math.abs(S.angle + S.maxA) < 1e-6, 300); runTo(3346);
      until(() => L4.live, 500); step(30); const d0 = G.stats.deaths; C.hold('right', true); jump(); until(() => P().dead || P().grounded, 200); release();
      out.push(`J jump through the lit beam: died=${G.stats.deaths > d0} cause=${P().cause} → ${P().cause === 'laser' ? 'blocked ✓' : '✗'}`); } catch (e) { out.push('J ERR ' + e.message); }
    // K: two keys at the door
    try { fresh(); W().keyCount = 2; place(3540, 640); step(300);
      out.push(`K at the door with 2 keys: lock started=${W().lock.t >= 0} door=${W().door.open} complete=${!!G.complete} → ${!W().door.open && !G.complete ? 'locked ✓' : '✗'}`); } catch (e) { out.push('K ERR ' + e.message); }
    // L: rewinding rewinds the Glitch too
    try { fresh(); place(860, 1080); step(20); const before = mx();
      tap('rec'); C.hold('right', true); until(() => cx() >= 940, 100); C.hold('right', false); C.hold('left', true); until(() => cx() <= 880, 200); release(); step(40);
      const mid = mx(); tap('rec'); const after = mx();
      out.push(`L world rewind: Glitch x ${before.toFixed(0)} → chased to ${mid.toFixed(0)} → rewound to ${after.toFixed(0)} → ${Math.abs(after - before) < 30 && Math.abs(mid - before) > 60 ? 'restored ✓' : '✗'}`); } catch (e) { out.push('L ERR ' + e.message); }
    return out;
  });
  console.log('— Cheats & edge cases —\n  ' + cheats.join('\n  '));
  console.log('page errors:', errors.length ? errors.slice(0, 5) : 'none');
  await b.close();
})();
