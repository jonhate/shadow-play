(() => {
  const S = window.SHADOWPLAY;
  const mk = (label, x, y, gest) => ({
    label, player: 0, side: label.endsWith('Left') ? 'left' : 'right',
    palm: { x, y, z: 0 },
    gesture: gest || 'Open_Palm', gestureScore: 0.95,
    openness: gest === 'Closed_Fist' ? 0.5 : 1.9,
    extended: gest === 'Closed_Fist' ? 0 : 4,
    pinch: 0.9, vx: 0, vy: 0, age: 0,
    landmarks: Array.from({ length: 21 }, () => ({ x, y, z: 0 })),
    ts: performance.now(),
  });
  window.__h = { L: null, R: null };
  S.show.manual = null;
  S.show.readHands = () => {
    const out = [];
    if (window.__h.L) out.push(mk('P0Left', window.__h.L.x, window.__h.L.y, window.__h.L.g));
    if (window.__h.R) out.push(mk('P0Right', window.__h.R.x, window.__h.R.y, window.__h.R.g));
    return out;
  };
  window.__pump = (n) => { for (let i = 0; i < n; i++) S.show.update(1 / 30, performance.now() + i * 33); };
  const idx = () => S.show.lessonIndex + '/' + S.show.lessonSteps.length + '@' + ((S.show.lesson || {}).id || '-');
  const tip = () => (document.querySelector('#lesson-tip') || {}).textContent || '';

  // ---- 1. 亮相滞回：举上去 → 抖动 → 落下
  S.show.lessonDone = true; S.show.setState('play');
  window.__h.L = { x: 0.45, y: 0.30 }; window.__h.R = { x: 0.60, y: 0.30 }; window.__pump(5);
  const r1 = S.show.raiseLatch;
  window.__h.L = { x: 0.45, y: 0.37 }; window.__h.R = { x: 0.60, y: 0.38 }; window.__pump(10);
  const r2 = S.show.raiseLatch;
  window.__h.L = { x: 0.45, y: 0.46 }; window.__h.R = { x: 0.60, y: 0.47 }; window.__pump(3);
  const r3 = S.show.raiseLatch;
  console.log('RAISE 举高(0.30)=' + r1 + ' 抖动(0.37/0.38)=' + r2 + ' 落下(0.46/0.47)=' + r3 + ' 线=' + JSON.stringify(S.show.raiseLines()));

  // ---- 2. 教学关逐关推进
  S.show.startTutorial();
  window.__h.L = { x: 0.50, y: 0.45 }; window.__h.R = null; window.__pump(30);
  console.log('T1 举手 -> ' + idx());
  for (let k = 0; k < 40; k++) { window.__h.L.x = 0.30 + k * 0.01; window.__pump(1); }
  window.__pump(10);
  console.log('T2 移动 -> ' + idx());
  window.__h.L = { x: 0.50, y: 0.45, g: 'Closed_Fist' }; window.__pump(30);
  console.log('T3 握拳 -> ' + idx());

  // 作揖：先做"差一点"（dx=0.30，旧阈值 0.36 会误判通过）
  window.__h.L = { x: 0.35, y: 0.50 }; window.__h.R = { x: 0.65, y: 0.50 }; window.__pump(20);
  console.log('T4a 作揖差一点(dx=0.30) -> ' + idx() + ' 提示=' + tip());
  window.__h.L = { x: 0.45, y: 0.50 }; window.__h.R = { x: 0.60, y: 0.50 }; window.__pump(25);
  console.log('T4b 作揖到位(dx=0.15) -> ' + idx());

  // 双手举高：先举一半高度（不该过），再举到位
  window.__h.L = { x: 0.45, y: 0.40 }; window.__h.R = { x: 0.60, y: 0.40 }; window.__pump(20);
  console.log('T5a 只举到肩高(0.40) -> ' + idx() + ' 提示=' + tip());
  window.__h.L = { x: 0.45, y: 0.24 }; window.__h.R = { x: 0.60, y: 0.24 }; window.__pump(25);
  console.log('T5b 举到顶(0.24) -> ' + idx());
  window.__pump(260);
  console.log('T6 快捷键关(8s) -> ' + idx() + ' state=' + S.show.state);
})()
