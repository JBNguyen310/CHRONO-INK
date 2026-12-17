// Playwright bot for Trang III: plays the intended solution and tries the cheats.
// Run: node tools/verify-level3.js   (needs index.html built by tools/build.py)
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
  const settle = () => until(() => P().grounded || P().dead, 300);
  const hop = () => { jump(); until(() => P().vy >= 0 || P().dead, 200); C.hold('jump', false); };   // full-height jump
  const ph = (o) => ((W().clock + (o.offset || 0)) % o.period + o.period) % o.period;
  const laser = id => W().lasers.find(l => l.id === id);
  const btn = id => W().buttons.find(b => b.id === id);
  const mover = id => W().movers.find(m => m.id === id);
  const place = (x, feetY) => { const p = P(); p.x = x - p.w / 2; p.y = feetY - p.h; p.vx = p.vy = 0; step(5); };
  window.BOT = { C, G, DT, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle, ph, laser, btn, mover, place };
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
    const { C, G, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle, laser, mover } = BOT;
    const out = []; try { C.manual(true); C.startLevel(3); step(10);
    const lift = mover('lift'), Z1 = laser('Z1');
    out.push(`glass gate closed at start: ${!W().flags.glass}`);
    // ---- Zone 1: record from the lift, run to A1 ----
    runTo(1060); out.push(`on lift: ${P().ground === lift}`);
    tap('rec'); runTo(560); step(10); tap('rec');
    out.push(`rewound onto lift x=${cx().toFixed(0)}, lift y=${lift.y}`);
    until(() => lift.y === 920 && P().grounded, 900);
    out.push(`lift top: lift.y=${lift.y} Zero feet=${feet()} (A1 held by ghost: ${W().buttons[0].pressed})`);
    // wait under the laser line for it to switch off, then dash through the corridor
    until(() => Z1.live, 600); until(() => !Z1.live, 600);
    C.hold('left', true); jump(); until(() => P().dead || (P().grounded && feet() === 880), 200); C.hold('jump', false);
    until(() => P().dead || P().x <= 840.5, 120);                 // hug the step, then hop onto it
    jump(); until(() => P().dead || (P().grounded && feet() === 840), 200); C.hold('jump', false);
    out.push(`corridor crossed alive: ${!P().dead} feet=${feet()} x=${cx().toFixed(0)} laser on=${Z1.live}`);
    release(); runTo(800);
    out.push(`ZONE1 cp1=${W().checkpoints[0].active} glass gate flag=${!!W().flags.glass}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 1 —\n  ' + zone1.join('\n  '));
  await shot('l3_zone1');

  const zone2 = await run(() => {
    const { C, G, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle, ph, laser, mover, btn } = BOT;
    const out = []; try {
    // climb to U: step S1, then the upper floor
    runTo(650); C.hold('right', true); jump(); until(() => P().grounded && feet() === 740, 200); C.hold('jump', false);
    runTo(735); C.hold('right', true); jump(); until(() => P().grounded && feet() === 640, 200); release();
    out.push(`upper floor U: feet=${feet()} x=${cx().toFixed(0)}`);
    runTo(1500); out.push(`on catwalk x=${cx().toFixed(0)}`);
    runTo(2160); out.push(`room A on B1: ${btn('B1').pressed} (passed glass gate) dead=${P().dead}`);
    const Z2 = laser('Z2'), Pm = mover('P'), [K1, K2] = W().spikesW;
    // ghost 1: run back over the abyss to lever G and hold it
    tap('rec'); runTo(1160); const recT = G.rec ? G.rec.t : -1; tap('rec');
    out.push(`ghost 1 recorded (${recT.toFixed(2)} s): run back to lever G`);
    // ghost 2: just stand on B1
    tap('rec'); step(14); tap('rec');
    out.push(`ghost 2 on B1, ghosts=${G.ghosts.length}, curtain on=${Z2.live}`);
    C.hold('right', true); until(() => cx() >= 2372, 300); jump(); until(() => P().grounded && feet() === 600, 200); release();
    runTo(2600); out.push(`shaft floor x=${cx().toFixed(0)} alive=${!P().dead} curtain on=${Z2.live}`);
    until(() => Pm.y === 360, 900); out.push(`ledge P lowered by ghost 1 at the lever: y=${Pm.y}, lever on=${W().levers[0].on}`);
    // onto E1 as soon as its spikes pull back
    until(() => !K1.out && ph(K1) < 1.62, 600);
    C.hold('right', true); hop(); until(() => P().dead || (P().grounded && feet() === 480), 200); release();
    out.push(`on E1: ${!P().dead && feet() === 480} x=${cx().toFixed(0)} K1 out=${K1.out}`);
    // leap to P when its spikes have pulled back while E1's are still in
    until(() => P().dead || (ph(K1) >= 2.62 && ph(K1) < 2.9), 400);
    C.hold('left', true); hop(); until(() => P().dead || (P().grounded && P().ground === Pm), 200); release();
    out.push(`on P: ${!P().dead && P().ground === Pm} K2 out=${K2.out}`);
    C.hold('left', true); hop(); until(() => P().dead || (P().grounded && feet() === 240), 200); release();
    out.push(`summit reached: ${!P().dead && feet() === 240} x=${cx().toFixed(0)}`);
    runTo(2480); out.push(`ZONE2 cp2=${W().checkpoints[1].active} deaths=${G.stats.deaths}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 2 —\n  ' + zone2.join('\n  '));
  await shot('l3_zone2');

  const zone3 = await run(() => {
    const { C, G, DT, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle, ph, laser, btn } = BOT;
    const out = []; try {
    const C1 = laser('C1'), C2 = laser('C2'), N1 = btn('N1'), N2 = btn('N2');
    // over the dais to the start spot west of it
    C.hold('left', true); until(() => cx() <= 2350, 200); jump(); until(() => P().grounded && cx() < 2240, 300); release();
    runTo(2210); settle(); out.push(`start spot x=${cx().toFixed(0)} feet=${feet()}`);
    // start the run so that C1 is off when we pass it (C2 is set 1.6 s later, same phase)
    until(() => { const k = ph(C1); return k > 0.85 && k < 0.95; }, 600);
    tap('rec'); C.hold('left', true);
    let hitC = false; until(() => { if (C1.live && Math.abs(cx() - 1800) < 20) hitC = true; return P().dead || N1.pressed; }, 700);
    const tPress = G.rec ? G.rec.t : -1; step(2); release(); tap('rec');
    out.push(`run to N1: pressed at ${tPress.toFixed(2)} s of the recording, alive=${!P().dead}, memories=${G.stats.memories}`);
    const gh = G.ghosts[G.ghosts.length - 1], mark = gh.marks.find(m => m.id === 'N1');
    out.push(`ghost mark for N1 at frame ${mark && mark.f} (= ${(mark.f * DT).toFixed(2)} s)`);
    // hop onto the dais so that N2 goes down in the same beat
    const T_JUMP = 0.57;
    until(() => (mark.f - gh.i) * DT <= T_JUMP, 900);
    C.hold('right', true); jump(); until(() => P().x > 2244 || P().dead, 100); C.hold('right', false);
    until(() => N2.pressed || P().dead, 200); step(2); C.hold('jump', false);
    until(() => N1.pressed, 200); step(2);
    out.push(`N1 down at ${N1.downAt.toFixed(3)}, N2 down at ${N2.downAt.toFixed(3)} → offset ${Math.abs(N1.downAt - N2.downAt).toFixed(3)} s; sync=${W().sync.done} glass broken=${W().glassBroken} door=${W().door.open}`);
    // walk to the door, passing C1 while it is off
    runTo(2180); until(() => ph(C1) >= 0.75 && ph(C1) < 0.85, 800);       // C1 will be off when we get there
    C.hold('left', true); until(() => G.complete || P().dead || cx() < 1590, 600); release(); step(5);
    out.push(`COMPLETE=${!!G.complete} time=${G.stats.time.toFixed(1)} ghosts=${G.stats.ghosts} deaths=${G.stats.deaths} memories=${G.stats.memories}/${W().memories.length}`);
    } catch (e) { out.push('ERR ' + e.message); } return out;
  });
  console.log('— Zone 3 —\n  ' + zone3.join('\n  '));
  await shot('l3_complete');

  /* ---------------- CHEATS & EDGE CASES ---------------- */
  const cheats = await run(() => {
    const { C, G, DT, P, W, cx, feet, step, until, release, tap, jump, hop, runTo, settle, ph, laser, btn, mover, place } = BOT;
    const out = [];
    const fresh = () => { release(); C.startLevel(3); step(5); G.dialog = null; G.dialogQ = []; };
    // A. lift solo: stand on A1, then try to reach the lift / middle floor
    try { fresh(); runTo(560); step(30); runTo(1060); let best = 9999; for (let i = 0; i < 360; i++) { if (i % 60 === 0) jump(); C.step(1); best = Math.min(best, feet()); } release();
      out.push(`A lift solo: lift y=${mover('lift').y}, best feet=${best.toFixed(0)} → ${best > 1150 ? 'blocked ✓' : 'REACHED ✗'}`); } catch (e) { out.push('A ERR ' + e.message); }
    // B. laser Z1 on: jump into the corridor → dies
    try { fresh(); mover('lift').yOff = 920; mover('lift').y = 920; place(1060, 920); const Z1 = laser('Z1'); until(() => Z1.live, 600); step(10);
      const d0 = G.stats.deaths; C.hold('left', true); jump(); until(() => P().dead || (P().grounded && feet() === 880), 200); C.hold('jump', false);
      until(() => P().dead || P().x <= 840.5, 120); jump(); until(() => P().dead || (P().grounded && feet() === 840), 200); release();
      out.push(`B corridor while laser on: died=${G.stats.deaths > d0} cause=${P().cause} → ${G.stats.deaths > d0 ? 'blocked ✓' : 'PASSED ✗'}`); } catch (e) { out.push('B ERR ' + e.message); }
    // C. zone 2 curtain without B1 → dies
    try { fresh(); W().flags.glass = true; place(2160, 640); step(5); runTo(2300); C.hold('right', true); until(() => cx() >= 2372, 200); jump(); until(() => P().dead || cx() > 2520, 300); release();
      out.push(`C curtain without B1: dead=${P().dead} cause=${P().cause} → ${P().dead ? 'blocked ✓' : 'PASSED ✗'}`); } catch (e) { out.push('C ERR ' + e.message); }
    // D. zone 2 with B1 held but no lever: E1 reachable, summit not
    try { fresh(); place(2160, 640); tap('rec'); step(14); tap('rec'); const [K1] = W().spikesW;
      C.hold('right', true); until(() => cx() >= 2372, 300); jump(); until(() => P().grounded && feet() === 600, 200); release(); runTo(2600);
      until(() => !K1.out && ph(K1) < 1.62, 600); C.hold('right', true); hop(); until(() => P().dead || (P().grounded && feet() === 480), 200); release();
      let best = feet(); C.hold('left', true); hop(); for (let i = 0; i < 120; i++) { C.step(1); best = Math.min(best, feet()); } release();
      out.push(`D no lever (P up at ${mover('P').y}): best feet ${best.toFixed(0)} (summit 240) → ${best > 300 ? 'blocked ✓' : 'REACHED ✗'}`); } catch (e) { out.push('D ERR ' + e.message); }
    // E. wall spikes: stand on E1 when they shoot out → dies
    try { fresh(); let K1 = W().spikesW[0]; until(() => ph(K1) >= 1.75 && ph(K1) < 1.9, 600); place(2700, 480); const d0 = G.stats.deaths; until(() => K1.out, 600); step(20);
      out.push(`E standing on E1 as spikes shoot out: died=${G.stats.deaths > d0} cause=${P().cause} → ${G.stats.deaths > d0 ? 'blocked ✓' : 'SURVIVED ✗'}`);
      fresh(); K1 = W().spikesW[0]; until(() => ph(K1) >= 1.75 && ph(K1) < 1.9, 600); place(2668, 480); const onE1 = feet() === 480; const d1 = G.stats.deaths; until(() => K1.out, 600); step(30);
      out.push(`E' hugging E1's inner edge (stood on it: ${onE1}): died=${G.stats.deaths > d1} → ${G.stats.deaths > d1 || !onE1 ? 'no safe spot ✓' : 'SAFE SPOT ✗'}`); } catch (e) { out.push('E ERR ' + e.message); }
    // F. zone 3 solo: press N1 then race to N2 → off-beat, no sync
    try { fresh(); place(1160, 240); step(10); W().lasers.forEach(l => { l.period = 0; l.offIf = 'flag:never'; });
      W().lasers.forEach(l => { l.offIf = 'flag:x'; W().flags.x = true; }); runTo(2200); C.hold('right', true); jump(); until(() => btn('N2').pressed, 200); release(); step(5);
      out.push(`F solo N1 → N2: sync=${W().sync.done} (offset ${Math.abs(btn('N1').downAt - btn('N2').downAt).toFixed(2)} s) → ${W().sync.done ? 'OPENED ✗' : 'blocked ✓'}`); } catch (e) { out.push('F ERR ' + e.message); }
    // G. sync tolerance: same ghost run, Zero presses N2 early / late
    const syncTry = lead => {
      fresh(); W().flags.x = true; W().lasers.forEach(l => { l.offIf = 'flag:x'; });
      place(2210, 240); tap('rec'); C.hold('left', true); until(() => btn('N1').pressed, 700); step(2); release(); tap('rec');
      const gh = G.ghosts[G.ghosts.length - 1], m = gh.marks.find(k => k.id === 'N1');
      until(() => (m.f - gh.i) * DT <= 0.57 + lead, 900);
      C.hold('right', true); jump(); until(() => P().x > 2244, 100); C.hold('right', false); until(() => btn('N2').pressed, 200); C.hold('jump', false);
      until(() => btn('N1').pressed, 400); step(2);
      return `${lead >= 0 ? '+' : ''}${lead.toFixed(2)}s → offset ${Math.abs(btn('N1').downAt - btn('N2').downAt).toFixed(3)} sync=${W().sync.done}`;
    };
    try { out.push('G sync window: ' + [-0.4, -0.25, 0, 0.25, 0.4].map(syncTry).join(' | ')); } catch (e) { out.push('G ERR ' + e.message); }
    // H. paradox: ghost A on B1, ghost B stands in the curtain; a 3rd recording pushes A out → curtain fires on B → Zero dies
    try { fresh(); W().flags.glass = true; place(2160, 640); tap('rec'); step(14); tap('rec');
      tap('rec'); C.hold('right', true); until(() => cx() >= 2372, 300); jump(); until(() => P().grounded && feet() === 600, 200); release(); runTo(2482); step(12); tap('rec');
      runTo(2300); tap('rec'); step(14); tap('rec'); until(() => P().dead, 600);
      out.push(`H paradox (3rd ghost evicts the B1 holder): Zero dead=${P().dead} cause=${P().cause} → ${P().cause === 'paradox' ? 'paradox ✓' : 'NO PARADOX ✗'}`); } catch (e) { out.push('H ERR ' + e.message); }
    // I. world rewind: clock and lift come back to the recording start
    try { fresh(); runTo(1060); const c0 = W().clock; tap('rec'); runTo(560); step(60); const lifted = mover('lift').y; tap('rec');
      out.push(`I world rewind: clock ${c0.toFixed(2)} → ${W().clock.toFixed(2)}, lift ${lifted} → ${mover('lift').y}`); } catch (e) { out.push('I ERR ' + e.message); }
    return out;
  });
  console.log('— Cheats & edge cases —\n  ' + cheats.join('\n  '));
  console.log('page errors:', errors.length ? errors : 'none');
  await b.close();
})();
