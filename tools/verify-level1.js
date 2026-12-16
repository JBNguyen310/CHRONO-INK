const { chromium } = require('playwright');
const BOT = () => {
  const C = CHRONO, G = C.G; C.manual(true);
  const log = [];
  const P = () => G.player, cx = () => P().x + P().w / 2, feet = () => P().y + P().h;
  const rel = () => ['left', 'right', 'jump'].forEach(a => C.hold(a, false));
  const step = n => C.step(n);
  const wait = s => step(Math.round(s * 120));
  function walkTo(x, max = 1500) { rel(); let i = 0;
    while (Math.abs(cx() - x) > 6 && i++ < max) { const d = x > cx() ? 'right' : 'left'; C.hold(d, true); C.hold(d === 'right' ? 'left' : 'right', false);
      if (Math.abs(cx() - x) < 14) { rel(); } step(1); }
    rel(); step(20); }
  function jump(dir, holdTicks = 40, airTicks = 90) { if (dir) C.hold(dir, true); C.tap('jump'); C.hold('jump', true); step(holdTicks); C.hold('jump', false);
    let i = 0; while (!P().grounded && i++ < airTicks * 3) step(1); rel(); step(10); }
  const snap = tag => log.push(`${tag}: x=${cx().toFixed(0)} feet=${feet().toFixed(0)} grounded=${P().grounded} dead=${P().dead} ghosts=${G.ghosts.length}`);
  return { C, G, log, P, cx, feet, rel, step, wait, walkTo, jump, snap };
};
async function scenario(page, name, fn) {
  const r = await page.evaluate(`(() => { const B = (${BOT})(); const { C, G, log, P, cx, feet, rel, step, wait, walkTo, jump, snap } = B; C.startLevel(); G.dialog=null; ${fn}; return log; })()`);
  console.log(`\n### ${name}\n` + r.join('\n'));
}
(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + require('path').resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.CHRONO && CHRONO.G.scene === 'title');

  await scenario(page, 'FULL SOLUTION', `
    walkTo(520); snap('on A'); wait(2.1); log.push('elevator y=' + G.level.elevator.y);
    C.tap('rec'); step(1); wait(4.0); C.tap('rec'); step(1); snap('after rewind 1');
    walkTo(920); snap('on elevator'); 
    let i=0; while (G.level.elevator.y > 680 && i++ < 1200) step(1); step(30); snap('elevator top (y='+G.level.elevator.y+')');
    walkTo(1300); snap('tier2, CP1 active=' + G.level.checkpoints[0].active);
    walkTo(1420); C.tap('rec'); step(1); jump('right', 30); snap('landed seesaw? ground=' + (P().ground && P().ground.kind));
    walkTo(1500); wait(3.0); log.push('angle=' + (G.level.seesaw.angle*180/Math.PI).toFixed(1)); C.tap('rec'); step(1); snap('after rewind 2');
    wait(0.9); log.push('angle (ghost)=' + (G.level.seesaw.angle*180/Math.PI).toFixed(1));
    jump('right', 30); snap('on beam'); walkTo(1775); snap('right end');
    jump('right', 40); snap('ledge'); walkTo(1960); log.push('CP2 active=' + G.level.checkpoints[1].active);
    walkTo(2030, 3000); let w=0; while(!P().grounded && w++<600) step(1); walkTo(2035); snap('on B'); log.push('B pressed=' + G.level.buttons[1].pressed);
    C.tap('rec'); step(1); wait(5.1); snap('auto-rewind 3'); const t0 = G.stats.time;
    walkTo(2062); jump('right', 22); snap('S1'); jump('right', 22); snap('S2'); jump('right', 22); snap('C column');
    log.push('lever=' + G.level.levers[0].on + ' G1 open=' + G.level.gates[0].open.toFixed(2) + ' elapsed=' + (G.stats.time-t0).toFixed(2));
    walkTo(2518, 3000); snap('door'); step(5);
    log.push('COMPLETE=' + !!G.complete + ' time=' + G.stats.time.toFixed(1) + ' ghosts=' + G.stats.ghosts + ' deaths=' + G.stats.deaths);
    const W = G.level; log.push('STORY memories=' + G.stats.memories + '/' + W.memories.length + ' abandoned=' + G.stats.abandoned +
      ' stains=' + W.stains.length + ' watchers=' + W.watchers.length + ' erasures=' + W.erasures.length);
    step(80); C.tap('confirm'); step(2); log.push('after Enter: scene=' + G.scene + ' page=' + (G.cut && G.cut.page) + ' lines=' + (G.cut && G.cut.lines.length));
    log.push('whisper line: ' + G.cut.lines[2].text);
    const pages = [];
    for (let k = 0; k < 40 && G.scene === 'cutscene'; k++) { if (!pages.includes(G.cut.page)) pages.push(G.cut.page); C.tap('skip'); step(2); }
    log.push('INTERLUDE→ cutscenes [' + pages.join(' → ') + '] then scene=' + G.scene + ' level=' + (G.level && G.level.L.page));
  `);

  await scenario(page, 'CHEAT: elevator solo', `
    walkTo(520); wait(2.2); walkTo(900); snap('at elevator'); log.push('elevator y=' + G.level.elevator.y.toFixed(0));
    for (let k=0;k<6;k++) jump(null, 40); snap('after jumps'); log.push('reached tier2=' + (feet() <= 681));
  `);
  await scenario(page, 'CHEAT: ghost-boost onto tier2', `
    walkTo(960); C.tap('rec'); step(1); wait(1.0); C.tap('jump'); C.hold('jump', true); step(60); C.hold('jump', false); wait(1.0); C.tap('rec'); step(1);
    jump(null, 40); snap('on ghost head? ground=' + (P().ground && P().ground.kind));
    let best=9999, jumped=false;
    for(let k=0;k<400;k++){ const gh=G.ghosts[0];
      if (!jumped && P().ground && P().ground.kind==='ghost' && gh && gh.dy >= 0 && gh.y < 990) { C.tap('jump'); C.hold('jump', true); C.hold('right', true); jumped=true; }
      step(1); best=Math.min(best,feet()); }
    rel(); snap('end'); log.push('jumped from ghost=' + jumped + ' min feet=' + best.toFixed(0) + ' (cliff top at 680)');
  `);
  await scenario(page, 'CHEAT: seesaw solo', `
    G.player.x = 1300; G.player.y = 636; step(10); walkTo(1420); jump('right', 30); walkTo(1500); wait(0.8);
    walkTo(1775); snap('right end solo'); log.push('angle=' + (G.level.seesaw.angle*180/Math.PI).toFixed(1));
    jump('right', 40); snap('after jump'); log.push('on ledge=' + (feet() <= 521 && !P().dead));
  `);
  await scenario(page, 'CHEAT: gate without ghost', `
    G.player.x = 1950; G.player.y = 476; step(10); walkTo(2062, 3000); jump('right',22); jump('right',22); jump('right',22); walkTo(2330);
    walkTo(2518, 3000); snap('at gate'); log.push('COMPLETE=' + !!G.complete);
  `);
  await scenario(page, 'TRAP: fall in front of the gates, then climb back out', `
    G.player.x = 1950; G.player.y = 476; step(10); walkTo(2062, 3000); jump('right',22); jump('right',22); jump('right',22); walkTo(2330);
    log.push('lever=' + G.level.levers[0].on); walkTo(2405, 3000); snap('fell in front of the gates (G1 open=' + G.level.gates[0].open + ')');
    walkTo(2180, 3000); snap('walked back under S2 into the gap'); jump('left', 40); snap('jumped onto S1');
    walkTo(2035, 3000); snap('back at B'); log.push('back at B=' + (Math.abs(cx()-2035)<10 && feet()===1040));
    walkTo(2062); jump('right',22); jump('right',22); jump('right',22); snap('climbed back up'); log.push('back on lever ledge=' + (feet()===800));
  `);
  console.log('\npage errors:', errs.length ? errs : 'none');
  await b.close();
})();
