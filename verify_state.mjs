import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { CHARACTERISTICS, EVENTS, LOTS, STAGES } from './js/data.js';
import { CampusGameState } from './js/gameState.js';

assert.ok(fs.existsSync(path.join(__dirname, 'vendor/three.module.js')), 'Missing vendored Three.js module');
assert.ok(fs.existsSync(path.join(__dirname, 'vendor/three.core.js')), 'Missing vendored Three.js core');
assert.ok(fs.statSync(path.join(__dirname, 'vendor/three.module.js')).size > 100000, 'Vendored Three.js looks empty');
assert.equal(LOTS.length, 6, 'Should have 6 campus lots');
assert.equal(CHARACTERISTICS.length, 5, 'Should have 5 Chapter 5 characteristics');
assert.equal(EVENTS.length, 3, 'Should have 3 student situation events (including Lợi ích nhóm)');
assert.ok(STAGES[1] && STAGES[2] && STAGES[3], 'Should define 3 stages');

// 1. Test Stage 1 (Bao cấp): queue growth and serveCanteen milestone
{
  const g = new CampusGameState();
  assert.equal(g.stageId, 1);
  for (let i = 0; i < 60; i += 1) {
    g.stepStage1(0.1);
  }
  assert.ok(g.queueCount >= 6, `Stage 1 queue should grow, got ${g.queueCount}`);
  for (let s = 0; s < 10; s += 1) {
    for (let wait = 0; wait < 25 && g.queueCount === 0; wait += 1) {
      g.stepStage1(0.1);
    }
    const res = g.serveCanteen();
    assert.equal(res.ok, true);
  }
  assert.equal(g.stage1Ready, true, 'Stage 1 should mark stage1Ready after 10 serves or overflow queue');
  console.log('Stage 1 verified:', { served: g.servedCount, queue: g.queueCount, metrics: g.metrics });
}

// 2. Test Stage 2 (Thị trường thả nổi): gentler 11s wave pace, pause toggle & locked interventions
{
  const g = new CampusGameState();
  g.initStage(2);
  for (let i = 0; i < 60; i += 1) {
    g.stepStage2(0.1); // 6s: still in wave 0 under gentler 11s/wave cadence
  }
  assert.equal(g.stage2Phase, 0, 'Stage 2 should stay in wave 0 at 6s under 11s interval');
  assert.equal(g.toggleStage2Pause(), true, 'Pause toggle should pause Stage 2 auto-drift');
  for (let i = 0; i < 150; i += 1) {
    g.stepStage2(0.1); // 15s paused -> phase must not change!
  }
  assert.equal(g.stage2Phase, 0, 'Stage 2 must not auto-advance while paused');
  assert.equal(g.toggleStage2Pause(), false, 'Pause toggle should resume Stage 2 auto-drift');
  for (let i = 0; i < 350; i += 1) {
    g.stepStage2(0.1); // 35s unpaused -> advances cleanly through all 3 waves
  }
  assert.equal(g.stage2Phase, 3, 'Stage 2 should reach phase 3');
  assert.ok(g.metrics.economy >= 80, `Stage 2 economy expected >= 80, got ${g.metrics.economy}`);
  assert.ok(g.metrics.studentLife <= 30, `Stage 2 studentLife expected <= 30, got ${g.metrics.studentLife}`);
  const blocked = g.recordStage2BlockedTap();
  assert.equal(blocked.blocked, true);
  assert.equal(g.applyLotChoice('housing', 'xhcn').ok, false, 'Cannot build in Stage 2');
  console.log('Stage 2 verified:', { phase: g.stage2Phase, metrics: g.metrics });
}

// 2B. Test Stage 2 wall-clock FPS independence (10 FPS dt=0.1s & 5 FPS dt=0.2s must advance at 11s!)
{
  const g10 = new CampusGameState();
  g10.initStage(2);
  for (let i = 0; i < 110; i += 1) g10.stepStage2(0.1);
  assert.equal(g10.stage2Phase, 1, `At 10 FPS after 11s real time, Stage 2 must reach phase 1, got ${g10.stage2Phase}`);

  const g5 = new CampusGameState();
  g5.initStage(2);
  for (let i = 0; i < 55; i += 1) g5.stepStage2(0.2);
  assert.equal(g5.stage2Phase, 1, `At 5 FPS after 11s real time, Stage 2 must reach phase 1, got ${g5.stage2Phase}`);
  console.log('Stage 2 low-FPS clock parity verified:', { phase10fps: g10.stage2Phase, phase5fps: g5.stage2Phase });
}

// 3. Test Stage 3 Pure Private -> Tier Warn (rich economy, suffering students)
{
  const g = new CampusGameState();
  g.initStage(3);
  for (const lot of LOTS) {
    const res = g.applyLotChoice(lot.id, 'private');
    assert.equal(res.ok, true, `Pure private ${lot.id} should succeed`);
    if (g.pendingEvent) {
      g.chooseEvent(g.pendingEvent.id, 'A');
    }
  }
  const ending = g.classifyEnding();
  assert.ok(g.metrics.economy >= 80, `Private economy >= 80, got ${g.metrics.economy}`);
  assert.ok(g.metrics.studentLife <= 35, `Private studentLife <= 35, got ${g.metrics.studentLife}`);
  assert.equal(ending.badgeClass, 'tier-warn', `Expected tier-warn, got ${ending.badgeClass}`);
  const privLimits = g.getCapitalismLimitsReport();
  assert.equal(privLimits.solvedCount, 0, `Pure private must solve 0 capitalism limits, got ${privLimits.solvedCount}`);
  assert.equal(privLimits.governanceCompromised, true, 'Choosing A on vested-interest event must mark governance compromised');
  assert.ok(privLimits.avg > 60, `Pure private average must exceed 60%, got ${privLimits.avg}`);
  assert.equal(privLimits.tierLabel, 'GIỚI HẠN TÁI XUẤT HIỆN');
  console.log('Stage 3 Pure Private verified:', { metrics: g.metrics, tier: ending.badgeClass });
}

// 4. Test Stage 3 Pure State -> Hits budget constraint without revenue
{
  const g = new CampusGameState();
  g.initStage(3);
  let budgetRejected = false;
  for (const lot of LOTS) {
    const res = g.applyLotChoice(lot.id, 'state');
    if (!res.ok && res.reason === 'budget') {
      budgetRejected = true;
      break;
    }
  }
  assert.equal(budgetRejected, true, 'Pure 100% state subsidy must hit budget guard without jobs revenue');
  console.log('Stage 3 Pure State budget guard verified:', { budget: g.metrics.budget });
}

// 5. Test Stage 3 Balanced XHCN -> Tier S + 5/5 characteristics + Events B
{
  const g = new CampusGameState();
  g.initStage(3);
  const order = ['jobs', 'housing', 'food', 'transit', 'study', 'welfare'];
  for (const lid of order) {
    const res = g.applyLotChoice(lid, 'xhcn');
    assert.equal(res.ok, true, `Balanced XHCN ${lid} failed: ${JSON.stringify(res)}`);
    if (g.pendingEvent) {
      const evRes = g.chooseEvent(g.pendingEvent.id, 'B');
      assert.equal(evRes.ok, true);
    }
  }
  // Test switching a lot back & forth preserves invariants
  const reSwitch = g.applyLotChoice('food', 'private');
  assert.equal(reSwitch.ok, true);
  assert.equal(g.applyLotChoice('food', 'xhcn').ok, true);

  assert.equal(g.isStage3Complete(), true);
  assert.equal(g.hasTransitBus(), true, 'XHCN transit enables 3D green student buses');
  assert.equal(g.getUnlockedList().length, 5, 'Must unlock all 5 Chapter 5 characteristics');
  assert.ok(g.metrics.budget >= 0, `Budget must stay >= 0, got ${g.metrics.budget}`);
  assert.ok(g.metrics.economy >= 80, `Economy >= 80, got ${g.metrics.economy}`);
  assert.ok(g.metrics.studentLife >= 80, `Student life >= 80, got ${g.metrics.studentLife}`);

  const ending = g.classifyEnding();
  assert.equal(ending.badgeClass, 'tier-s', `Expected tier-s, got ${ending.badgeClass}`);
  const xhcnLimits = g.getCapitalismLimitsReport();
  assert.equal(xhcnLimits.solvedCount, 4, `Balanced XHCN must solve all 4 capitalism limits, got ${xhcnLimits.solvedCount}`);
  assert.equal(xhcnLimits.allSolved, true);
  assert.deepEqual(
    xhcnLimits.items.map((it) => it.current),
    xhcnLimits.items.map((it) => it.floor),
    'All 4 limits must stop at non-zero floor (25/30/20/30), never 0'
  );
  assert.ok(xhcnLimits.avg <= 35, `Expected balanced avg <= 35, got ${xhcnLimits.avg}`);
  assert.equal(xhcnLimits.tierLabel, 'HẠN CHẾ HIỆU QUẢ · CHƯA TRIỆT ĐỂ');
  console.log('Stage 3 Balanced XHCN verified:', {
    metrics: g.metrics,
    unlocked: g.getUnlockedList().length,
    limitsSolved: `${xhcnLimits.solvedCount}/${xhcnLimits.total}`,
    floors: xhcnLimits.items.map((it) => it.current),
    avg: xhcnLimits.avg,
    tier: ending.badgeClass
  });
}

// 5B. Test Balanced XHCN with Event 3 'A' (Lợi ích nhóm) -> +15 across all 4 limits & coherent Ending (NOT tier-s!)
{
  const g = new CampusGameState();
  g.initStage(3);
  for (const lid of ['jobs', 'housing', 'food', 'transit', 'study', 'welfare']) {
    g.applyLotChoice(lid, 'xhcn');
    if (g.pendingEvent) {
      g.chooseEvent(g.pendingEvent.id, g.pendingEvent.id === 'ev-vested-interest' ? 'A' : 'B');
    }
  }
  const lim = g.getCapitalismLimitsReport();
  assert.equal(lim.governanceCompromised, true);
  assert.deepEqual(
    lim.items.map((it) => it.current),
    [40, 45, 35, 45],
    'Ignoring vested-interest event must add +15% to all 4 limits'
  );
  assert.equal(lim.tierLabel, 'HẠN CHẾ MỘT PHẦN');
  const end = g.classifyEnding();
  assert.notEqual(end.badgeClass, 'tier-s', 'Ending must NOT award tier-s when governance is compromised (0/4 at floor)');
  assert.ok(!end.summary.includes('hạ về sát mức sàn'), 'Summary must not contradict 0/4 solved limits');
  console.log('Stage 3 Vested Interest Twist verified:', {
    values: lim.items.map((it) => it.current),
    avg: lim.avg,
    limitTier: lim.tierLabel,
    endingBadge: end.badgeClass
  });
}

// 5C. Test Stage 3 Event Budget Guard (housing: state 42 + food: state 34 + study: xhcn 16 => budget 8 < 12!)
{
  const g = new CampusGameState();
  g.initStage(3);
  assert.equal(g.applyLotChoice('housing', 'state').ok, true);
  assert.equal(g.applyLotChoice('food', 'state').ok, true);
  assert.equal(g.applyLotChoice('study', 'xhcn').ok, true);
  assert.equal(g.metrics.budget, 8);
  assert.equal(g.pendingEvent?.id, 'ev-rent-surge');
  assert.equal(g.canAffordEventChoice('ev-rent-surge', 'B').ok, false);
  const rej = g.chooseEvent('ev-rent-surge', 'B');
  assert.equal(rej.ok, false);
  assert.equal(rej.reason, 'budget');
  assert.equal(rej.needed, 4);
  assert.equal(g.metrics.budget, 8, 'Budget must remain 8tr after rejected event option B');
  assert.equal(g.pendingEvent?.id, 'ev-rent-surge', 'Event must stay pending after rejected choice');
  const acc = g.chooseEvent('ev-rent-surge', 'A');
  assert.equal(acc.ok, true);
  assert.equal(g.metrics.budget, 18);
  console.log('Stage 3 Event Budget Guard verified:', { rejectedNeeded: rej.needed, budgetAfterA: g.metrics.budget });
}

// 6. Test buildDemoCompleteState snapshot across 3 stages
{
  const demo = new CampusGameState().buildDemoCompleteState();
  assert.ok(demo.stageHistory[1] && demo.stageHistory[2] && demo.stageHistory[3], 'Must contain all 3 stage snapshots');
  assert.equal(demo.classifyEnding().badgeClass, 'tier-s');
}

console.log('PASS: All Làng Đại Học 3D gameState scenarios verified!');
