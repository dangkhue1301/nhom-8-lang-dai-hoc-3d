import { audio } from './audio.js';
import {
  CAPITALISM_DEBATE_VERDICT,
  CAPITALISM_LIMITS,
  CHARACTERISTICS,
  LESSON_NOTES,
  LOTS,
  STAGE2_LOT_PROGRESSION,
  STAGE2_WAVES,
  STAGES
} from './data.js';
import { CampusGameState } from './gameState.js';
import { CampusScene3D } from './scene3d.js';

const gameState = new CampusGameState();
let mode = 'intro'; // 'intro' | 'play' | 'summary'
let stageModalKind = null; // null | 'stage-intro' | 'stage-takeaway'
let selectedLotId = null;
let selectedCharId = CHARACTERISTICS[0].id;
let selectedLimitId = CAPITALISM_LIMITS[0].id;
let selectedPollId = null;
let toastTimer = null;
let admireTimer = null;
let lastHudMetrics = null;

const el = {
  sceneCanvas: document.getElementById('scene-canvas'),
  worldLabels: document.getElementById('world-labels'),
  fxLayer: document.getElementById('fx-layer'),
  hudTop: document.getElementById('hud-top'),
  hudBottom: document.getElementById('hud-bottom'),
  stageDot: document.getElementById('stage-dot'),
  stagePillText: document.getElementById('stage-pill-text'),
  cardBudget: document.getElementById('card-budget'),
  cardEconomy: document.getElementById('card-economy'),
  cardLife: document.getElementById('card-life'),
  valBudget: document.getElementById('val-budget'),
  valEconomy: document.getElementById('val-economy'),
  valLife: document.getElementById('val-life'),
  deltaBudget: document.getElementById('delta-budget'),
  deltaEconomy: document.getElementById('delta-economy'),
  deltaLife: document.getElementById('delta-life'),

  btnTimeToggle: document.getElementById('btn-time-toggle'),
  btnCamReset: document.getElementById('btn-cam-reset'),
  btnMute: document.getElementById('btn-mute'),
  btnHome: document.getElementById('btn-home'),
  insightToast: document.getElementById('insight-toast'),

  barS1: document.getElementById('bar-stage-1'),
  barS2: document.getElementById('bar-stage-2'),
  barS3: document.getElementById('bar-stage-3'),
  s1QueueCount: document.getElementById('s1-queue-count'),
  s1ServedCount: document.getElementById('s1-served-count'),
  btnServe: document.getElementById('btn-serve'),
  btnNextS2: document.getElementById('btn-next-s2'),

  s2WaveTitle: document.getElementById('s2-wave-title'),
  s2WaveDetail: document.getElementById('s2-wave-detail'),
  s2AutoWrap: document.getElementById('s2-auto-wrap'),
  s2AutoStatus: document.getElementById('s2-auto-status'),
  s2AutoFill: document.getElementById('s2-auto-fill'),
  btnS2Pause: document.getElementById('btn-s2-pause'),
  btnS2Next: document.getElementById('btn-s2-next'),
  btnNextS3: document.getElementById('btn-next-s3'),

  s3ProgressText: document.getElementById('s3-progress-text'),
  s3CharsCount: document.getElementById('s3-chars-count'),
  s3LotChips: document.getElementById('s3-lot-chips'),
  btnFinishS3: document.getElementById('btn-finish-s3'),

  lotDrawer: document.getElementById('lot-drawer'),
  drawerIcon: document.getElementById('drawer-icon'),
  drawerTitle: document.getElementById('drawer-title'),
  drawerCurrent: document.getElementById('drawer-current'),
  drawerOptions: document.getElementById('drawer-options'),
  drawerActions: document.getElementById('drawer-actions'),
  btnCloseDrawer: document.getElementById('btn-close-drawer'),

  introOverlay: document.getElementById('intro-overlay'),
  btnStart: document.getElementById('btn-start'),
  btnDemoSummary: document.getElementById('btn-demo-summary'),
  btnDemoDebate: document.getElementById('btn-demo-debate'),
  jumpBtns: document.querySelectorAll('[data-jump-stage]'),

  stageModal: document.getElementById('stage-modal'),
  stageModalBadge: document.getElementById('stage-modal-badge'),
  stageModalTitle: document.getElementById('stage-modal-title'),
  stageModalBody: document.getElementById('stage-modal-body'),
  stageModalObj: document.getElementById('stage-modal-obj'),
  btnStageModalOk: document.getElementById('btn-stage-modal-ok'),

  eventModal: document.getElementById('event-modal'),
  eventBadge: document.getElementById('event-badge'),
  eventModalTitle: document.getElementById('event-modal-title'),
  eventModalPrompt: document.getElementById('event-modal-prompt'),
  eventChoices: document.getElementById('event-choices'),
  eventActions: document.getElementById('event-actions'),

  summaryOverlay: document.getElementById('summary-overlay'),
  peekControls: document.getElementById('peek-controls'),
  btnPeekReset: document.getElementById('btn-peek-reset'),
  btnPeekSunset: document.getElementById('btn-peek-sunset'),
  btnReopenSummary: document.getElementById('btn-reopen-summary'),
  btnPeek3d: document.getElementById('btn-peek-3d'),
  btnSummaryHome: document.getElementById('btn-summary-home'),
  summaryTierBadge: document.getElementById('summary-tier-badge'),
  summaryTitle: document.getElementById('summary-title'),
  summaryDesc: document.getElementById('summary-desc'),
  sumBudget: document.getElementById('sum-budget'),
  sumEconomy: document.getElementById('sum-economy'),
  sumLife: document.getElementById('sum-life'),
  compareBars: document.getElementById('compare-bars'),
  sumCharsCount: document.getElementById('sum-chars-count'),
  sumCharsGrid: document.getElementById('sum-chars-grid'),
  sumCharDetail: document.getElementById('sum-char-detail'),
  limitsSection: document.getElementById('limits-section'),
  sumLimitsCount: document.getElementById('sum-limits-count'),
  limitsPoll: document.getElementById('limits-poll'),
  limitsVerdict: document.getElementById('limits-verdict'),
  sumLimitsGrid: document.getElementById('sum-limits-grid'),
  sumLimitDetail: document.getElementById('sum-limit-detail'),
  btnOpenReview: document.getElementById('btn-open-review'),
  btnReplayS3: document.getElementById('btn-replay-s3'),
  btnReplayAll: document.getElementById('btn-replay-all'),

  reviewModal: document.getElementById('review-modal'),
  reviewBody: document.getElementById('review-body'),
  btnCloseReview: document.getElementById('btn-close-review'),
  btnCloseReviewBottom: document.getElementById('btn-close-review-bottom')
};

function createFallbackScene3D() {
  return {
    isFallback: true,
    timeOfDay: 'day',
    selectedLotId: null,
    focusedLandmarkId: null,
    userInteractedSinceFocus: false,
    defaultOrbit: { azimuth: 0.5, polar: 0.74, radius: 37.5 },
    curOrbit: { azimuth: 0.5, polar: 0.74, radius: 37.5 },
    targetOrbit: { azimuth: 0.5, polar: 0.74, radius: 37.5 },
    landmarkPickBoxes: [],
    setTimeOfDay(tod) {
      this.timeOfDay = tod === 'sunset' ? 'sunset' : 'day';
      document.body.classList.toggle('fallback-sunset', this.timeOfDay === 'sunset');
      return this.timeOfDay;
    },
    setShowcaseOrbit() {},
    resetCamera() {
      this.focusedLandmarkId = null;
    },
    focusLot() {},
    focusLandmark() {},
    setSelectedLot(lotId) {
      this.selectedLotId = lotId || null;
    },
    applyKeyboardNav() {},
    triggerUpgradeFx() {},
    triggerCampusCelebration() {},
    triggerCanteenServeFx() {},
    triggerStage2WaveFx() {},
    syncWithGameState() {},
    projectWorldPoint() {
      return { x: 0, y: 0, visible: false };
    },
    getProjectedLotPins() {
      return [];
    },
    pickLotAtClientPos() {
      return null;
    },
    pickLandmarkAtClientPos() {
      return null;
    },
    update() {},
    resize() {},
    dispose() {}
  };
}

let scene3d;
try {
  scene3d = new CampusScene3D(el.sceneCanvas, handleLotClick, {
    onLandmarkClick: handleLandmarkClick,
    onGroundClick: handleGroundClick
  });
} catch (err) {
  console.warn('WebGL unavailable, using 2D UI fallback:', err);
  scene3d = createFallbackScene3D();
  document.body.classList.add('webgl-fallback');
}

const BAOCAP_PIN_NAMES = {
  housing: 'KTX Cũ',
  food: 'Căng Tin Tem Phiếu',
  transit: 'Đất Giao Thông',
  jobs: 'Đất Sản Xuất',
  study: 'Đất Văn Hóa',
  welfare: 'Đất Y Tế'
};

function getStage2PinLabel(lotId, phase) {
  const prog = STAGE2_LOT_PROGRESSION[lotId];
  if (!prog) return lotId;
  return phase >= prog.wave ? prog.latePin : prog.earlyPin;
}

// Build reusable 3D pin elements inside #world-labels
const pinRefs = {};
for (const lot of LOTS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lot-pin';
  btn.setAttribute('data-lot-pin', lot.id);
  btn.innerHTML = `<span class="lot-pin-card"><span class="lot-pin-dot"></span><span class="lot-pin-ico">${lot.icon}</span><span class="lot-pin-lbl">${lot.shortName}</span><span class="lot-pin-tag"></span></span>`;
  btn.addEventListener('click', () => handleLotClick(lot.id));
  el.worldLabels.appendChild(btn);
  pinRefs[lot.id] = {
    btn,
    lbl: btn.querySelector('.lot-pin-lbl'),
    tag: btn.querySelector('.lot-pin-tag')
  };
}

function renderHighlighted(container, rawText) {
  container.textContent = '';
  const parts = String(rawText || '').split('**');
  for (let i = 0; i < parts.length; i += 1) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const mark = document.createElement('mark');
      mark.className = 'hl';
      mark.textContent = parts[i];
      container.appendChild(mark);
    } else {
      container.appendChild(document.createTextNode(parts[i]));
    }
  }
}

// Build Stage 3 quick lot chips
const chipRefs = {};
for (const lot of LOTS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lot-chip-btn';
  btn.textContent = `${lot.icon} ${lot.shortName}`;
  btn.addEventListener('click', () => handleLotClick(lot.id));
  el.s3LotChips.appendChild(btn);
  chipRefs[lot.id] = btn;
}

function triggerCssAnim(node, cls) {
  if (!node) return;
  node.classList.remove(cls);
  // Trigger reflow only on this tiny badge/card when a discrete player action occurs
  void node.offsetWidth;
  node.classList.add(cls);
}

function spawnWorldFloater(worldX, worldY, worldZ, items) {
  if (!el.fxLayer || !items || !items.length) return;
  const proj = scene3d.projectWorldPoint(worldX, worldY, worldZ);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const baseX = proj.visible ? Math.max(96, Math.min(w - 96, proj.x)) : w * 0.5;
  const baseY = proj.visible ? Math.max(235, Math.min(h - 185, proj.y)) : h * 0.52;

  items.forEach((item, idx) => {
    const cfg = typeof item === 'string' ? { text: item, tone: 'gain' } : item;
    const badge = document.createElement('div');
    badge.className = `fx-floater fx-${cfg.tone || 'gain'}`;
    badge.textContent = cfg.text;
    badge.style.left = `${baseX.toFixed(1)}px`;
    badge.style.top = `${(baseY - idx * 30).toFixed(1)}px`;
    badge.style.animationDelay = `${idx * 160}ms`;
    el.fxLayer.appendChild(badge);
    const cleanup = () => {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    };
    badge.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, 3600 + idx * 180);
  });
}

function clearFxFloaters() {
  if (el.fxLayer) el.fxLayer.textContent = '';
  clearTimeout(admireTimer);
  admireTimer = null;
}

function flashMetricDelta(cardEl, deltaEl, diff, suffix = '') {
  if (!cardEl || !deltaEl || diff === 0) return;
  const sign = diff > 0 ? '+' : '';
  deltaEl.textContent = `${sign}${diff}${suffix}`;
  deltaEl.className = `m-delta ${diff > 0 ? 'is-up' : 'is-down'}`;
  triggerCssAnim(deltaEl, 'delta-pop');
  cardEl.classList.remove('metric-bump-up', 'metric-bump-down');
  void cardEl.offsetWidth;
  cardEl.classList.add(diff > 0 ? 'metric-bump-up' : 'metric-bump-down');
}

function showToast(text, durationMs = 6200) {
  if (!text) return;
  renderHighlighted(el.insightToast, text);
  el.insightToast.classList.remove('hidden');
  triggerCssAnim(el.insightToast, 'toast-pop');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.insightToast.classList.add('hidden');
  }, durationMs);
}

el.insightToast?.addEventListener('click', () => {
  clearTimeout(toastTimer);
  el.insightToast.classList.add('hidden');
});

function closeDrawer({ holdCameraMs = 0 } = {}) {
  clearTimeout(admireTimer);
  admireTimer = null;
  selectedLotId = null;
  el.lotDrawer.classList.add('hidden');
  if (holdCameraMs > 0) {
    admireTimer = setTimeout(() => {
      admireTimer = null;
      if (!selectedLotId && mode === 'play' && !scene3d.userInteractedSinceFocus) {
        scene3d.setSelectedLot(null);
        scene3d.resetCamera();
      }
    }, holdCameraMs);
  } else {
    scene3d.setSelectedLot(null);
    scene3d.resetCamera();
  }
}

function performCanteenServe() {
  const r = gameState.serveCanteen();
  if (r.ok) {
    audio.playServe();
    scene3d.triggerCanteenServeFx();
    spawnWorldFloater(13.0, 2.8, -6.2, [
      { text: '🎟️ +1 Suất cơm tem phiếu', tone: 'gain' },
      { text: '😊 Đời sống SV nhích nhẹ', tone: 'life' }
    ]);
    updateHud({ animateDelta: true });
  } else {
    audio.playPop();
    updateHud();
  }
}

function announceStage2Wave(phase) {
  scene3d.triggerStage2WaveFx(phase);
  const waveCard = el.barS2?.querySelector('.wave-box');
  triggerCssAnim(waveCard, 'wave-flash');
  for (const lot of LOTS) {
    if (STAGE2_LOT_PROGRESSION[lot.id]?.wave === phase && pinRefs[lot.id]) {
      pinRefs[lot.id].justBuiltUntil = performance.now() + 1100;
    }
  }
  if (phase === 1) {
    spawnWorldFloater(-13.0, 4.4, -8.0, [{ text: '⚠️ Trọ 1,5tr → Giá x3!', tone: 'warn' }]);
    spawnWorldFloater(-13.0, 4.4, 7.8, [{ text: '⚠️ Tập đoàn độc quyền việc làm!', tone: 'warn' }]);
  } else if (phase === 2) {
    spawnWorldFloater(0.0, 3.2, 9.2, [{ text: '⚠️ Bãi xe 5k → 50k · Kẹt cứng!', tone: 'warn' }]);
    spawnWorldFloater(13.0, 3.2, -8.0, [{ text: '⚠️ Cơm 25k → Quán mất ATTP!', tone: 'warn' }]);
  } else if (phase === 3) {
    spawnWorldFloater(0.0, 3.6, -10.0, [{ text: '⚠️ Cafe 25k → VIP 90k/ly!', tone: 'warn' }]);
    spawnWorldFloater(13.0, 3.6, 7.8, [{ text: '⚠️ Viện phí tăng · Cắt học bổng!', tone: 'warn' }]);
  }
}

function isPeek3dActive() {
  return mode === 'summary' && el.summaryOverlay.classList.contains('hidden');
}

function handleLotClick(lotId) {
  const canInspectPlay = canInspectCampus();
  const canPeek = isPeek3dActive();
  if (!canInspectPlay && !canPeek) return;

  audio.ensureContext();
  clearTimeout(admireTimer);
  admireTimer = null;

  if (canPeek) {
    scene3d.setShowcaseOrbit(false);
    audio.playPop();
    selectedLotId = lotId;
    scene3d.setSelectedLot(lotId);
    scene3d.focusLot(lotId, { withDrawer: false });
    const lot = LOTS.find((l) => l.id === lotId);
    if (lot) {
      const picked = gameState.lotChoices[lotId];
      const curLabel = picked && lot.choices[picked] ? lot.choices[picked].label : '';
      showToast(
        `${lot.icon} **${lot.name}**${curLabel ? ` · ${curLabel}` : ''} · Chạm nền đất hoặc bấm 🎥 để thu nhỏ`,
        5200
      );
    }
    return;
  }

  if (gameState.stageId === 1) {
    selectedLotId = lotId;
    scene3d.setSelectedLot(lotId);
    scene3d.focusLot(lotId, { withDrawer: false });
    const lot = LOTS.find((l) => l.id === lotId);
    if (gameState.lotVariants[lotId] === 'fenced') {
      audio.playLocked();
      showToast('🚧 Khu đất này đang bị **rào kín thời Bao cấp** (cấm tư nhân mở dịch vụ).');
    } else if (lotId === 'food') {
      performCanteenServe();
    } else if (lot) {
      audio.playPop();
      showToast(`🏠 **${lot.name}**: Đang phân phối theo **chỉ tiêu Nhà nước** thời Bao cấp.`);
    }
    return;
  }

  if (gameState.stageId === 2) {
    selectedLotId = lotId;
    scene3d.setSelectedLot(lotId);
    scene3d.focusLot(lotId, { withDrawer: false });
    audio.playLocked();
    const lot = LOTS.find((l) => l.id === lotId);
    if (lot) {
      spawnWorldFloater(lot.pos.x, 3.2, lot.pos.z, [{ text: '🚫 Thiếu công cụ điều tiết!', tone: 'warn' }]);
    }
    const res = gameState.recordStage2BlockedTap();
    showToast(res.message);
    return;
  }

  // Stage 3: Open 3D Lot Choice Drawer & glide camera up close
  audio.playPop();
  selectedLotId = lotId;
  scene3d.setSelectedLot(lotId);
  scene3d.focusLot(lotId, { withDrawer: true });
  renderLotDrawer();
}

function handleLandmarkClick(lm) {
  if (!lm) return;
  const canInspectPlay = canInspectCampus();
  const canPeek = isPeek3dActive();
  if (!canInspectPlay && !canPeek) return;

  audio.ensureContext();
  clearTimeout(admireTimer);
  admireTimer = null;

  if (!el.lotDrawer.classList.contains('hidden')) {
    el.lotDrawer.classList.add('hidden');
  }
  selectedLotId = null;
  scene3d.setShowcaseOrbit(false);
  audio.playPop();
  scene3d.focusLandmark(lm.id);
  showToast(`🏛️ **${lm.name}** — ${lm.desc} · Chạm nền đất hoặc bấm 🎥 để thu nhỏ`, 5600);
}

function handleGroundClick() {
  const canInspectPlay = canInspectCampus();
  const canPeek = isPeek3dActive();
  if (!canInspectPlay && !canPeek) return;

  if (!el.lotDrawer.classList.contains('hidden')) {
    closeDrawer();
  } else if (selectedLotId || scene3d.selectedLotId || scene3d.focusedLandmarkId) {
    selectedLotId = null;
    scene3d.setSelectedLot(null);
    scene3d.resetCamera();
  }
}

function canInspectCampus() {
  return mode === 'play' && stageModalKind === null && !gameState.pendingEvent &&
    el.eventModal.classList.contains('hidden');
}

const policyPrediction = 'Theo bạn, chính sách này sẽ tác động như thế nào đến nền kinh tế và đời sống sinh viên?';
const policyReflection = 'Tại sao quyết định của bạn lại dẫn đến những kết quả này? Hãy thử giải thích bằng kiến thức và lập luận của chính mình.';

function signedChange(amount) {
  return amount > 0 ? `+${amount}` : String(amount);
}

function renderPolicyOptions(container, options, onConfirm) {
  container.replaceChildren();
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = 'btn-solid btn-outline policy-confirm';
  confirm.textContent = 'Xác nhận lựa chọn';
  confirm.disabled = true;

  let selection = null;
  let selectedButton = null;
  for (const { key, option, budget, afford, dataAttribute, prefix } of options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'opt-card';
    button.disabled = !afford.ok;
    button.setAttribute(dataAttribute, key);
    button.setAttribute('aria-pressed', 'false');

    const title = document.createElement('span');
    title.className = 'opt-label';
    title.textContent = `Phương án ${prefix} — ${option.label}`;
    const description = document.createElement('span');
    description.className = 'opt-desc';
    description.textContent = option.policy;
    const cost = document.createElement('span');
    cost.className = 'opt-cost';
    const shortage = afford.ok ? '' : ` · Thiếu ${afford.needed} triệu`;
    cost.textContent = `Ngân sách: ${signedChange(budget)} triệu${shortage}`;
    button.append(title, description, cost);

    button.addEventListener('click', () => {
      selectedButton?.setAttribute('aria-pressed', 'false');
      selectedButton = button;
      selectedButton.setAttribute('aria-pressed', 'true');
      selection = key;
      confirm.disabled = false;
    });
    container.appendChild(button);
  }

  confirm.addEventListener('click', () => {
    if (selection === null || confirm.disabled) return;
    confirm.disabled = true;
    if (!onConfirm(selection)) confirm.disabled = false;
  });
  return confirm;
}

function capturePolicyState() {
  return {
    metrics: { ...gameState.metrics },
    limits: gameState.getCapitalismLimitsReport().items,
    unlocked: new Set(gameState.getUnlockedList())
  };
}

function showPolicyResult(option, before, onContinue, previousLabel = '') {
  const after = capturePolicyState();
  heldNavKeys.clear();
  el.eventModal.classList.add('policy-result-open');
  el.eventBadge.textContent = option.badge;
  el.eventModalTitle.textContent = option.label;
  el.eventModalPrompt.classList.add('hidden');
  el.eventChoices.replaceChildren();

  const metrics = document.createElement('dl');
  metrics.className = 'policy-metrics';
  for (const [key, label, unit] of [
    ['budget', 'Ngân sách', ' triệu'],
    ['economy', 'Kinh tế', ''],
    ['studentLife', 'Đời sống sinh viên', '']
  ]) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const value = document.createElement('dd');
    const from = Math.round(before.metrics[key]);
    const to = Math.round(after.metrics[key]);
    value.textContent = `${from} → ${to}${unit} (${signedChange(to - from)}${unit})`;
    row.append(term, value);
    metrics.appendChild(row);
  }
  el.eventChoices.appendChild(metrics);

  const effects = [];
  if (previousLabel && previousLabel !== option.label) effects.push(`Thay chính sách: ${previousLabel}.`);
  for (const characteristic of CHARACTERISTICS) {
    const had = before.unlocked.has(characteristic.id);
    const has = after.unlocked.has(characteristic.id);
    if (had !== has) {
      effects.push(`${has ? 'Mở khóa đặc trưng' : 'Đặc trưng không còn được mở khóa'}: ${characteristic.name}.`);
    }
  }
  for (const [index, item] of after.limits.entries()) {
    const from = before.limits[index].current;
    if (item.current !== from) effects.push(`${item.limitTitle}: ${from}% → ${item.current}%.`);
  }
  if (effects.length > 0) {
    const list = document.createElement('ul');
    list.className = 'policy-effects';
    for (const text of effects) {
      const item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    }
    el.eventChoices.appendChild(list);
  }

  const reflection = document.createElement('p');
  reflection.className = 'policy-prediction';
  reflection.textContent = policyReflection;

  const explanation = document.createElement('p');
  explanation.className = 'policy-explanation hidden';
  explanation.id = 'policy-explanation';
  explanation.textContent = option.explanation;

  const explain = document.createElement('button');
  explain.type = 'button';
  explain.className = 'btn-solid btn-outline';
  explain.textContent = 'Xem giải thích';
  explain.setAttribute('aria-controls', explanation.id);
  explain.setAttribute('aria-expanded', 'false');
  explain.addEventListener('click', () => {
    const showing = !explanation.classList.toggle('hidden');
    explain.textContent = showing ? 'Ẩn giải thích' : 'Xem giải thích';
    explain.setAttribute('aria-expanded', String(showing));
    if (showing) explanation.scrollIntoView({ block: 'nearest' });
  });

  const proceed = document.createElement('button');
  proceed.type = 'button';
  proceed.className = 'btn-solid btn-emerald policy-continue';
  proceed.textContent = 'Tiếp tục';
  proceed.addEventListener('click', () => {
    el.eventModal.classList.add('hidden');
    el.eventModal.classList.remove('policy-result-open');
    syncBackgroundInert();
    onContinue();
  }, { once: true });

  el.eventActions.replaceChildren(explain, proceed);
  el.eventChoices.append(reflection, explanation);
  el.eventModal.classList.remove('hidden');
  syncBackgroundInert();
  el.eventChoices.scrollTop = 0;
  el.eventModalTitle.focus({ preventScroll: true });
}

function renderLotDrawer() {
  const lot = LOTS.find((entry) => entry.id === selectedLotId);
  if (!lot) return;

  el.drawerIcon.textContent = lot.icon;
  el.drawerTitle.textContent = lot.name;
  el.drawerCurrent.textContent = policyPrediction;

  const currentCost = lot.choices[gameState.lotChoices[lot.id]]?.cost ?? 0;
  const options = ['xhcn', 'state', 'private'].map((key, index) => ({
    key,
    option: lot.choices[key],
    budget: currentCost - lot.choices[key].cost,
    afford: gameState.canAffordLotChoice(lot.id, key),
    dataAttribute: 'data-choice-variant',
    prefix: index + 1
  }));
  el.drawerActions.replaceChildren(renderPolicyOptions(el.drawerOptions, options, (key) => applyLotPolicy(lot, key)));

  el.lotDrawer.classList.remove('hidden');
  el.drawerOptions.scrollTop = 0;
  triggerCssAnim(el.lotDrawer, 'drawer-open');
  el.drawerTitle.focus({ preventScroll: true });
}

function applyLotPolicy(lot, key) {
  audio.ensureContext();
  const before = capturePolicyState();
  const previousLabel = lot.choices[gameState.lotChoices[lot.id]]?.label;
  const wasComplete = gameState.isStage3Complete();
  const res = gameState.applyLotChoice(lot.id, key);
  if (!res.ok) {
    audio.playLocked();
    return false;
  }

  audio.playBuild(key);
  const newlyUnlocked = gameState.getUnlockedList().some((id) => !before.unlocked.has(id));
  if (newlyUnlocked) {
    audio.playUnlockCharacteristic();
    triggerCssAnim(el.s3CharsCount, 'pill-pop');
  }
  scene3d.syncWithGameState(gameState, lot.id);
  if (pinRefs[lot.id]) pinRefs[lot.id].justBuiltUntil = performance.now() + 1200;
  triggerCssAnim(chipRefs[lot.id], 'chip-just-built');
  el.lotDrawer.classList.add('hidden');
  updateHud({ animateDelta: true });
  if (!wasComplete && gameState.isStage3Complete()) scene3d.triggerCampusCelebration();

  showPolicyResult(lot.choices[key], before, () => {
    if (gameState.pendingEvent) {
      openEventModal(gameState.pendingEvent);
    } else {
      closeDrawer({ holdCameraMs: 2100 });
      (gameState.isStage3Complete() ? el.btnFinishS3 : chipRefs[lot.id])?.focus();
    }
  }, previousLabel);
  return true;
}

function syncBackgroundInert() {
  const introOpen = !el.introOverlay.classList.contains('hidden');
  const summaryOpen = !el.summaryOverlay.classList.contains('hidden');
  const stageOpen = !el.stageModal.classList.contains('hidden');
  const eventOpen = !el.eventModal.classList.contains('hidden');
  const reviewOpen = !el.reviewModal.classList.contains('hidden');
  const modalOpen = introOpen || summaryOpen || stageOpen || eventOpen || reviewOpen;

  if (el.worldLabels) {
    el.worldLabels.inert = modalOpen;
    el.worldLabels.setAttribute('aria-hidden', modalOpen ? 'true' : 'false');
  }
  if (el.hudTop) el.hudTop.inert = modalOpen;
  if (el.hudBottom) el.hudBottom.inert = modalOpen;
  if (el.lotDrawer) el.lotDrawer.inert = modalOpen;
  if (el.peekControls) el.peekControls.inert = modalOpen;
  if (el.summaryOverlay) el.summaryOverlay.inert = reviewOpen;
}

function openEventModal(ev) {
  audio.playAlert();
  closeDrawer();
  el.eventModal.classList.remove('policy-result-open');
  el.eventBadge.textContent = `TÌNH HUỐNG #${ev.number}`;
  el.eventModalTitle.textContent = ev.title;
  el.eventModalPrompt.textContent = ev.prompt;
  el.eventModalPrompt.classList.remove('hidden');
  const options = ['A', 'B'].map((key) => {
    const option = key === 'B' ? ev.optionB : ev.optionA;
    return {
      key,
      option,
      budget: option.budgetDelta,
      afford: gameState.canAffordEventChoice(ev.id, key),
      dataAttribute: 'data-event-side',
      prefix: key
    };
  });
  el.eventActions.replaceChildren(renderPolicyOptions(el.eventChoices, options, (key) => applyEventPolicy(ev, key)));
  const prediction = document.createElement('p');
  prediction.className = 'policy-prediction';
  prediction.textContent = policyPrediction;
  el.eventChoices.prepend(prediction);

  el.eventModal.classList.remove('hidden');
  syncBackgroundInert();
  el.eventChoices.scrollTop = 0;
  el.eventModalTitle.focus({ preventScroll: true });
}

function applyEventPolicy(ev, side) {
  audio.ensureContext();
  const before = capturePolicyState();
  const wasComplete = gameState.isStage3Complete();
  const res = gameState.chooseEvent(ev.id, side);
  if (!res.ok) {
    audio.playLocked();
    return false;
  }

  const effectStyle = side === 'B' ? 'xhcn' : 'private';
  audio.playBuild(effectStyle);
  updateHud({ animateDelta: true });
  scene3d.triggerUpgradeFx(0, 0, effectStyle, { maxRadius: 5.8, beamHeight: 5.5, duration: 0.85 });
  if (!wasComplete && gameState.isStage3Complete()) scene3d.triggerCampusCelebration();
  showPolicyResult(res.chosen, before, () => {
    (gameState.isStage3Complete() ? el.btnFinishS3 : el.s3LotChips.querySelector('button'))?.focus();
  });
  return true;
}

function openStageModal(kind) {
  stageModalKind = kind;
  const cfg = gameState.stageCfg;
  if (kind === 'stage-intro') {
    el.stageModalBadge.textContent = cfg.badge;
    el.stageModalTitle.textContent = cfg.title;
    renderHighlighted(el.stageModalBody, cfg.subtitle);
    renderHighlighted(el.stageModalObj, cfg.objective);
    el.btnStageModalOk.textContent = `▶ Bắt đầu Chặng ${cfg.id}`;
  } else {
    el.stageModalBadge.textContent = cfg.takeawayBadge;
    el.stageModalTitle.textContent = cfg.takeawayTitle;
    renderHighlighted(el.stageModalBody, cfg.takeawayBody);
    renderHighlighted(
      el.stageModalObj,
      `📊 Kết quả Chặng ${cfg.id}: **Kinh tế ${Math.round(gameState.metrics.economy)}** · **Đời sống SV ${Math.round(
        gameState.metrics.studentLife
      )}** · **Quỹ ${Math.round(gameState.metrics.budget)}tr**`
    );
    el.btnStageModalOk.textContent = cfg.nextButton;
  }
  el.stageModal.classList.remove('hidden');
  syncBackgroundInert();
  el.btnStageModalOk.focus();
}

function enterStage(stageId, showIntro = true) {
  mode = 'play';
  clearFxFloaters();
  closeDrawer();
  el.introOverlay.classList.add('hidden');
  el.summaryOverlay.classList.add('hidden');
  el.peekControls.classList.add('hidden');
  el.eventModal.classList.add('hidden');
  el.hudTop.classList.remove('hidden');
  el.hudBottom.classList.remove('hidden');

  gameState.initStage(stageId);
  lastHudMetrics = null;
  scene3d.setShowcaseOrbit(false);
  scene3d.setSelectedLot(null);
  scene3d.resetCamera();
  scene3d.syncWithGameState(gameState);

  updateHud();
  updateProjectedPins();
  if (showIntro) {
    openStageModal('stage-intro');
  } else {
    stageModalKind = null;
    el.stageModal.classList.add('hidden');
    syncBackgroundInert();
    if (scene3d.isFallback) {
      showToast('⚠️ Trình duyệt đang tắt WebGL 3D — Bạn vẫn chơi đầy đủ bằng các nút điều khiển & xem Tổng kết!', 5500);
    }
  }
}

let lastS2StatusText = '';

function updateStage2CountdownUi() {
  if (!el.s2AutoWrap) return;
  if (gameState.stageId !== 2 || gameState.stage2Phase >= 3) {
    el.s2AutoWrap.classList.add('hidden');
    return;
  }
  el.s2AutoWrap.classList.remove('hidden');
  const cd = gameState.getStage2Countdown();
  if (el.s2AutoFill) {
    el.s2AutoFill.style.width = `${(cd.progress * 100).toFixed(1)}%`;
  }
  if (el.btnS2Pause) {
    const nextBtnTxt = cd.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
    if (el.btnS2Pause.textContent !== nextBtnTxt) {
      el.btnS2Pause.textContent = nextBtnTxt;
    }
  }
  if (el.s2AutoStatus) {
    const nextTxt = cd.paused
      ? '⏸ Đang tạm dừng biến động tự động — bấm Tiếp tục hoặc Xem diễn biến tiếp'
      : `⏳ Thị trường tự biến động sau ${cd.remainingSec}s (Nhà nước không can thiệp)`;
    if (lastS2StatusText !== nextTxt) {
      el.s2AutoStatus.textContent = nextTxt;
      lastS2StatusText = nextTxt;
    }
  }
}

function updateHud({ animateDelta = false } = {}) {
  const cfg = gameState.stageCfg;
  el.stagePillText.textContent = `CHẶNG ${cfg.id}/3 · ${
    cfg.id === 1 ? 'BAO CẤP' : cfg.id === 2 ? 'THẢ NỔI' : 'XHCN'
  }`;
  el.stageDot.style.backgroundColor = cfg.id === 1 ? '#d97706' : cfg.id === 2 ? '#e11d48' : '#059669';

  const curB = Math.round(gameState.metrics.budget);
  const curE = Math.round(gameState.metrics.economy);
  const curL = Math.round(gameState.metrics.studentLife);

  if (animateDelta && lastHudMetrics) {
    flashMetricDelta(el.cardBudget, el.deltaBudget, curB - lastHudMetrics.budget, 'tr');
    flashMetricDelta(el.cardEconomy, el.deltaEconomy, curE - lastHudMetrics.economy, '');
    flashMetricDelta(el.cardLife, el.deltaLife, curL - lastHudMetrics.life, '');
  }
  lastHudMetrics = { budget: curB, economy: curE, life: curL };

  el.valBudget.textContent = `${curB}tr`;
  el.valEconomy.textContent = String(curE);
  el.valLife.textContent = String(curL);

  el.barS1.classList.toggle('hidden', gameState.stageId !== 1);
  el.barS2.classList.toggle('hidden', gameState.stageId !== 2);
  el.barS3.classList.toggle('hidden', gameState.stageId !== 3);

  if (gameState.stageId === 1) {
    el.s1QueueCount.textContent = String(gameState.queueCount);
    el.s1ServedCount.textContent = String(gameState.servedCount);
    el.btnNextS2.classList.toggle('hidden', !gameState.stage1Ready);
  } else if (gameState.stageId === 2) {
    if (gameState.stage2Phase === 0) {
      el.s2WaveTitle.textContent = 'Thị trường vừa mở cửa — quán xá & nhà trọ mọc rất nhanh!';
      el.s2WaveDetail.textContent = 'Thử chạm vào 1 tòa nhà trên bản đồ, hoặc bấm Xem diễn biến tiếp.';
    } else {
      const wave = STAGE2_WAVES[gameState.stage2Phase - 1];
      el.s2WaveTitle.textContent = wave.title;
      el.s2WaveDetail.textContent = wave.detail;
    }
    el.btnS2Next.classList.toggle('hidden', gameState.stage2Phase >= 3);
    el.btnNextS3.classList.toggle('hidden', !gameState.stage2Ready);
    updateStage2CountdownUi();
  } else if (gameState.stageId === 3) {
    const built = gameState.getBuiltCount();
    const unlocked = gameState.getUnlockedList().length;
    el.s3ProgressText.textContent =
      built === LOTS.length
        ? '✅ Đã quy hoạch xong 6/6 khu! Bấm nút bên dưới để xem tổng kết:'
        : `👆 Chạm khu đất 3D hoặc nút nhanh để quy hoạch (${built}/6)`;
    el.s3CharsCount.textContent = `${unlocked}/5 đặc trưng`;
    el.btnFinishS3.classList.toggle('hidden', !gameState.isStage3Complete());

    for (const lot of LOTS) {
      const ch = gameState.lotChoices[lot.id];
      const chip = chipRefs[lot.id];
      chip.className = `lot-chip-btn${ch ? ` done-${ch}` : ''}`;
      chip.textContent = `${lot.icon} ${lot.shortName}${ch === 'xhcn' ? ' ✓' : ch ? ' •' : ''}`;
    }
  }
}

let worldLabelsHidden = false;

function updateProjectedPins() {
  if (mode === 'intro' || !el.summaryOverlay.classList.contains('hidden')) {
    if (!worldLabelsHidden) {
      el.worldLabels.classList.add('hidden');
      worldLabelsHidden = true;
    }
    return;
  }
  if (worldLabelsHidden) {
    el.worldLabels.classList.remove('hidden');
    worldLabelsHidden = false;
  }
  const pins = scene3d.getProjectedLotPins();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isDrawerOpen = !el.lotDrawer.classList.contains('hidden');

  // Pass 1: Update text/classes only when changed (zero redundant DOM mutations)
  let needsWidthMeasure = false;
  for (const p of pins) {
    const ref = pinRefs[p.lot.id];
    const nextLbl =
      gameState.stageId === 1
        ? BAOCAP_PIN_NAMES[p.lot.id] || p.lot.shortName
        : gameState.stageId === 2
        ? getStage2PinLabel(p.lot.id, gameState.stage2Phase)
        : p.lot.shortName;
    if (ref.lastLbl !== nextLbl) {
      ref.lbl.textContent = nextLbl;
      ref.lastLbl = nextLbl;
      ref.dirtyW = true;
    }

    let nextTag = '';
    if (gameState.stageId === 1) {
      nextTag = p.variant === 'fenced' ? '🔒' : '';
    } else if (gameState.stageId === 3 && gameState.lotChoices[p.lot.id]) {
      nextTag = gameState.lotChoices[p.lot.id] === 'xhcn' ? '✓' : '•';
    }
    if (ref.lastTag !== nextTag) {
      ref.tag.textContent = nextTag;
      ref.lastTag = nextTag;
      ref.dirtyW = true;
    }

    const hiddenByDrawer = isDrawerOpen && selectedLotId && selectedLotId !== p.lot.id;
    const inBounds = !hiddenByDrawer && p.visible && p.x > -40 && p.x < w + 40 && p.y > 70 && p.y < h - 75;
    const nextHidden = !inBounds;
    const stage2Escalated =
      gameState.stageId === 2 &&
      STAGE2_LOT_PROGRESSION[p.lot.id] &&
      gameState.stage2Phase >= STAGE2_LOT_PROGRESSION[p.lot.id].wave;
    const st3Pick =
      gameState.stageId === 3
        ? gameState.lotChoices[p.lot.id]
        : gameState.stageId === 2
        ? stage2Escalated
          ? 'private'
          : 'market'
        : p.variant;
    const isJustBuilt = Boolean(ref.justBuiltUntil && performance.now() < ref.justBuiltUntil);
    const nextClass = `lot-pin${st3Pick ? ` state-${st3Pick}` : ''}${
      selectedLotId === p.lot.id ? ' is-selected' : ''
    }${isJustBuilt ? ' pin-just-built' : ''}${nextHidden ? ' hidden' : ''}`;
    if (ref.lastClass !== nextClass) {
      ref.btn.className = nextClass;
      ref.lastClass = nextClass;
    }
    ref.inBounds = inBounds;
    if (inBounds && (ref.dirtyW || !ref.halfW)) {
      needsWidthMeasure = true;
    }
  }

  // Pass 2: Batch-read widths ONLY when text changed (eliminates 6x/frame synchronous layout thrashing!)
  if (needsWidthMeasure) {
    for (const lot of LOTS) {
      const ref = pinRefs[lot.id];
      if (ref.inBounds && (ref.dirtyW || !ref.halfW)) {
        const measured = ref.btn.offsetWidth;
        if (measured > 0) {
          ref.halfW = measured * 0.5 + 6;
          ref.dirtyW = false;
        }
      }
    }
  }

  // Pass 3: GPU-composited translate3d writes only (zero layout/reflow!)
  for (const p of pins) {
    const ref = pinRefs[p.lot.id];
    if (!ref.inBounds) continue;
    const halfW = ref.halfW || 58;
    const clampedX = Math.max(halfW, Math.min(w - halfW, p.x));
    const clampedY = Math.max(112, Math.min(h - 146, p.y));
    ref.btn.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
  }
}

function renderSummaryCharacteristics() {
  const unlockedMap = gameState.unlockedCharacteristics || {};
  const unlockedCount = Object.keys(unlockedMap).length;
  el.sumCharsCount.textContent = `${unlockedCount}/5`;
  el.sumCharsGrid.innerHTML = '';

  for (let i = 0; i < CHARACTERISTICS.length; i += 1) {
    const ch = CHARACTERISTICS[i];
    const isSel = ch.id === selectedCharId;
    const isUnl = Boolean(unlockedMap[ch.id]);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `char-tab-${ch.id}`;
    btn.className = `char-tab-btn${isSel ? ' is-active' : ''}${isUnl ? ' is-unlocked' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
    btn.setAttribute('aria-controls', 'sum-char-detail');
    btn.setAttribute('tabindex', isSel ? '0' : '-1');
    btn.innerHTML = `<span>${ch.icon}</span><span>${ch.shortName}</span>`;

    btn.addEventListener('click', () => {
      selectedCharId = ch.id;
      scene3d.setShowcaseOrbit(false);
      scene3d.setSelectedLot(ch.focusLotId);
      scene3d.focusLot(ch.focusLotId);
      renderSummaryCharacteristics();
    });

    btn.addEventListener('keydown', (ev) => {
      const len = CHARACTERISTICS.length;
      let next = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (i + 1) % len;
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (i - 1 + len) % len;
      if (next !== null) {
        ev.preventDefault();
        const target = CHARACTERISTICS[next];
        selectedCharId = target.id;
        scene3d.setSelectedLot(target.focusLotId);
        scene3d.focusLot(target.focusLotId);
        renderSummaryCharacteristics();
        document.getElementById(`char-tab-${target.id}`)?.focus();
      }
    });

    el.sumCharsGrid.appendChild(btn);
  }

  const active = CHARACTERISTICS.find((c) => c.id === selectedCharId) || CHARACTERISTICS[0];
  el.sumCharDetail.textContent = '';
  const h3 = document.createElement('h3');
  h3.textContent = `${active.icon} ${active.order}. ${active.name}`;
  el.sumCharDetail.appendChild(h3);

  if (active.keywords && active.keywords.length) {
    const kwRow = document.createElement('div');
    kwRow.className = 'kw-pills';
    for (const kw of active.keywords) {
      const sp = document.createElement('span');
      sp.className = 'kw-pill';
      sp.textContent = kw;
      kwRow.appendChild(sp);
    }
    el.sumCharDetail.appendChild(kwRow);
  }

  const pBook = document.createElement('p');
  pBook.className = 'char-detail-book';
  renderHighlighted(pBook, active.textbook);
  el.sumCharDetail.appendChild(pBook);

  const pCamp = document.createElement('p');
  pCamp.className = 'char-detail-campus';
  renderHighlighted(pCamp, active.campusExample);
  el.sumCharDetail.appendChild(pCamp);
}

function focusLimitItemInScene(item, { withFx = true } = {}) {
  if (!item?.focusLotId) return;
  scene3d.setShowcaseOrbit(false);
  scene3d.setSelectedLot(item.focusLotId);
  scene3d.focusLot(item.focusLotId);
  if (withFx) {
    const targetLot = LOTS.find((l) => l.id === item.focusLotId);
    if (targetLot) {
      scene3d.triggerUpgradeFx(targetLot.pos.x, targetLot.pos.z, item.status === 'solved' ? 'xhcn' : 'warn', {
        maxRadius: 5.4,
        beamHeight: 5.2,
        duration: 1.05
      });
    }
  }
}

function renderCapitalismLimits() {
  if (!el.sumLimitsGrid || !el.sumLimitDetail || !el.limitsVerdict) return;
  const report = gameState.getCapitalismLimitsReport();

  if (el.sumLimitsCount) {
    el.sumLimitsCount.textContent = `${report.solvedCount}/${report.total} sát sàn`;
    el.sumLimitsCount.className = `badge-pill ${report.allSolved ? 'badge-emerald' : 'badge-amber'}`;
  }

  if (el.limitsPoll) {
    el.limitsPoll.textContent = '';
    const pHead = document.createElement('div');
    pHead.className = 'poll-title';
    pHead.textContent = selectedPollId
      ? '🗳️ Đáp án chuẩn & 3 ý cốt lõi:'
      : '🗳️ Bỏ phiếu nhanh trên lớp: Chọn đáp án để mở 3 ý chốt';
    el.limitsPoll.appendChild(pHead);

    const pOpts = document.createElement('div');
    pOpts.className = 'poll-opts';
    for (const opt of CAPITALISM_DEBATE_VERDICT.pollOptions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isChosen = selectedPollId === opt.id;
      let stateCls = '';
      if (selectedPollId) {
        if (opt.correct) stateCls = ' is-correct';
        else if (isChosen) stateCls = ' is-wrong';
      }
      btn.className = `poll-btn${stateCls}`;
      btn.setAttribute('data-poll-id', opt.id);
      btn.textContent = opt.correct && selectedPollId ? `${opt.label} ✅` : opt.label;
      btn.addEventListener('click', () => {
        selectedPollId = opt.id;
        if (opt.correct) audio.playUnlockCharacteristic();
        else audio.playPop();
        renderCapitalismLimits();
      });
      pOpts.appendChild(btn);
    }
    el.limitsPoll.appendChild(pOpts);

    if (selectedPollId) {
      const chosen = CAPITALISM_DEBATE_VERDICT.pollOptions.find((o) => o.id === selectedPollId);
      if (chosen) {
        const fb = document.createElement('div');
        fb.className = `poll-feedback ${chosen.correct ? 'is-ok' : 'is-warn'}`;
        fb.textContent = chosen.feedback;
        el.limitsPoll.appendChild(fb);
      }
      const ul = document.createElement('ul');
      ul.className = 'answer-points-list';
      for (const pt of CAPITALISM_DEBATE_VERDICT.answerPoints) {
        const li = document.createElement('li');
        renderHighlighted(li, pt);
        ul.appendChild(li);
      }
      el.limitsPoll.appendChild(ul);
    }
  }

  el.limitsVerdict.textContent = '';
  const topRow = document.createElement('div');
  topRow.className = 'verdict-head-row';
  const tierPill = document.createElement('span');
  tierPill.className = `badge-pill ${
    report.tierTone === 'emerald' ? 'badge-emerald' : report.tierTone === 'rose' ? 'badge-warn' : 'badge-amber'
  }`;
  tierPill.textContent = `${report.tierLabel} · TB ${report.avg}%`;
  const lead = document.createElement('strong');
  lead.className = 'verdict-lead';
  lead.textContent = CAPITALISM_DEBATE_VERDICT.shortAnswer;
  topRow.append(tierPill, lead);
  el.limitsVerdict.appendChild(topRow);

  const pStatus = document.createElement('p');
  if (report.governanceCompromised) {
    pStatus.textContent = '⚠️ Bạn đã làm ngơ ở Tình huống Lợi ích nhóm → cả 4 giới hạn tăng +15%!';
    pStatus.style.color = '#9f1239';
    pStatus.style.fontWeight = '700';
  } else {
    renderHighlighted(pStatus, CAPITALISM_DEBATE_VERDICT.practicalNote);
  }
  el.limitsVerdict.appendChild(pStatus);

  el.sumLimitsGrid.innerHTML = '';
  const items = report.items;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const isSel = item.id === selectedLimitId;
    const statusIcon = item.status === 'solved' ? '✅' : item.status === 'partial' ? '🟡' : '⚠️';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `limit-tab-${item.id}`;
    btn.className = `limit-tab-btn is-${item.status}${isSel ? ' is-active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
    btn.setAttribute('aria-controls', 'sum-limit-detail');
    btn.setAttribute('tabindex', isSel ? '0' : '-1');
    btn.innerHTML = `
      <div class="limit-tab-top">
        <span>${item.icon} ${item.shortName}</span>
        <span class="limit-pct-tag">${statusIcon} ${item.current}%</span>
      </div>
      <div class="limit-mini-bar" title="Mức hiện tại ${item.current}% · Vạch sàn ${item.floor}%">
        <div class="limit-mini-fill is-${item.status}" style="width:${item.current}%"></div>
        <span class="limit-mini-floor" style="left:${item.floor}%"></span>
      </div>
    `;

    btn.addEventListener('click', () => {
      selectedLimitId = item.id;
      focusLimitItemInScene(item);
      renderCapitalismLimits();
    });

    btn.addEventListener('keydown', (ev) => {
      let next = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (i + 1) % items.length;
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
      if (next !== null) {
        ev.preventDefault();
        const target = items[next];
        selectedLimitId = target.id;
        focusLimitItemInScene(target);
        renderCapitalismLimits();
        document.getElementById(`limit-tab-${target.id}`)?.focus();
      }
    });

    el.sumLimitsGrid.appendChild(btn);
  }

  const active = items.find((it) => it.id === selectedLimitId) || items[0];
  el.sumLimitDetail.textContent = '';

  const h3 = document.createElement('h3');
  h3.textContent = `${active.icon} ${active.limitTitle}`;
  el.sumLimitDetail.appendChild(h3);

  // Visual meter comparing Stage 2 peak -> Current level vs non-zero amber floor!
  const meterWrap = document.createElement('div');
  meterWrap.className = 'limit-meter-wrap';
  meterWrap.innerHTML = `
    <div class="limit-meter-head">
      <span>Chặng 2: <strong>${active.afterStage2}%</strong> → Hiện tại: <strong>${active.current}%</strong></span>
      <span class="limit-floor-badge">Mức sàn: ${active.floor}%</span>
    </div>
    <div class="limit-meter-track">
      <span class="limit-meter-s2" style="left:${active.afterStage2}%" title="Đỉnh Chặng 2: ${active.afterStage2}%"></span>
      <div class="limit-meter-fill is-${active.status}" style="width:${active.current}%"></div>
      <span class="limit-meter-floor" style="left:${active.floor}%" title="Mức sàn không về 0: ${active.floor}%"></span>
    </div>
  `;
  el.sumLimitDetail.appendChild(meterWrap);

  const cmpGrid = document.createElement('div');
  cmpGrid.className = 'limit-compare-grid';

  const colCntb = document.createElement('div');
  colCntb.className = 'limit-col limit-col-cntb';
  const k1 = document.createElement('span');
  k1.className = 'limit-col-kicker';
  k1.textContent = 'Giới hạn CNTB';
  const p1 = document.createElement('p');
  renderHighlighted(p1, active.limitDetail);
  colCntb.append(k1, p1);

  const colXhcn = document.createElement('div');
  colXhcn.className = 'limit-col limit-col-xhcn';
  const k2 = document.createElement('span');
  k2.className = 'limit-col-kicker';
  k2.textContent = active.solutionTitle;
  const p2 = document.createElement('p');
  renderHighlighted(p2, active.solutionDetail);
  colXhcn.append(k2, p2);

  cmpGrid.append(colCntb, colXhcn);
  el.sumLimitDetail.appendChild(cmpGrid);

  const pRes = document.createElement('p');
  pRes.className = 'limit-residual-box';
  const resTag = document.createElement('strong');
  resTag.textContent = `⚠️ Chưa về 0% (sàn ${active.floor}%): `;
  const resTxt = document.createElement('span');
  renderHighlighted(resTxt, active.residualReason);
  pRes.append(resTag, resTxt);
  el.sumLimitDetail.appendChild(pRes);

  const foot = document.createElement('div');
  foot.className = 'limit-detail-foot';
  const pProof = document.createElement('span');
  pProof.className = 'limit-proof-inline';
  renderHighlighted(pProof, `🏙️ ${active.stage3Proof}`);
  const inspectBtn = document.createElement('button');
  inspectBtn.type = 'button';
  inspectBtn.id = 'btn-inspect-limit-3d';
  inspectBtn.className = 'chip-btn';
  inspectBtn.textContent = '🎥 Soi trên 3D';
  inspectBtn.addEventListener('click', () => {
    el.summaryOverlay.classList.add('hidden');
    el.peekControls.classList.remove('hidden');
    syncBackgroundInert();
    selectedLotId = active.focusLotId;
    focusLimitItemInScene(active);
    showToast(`${active.icon} **${active.limitTitle}**: ${active.current}% (sàn ${active.floor}%) · Chạm nền để thu nhỏ`, 6000);
  });
  foot.append(pProof, inspectBtn);
  el.sumLimitDetail.appendChild(foot);
}

function showSummaryScreen(isDemo = false) {
  mode = 'summary';
  clearFxFloaters();
  closeDrawer();
  el.introOverlay.classList.add('hidden');
  el.stageModal.classList.add('hidden');
  el.eventModal.classList.add('hidden');
  el.hudTop.classList.add('hidden');
  el.hudBottom.classList.add('hidden');

  if (isDemo) {
    gameState.buildDemoCompleteState();
  }
  scene3d.syncWithGameState(gameState);
  scene3d.setShowcaseOrbit(true);

  const ending = gameState.classifyEnding();
  el.summaryTierBadge.textContent = ending.tier;
  el.summaryTierBadge.className = `badge-pill ${ending.badgeClass}`;
  el.summaryTitle.textContent = ending.title;
  el.summaryDesc.textContent = ending.summary;

  el.sumBudget.textContent = `${Math.round(gameState.metrics.budget)}tr`;
  el.sumEconomy.textContent = String(Math.round(gameState.metrics.economy));
  el.sumLife.textContent = String(Math.round(gameState.metrics.studentLife));

  // Build 3-Stage Bar Comparison
  el.compareBars.innerHTML = '';
  const rows = [
    { name: 'Chặng 1 · Bao cấp (Tem phiếu)', snap: gameState.stageHistory[1] || { economy: 31, studentLife: 41 } },
    { name: 'Chặng 2 · Thị trường Thả nổi', snap: gameState.stageHistory[2] || { economy: 93, studentLife: 22 } },
    {
      name: 'Chặng 3 · Phố của bạn',
      snap: {
        economy: Math.round(gameState.metrics.economy),
        studentLife: Math.round(gameState.metrics.studentLife)
      }
    }
  ];
  for (const r of rows) {
    const div = document.createElement('div');
    div.className = 'cmp-row';
    div.innerHTML = `
      <div class="cmp-label">
        <span>${r.name}</span>
        <span>📈 ${r.snap.economy} · 😊 ${r.snap.studentLife}</span>
      </div>
      <div class="cmp-tracks">
        <div class="bar-bg"><div class="bar-fill-econ" style="width:${r.snap.economy}%"></div></div>
        <div class="bar-bg"><div class="bar-fill-life" style="width:${r.snap.studentLife}%"></div></div>
      </div>
    `;
    el.compareBars.appendChild(div);
  }

  selectedCharId = CHARACTERISTICS[0].id;
  renderSummaryCharacteristics();
  selectedLimitId = CAPITALISM_LIMITS[0].id;
  selectedPollId = null;
  renderCapitalismLimits();

  el.peekControls.classList.add('hidden');
  el.summaryOverlay.classList.remove('hidden');
  syncBackgroundInert();
  el.btnPeek3d?.focus();
  audio.playSuccess();
}

function openReviewModal() {
  el.reviewBody.textContent = '';

  const s1 = document.createElement('div');
  s1.className = 'rev-sec';
  const h1 = document.createElement('h3');
  h1.textContent = '5.1.1 Khái niệm & 4 mốc Đổi mới (1986 → 2001)';
  s1.appendChild(h1);
  if (LESSON_NOTES.conceptHighlights) {
    const kwRow = document.createElement('div');
    kwRow.className = 'kw-pills';
    for (const kw of LESSON_NOTES.conceptHighlights) {
      const sp = document.createElement('span');
      sp.className = 'kw-pill';
      sp.textContent = kw;
      kwRow.appendChild(sp);
    }
    s1.appendChild(kwRow);
  }
  const p1 = document.createElement('p');
  renderHighlighted(p1, LESSON_NOTES.fullConcept);
  s1.appendChild(p1);
  if (LESSON_NOTES.milestones && LESSON_NOTES.milestones.length) {
    const ul1 = document.createElement('ul');
    for (const m of LESSON_NOTES.milestones) {
      const li = document.createElement('li');
      renderHighlighted(li, m);
      ul1.appendChild(li);
    }
    s1.appendChild(ul1);
  }
  el.reviewBody.appendChild(s1);

  const s2 = document.createElement('div');
  s2.className = 'rev-sec';
  const h2 = document.createElement('h3');
  h2.textContent = '5.1.2 Tính tất yếu khách quan (3 luận điểm)';
  const ul2 = document.createElement('ul');
  for (const pt of LESSON_NOTES.inevitabilityPoints) {
    const li = document.createElement('li');
    const st = document.createElement('strong');
    st.textContent = `${pt.title}: `;
    li.appendChild(st);
    const sp = document.createElement('span');
    renderHighlighted(sp, pt.detail);
    li.appendChild(sp);
    ul2.appendChild(li);
  }
  s2.appendChild(h2);
  s2.appendChild(ul2);
  el.reviewBody.appendChild(s2);

  const s3 = document.createElement('div');
  s3.className = 'rev-sec';
  const h3 = document.createElement('h3');
  h3.textContent = '5.1.3 Năm đặc trưng qua Làng ĐH 3D';
  const ul3 = document.createElement('ul');
  for (const c of CHARACTERISTICS) {
    const li = document.createElement('li');
    const st = document.createElement('strong');
    st.textContent = `${c.order}. ${c.name}: `;
    li.appendChild(st);
    const sp = document.createElement('span');
    renderHighlighted(sp, c.campusExample.replace('**Làng ĐH 3D:** ', ''));
    li.appendChild(sp);
    ul3.appendChild(li);
  }
  s3.appendChild(h3);
  s3.appendChild(ul3);
  el.reviewBody.appendChild(s3);

  const s4 = document.createElement('div');
  s4.className = 'rev-sec';
  s4.style.background = '#fffbeb';
  s4.style.borderColor = '#fde68a';
  const h4 = document.createElement('h3');
  h4.textContent = LESSON_NOTES.discussionTitle || '4. Thảo luận Chương 5';
  const p4 = document.createElement('p');
  renderHighlighted(p4, LESSON_NOTES.discussionQuestion);
  const ul4 = document.createElement('ul');
  for (const pt of CAPITALISM_DEBATE_VERDICT.answerPoints) {
    const li = document.createElement('li');
    renderHighlighted(li, pt);
    ul4.appendChild(li);
  }
  const tblWrap = document.createElement('div');
  tblWrap.className = 'debate-table-wrap';
  const tbl = document.createElement('table');
  tbl.className = 'debate-table';
  tbl.innerHTML =
    '<thead><tr><th>Giới hạn CNTB</th><th>Giải pháp XHCN</th><th>Vì sao chưa về 0 (Sàn)</th></tr></thead>';
  const tbody = document.createElement('tbody');
  for (const lim of CAPITALISM_LIMITS) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = lim.limitTitle;
    const td2 = document.createElement('td');
    renderHighlighted(td2, lim.solutionDetail);
    const td3 = document.createElement('td');
    renderHighlighted(td3, `**(Sàn ${lim.floor}%)** ${lim.residualReason}`);
    tr.append(td1, td2, td3);
    tbody.appendChild(tr);
  }
  tbl.appendChild(tbody);
  tblWrap.appendChild(tbl);
  s4.append(h4, p4, ul4, tblWrap);
  el.reviewBody.appendChild(s4);

  if (LESSON_NOTES.presentationUrl) {
    const link = document.createElement('a');
    link.className = 'rev-link-btn';
    link.href = LESSON_NOTES.presentationUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '🌐 Mở trang bài thuyết trình Chương 5 · Mục I ↗';
    el.reviewBody.appendChild(link);
  }

  el.reviewModal.classList.remove('hidden');
  syncBackgroundInert();
  el.btnCloseReview?.focus();
}

// Event bindings
el.btnStart.addEventListener('click', () => {
  audio.ensureContext();
  enterStage(1, true);
});

el.btnDemoSummary.addEventListener('click', () => {
  audio.ensureContext();
  showSummaryScreen(true);
});

el.btnDemoDebate?.addEventListener('click', () => {
  audio.ensureContext();
  showSummaryScreen(true);
  requestAnimationFrame(() => el.limitsSection?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
});

for (const btn of el.jumpBtns) {
  btn.addEventListener('click', () => {
    audio.ensureContext();
    enterStage(parseInt(btn.getAttribute('data-jump-stage'), 10), true);
  });
}

el.btnStageModalOk.addEventListener('click', () => {
  audio.ensureContext();
  const prevKind = stageModalKind;
  stageModalKind = null;
  el.stageModal.classList.add('hidden');
  if (prevKind === 'stage-takeaway') {
    if (gameState.stageId < 3) {
      enterStage(gameState.stageId + 1, true);
    } else {
      showSummaryScreen(false);
    }
  } else {
    syncBackgroundInert();
    if (scene3d.isFallback) {
      showToast('⚠️ Trình duyệt đang tắt WebGL 3D — Bạn vẫn chơi đầy đủ bằng các nút điều khiển & xem Tổng kết!', 5500);
    }
  }
});

el.btnServe.addEventListener('click', () => {
  audio.ensureContext();
  performCanteenServe();
});

el.btnNextS2.addEventListener('click', () => {
  audio.ensureContext();
  openStageModal('stage-takeaway');
});

el.btnS2Pause?.addEventListener('click', () => {
  audio.ensureContext();
  audio.playPop();
  gameState.toggleStage2Pause();
  updateStage2CountdownUi();
});

el.btnS2Next.addEventListener('click', () => {
  audio.ensureContext();
  const prevPhase = gameState.stage2Phase;
  gameState.advanceStage2Phase();
  audio.playAlert();
  if (gameState.stage2Phase !== prevPhase) {
    announceStage2Wave(gameState.stage2Phase);
  }
  updateHud({ animateDelta: true });
});

el.btnNextS3.addEventListener('click', () => {
  audio.ensureContext();
  openStageModal('stage-takeaway');
});

el.btnFinishS3.addEventListener('click', () => {
  if (!gameState.isStage3Complete() || !canInspectCampus()) return;
  audio.ensureContext();
  showSummaryScreen(false);
});

el.btnCloseDrawer.addEventListener('click', () => closeDrawer());

function toggleTimeOfDay() {
  const next = scene3d.timeOfDay === 'sunset' ? 'day' : 'sunset';
  scene3d.setTimeOfDay(next);
  el.btnTimeToggle.textContent = next === 'sunset' ? '☀️' : '🌅';
  if (el.btnPeekSunset) {
    el.btnPeekSunset.textContent = next === 'sunset' ? '☀️ Ban ngày' : '🌅 Hoàng hôn';
  }
}

el.btnTimeToggle.addEventListener('click', toggleTimeOfDay);
el.btnPeekSunset.addEventListener('click', toggleTimeOfDay);

el.btnCamReset.addEventListener('click', () => {
  selectedLotId = null;
  scene3d.setSelectedLot(null);
  scene3d.resetCamera();
});

el.btnPeekReset?.addEventListener('click', () => {
  selectedLotId = null;
  scene3d.setShowcaseOrbit(false);
  scene3d.setSelectedLot(null);
  scene3d.resetCamera();
});

el.btnMute.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  el.btnMute.textContent = audio.muted ? '🔇' : '🔊';
});

el.btnHome.addEventListener('click', () => {
  mode = 'intro';
  clearFxFloaters();
  closeDrawer();
  el.hudTop.classList.add('hidden');
  el.hudBottom.classList.add('hidden');
  el.stageModal.classList.add('hidden');
  el.eventModal.classList.add('hidden');
  el.summaryOverlay.classList.add('hidden');
  el.peekControls.classList.add('hidden');
  el.introOverlay.classList.remove('hidden');
  syncBackgroundInert();
  gameState.buildDemoCompleteState();
  scene3d.syncWithGameState(gameState);
  scene3d.setShowcaseOrbit(true);
});

el.btnPeek3d.addEventListener('click', () => {
  el.summaryOverlay.classList.add('hidden');
  el.peekControls.classList.remove('hidden');
  syncBackgroundInert();
  scene3d.setSelectedLot(null);
  scene3d.resetCamera();
  scene3d.setShowcaseOrbit(true);
});

el.btnReopenSummary.addEventListener('click', () => {
  selectedLotId = null;
  scene3d.setSelectedLot(null);
  el.peekControls.classList.add('hidden');
  el.summaryOverlay.classList.remove('hidden');
  syncBackgroundInert();
  el.btnPeek3d?.focus();
});

el.btnSummaryHome.addEventListener('click', () => el.btnHome.click());
el.btnOpenReview.addEventListener('click', openReviewModal);
el.btnCloseReview.addEventListener('click', () => {
  el.reviewModal.classList.add('hidden');
  syncBackgroundInert();
});
el.btnCloseReviewBottom.addEventListener('click', () => {
  el.reviewModal.classList.add('hidden');
  syncBackgroundInert();
});
el.btnReplayS3.addEventListener('click', () => enterStage(3, true));
el.btnReplayAll.addEventListener('click', () => enterStage(1, true));

const heldNavKeys = new Set();
const NAV_KEY_NAMES = new Set(['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

window.addEventListener('blur', () => heldNavKeys.clear());

document.addEventListener('keyup', (ev) => {
  heldNavKeys.delete(ev.key.toLowerCase());
});

document.addEventListener('keydown', (ev) => {
  if (!el.eventModal.classList.contains('hidden')) return;
  if (ev.key === 'Escape') {
    heldNavKeys.clear();
    if (!el.reviewModal.classList.contains('hidden')) {
      el.reviewModal.classList.add('hidden');
      syncBackgroundInert();
      return;
    }
    if (!el.lotDrawer.classList.contains('hidden')) {
      closeDrawer();
      return;
    }
    if (!el.stageModal.classList.contains('hidden')) {
      el.btnStageModalOk.click();
      return;
    }
    if (!el.peekControls.classList.contains('hidden')) {
      el.btnReopenSummary.click();
      return;
    }
    if (selectedLotId || scene3d.selectedLotId || scene3d.focusedLandmarkId) {
      selectedLotId = null;
      scene3d.setSelectedLot(null);
      scene3d.resetCamera();
    }
    return;
  }

  if (ev.key === 'm' || ev.key === 'M') {
    el.btnMute.click();
    return;
  }
  if ((ev.key === 'r' || ev.key === 'R') && mode !== 'intro') {
    selectedLotId = null;
    scene3d.setSelectedLot(null);
    scene3d.resetCamera();
    return;
  }
  if (mode === 'play' && gameState.stageId === 1 && ev.key === ' ' && stageModalKind === null) {
    ev.preventDefault();
    el.btnServe.click();
    return;
  }

  // Smooth WASD / Arrow / Q-E 3D camera exploration when no modal or tab-strip owns focus
  const activeTag = document.activeElement?.tagName;
  const inTabRole = document.activeElement?.getAttribute?.('role') === 'tab';
  const modalOpen =
    mode === 'intro' ||
    !el.stageModal.classList.contains('hidden') ||
    !el.reviewModal.classList.contains('hidden') ||
    !el.summaryOverlay.classList.contains('hidden');
  const k = ev.key.toLowerCase();
  if (!modalOpen && !inTabRole && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && NAV_KEY_NAMES.has(k)) {
    if (k.startsWith('arrow')) ev.preventDefault();
    heldNavKeys.add(k);
  }
});

// Animation Loop
let lastTs = null;
function tick(ts) {
  if (lastTs === null) lastTs = ts;
  const rawDt = Math.max(0.001, (ts - lastTs) / 1000);
  const animDt = Math.min(0.05, rawDt);
  const simDt = Math.min(0.5, rawDt);
  lastTs = ts;

  if (mode === 'play' && stageModalKind === null && !gameState.pendingEvent) {
    if (gameState.stageId === 1) {
      gameState.stepStage1(simDt);
      updateHud();
    } else if (gameState.stageId === 2) {
      const prevPhase = gameState.stage2Phase;
      gameState.stepStage2(simDt);
      if (gameState.stage2Phase !== prevPhase) {
        announceStage2Wave(gameState.stage2Phase);
        updateHud({ animateDelta: true });
      } else {
        updateStage2CountdownUi();
      }
    }
  }

  if (heldNavKeys.size > 0) {
    scene3d.setShowcaseOrbit(false);
    scene3d.applyKeyboardNav(heldNavKeys, animDt);
  }
  scene3d.update(gameState, animDt);
  updateProjectedPins();
  requestAnimationFrame(tick);
}

// Initial boot & URL presentation shortcuts
const params = new URLSearchParams(window.location.search);
const stageParam = params.get('stage');
const demoParam = params.get('demo');

if (demoParam === 'summary' || demoParam === 'debate') {
  showSummaryScreen(true);
  if (demoParam === 'debate') {
    requestAnimationFrame(() => el.limitsSection?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
} else if (stageParam === '1' || stageParam === '2' || stageParam === '3') {
  enterStage(parseInt(stageParam, 10), true);
} else {
  // Show colorful completed 3D campus gently rotating behind Intro card
  gameState.buildDemoCompleteState();
  scene3d.syncWithGameState(gameState);
  scene3d.setShowcaseOrbit(true);
  syncBackgroundInert();
}

window.__campusApp = {
  gameState,
  scene3d,
  enterStage,
  showSummaryScreen,
  toggleTimeOfDay,
  updateHud,
  handleLotClick,
  handleLandmarkClick,
  handleGroundClick
};

requestAnimationFrame(tick);
