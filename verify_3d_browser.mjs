import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EDGE_PATHS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];
const edgeBin = EDGE_PATHS.find((p) => fs.existsSync(p));
assert.ok(edgeBin, 'Microsoft Edge binary not found for headless WebGL verification');

const PORT = 9344 + Math.floor(Math.random() * 400);
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ldh3d-edge-'));
const captureShapes = process.argv.includes('--screenshots');
const outDir = path.join(__dirname, '.tmp_shots');
if (captureShapes) {
  fs.mkdirSync(outDir, { recursive: true });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

const browser = spawn(
  edgeBin,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--disable-extensions',
    '--no-first-run',
    'about:blank'
  ],
  { stdio: 'ignore' }
);

let ws = null;
try {
  let versionInfo = null;
  for (let i = 0; i < 40; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) {
        versionInfo = await r.json();
        break;
      }
    } catch {
      // wait for Edge CDP
    }
    await sleep(150);
  }
  assert.ok(versionInfo, 'Failed to connect to headless Edge CDP');

  const targetsRes = await fetch(`http://127.0.0.1:${PORT}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page');
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'No page target found');

  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let msgId = 0;
  const pending = new Map();
  const consoleErrors = [];
  const pageExceptions = [];

  ws.addEventListener('message', (ev) => {
    const data = JSON.parse(String(ev.data));
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(JSON.stringify(data.error)));
      else resolve(data.result);
    } else if (data.method === 'Runtime.exceptionThrown') {
      pageExceptions.push(data.params?.exceptionDetails?.text || 'Unknown exception');
    } else if (data.method === 'Runtime.consoleAPICalled') {
      if (data.params?.type === 'error') {
        const txt = (data.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(txt);
      }
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      msgId += 1;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });

  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  };

  const snap = async (filename) => {
    if (!captureShapes) return;
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, filename), Buffer.from(data, 'base64'));
    console.log('Saved screenshot:', filename);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  await send('Page.navigate', { url: 'http://127.0.0.1:8755/' });

  // Wait for Three.js CampusScene3D boot
  for (let i = 0; i < 40; i += 1) {
    const ready = await evaluate('Boolean(window.__campusApp && window.__campusApp.scene3d)');
    if (ready) break;
    await sleep(150);
  }
  await sleep(600);

  // 1. Check WebGL render stats & exposure discipline on Intro Showcase (Stage 3 Demo)
  const bootStats = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.setShowcaseOrbit(false);
    // Warm up frustum upload across full 360° & zoom out once so all vehicles upload, then verify 0 runtime geometry leak!
    scene3d.curOrbit.radius = 60;
    scene3d.targetOrbit.radius = 60;
    for (let a = 0; a < 8; a++) {
      scene3d.curOrbit.azimuth = (a * Math.PI) / 4;
      scene3d.targetOrbit.azimuth = scene3d.curOrbit.azimuth;
      scene3d.update(gameState, 0.05);
    }
    scene3d.resetCamera();
    scene3d.curOrbit.radius = scene3d.defaultOrbit.radius;
    scene3d.curOrbit.azimuth = scene3d.defaultOrbit.azimuth;
    for (let w = 0; w < 120; w++) scene3d.update(gameState, 0.05);
    const geoBefore = scene3d.renderer.info.memory.geometries;
    for (let f = 0; f < 40; f++) scene3d.update(gameState, 0.05);
    const geoAfter = scene3d.renderer.info.memory.geometries;
    // Render main 3D scene pass directly once to inspect true 3D triangle & draw-call count before OutputPass quad resets info
    scene3d.renderer.render(scene3d.scene, scene3d.camera);
    const info = scene3d.renderer.info;
    const stats = {
      isWebGL2: scene3d.renderer.capabilities.isWebGL2,
      exposure: scene3d.renderer.toneMappingExposure,
      envIntensity: scene3d.scene.environmentIntensity,
      bloomThreshold: scene3d.bloomPass ? scene3d.bloomPass.threshold : null,
      triangles: info.render.triangles,
      calls: info.render.calls,
      geometries: info.memory.geometries,
      geoDeltaAfter40Frames: geoAfter - geoBefore,
      textures: info.memory.textures
    };
    if (scene3d.composer) scene3d.composer.render();
    return stats;
  })()`);
  console.log('WebGL Boot Stats:', bootStats);
  assert.ok(bootStats.triangles > 50000, `Expected rich 3D geometry (>50k tris), got ${bootStats.triangles}`);
  assert.ok(bootStats.calls < 900, `Expected optimized WebGL draw calls (<900), got ${bootStats.calls}`);
  assert.equal(bootStats.geoDeltaAfter40Frames, 0, `Expected 0 geometry leak over 40 frames, got ${bootStats.geoDeltaAfter40Frames}`);
  assert.ok(bootStats.exposure <= 0.92, `Exposure should stay grounded <= 0.92, got ${bootStats.exposure}`);
  assert.ok(bootStats.bloomThreshold >= 1.0, `Bloom threshold must be >= 1.0 to prevent washout`);

  // 2. Test Stage 1 (Thời Bao Cấp) — Verify ZERO Metro & authentic Bao cấp actors!
  await evaluate(`(() => {
    window.__campusApp.enterStage(1, false);
    const { scene3d, gameState } = window.__campusApp;
    for (let i = 0; i < 8; i++) gameState.stepStage1(0.1);
    scene3d.curOrbit.azimuth = 0.42;
    scene3d.targetOrbit.azimuth = 0.42;
    scene3d.curOrbit.polar = 0.78;
    scene3d.targetOrbit.polar = 0.78;
    scene3d.curOrbit.radius = 34;
    scene3d.targetOrbit.radius = 34;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(250);

  const s1Check = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    return {
      stageId: gameState.stageId,
      baocapVisible: scene3d.eraGroups.baocapGroup.visible,
      modernBaseVisible: scene3d.eraGroups.modernBaseGroup.visible,
      thaNoiVisible: scene3d.eraGroups.thaNoiGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      baocapActorsVisible: scene3d.baocapActorsGroup.visible,
      modernActorsVisible: scene3d.modernActorsGroup.visible,
      queueCount: gameState.queueCount,
      visibleQueueMeshes: scene3d.queueStudents.filter((s) => s.visible).length,
      pinLabels: Array.from(document.querySelectorAll('.lot-pin-lbl')).map((n) => n.textContent)
    };
  })()`);
  console.log('Stage 1 Historical Check:', s1Check);
  assert.equal(s1Check.baocapVisible, true, 'Bao cấp environment must be visible in Stage 1');
  assert.equal(s1Check.modernBaseVisible, false, 'Modern landmarks must be hidden in Stage 1');
  assert.equal(s1Check.xhcnInfraVisible, false, 'Metro viaduct & Ga ĐHQG must be hidden in Stage 1');
  assert.equal(s1Check.metroTrainVisible, false, 'Metro train MUST NOT exist in Stage 1 Bao cấp');
  assert.equal(s1Check.baocapActorsVisible, true, 'Bao cấp bicycles/trucks/people must be active');
  assert.equal(s1Check.modernActorsVisible, false, 'Modern scooters/taxis must be hidden in Stage 1');
  assert.equal(s1Check.visibleQueueMeshes, s1Check.queueCount, '3D queue meshes must match queueCount');
  assert.ok(!s1Check.pinLabels.some((t) => t.includes('Metro')), `Stage 1 pin labels must not mention Metro: ${s1Check.pinLabels.join(', ')}`);

  await snap('shot_s1_baocap.png');

  // 3. Test Stage 2 (Thị trường thả nổi) — Progressive Phase 0→1→2→3 signs/labels, Pin alignment & Congestion
  const s2ProgCheck = await evaluate(`(async () => {
    const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.__campusApp.enterStage(2, false);
    const { scene3d, gameState } = window.__campusApp;
    scene3d.resetCamera();
    scene3d.curOrbit.azimuth = scene3d.defaultOrbit.azimuth;
    scene3d.targetOrbit.azimuth = scene3d.defaultOrbit.azimuth;
    scene3d.curOrbit.polar = scene3d.defaultOrbit.polar;
    scene3d.targetOrbit.polar = scene3d.defaultOrbit.polar;
    scene3d.curOrbit.radius = scene3d.defaultOrbit.radius;
    scene3d.targetOrbit.radius = scene3d.defaultOrbit.radius;
    scene3d.curOrbit.target.copy(scene3d.defaultOrbit.target);
    scene3d.targetOrbit.target.copy(scene3d.defaultOrbit.target);

    const snapshot = () => {
      const pins = {};
      const signs = {};
      for (const id of ['housing', 'jobs', 'transit', 'food', 'study', 'welfare']) {
        const pin = document.querySelector(\`[data-lot-pin="\${id}"]\`);
        const lbl = pin?.querySelector('.lot-pin-lbl')?.textContent || '';
        const ud = scene3d.lotSlots[id]?.buildingGroup?.userData;
        pins[id] = { lbl, market: pin?.classList.contains('state-market'), priv: pin?.classList.contains('state-private') };
        signs[id] = Boolean(ud?.stage2SignEscalated);
      }
      return { phase: gameState.stage2Phase, pins, signs };
    };

    scene3d.update(gameState, 0.05);
    await raf2();
    const p0 = snapshot();

    gameState.advanceStage2Phase();
    scene3d.update(gameState, 0.05);
    await raf2();
    const p1 = snapshot();

    gameState.advanceStage2Phase();
    scene3d.update(gameState, 0.05);
    await raf2();
    const p2 = snapshot();

    gameState.advanceStage2Phase();
    scene3d.update(gameState, 0.05);
    await raf2();
    const p3 = snapshot();

    const pinCenter = (id) => {
      const r = document.querySelector(\`[data-lot-pin="\${id}"]\`).getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    };
    const transitPin = pinCenter('transit');
    const transitRef = scene3d.projectWorldPoint(0, 2.62, 9.2);
    const roundaboutRef = scene3d.projectWorldPoint(0, 0.5, 0);
    const studyPin = pinCenter('study');
    const studyRef = scene3d.projectWorldPoint(0, 3.6, -10.0);

    return {
      p0,
      p1,
      p2,
      p3,
      alignment: {
        transitDist: Number(Math.hypot(transitPin.x - transitRef.x, transitPin.y - transitRef.y).toFixed(1)),
        transitSouthOfRoundabout: transitPin.y > roundaboutRef.y,
        studyDist: Number(Math.hypot(studyPin.x - studyRef.x, studyPin.y - studyRef.y).toFixed(1))
      }
    };
  })()`);
  console.log('Stage 2 Progressive Labels & Pin Alignment:', JSON.stringify(s2ProgCheck.alignment), {
    p0Transit: s2ProgCheck.p0.pins.transit,
    p0Study: s2ProgCheck.p0.pins.study,
    p2Transit: s2ProgCheck.p2.pins.transit,
    p2Study: s2ProgCheck.p2.pins.study,
    p3Study: s2ProgCheck.p3.pins.study
  });
  for (const [id, earlyLbl] of [
    ['housing', 'Trọ SV 1,5tr'],
    ['jobs', 'Việc Làm Tư'],
    ['transit', 'Bãi Xe 5k'],
    ['food', 'Quán Cơm 25k'],
    ['study', 'Cafe Học 25k'],
    ['welfare', 'Phòng Khám Tư']
  ]) {
    assert.equal(s2ProgCheck.p0.pins[id].lbl, earlyLbl, `Phase 0 ${id} pin must start as ${earlyLbl}`);
    assert.equal(s2ProgCheck.p0.pins[id].market, true, `Phase 0 ${id} pin must have state-market`);
    assert.equal(s2ProgCheck.p0.signs[id], false, `Phase 0 ${id} 3D sign must not escalate yet`);
  }
  assert.equal(s2ProgCheck.p1.pins.housing.lbl, 'Trọ Giá x3');
  assert.equal(s2ProgCheck.p1.pins.housing.priv, true);
  assert.equal(s2ProgCheck.p1.signs.housing, true);
  assert.equal(s2ProgCheck.p1.pins.jobs.lbl, 'Tập Đoàn Độc Quyền');
  assert.equal(s2ProgCheck.p1.signs.jobs, true);
  assert.equal(s2ProgCheck.p1.pins.transit.lbl, 'Bãi Xe 5k');
  assert.equal(s2ProgCheck.p1.signs.transit, false);
  assert.equal(s2ProgCheck.p1.pins.study.lbl, 'Cafe Học 25k');
  assert.equal(s2ProgCheck.p1.signs.study, false);

  assert.equal(s2ProgCheck.p2.pins.transit.lbl, 'Bãi Xe 50k');
  assert.equal(s2ProgCheck.p2.pins.transit.priv, true);
  assert.equal(s2ProgCheck.p2.signs.transit, true);
  assert.equal(s2ProgCheck.p2.pins.food.lbl, 'Quán Mất ATTP');
  assert.equal(s2ProgCheck.p2.signs.food, true);
  assert.equal(s2ProgCheck.p2.pins.study.lbl, 'Cafe Học 25k');
  assert.equal(s2ProgCheck.p2.signs.study, false);
  assert.equal(s2ProgCheck.p2.pins.welfare.lbl, 'Phòng Khám Tư');
  assert.equal(s2ProgCheck.p2.signs.welfare, false);

  assert.equal(s2ProgCheck.p3.pins.study.lbl, 'Cafe VIP 90k');
  assert.equal(s2ProgCheck.p3.pins.study.priv, true);
  assert.equal(s2ProgCheck.p3.signs.study, true);
  assert.equal(s2ProgCheck.p3.pins.welfare.lbl, 'Viện Phí Cao');
  assert.equal(s2ProgCheck.p3.signs.welfare, true);

  assert.ok(s2ProgCheck.alignment.transitDist < 60, `transit pin must align above parking lot (<60px), got ${s2ProgCheck.alignment.transitDist}`);
  assert.equal(s2ProgCheck.alignment.transitSouthOfRoundabout, true, 'transit pin must remain south of central roundabout');
  assert.ok(s2ProgCheck.alignment.studyDist < 60, `study pin must align above cafe (<60px), got ${s2ProgCheck.alignment.studyDist}`);

  await evaluate(`(() => {
    window.__campusApp.enterStage(2, false);
    const { scene3d, gameState } = window.__campusApp;
    gameState.advanceStage2Phase();
    gameState.advanceStage2Phase();
    scene3d.curOrbit.azimuth = -0.35;
    scene3d.targetOrbit.azimuth = -0.35;
    scene3d.curOrbit.polar = 0.78;
    scene3d.targetOrbit.polar = 0.78;
    scene3d.curOrbit.radius = 35;
    scene3d.targetOrbit.radius = 35;
    scene3d.update(gameState, 0.05);
  })()`);
  await evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await sleep(250);

  const s2Check = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    return {
      stageId: gameState.stageId,
      phase: gameState.stage2Phase,
      baocapVisible: scene3d.eraGroups.baocapGroup.visible,
      modernBaseVisible: scene3d.eraGroups.modernBaseGroup.visible,
      thaNoiVisible: scene3d.eraGroups.thaNoiGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      visibleMotorbikes: scene3d.modernMotorbikes.filter((m) => m.mesh.visible).length,
      pinLabels: Array.from(document.querySelectorAll('.lot-pin-lbl')).map((n) => n.textContent)
    };
  })()`);
  console.log('Stage 2 Unregulated Market Check:', s2Check);
  assert.equal(s2Check.thaNoiVisible, true, 'Unfinished Metro piers & crane must be visible in Stage 2');
  assert.equal(s2Check.metroTrainVisible, false, 'Metro train must not run on unfinished Stage 2 viaduct');
  assert.ok(s2Check.visibleMotorbikes >= 20, 'Stage 2 high congestion should show dense motorbikes');
  assert.ok(!s2Check.pinLabels.some((t) => t.includes('Metro')), `Stage 2 pin labels must not claim completed Metro: ${s2Check.pinLabels.join(', ')}`);

  await snap('shot_s2_thanoi.png');

  // 3B. Test Stage 3 Initial / Non-XHCN Transit — Verify Metro stays under construction until transit === 'xhcn'!
  await evaluate(`(() => {
    window.__campusApp.enterStage(3, false);
    const { gameState, scene3d } = window.__campusApp;
    scene3d.curOrbit.azimuth = 0.42;
    scene3d.targetOrbit.azimuth = 0.42;
    scene3d.curOrbit.polar = 0.78;
    scene3d.targetOrbit.polar = 0.78;
    scene3d.curOrbit.radius = 36.5;
    scene3d.targetOrbit.radius = 36.5;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(150);
  await snap('shot_s3_pre_metro.png');

  const s3PreMetroCheck = await evaluate(`(() => {
    const { gameState, scene3d } = window.__campusApp;
    const initial = {
      transitVariant: gameState.lotVariants.transit,
      metroConstructionVisible: scene3d.eraGroups.metroConstructionGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      s3AvenueVisible: scene3d.eraGroups.s3AvenueGroup.visible,
      busesVisible: scene3d.buses.filter((b) => b.mesh.visible).length
    };
    gameState.applyLotChoice('transit', 'state');
    scene3d.syncWithGameState(gameState);
    scene3d.update(gameState, 0.016);
    const stateTransit = {
      transitVariant: gameState.lotVariants.transit,
      metroConstructionVisible: scene3d.eraGroups.metroConstructionGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible
    };
    gameState.applyLotChoice('transit', 'xhcn');
    scene3d.syncWithGameState(gameState, 'transit');
    scene3d.update(gameState, 0.016);
    const xhcnTransit = {
      metroConstructionVisible: scene3d.eraGroups.metroConstructionGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      busesVisible: scene3d.buses.filter((b) => b.mesh.visible).length
    };
    gameState.applyLotChoice('transit', 'private');
    scene3d.syncWithGameState(gameState, 'transit');
    scene3d.update(gameState, 0.016);
    const downgradedPrivate = {
      metroConstructionVisible: scene3d.eraGroups.metroConstructionGroup.visible,
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      busesVisible: scene3d.buses.filter((b) => b.mesh.visible).length
    };
    return { initial, stateTransit, xhcnTransit, downgradedPrivate };
  })()`);
  console.log('Stage 3 Pre-XHCN Transit Metro Check:', s3PreMetroCheck);
  assert.equal(s3PreMetroCheck.initial.transitVariant, 'private');
  assert.equal(s3PreMetroCheck.initial.metroConstructionVisible, true, 'Unupgraded Stage 3 must show Metro construction site');
  assert.equal(s3PreMetroCheck.initial.xhcnInfraVisible, false, 'Completed Ga Metro must not appear beside 50k parking lot');
  assert.equal(s3PreMetroCheck.initial.metroTrainVisible, false, 'Metro train must not run before transit === xhcn');
  assert.equal(s3PreMetroCheck.initial.s3AvenueVisible, true, 'Stage 3 avenue streetlamps should be present');
  assert.equal(s3PreMetroCheck.initial.busesVisible, 0, 'Subsidized buses should not run before transit === xhcn');
  assert.equal(s3PreMetroCheck.stateTransit.metroConstructionVisible, true, 'State quota transit should still keep Metro awaiting synchronized investment');
  assert.equal(s3PreMetroCheck.stateTransit.xhcnInfraVisible, false);
  assert.equal(s3PreMetroCheck.stateTransit.metroTrainVisible, false);
  assert.equal(s3PreMetroCheck.xhcnTransit.metroConstructionVisible, false);
  assert.equal(s3PreMetroCheck.xhcnTransit.xhcnInfraVisible, true);
  assert.equal(s3PreMetroCheck.xhcnTransit.metroTrainVisible, true);
  assert.equal(s3PreMetroCheck.xhcnTransit.busesVisible, 3);
  assert.equal(s3PreMetroCheck.downgradedPrivate.metroConstructionVisible, true, 'Downgrading transit back to private must restore Metro construction site');
  assert.equal(s3PreMetroCheck.downgradedPrivate.xhcnInfraVisible, false);
  assert.equal(s3PreMetroCheck.downgradedPrivate.metroTrainVisible, false);
  assert.equal(s3PreMetroCheck.downgradedPrivate.busesVisible, 0);

  // 3C. Rapid mid-bounce transit switching + Day/Sunset emissive sync stress test!
  const midBounceCheck = await evaluate(`(() => {
    const { gameState, scene3d, toggleTimeOfDay } = window.__campusApp;
    gameState.baseMetrics.budget = 500;
    gameState.applyLotChoice('transit', 'xhcn');
    scene3d.syncWithGameState(gameState, 'transit');
    scene3d.update(gameState, 0.05); // mid-bounce (bounceTime > 0)
    const xhcnCached = scene3d.lotModelCache.get('transit:xhcn');
    gameState.applyLotChoice('transit', 'state');
    scene3d.syncWithGameState(gameState, 'transit');
    const prevScaleRestored = xhcnCached ? xhcnCached.scale.x : 0;
    scene3d.update(gameState, 0.05);
    gameState.applyLotChoice('transit', 'xhcn');
    scene3d.syncWithGameState(gameState, 'transit');
    toggleTimeOfDay(); // -> sunset
    scene3d.update(gameState, 0.05);
    const sunsetLamp = scene3d.streetLampBulbs[0]?.emissiveIntensity ?? 0;
    const sunsetEnvGlow = scene3d.envGlowMats[0]?.emissiveIntensity ?? 0;
    toggleTimeOfDay(); // -> back to day
    scene3d.update(gameState, 0.05);
    const dayLamp = scene3d.streetLampBulbs[0]?.emissiveIntensity ?? 0;
    scene3d.clearParticles();
    return { prevScaleRestored, sunsetLamp, sunsetEnvGlow, dayLamp };
  })()`);
  console.log('Mid-Bounce & Emissive Sync Check:', midBounceCheck);
  assert.equal(midBounceCheck.prevScaleRestored, 1, 'Removed mid-bounce lot model must restore scale to 1');
  assert.ok(midBounceCheck.sunsetLamp > 1.5 && midBounceCheck.sunsetEnvGlow > 0.9, 'Sunset emissive intensity must sync');
  assert.ok(midBounceCheck.dayLamp < 0.5, 'Daytime lamp emissive intensity must restore cleanly');

  // 4. Test Stage 3 (KTTT Định hướng XHCN) — Full Build + Buses + Metro + Close-Ups + Brightness Check!
  await evaluate(`(() => {
    window.__campusApp.enterStage(3, false);
    const { gameState, scene3d } = window.__campusApp;
    for (const lid of ['jobs', 'housing', 'food', 'transit', 'study', 'welfare']) {
      gameState.applyLotChoice(lid, 'xhcn');
      if (gameState.pendingEvent) {
        gameState.chooseEvent(gameState.pendingEvent.id, 'B');
      }
    }
    scene3d.syncWithGameState(gameState);
    // Clear build burst particles and position Metro train near Ga ĐHQG for clean inspection
    scene3d.particles = [];
    scene3d.metroCycle = 7.2;
    scene3d.curOrbit.azimuth = 0.46;
    scene3d.targetOrbit.azimuth = 0.46;
    scene3d.curOrbit.polar = 0.75;
    scene3d.targetOrbit.polar = 0.75;
    scene3d.curOrbit.radius = 36.5;
    scene3d.targetOrbit.radius = 36.5;
    scene3d.curOrbit.target.set(0, 0.6, 0.5);
    scene3d.targetOrbit.target.set(0, 0.6, 0.5);
    for (let i = 0; i < 15; i++) scene3d.update(gameState, 0.05);
  })()`);
  await sleep(250);

  const s3Check = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    let lotIntrusions = 0;
    let minBusCarClearance = Infinity;
    for (const bus of scene3d.buses) {
      for (const car of scene3d.modernCars) {
        if (car.onHighway !== bus.onHighway || car.dir !== bus.dir) continue;
        const dx = Math.abs(bus.x - car.x);
        const wrapDx = Math.min(dx, 70 - dx);
        if (wrapDx < minBusCarClearance) minBusCarClearance = wrapDx;
      }
    }
    // Step 120 frames (6s) and verify zero vehicles/walkers ever clip through study (0,-10) or transit (0,9.2) pads!
    for (let step = 0; step < 120; step++) {
      scene3d.update(gameState, 0.05);
      const actors = [
        ...scene3d.modernWalkers.map((w) => w.mesh),
        ...scene3d.modernMotorbikes.filter((m) => m.mesh.visible).map((m) => m.mesh),
        ...scene3d.modernCars.map((c) => c.mesh),
        ...scene3d.buses.filter((b) => b.mesh.visible).map((b) => b.mesh)
      ];
      for (const m of actors) {
        const x = m.position.x;
        const z = m.position.z;
        const inStudy = Math.abs(x) < 4.35 && z > -13.35 && z < -6.65;
        const inTransit = Math.abs(x) < 4.35 && z > 5.85 && z < 12.55;
        if (inStudy || inTransit) lotIntrusions += 1;
      }
    }
    scene3d.metroCycle = 7.2;
    scene3d.update(gameState, 0.05);
    return {
      complete: gameState.isStage3Complete(),
      xhcnInfraVisible: scene3d.eraGroups.xhcnInfraGroup.visible,
      metroTrainVisible: scene3d.metroTrain.visible,
      metroX: scene3d.metroTrain.position.x,
      metroZ: scene3d.metroTrain.position.z,
      busesVisible: scene3d.buses.filter((b) => b.mesh.visible).length,
      minBusCarClearance: Number(minBusCarClearance.toFixed(2)),
      lotIntrusions,
      endingTier: gameState.classifyEnding().badgeClass
    };
  })()`);
  console.log('Stage 3 Planned XHCN Check:', s3Check);
  assert.equal(s3Check.complete, true);
  assert.equal(s3Check.xhcnInfraVisible, true);
  assert.equal(s3Check.metroTrainVisible, true);
  assert.equal(s3Check.metroZ, 15.75, 'Hitachi Metro train must center on Track 1 (z = 15.75)');
  assert.equal(s3Check.busesVisible, 3, 'All 3 green HCMC student buses should be active');
  assert.ok(s3Check.minBusCarClearance >= 4.0, `Expected >=4.0m bus-car clearance, got ${s3Check.minBusCarClearance}`);
  assert.equal(s3Check.lotIntrusions, 0, `Expected 0 actor intrusions into study/transit lot pads, got ${s3Check.lotIntrusions}`);
  assert.equal(s3Check.endingTier, 'tier-s');

  // 4B. Multi-Frame Physical Anti-Collision Proof (Stage 1, Stage 2 Peak Congestion & Stage 3 Full Traffic)
  const collisionAudit = await evaluate(`(() => {
    const { scene3d, gameState, enterStage } = window.__campusApp;

    // Exact 2D Oriented Bounding Box (OBB) overlap test in world XZ plane
    function makeActorBox(mesh, halfLen, halfWid, kind, label) {
      const yaw = mesh.rotation.y || 0;
      const fx = Math.cos(yaw);
      const fz = -Math.sin(yaw);
      return {
        x: mesh.position.x,
        z: mesh.position.z,
        fx,
        fz,
        rx: -fz,
        rz: fx,
        hl: halfLen,
        hw: halfWid,
        kind,
        label
      };
    }

    function obbOverlap(a, b) {
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      if (dx * dx + dz * dz > 26) return false;
      const axes = [
        [a.fx, a.fz],
        [a.rx, a.rz],
        [b.fx, b.fz],
        [b.rx, b.rz]
      ];
      for (let i = 0; i < 4; i++) {
        const ux = axes[i][0];
        const uz = axes[i][1];
        const dist = Math.abs(dx * ux + dz * uz);
        const ra = a.hl * Math.abs(a.fx * ux + a.fz * uz) + a.hw * Math.abs(a.rx * ux + a.rz * uz);
        const rb = b.hl * Math.abs(b.fx * ux + b.fz * uz) + b.hw * Math.abs(b.rx * ux + b.rz * uz);
        if (dist >= ra + rb) return false;
      }
      return true;
    }

    function auditStageFrames(frames) {
      let vehPed = 0;
      let vehVeh = 0;
      let pedPed = 0;
      let sample = null;
      const distMap = new Map();
      const prevPos = new Map();
      const waitFramesMap = new Map();
      let maxWalkWaitFrames = 0;
      const trackTravel = (key, mesh) => {
        const px = mesh.position.x;
        const pz = mesh.position.z;
        if (prevPos.has(key)) {
          const prev = prevPos.get(key);
          const step = Math.hypot(px - prev.x, pz - prev.z);
          // Ignore wrap-around teleport jumps (> 15m in one frame)
          if (step < 15) {
            distMap.set(key, (distMap.get(key) || 0) + step);
            if (key.includes('Walk')) {
              if (step < 0.002) {
                const wf = (waitFramesMap.get(key) || 0) + 1;
                waitFramesMap.set(key, wf);
                if (wf > maxWalkWaitFrames) maxWalkWaitFrames = wf;
              } else {
                waitFramesMap.set(key, 0);
              }
            }
          }
        } else {
          distMap.set(key, 0);
        }
        prevPos.set(key, { x: px, z: pz });
      };

      for (let f = 0; f < frames; f++) {
        scene3d.update(gameState, 0.05);
        const vehs = [];
        const peds = [];
        if (gameState.stageId === 1) {
          for (let i = 0; i < scene3d.queueStudents.length; i++) {
            const m = scene3d.queueStudents[i];
            if (m.visible) peds.push(makeActorBox(m, 0.16, 0.16, 'ped', 'queue:' + i));
          }
          for (let i = 0; i < scene3d.baocapWalkers.length; i++) {
            const m = scene3d.baocapWalkers[i].mesh;
            trackTravel('bcWalk:' + i, m);
            peds.push(makeActorBox(m, 0.17, 0.17, 'ped', 'bcWalk:' + i));
          }
          for (let i = 0; i < scene3d.baocapCycles.length; i++) {
            const m = scene3d.baocapCycles[i].mesh;
            trackTravel('bcCyc:' + i, m);
            vehs.push(makeActorBox(m, 0.46, 0.18, 'veh', 'bcCyc:' + i));
          }
          for (let i = 0; i < scene3d.baocapTrucks.length; i++) {
            const m = scene3d.baocapTrucks[i].mesh;
            trackTravel('bcTrk:' + i, m);
            vehs.push(makeActorBox(m, 1.22, 0.46, 'veh', 'bcTrk:' + i));
          }
        } else {
          for (let i = 0; i < scene3d.modernWalkers.length; i++) {
            const m = scene3d.modernWalkers[i].mesh;
            trackTravel('modWalk:' + i, m);
            peds.push(makeActorBox(m, 0.17, 0.17, 'ped', 'modWalk:' + i));
          }
          for (let i = 0; i < scene3d.modernMotorbikes.length; i++) {
            const m = scene3d.modernMotorbikes[i];
            if (m.mesh.visible) {
              trackTravel('moto:' + i, m.mesh);
              vehs.push(makeActorBox(m.mesh, 0.46, 0.18, 'veh', 'moto:' + i));
            }
          }
          for (let i = 0; i < scene3d.modernCars.length; i++) {
            const m = scene3d.modernCars[i].mesh;
            trackTravel('car:' + i, m);
            vehs.push(makeActorBox(m, 1.18, 0.46, 'veh', 'car:' + i));
          }
          for (let i = 0; i < scene3d.buses.length; i++) {
            const b = scene3d.buses[i];
            if (b.mesh.visible) {
              trackTravel('bus:' + i, b.mesh);
              vehs.push(makeActorBox(b.mesh, 1.62, 0.5, 'veh', 'bus:' + i));
            }
          }
        }

        for (let i = 0; i < vehs.length; i++) {
          for (let j = i + 1; j < vehs.length; j++) {
            if (obbOverlap(vehs[i], vehs[j])) {
              vehVeh++;
              if (!sample) sample = { f, a: vehs[i], b: vehs[j] };
            }
          }
          for (let j = 0; j < peds.length; j++) {
            if (obbOverlap(vehs[i], peds[j])) {
              vehPed++;
              if (!sample) sample = { f, a: vehs[i], b: peds[j] };
            }
          }
        }
        for (let i = 0; i < peds.length; i++) {
          for (let j = i + 1; j < peds.length; j++) {
            if (peds[i].label.startsWith('queue:') && peds[j].label.startsWith('queue:')) continue;
            if (obbOverlap(peds[i], peds[j])) {
              pedPed++;
              if (!sample) sample = { f, a: peds[i], b: peds[j] };
            }
          }
        }
      }
      let minVehDist = Infinity;
      let minWalkDist = Infinity;
      let slowestActor = '';
      for (const [k, d] of distMap.entries()) {
        if (k.includes('Walk')) {
          if (d < minWalkDist) minWalkDist = d;
        } else {
          if (d < minVehDist) {
            minVehDist = d;
            slowestActor = k;
          }
        }
      }
      return {
        vehPed,
        vehVeh,
        pedPed,
        minVehDist: Number(minVehDist.toFixed(2)),
        minWalkDist: Number(minWalkDist.toFixed(2)),
        maxWalkWaitSec: Number((maxWalkWaitFrames * 0.05).toFixed(2)),
        slowestActor,
        sample
      };
    }

    // Audit Stage 1 with full 14-student canteen queue (300 frames = 15s)
    enterStage(1, false);
    gameState.queueCount = 14;
    const s1 = auditStageFrames(300);

    // Audit Stage 2 at peak congestion (Phase 3 -> all 24 motorbikes + slow speedFactor, 600 frames = 30s across 3 signal cycles)
    enterStage(2, false);
    gameState.advanceStage2Phase();
    gameState.advanceStage2Phase();
    gameState.advanceStage2Phase();
    const s2 = auditStageFrames(600);

    // Audit Stage 3 UNUPGRADED / PARTIAL (2/6 built — exact state from user bug report! 720 frames = 36s across >3 signal cycles)
    enterStage(3, false);
    gameState.applyLotChoice('jobs', 'xhcn');
    gameState.applyLotChoice('welfare', 'xhcn');
    if (gameState.pendingEvent) gameState.chooseEvent(gameState.pendingEvent.id, 'B');
    scene3d.syncWithGameState(gameState);
    const s3Partial = auditStageFrames(720);

    // Restore Stage 3 full XHCN build & audit 320 frames (16s > 1.5x full 10s signal cycle)
    enterStage(3, false);
    for (const lid of ['jobs', 'housing', 'food', 'transit', 'study', 'welfare']) {
      gameState.applyLotChoice(lid, 'xhcn');
      if (gameState.pendingEvent) gameState.chooseEvent(gameState.pendingEvent.id, 'B');
    }
    scene3d.syncWithGameState(gameState);
    const s3 = auditStageFrames(320);

    // Restore camera & metro position for subsequent luminance & close-up checks
    scene3d.particles = [];
    scene3d.clearParticles();
    scene3d.metroCycle = 7.2;
    scene3d.curOrbit.azimuth = 0.46;
    scene3d.targetOrbit.azimuth = 0.46;
    scene3d.curOrbit.polar = 0.75;
    scene3d.targetOrbit.polar = 0.75;
    scene3d.curOrbit.radius = 36.5;
    scene3d.targetOrbit.radius = 36.5;
    scene3d.curOrbit.target.set(0, 0.6, 0.5);
    scene3d.targetOrbit.target.set(0, 0.6, 0.5);
    scene3d.update(gameState, 0.05);

    return { s1, s2, s3Partial, s3 };
  })()`);
  console.log('Multi-Frame 2D OBB Anti-Collision & Flow Audit:', JSON.stringify(collisionAudit));
  for (const [label, res] of Object.entries(collisionAudit)) {
    assert.equal(res.vehPed, 0, `${label} vehicle-pedestrian collisions: ${JSON.stringify(res)}`);
    assert.equal(res.vehVeh, 0, `${label} vehicle-vehicle collisions: ${JSON.stringify(res)}`);
    assert.equal(res.pedPed, 0, `${label} pedestrian-pedestrian collisions: ${JSON.stringify(res)}`);
    const minExpectedVeh = label === 's2' ? 3.5 : 10.0;
    const minExpectedWalk = label === 's3Partial' ? 10.0 : 4.0;
    assert.ok(res.minVehDist >= minExpectedVeh, `${label} vehicle deadlock detected! minVehDist=${res.minVehDist} (${res.slowestActor})`);
    assert.ok(res.minWalkDist >= minExpectedWalk, `${label} walker deadlock detected! minWalkDist=${res.minWalkDist}`);
    assert.ok(res.maxWalkWaitSec < 12.0, `${label} walker waited too long: ${res.maxWalkWaitSec}s`);
  }

  // Measure actual rendered canvas brightness by drawing WebGL canvas onto a 2D sampling canvas
  await evaluate(`document.getElementById('hud-top').classList.add('hidden'); document.getElementById('hud-bottom').classList.add('hidden');`);
  await sleep(100);
  const lumStats = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.update(gameState, 0.016);
    const c = document.createElement('canvas');
    c.width = 180;
    c.height = 112;
    const ctx = c.getContext('2d');
    ctx.drawImage(scene3d.canvas, 0, 0, 180, 112);
    const data = ctx.getImageData(0, 0, 180, 112).data;
    let sumLum = 0;
    let blownCount = 0;
    const total = 180 * 112;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumLum += lum;
      if (r > 248 && g > 248 && b > 248) blownCount += 1;
    }
    return {
      meanLuminance: Number((sumLum / total).toFixed(1)),
      blownOutFraction: Number((blownCount / total).toFixed(4))
    };
  })()`);
  console.log('Daylight Luminance & Anti-Glare Check:', lumStats);
  assert.ok(lumStats.meanLuminance > 45 && lumStats.meanLuminance < 168, `Expected balanced daylight luminance (45..168), got ${lumStats.meanLuminance}`);
  assert.ok(lumStats.blownOutFraction < 0.015, `Expected <1.5% blown-out white pixels, got ${lumStats.blownOutFraction}`);

  await snap('shot_s3_day_overview.png');

  // Close-up 1: Street-level view along Đại lộ Tạ Quang Bửu & Chợ Đêm (people, scooters, buses, trees)
  await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    document.getElementById('world-labels').classList.add('hidden');
    scene3d.targetOrbit.target.set(8.5, 1.0, -2.5);
    scene3d.curOrbit.target.set(8.5, 1.0, -2.5);
    scene3d.targetOrbit.azimuth = -0.55;
    scene3d.curOrbit.azimuth = -0.55;
    scene3d.targetOrbit.polar = 1.08;
    scene3d.curOrbit.polar = 1.08;
    scene3d.targetOrbit.radius = 11.5;
    scene3d.curOrbit.radius = 11.5;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(150);
  await snap('shot_closeup_street_actors.png');

  // Close-up 2: NVH Sinh Viên, Nhà Điều Hành ĐHQG & Hồ Đá Quarry Cliffs
  await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.targetOrbit.target.set(6.0, 1.8, -12.5);
    scene3d.curOrbit.target.set(6.0, 1.8, -12.5);
    scene3d.targetOrbit.azimuth = 0.52;
    scene3d.curOrbit.azimuth = 0.52;
    scene3d.targetOrbit.polar = 0.92;
    scene3d.curOrbit.polar = 0.92;
    scene3d.targetOrbit.radius = 21.0;
    scene3d.curOrbit.radius = 21.0;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(150);
  await snap('shot_closeup_landmarks.png');

  // Close-up 3: Ga Metro Số 1 + Hitachi 5-Car Train + Bến Xe Buýt 08/33
  await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.metroCycle = 7.5;
    scene3d.targetOrbit.target.set(0.0, 2.6, 13.0);
    scene3d.curOrbit.target.set(0.0, 2.6, 13.0);
    scene3d.targetOrbit.azimuth = 0.58;
    scene3d.curOrbit.azimuth = 0.58;
    scene3d.targetOrbit.polar = 0.95;
    scene3d.curOrbit.polar = 0.95;
    scene3d.targetOrbit.radius = 17.5;
    scene3d.curOrbit.radius = 17.5;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(150);
  await snap('shot_closeup_metro_bus.png');

  // Close-up 4: Hồ Đá Quarry Lake + KTX Khu B + Active Football Pitch
  await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.targetOrbit.target.set(25.5, 1.0, -2.0);
    scene3d.curOrbit.target.set(25.5, 1.0, -2.0);
    scene3d.targetOrbit.azimuth = -0.45;
    scene3d.curOrbit.azimuth = -0.45;
    scene3d.targetOrbit.polar = 0.86;
    scene3d.curOrbit.polar = 0.86;
    scene3d.targetOrbit.radius = 24.0;
    scene3d.curOrbit.radius = 24.0;
    scene3d.update(gameState, 0.016);
  })()`);
  await sleep(150);
  await snap('shot_closeup_hoda_ktxb.png');

  // Sunset Showcase Shot
  await evaluate(`(() => {
    const { scene3d, gameState, toggleTimeOfDay, updateHud } = window.__campusApp;
    document.getElementById('world-labels').classList.remove('hidden');
    document.getElementById('hud-top').classList.remove('hidden');
    document.getElementById('hud-bottom').classList.remove('hidden');
    if (updateHud) updateHud();
    toggleTimeOfDay();
    scene3d.resetCamera();
    scene3d.curOrbit.azimuth = 0.45;
    scene3d.targetOrbit.azimuth = 0.45;
    scene3d.curOrbit.polar = 0.78;
    scene3d.targetOrbit.polar = 0.78;
    scene3d.curOrbit.radius = 35.5;
    scene3d.targetOrbit.radius = 35.5;
    scene3d.curOrbit.target.set(0, 0.6, 0.5);
    scene3d.targetOrbit.target.set(0, 0.6, 0.5);
    for (let i = 0; i < 30; i++) scene3d.update(gameState, 0.05);
  })()`);
  await sleep(200);
  await snap('shot_s3_sunset.png');

  // 4C. Verify .lot-pin hover stability (zero jump/oscillation!), close-up building click zoom, landmark zoom & limits UI!
  await evaluate(`(() => {
    const { enterStage, scene3d, gameState } = window.__campusApp;
    if (scene3d.timeOfDay === 'sunset') window.__campusApp.toggleTimeOfDay();
    enterStage(2, false);
    scene3d.resetCamera();
    scene3d.curOrbit.azimuth = scene3d.defaultOrbit.azimuth;
    scene3d.curOrbit.polar = scene3d.defaultOrbit.polar;
    scene3d.curOrbit.radius = scene3d.defaultOrbit.radius;
    scene3d.curOrbit.target.copy(scene3d.defaultOrbit.target);
    scene3d.update(gameState, 0.016);
  })()`);
  await evaluate(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  await sleep(120);

  const pinRectBefore = await evaluate(`(() => {
    const pin = document.querySelector('[data-lot-pin="transit"]');
    const r = pin.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, w: r.width, h: r.height };
  })()`);
  await send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: pinRectBefore.x,
    y: pinRectBefore.y
  });
  await sleep(220);
  const pinRectAfter = await evaluate(`(() => {
    const pin = document.querySelector('[data-lot-pin="transit"]');
    const r = pin.getBoundingClientRect();
    const card = pin.querySelector('.lot-pin-card');
    const cr = card ? card.getBoundingClientRect() : r;
    return {
      x: r.left + r.width * 0.5,
      y: r.top + r.height * 0.5,
      cardHovered: pin.matches(':hover'),
      cardW: cr.width
    };
  })()`);
  const pinShift = Math.hypot(pinRectAfter.x - pinRectBefore.x, pinRectAfter.y - pinRectBefore.y);
  console.log('Lot-Pin Hover Stability Check:', { pinRectBefore, pinRectAfter, pinShift: Number(pinShift.toFixed(3)) });
  assert.ok(pinShift < 0.5, `Hovered .lot-pin must stay anchored (<0.5px shift), got ${pinShift}px`);

  // Move mouse away before testing click zoom
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20, y: 20 });

  const zoomChecks = await evaluate(`(() => {
    const { enterStage, handleLotClick, handleLandmarkClick, handleGroundClick, scene3d, gameState } = window.__campusApp;
    enterStage(1, false);
    scene3d.update(gameState, 0.016);
    handleLotClick('housing');
    for (let i = 0; i < 20; i++) scene3d.update(gameState, 0.05);
    const s1Lot = {
      radius: Number(scene3d.targetOrbit.radius.toFixed(2)),
      targetX: scene3d.targetOrbit.target.x,
      targetZ: scene3d.targetOrbit.target.z
    };

    enterStage(2, false);
    scene3d.update(gameState, 0.016);
    handleLotClick('transit');
    for (let i = 0; i < 20; i++) scene3d.update(gameState, 0.05);
    const s2Lot = {
      radius: Number(scene3d.targetOrbit.radius.toFixed(2)),
      targetX: scene3d.targetOrbit.target.x,
      targetZ: scene3d.targetOrbit.target.z
    };

    enterStage(3, false);
    scene3d.update(gameState, 0.016);
    handleLotClick('food');
    for (let i = 0; i < 30; i++) scene3d.update(gameState, 0.05);
    const s3Lot = {
      radius: Number(scene3d.targetOrbit.radius.toFixed(2)),
      curRadius: Number(scene3d.curOrbit.radius.toFixed(2)),
      targetX: scene3d.targetOrbit.target.x,
      targetZ: scene3d.targetOrbit.target.z,
      drawerOpen: !document.getElementById('lot-drawer').classList.contains('hidden')
    };

    // Click landmark (Nhà Điều Hành ĐHQG) -> closes drawer and zooms to admin building!
    const adminLm = scene3d.landmarkPickBoxes.find((l) => l.id === 'admin');
    handleLandmarkClick(adminLm);
    for (let i = 0; i < 30; i++) scene3d.update(gameState, 0.05);
    const lmZoom = {
      focusedLandmarkId: scene3d.focusedLandmarkId,
      radius: Number(scene3d.targetOrbit.radius.toFixed(2)),
      targetZ: scene3d.targetOrbit.target.z,
      drawerOpen: !document.getElementById('lot-drawer').classList.contains('hidden')
    };

    // Ground click resets back to campus overview
    handleGroundClick();
    const afterGroundReset = {
      focusedLandmarkId: scene3d.focusedLandmarkId,
      selectedLotId: scene3d.selectedLotId,
      radius: Number(scene3d.targetOrbit.radius.toFixed(2))
    };

    // Zoom back to Stage 3 food lot briefly so screenshot check can capture close-up if --screenshots
    handleLotClick('food');
    for (let i = 0; i < 35; i++) scene3d.update(gameState, 0.05);
    return { s1Lot, s2Lot, s3Lot, lmZoom, afterGroundReset };
  })()`);
  console.log('Close-Up Click Zoom & Landmark Check:', zoomChecks);
  assert.ok(zoomChecks.s1Lot.radius <= 13.5, `Stage 1 lot click must zoom close (<=13.5), got ${zoomChecks.s1Lot.radius}`);
  assert.ok(zoomChecks.s2Lot.radius <= 13.5, `Stage 2 lot click must zoom close (<=13.5), got ${zoomChecks.s2Lot.radius}`);
  assert.ok(zoomChecks.s3Lot.radius <= 16.5 && zoomChecks.s3Lot.drawerOpen, `Stage 3 lot click must frame cleanly above drawer (<=16.5) & open drawer`);
  assert.equal(zoomChecks.lmZoom.focusedLandmarkId, 'admin');
  assert.equal(zoomChecks.lmZoom.drawerOpen, false, 'Landmark click should dismiss open lot drawer');
  assert.ok(zoomChecks.lmZoom.targetZ < -18, 'Admin landmark click should center camera on Nhà Điều Hành');
  assert.equal(zoomChecks.afterGroundReset.focusedLandmarkId, null);
  assert.ok(zoomChecks.afterGroundReset.radius >= 35, 'Ground click should reset camera back to overview');
  await snap('shot_closeup_clicked_building.png');

  const decisionCheck = await evaluate(`(() => {
    const { enterStage, gameState, handleLotClick } = window.__campusApp;
    enterStage(3, false);
    const drawer = document.getElementById('lot-drawer');
    const modal = document.getElementById('event-modal');
    const selectLot = (lotId) => {
      handleLotClick(lotId);
      drawer.querySelector('[data-choice-variant="xhcn"]').click();
    };
    const confirm = (panel) => panel.querySelector('.policy-confirm').click();
    const proceed = () => modal.querySelector('.policy-continue').click();
    handleLotClick('housing');
    const cards = [...drawer.querySelectorAll('[data-choice-variant]')];
    const balancedCards = cards.length === 3 && cards.every((card) => card.className === 'opt-card');
    const hiddenModel = !drawer.textContent.includes('Định hướng XHCN');
    const confirmStartsDisabled = drawer.querySelector('.policy-confirm').disabled;
    cards[1].click();
    cards[0].click();
    const unchangedBeforeConfirmation = gameState.metrics.budget === 100 &&
      gameState.getBuiltCount() === 0 && cards[1].getAttribute('aria-pressed') === 'false';
    confirm(drawer);
    const housingResult = gameState.metrics.budget === 82 &&
      gameState.lotVariants.housing === 'xhcn' &&
      modal.querySelector('.policy-metrics').textContent.includes('100 → 82 triệu (-18 triệu)');
    const explanation = modal.querySelector('.policy-explanation');
    const explanationStartsHidden = explanation.classList.contains('hidden');
    modal.querySelector('[aria-controls="policy-explanation"]').click();
    const explanationOpens = !explanation.classList.contains('hidden');
    proceed();
    selectLot('jobs');
    confirm(drawer);
    proceed();
    selectLot('food');
    confirm(drawer);
    const lotResultBeforeEvent = gameState.pendingEvent?.id === 'ev-rent-surge' &&
      !modal.querySelector('[data-event-side]') && modal.classList.contains('policy-result-open');
    proceed();
    const eventCards = [...modal.querySelectorAll('[data-event-side]')];
    const neutralEvent = eventCards.length === 2 && eventCards.every((card) => card.className === 'opt-card');
    const beforeEvent = gameState.metrics.budget;
    modal.querySelector('[data-event-side="B"]').click();
    const eventAwaitsConfirmation = gameState.metrics.budget === beforeEvent && Boolean(gameState.pendingEvent);
    confirm(modal);
    const eventResult = gameState.metrics.budget === beforeEvent - 12 &&
      gameState.eventChoices['ev-rent-surge'] === 'B' &&
      modal.classList.contains('policy-result-open') && modal.querySelector('.policy-explanation').classList.contains('hidden');
    proceed();
    return {
      balancedCards, hiddenModel, confirmStartsDisabled, unchangedBeforeConfirmation, housingResult,
      explanationStartsHidden, explanationOpens, lotResultBeforeEvent, neutralEvent, eventAwaitsConfirmation,
      eventResult, canContinueWithoutExplanation: modal.classList.contains('hidden')
    };
  })()`);
  for (const [check, passed] of Object.entries(decisionCheck)) {
    assert.equal(passed, true, `Stage 3 policy flow: ${check}`);
  }

  // Capture UI Theory Typography & Upgrade FX Showcase Shots when --screenshots is passed
  if (captureShapes) {
    await evaluate(`(() => {
      const { enterStage, scene3d, gameState } = window.__campusApp;
      if (scene3d.timeOfDay === 'sunset') window.__campusApp.toggleTimeOfDay();
      enterStage(3, false);
      // Confirm the housing upgrade through the UI to show its 3D effect and results.
      document.querySelector('[data-lot-pin="housing"]').click();
      document.querySelector('[data-choice-variant="xhcn"]').click();
      document.querySelector('#lot-drawer .policy-confirm').click();
      for (let i = 0; i < 6; i++) scene3d.update(gameState, 0.04);
    })()`);
    await sleep(180);
    await snap('shot_upgrade_policy_result.png');

    await evaluate(`(() => {
      window.__campusApp.showSummaryScreen(true);
    })()`);
    await sleep(180);
    await snap('shot_ui_summary_theory.png');

    await evaluate(`(() => {
      document.querySelector('[data-poll-id="partial"]')?.click();
      document.getElementById('limits-section')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(140);
    await snap('shot_ui_debate_limits.png');

    await evaluate(`(() => {
      document.getElementById('btn-open-review').click();
    })()`);
    await sleep(180);
    await snap('shot_ui_review_modal.png');
    await evaluate(`document.getElementById('btn-close-review').click();`);
  }

  // Verify Summary 4 Capitalism Limits interactive tabs + Poll + Floor markers + Review debate table work cleanly
  const limitsUiCheck = await evaluate(`(() => {
    window.__campusApp.showSummaryScreen(true);
    document.querySelector('[data-poll-id="partial"]')?.click();
    const answerPoints = document.querySelectorAll('#limits-poll .answer-points-list li').length;
    const tabs = document.querySelectorAll('#sum-limits-grid [role="tab"]');
    const floorTicks = document.querySelectorAll('#sum-limits-grid .limit-mini-floor').length;
    const badge = document.getElementById('sum-limits-count')?.textContent || '';
    if (tabs[3]) tabs[3].click();
    const afterClickFocus = window.__campusApp.scene3d.selectedLotId;
    const detailHeading = document.querySelector('#sum-limit-detail h3')?.textContent || '';
    document.getElementById('btn-open-review').click();
    const debateRows = document.querySelectorAll('#review-body .debate-table tbody tr').length;
    document.getElementById('btn-close-review').click();
    return { tabCount: tabs.length, floorTicks, answerPoints, badge, afterClickFocus, detailHeading, debateRows };
  })()`);
  console.log('Capitalism Limits & Debate Table UI Check:', limitsUiCheck);
  assert.equal(limitsUiCheck.tabCount, 4, 'Must render 4 capitalism limit tabs');
  assert.equal(limitsUiCheck.floorTicks, 4, 'Must render 4 floor markers on mini bars');
  assert.equal(limitsUiCheck.answerPoints, 3, 'Poll vote must reveal 3 concise answer points');
  assert.ok(limitsUiCheck.badge.includes('4/4'), `Expected 4/4 badge, got ${limitsUiCheck.badge}`);
  assert.equal(limitsUiCheck.afterClickFocus, 'welfare', 'Clicking 4th limit tab should focus welfare lot');
  assert.equal(limitsUiCheck.debateRows, 4, 'Review modal debate table must have 4 rows');

  // 5. Stage-Switching GPU Memory Leak Stress Check (10 full cycles across all lot variants)
  const leakCheck = await evaluate(`(() => {
    const { scene3d, enterStage, showSummaryScreen, gameState } = window.__campusApp;
    const lotIds = ['jobs', 'housing', 'food', 'transit', 'study', 'welfare'];
    // Frame entire campus & warm up every cached lot variant once (baocap/fenced, private, state, xhcn)
    scene3d.setSelectedLot(null);
    scene3d.resetCamera();
    scene3d.curOrbit.radius = 55;
    scene3d.targetOrbit.radius = 55;
    enterStage(1, false);
    scene3d.update(gameState, 0.016);
    enterStage(2, false);
    scene3d.update(gameState, 0.016);
    enterStage(3, false);
    scene3d.triggerUpgradeFx(0, 0, 'xhcn');
    scene3d.update(gameState, 0.016);
    for (const variant of ['state', 'private', 'xhcn']) {
      gameState.baseMetrics.budget = 600;
      for (const l of lotIds) {
        gameState.applyLotChoice(l, variant);
        if (gameState.pendingEvent) gameState.chooseEvent(gameState.pendingEvent.id, 'B');
      }
      scene3d.syncWithGameState(gameState);
      scene3d.update(gameState, 0.016);
    }
    scene3d.clearParticles();
    const before = { ...scene3d.renderer.info.memory };
    for (let c = 0; c < 10; c++) {
      enterStage(1, false);
      scene3d.update(gameState, 0.016);
      enterStage(2, false);
      scene3d.update(gameState, 0.016);
      enterStage(3, false);
      gameState.baseMetrics.budget = 600;
      for (const l of lotIds) {
        gameState.applyLotChoice(l, c % 2 === 0 ? 'state' : 'xhcn');
        if (gameState.pendingEvent) gameState.chooseEvent(gameState.pendingEvent.id, 'B');
      }
      scene3d.syncWithGameState(gameState);
      scene3d.update(gameState, 0.016);
      showSummaryScreen(false);
      scene3d.update(gameState, 0.016);
    }
    const after = { ...scene3d.renderer.info.memory };
    return {
      cachedLotVariants: scene3d.lotModelCache ? scene3d.lotModelCache.size : 0,
      before,
      after,
      leakedGeometries: after.geometries - before.geometries,
      leakedTextures: after.textures - before.textures
    };
  })()`);
  console.log('Stage-Switching Memory Leak Check:', leakCheck);
  assert.equal(leakCheck.leakedGeometries, 0, `Expected 0 leaked geometries across 10 stage cycles, got ${leakCheck.leakedGeometries}`);
  assert.equal(leakCheck.leakedTextures, 0, `Expected 0 leaked textures across 10 stage cycles, got ${leakCheck.leakedTextures}`);

  // 5. Mobile Portrait Viewport Check (390 x 844) — Verify responsive camera & zero horizontal overflow
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await sleep(250);
  const mobileCheck = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.resize();
    scene3d.update(gameState, 0.016);
    const s1Labels = Array.from(document.querySelectorAll('.lot-pin')).map((el) => el.textContent);
    return {
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      mobileRadius: scene3d.defaultOrbit.radius,
      pinCount: s1Labels.length
    };
  })()`);
  console.log('Mobile Portrait Viewport Check:', mobileCheck);
  assert.equal(mobileCheck.overflowX, false, 'Should have zero horizontal scroll overflow on 390px mobile');
  assert.ok(mobileCheck.mobileRadius > 45, 'Mobile portrait camera should pull back cleanly to frame campus');

  // Test off-canvas pointer release + Cổng Chào hollow archway click-through + Summary Tab isolation!
  await evaluate(`(() => {
    window.__campusApp.enterStage(3, false);
    const { scene3d, gameState } = window.__campusApp;
    scene3d.resetCamera();
    scene3d.curOrbit.azimuth = scene3d.defaultOrbit.azimuth;
    scene3d.curOrbit.polar = scene3d.defaultOrbit.polar;
    scene3d.curOrbit.radius = scene3d.defaultOrbit.radius;
    scene3d.update(gameState, 0.016);
  })()`);
  const camBtnRect = await evaluate(`(() => {
    const r = document.getElementById('btn-cam-reset').getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  })()`);
  const azBeforeOffCanvas = await evaluate(`window.__campusApp.scene3d.targetOrbit.azimuth`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 700, y: 450, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 740, y: 440, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: camBtnRect.x, y: camBtnRect.y, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: camBtnRect.x, y: camBtnRect.y, button: 'left', buttons: 0, clickCount: 1 });
  const azAfterRelease = await evaluate(`window.__campusApp.scene3d.targetOrbit.azimuth`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 520, y: 380, button: 'none', buttons: 0 });
  const offCanvasDragCheck = await evaluate(`({
    isDragging: window.__campusApp.scene3d.isDragging,
    azDeltaAfterReturn: Math.abs(window.__campusApp.scene3d.targetOrbit.azimuth - ${azAfterRelease})
  })`);
  console.log('Off-Canvas Drag Release Check:', { azBeforeOffCanvas, azAfterRelease, ...offCanvasDragCheck });
  assert.equal(offCanvasDragCheck.isDragging, false, 'Releasing mouse over HUD button must clear isDragging');
  assert.ok(offCanvasDragCheck.azDeltaAfterReturn < 1e-6, 'Camera must NOT keep rotating when moving back onto canvas');

  const gateArchCheck = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.curOrbit.target.set(-26.0, 1.5, 0);
    scene3d.targetOrbit.target.set(-26.0, 1.5, 0);
    scene3d.curOrbit.azimuth = Math.PI / 2;
    scene3d.targetOrbit.azimuth = Math.PI / 2;
    scene3d.curOrbit.polar = 1.48;
    scene3d.targetOrbit.polar = 1.48;
    scene3d.curOrbit.radius = 14.0;
    scene3d.targetOrbit.radius = 14.0;
    scene3d.update(gameState, 0.016);
    const roadProj = scene3d.projectWorldPoint(-26.0, 1.5, 0);
    const beamProj = scene3d.projectWorldPoint(-26.0, 5.1, 0);
    const hitRoadThroughArch = scene3d.pickLandmarkAtClientPos(roadProj.x, roadProj.y);
    const hitTopBeam = scene3d.pickLandmarkAtClientPos(beamProj.x, beamProj.y);
    return {
      hitRoadId: hitRoadThroughArch ? hitRoadThroughArch.id : null,
      hitBeamId: hitTopBeam ? hitTopBeam.id : null
    };
  })()`);
  console.log('Cổng Chào Archway Raycast Check:', gateArchCheck);
  assert.equal(gateArchCheck.hitRoadId, null, 'Clicking open roadway through Cổng Chào must NOT pick gate');
  assert.equal(gateArchCheck.hitBeamId, 'gate', 'Clicking overhead arch beam of Cổng Chào must pick gate');

  // Portrait Extreme Pan/Zoom Sky Dome Check — ensure skyDome never clips against camera.far!
  await send('Emulation.setDeviceMetricsOverride', {
    width: 600,
    height: 800,
    deviceScaleFactor: 1,
    mobile: true
  });
  const portraitSkyCheck = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    scene3d.resize();
    scene3d.setShowcaseOrbit(false);
    const gl = scene3d.renderer.getContext();
    const px = new Uint8Array(4);
    const poses = [
      [-26, 0, -1.57, 1.26, 76],
      [-20, 10, -1.25, 1.22, 72],
      [-20, -15, -2.0, 1.22, 72],
      [26, 0, 1.57, 1.26, 76]
    ];
    const results = [];
    for (const tod of ['day', 'sunset']) {
      scene3d.setTimeOfDay(tod);
      for (let i = 0; i < 40; i += 1) scene3d.update(gameState, 0.05);
      for (const [tx, tz, az, pol, rad] of poses) {
        scene3d.curOrbit.target.set(tx, 0, tz);
        scene3d.targetOrbit.target.set(tx, 0, tz);
        scene3d.curOrbit.azimuth = az;
        scene3d.targetOrbit.azimuth = az;
        scene3d.curOrbit.polar = pol;
        scene3d.targetOrbit.polar = pol;
        scene3d.curOrbit.radius = rad;
        scene3d.targetOrbit.radius = rad;
        scene3d.update(gameState, 0.016);
        const skyCamDist = scene3d.skyDome.position.distanceTo(scene3d.camera.position);
        const w = scene3d.canvas.width;
        const h = scene3d.canvas.height;
        let blackPixels = 0;
        let minLum = 999;
        for (let sy = 0.68; sy <= 0.96; sy += 0.04) {
          for (let sx = 0.15; sx <= 0.85; sx += 0.07) {
            gl.readPixels(Math.floor(sx * w), Math.floor(sy * h), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
            const lum = px[0] + px[1] + px[2];
            if (lum < minLum) minLum = lum;
            if (px[0] < 12 && px[1] < 12 && px[2] < 12) {
              blackPixels += 1;
            }
          }
        }
        results.push({ tod, tx, tz, az, pol, rad, skyCamDist: +skyCamDist.toFixed(4), blackPixels, minLum });
      }
    }
    scene3d.setTimeOfDay('day');
    for (let i = 0; i < 40; i += 1) scene3d.update(gameState, 0.05);
    scene3d.resetCamera();
    return results;
  })()`);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await evaluate(`(() => {
    window.__campusApp.scene3d.resize();
    window.__campusApp.scene3d.update(window.__campusApp.gameState, 0.016);
  })()`);
  console.log('Portrait Extreme-Pan/Zoom Sky Check:', portraitSkyCheck);
  for (const r of portraitSkyCheck) {
    assert.ok(r.skyCamDist < 0.01, `skyDome must stay centered on camera (dist=${r.skyCamDist})`);
    assert.equal(r.blackPixels, 0, `Sky must have 0 pitch-black clipped pixels at ${JSON.stringify(r)}`);
  }

  // Verify Tab focus stays trapped inside Summary modal (never hits background #world-labels pins!)
  await evaluate(`(() => {
    window.__campusApp.showSummaryScreen(true);
    document.getElementById('btn-replay-all')?.focus();
  })()`);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  const tabCheck = await evaluate(`(() => {
    const active = document.activeElement;
    return {
      labelsInert: Boolean(document.getElementById('world-labels')?.inert),
      inWorldLabels: Boolean(active && document.getElementById('world-labels')?.contains(active)),
      activeTag: active?.tagName || null,
      activeId: active?.id || null
    };
  })()`);
  console.log('Summary Modal Tab Focus Isolation Check:', tabCheck);
  assert.equal(tabCheck.labelsInert, true, '#world-labels must be inert while Summary modal is open');
  assert.equal(tabCheck.inWorldLabels, false, 'Tab key must NEVER escape behind Summary modal into #world-labels');

  assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);
  assert.equal(pageExceptions.length, 0, `Unexpected page exceptions: ${pageExceptions.join('; ')}`);

  // 6. WebGL-Disabled Fallback Check — Verify ?demo=summary and Intro buttons still work cleanly!
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (String(type).toLowerCase().includes('webgl')) return null;
        return orig.call(this, type, ...args);
      };
    })();`
  });
  await send('Page.navigate', { url: 'http://127.0.0.1:8755/?demo=summary' });
  for (let i = 0; i < 40; i += 1) {
    const ready = await evaluate('Boolean(window.__campusApp && window.__campusApp.scene3d)');
    if (ready) break;
    await sleep(100);
  }
  await sleep(150);
  const webglFallbackCheck = await evaluate(`(() => {
    const { scene3d, gameState } = window.__campusApp;
    const summaryVisible = !document.getElementById('summary-overlay').classList.contains('hidden');
    document.getElementById('btn-summary-home').click();
    const introVisible = !document.getElementById('intro-overlay').classList.contains('hidden');
    document.getElementById('btn-start').click();
    document.getElementById('btn-stage-modal-ok').click();
    return {
      isFallback: Boolean(scene3d.isFallback),
      hasBodyClass: document.body.classList.contains('webgl-fallback'),
      summaryVisible,
      introVisible,
      enteredStage1: gameState.stageId === 1
    };
  })()`);
  console.log('WebGL-Disabled Fallback Check:', webglFallbackCheck);
  assert.equal(webglFallbackCheck.isFallback, true);
  assert.equal(webglFallbackCheck.hasBodyClass, true);
  assert.equal(webglFallbackCheck.summaryVisible, true, '?demo=summary must open cleanly even with WebGL disabled');
  assert.equal(webglFallbackCheck.introVisible, true, 'Home button must work with WebGL disabled');
  assert.equal(webglFallbackCheck.enteredStage1, true, 'Start button must enter Stage 1 with WebGL disabled');
  assert.equal(pageExceptions.length, 0, `Unexpected page exceptions with WebGL disabled: ${pageExceptions.join('; ')}`);

  console.log('PASS: All Headless Edge WebGL 3D, Historical Era & Regression checks succeeded!');
} finally {
  if (ws && ws.readyState === WebSocket.OPEN) ws.close();
  browser.kill();
  await sleep(300);
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup race
  }
}
