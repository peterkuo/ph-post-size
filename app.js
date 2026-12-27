'use strict';

const el = id => document.getElementById(id);
const stateKey = 'ph-post-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  courier: 'jnt',
  unit: 'cm',
  length: 33,
  width: 22,
  height: 12,
  weightKg: 1.2,
  divisor: 3500,
  rigidBox: true
});

let state = loadState();
let activeTab = 'measure';
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode cleanly.
  }
}

function fmtKg(grams) {
  return (grams / 1000).toFixed(2) + ' kg';
}

function currentLang() {
  return 'en';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  el('version').textContent = typeof RELEASE === 'string' ? RELEASE : 'v001';

  // R127: single-language [en] keeps #language hidden in both header and dialog.
  if (language) {
    language.innerHTML = '';
    language.add(new Option(t.name, code));
    language.value = code;
  }

  for (const id of ['help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }

  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ph-post-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function renderReviewBanner(t) {
  const banner = el('lawReviewBanner');
  const txt = el('lawReviewText');
  if (!banner || !txt) return;
  const due = isLawReviewDue(new Date());
  banner.hidden = !due;
  if (due) {
    txt.textContent = t.reviewDueBanner.replaceAll('{date}', LAW_META.reviewDue);
  }
}

function renderLimits(res) {
  const grid = el('limitsGrid');
  const pill = el('limitOverallPill');
  if (!grid || !pill) return;

  const isGirth = res.courier.girthMode === 'girth';
  const cells = [
    {
      label: 'Longest side',
      val: `${res.maxSideCm.toFixed(1)} / ${res.courier.maxSideCm} cm`,
      over: res.overMaxSide
    },
    {
      label: isGirth ? 'Length + Girth' : 'Sum (L+W+H)',
      val: `${res.girthMetricCm.toFixed(1)} / ${res.courier.girthLimitCm} cm`,
      over: res.overGirth
    },
    {
      label: 'Courier Max Weight',
      val: `${(res.actualGrams / 1000).toFixed(2)} / ${(res.courier.maxWeightGrams / 1000).toFixed(0)} kg`,
      over: res.overMaxWeight
    }
  ];

  grid.innerHTML = '';
  for (const c of cells) {
    const div = document.createElement('div');
    div.className = 'limit-cell' + (c.over ? ' is-over' : '');
    const sp = document.createElement('span');
    sp.textContent = c.label;
    const st = document.createElement('strong');
    st.textContent = c.val;
    div.append(sp, st);
    grid.append(div);
  }

  pill.textContent = res.withinCourierLimits ? 'Within Limits' : 'Exceeds Limit';
  pill.className = 'limit-pill ' + (res.withinCourierLimits ? 'is-ok' : 'is-over');
}

function renderTiers(res) {
  const list = el('tierList');
  if (!list) return;
  list.innerHTML = '';

  const bestId = res.recommendedTier ? res.recommendedTier.id : null;
  for (const tier of res.tierResults) {
    const li = document.createElement('li');
    const isBest = tier.id === bestId;
    li.className = 'tier-item ' + (isBest ? 'is-best' : tier.fits ? 'is-fit' : 'is-fail');

    const info = document.createElement('div');
    info.className = 'tier-info';
    const title = document.createElement('strong');
    title.textContent = tier.name;
    const sub = document.createElement('small');
    sub.textContent = tier.fits ? tier.note : `${tier.note} · ${tier.reasons[0]}`;
    info.append(title, sub);

    const badge = document.createElement('span');
    badge.className = 'tier-status';
    if (isBest) badge.textContent = 'Recommended';
    else if (tier.fits) badge.textContent = 'Fits';
    else if (tier.failCode === 'rigid') badge.textContent = 'Skipped';
    else if (tier.failCode === 'weight') badge.textContent = 'Overweight';
    else if (tier.failCode === 'limit') badge.textContent = 'Over limit';
    else badge.textContent = 'Too small';

    li.append(info, badge);
    list.append(li);
  }
}

function syncInputs(force = false) {
  const inputMap = {
    lengthInput: state.length,
    widthInput: state.width,
    heightInput: state.height,
    weightInput: state.weightKg
  };
  for (const [id, val] of Object.entries(inputMap)) {
    const node = el(id);
    if (node && (force || document.activeElement !== node)) node.value = String(val);
  }
}

function render(forceInputs = false) {
  const t = messages[currentLang()];
  const res = evaluateParcel(state);
  state = res.config;

  renderReviewBanner(t);

  // Sync mobile tab state
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === activeTab));
  }
  el('panelControls').classList.toggle('mobile-hidden', activeTab !== 'measure');
  el('panelTiers').classList.toggle('mobile-hidden', activeTab !== 'tiers');

  // Active states on courier, unit, divisor, rigid box
  for (const btn of document.querySelectorAll('[data-courier]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.courier === state.courier));
  }
  for (const btn of document.querySelectorAll('[data-unit]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.unit === state.unit));
  }
  for (const btn of document.querySelectorAll('[data-divisor]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.divisor) === state.divisor));
  }
  el('rigidBoxBtn').setAttribute('aria-pressed', String(state.rigidBox));

  for (const sp of document.querySelectorAll('[data-unit-label]')) {
    sp.textContent = state.unit;
  }

  // Sync inputs without stealing focus while typing
  syncInputs(forceInputs);

  // Hero output & verdict
  el('heroOutput').textContent = fmtKg(res.billableGrams);
  const billedPill = el('billedPill');
  const isVol = res.billedBy === 'volumetric';
  billedPill.textContent = isVol ? t.billedVol : t.billedActual;
  billedPill.classList.toggle('is-vol', isVol);

  el('heroSub').textContent = t.heroSub
    .replaceAll('{vol}', (res.selectedVolGrams / 1000).toFixed(2))
    .replaceAll('{div}', String(state.divisor))
    .replaceAll('{actual}', (res.actualGrams / 1000).toFixed(2));

  const recBadge = el('recBadge');
  const recName = el('recTierName');
  if (res.recommendedTier) {
    recName.textContent = res.recommendedTier.name;
    recBadge.classList.remove('is-warn');
  } else {
    recName.textContent = t.recNone;
    recBadge.classList.add('is-warn');
  }

  el('bdActual').textContent = fmtKg(res.actualGrams);
  el('bdVol3500').textContent = fmtKg(res.vol3500Grams);
  el('bdVol5000').textContent = fmtKg(res.vol5000Grams);
  const gapKg = (res.deltaDivisorGrams / 1000).toFixed(2);
  el('bdDelta').textContent = `${gapKg} kg`;

  el('cell3500').classList.toggle('is-active', state.divisor === 3500);
  el('cell5000').classList.toggle('is-active', state.divisor === 5000);

  el('printMeta').textContent = `${res.courier.name} · ${res.dimensionsCm.length}×${res.dimensionsCm.width}×${res.dimensionsCm.height} cm · ${LAW_META.taxYear}`;

  renderLimits(res);
  renderTiers(res);
}

// Tab switching
el('tabMeasure').onclick = () => { activeTab = 'measure'; render(); };
el('tabTiers').onclick = () => { activeTab = 'tiers'; render(); };

// Courier selection (adopts courier's standard divisor)
for (const btn of document.querySelectorAll('[data-courier]')) {
  btn.onclick = () => {
    const courier = btn.dataset.courier;
    const spec = COURIERS[courier];
    state = normalizeConfig({
      ...state,
      courier,
      divisor: spec ? spec.defaultDivisor : state.divisor
    });
    saveState();
    render(true);
  };
}

// Unit conversion (preserves physical size smoothly)
for (const btn of document.querySelectorAll('[data-unit]')) {
  btn.onclick = () => {
    const nextUnit = btn.dataset.unit === 'in' ? 'in' : 'cm';
    if (nextUnit === state.unit) return;
    const factor = nextUnit === 'in' ? 1 / 2.54 : 2.54;
    state = normalizeConfig({
      ...state,
      unit: nextUnit,
      length: +(state.length * factor).toFixed(1),
      width: +(state.width * factor).toFixed(1),
      height: +(state.height * factor).toFixed(1)
    });
    saveState();
    render(true);
  };
}

// Divisor toggle
for (const btn of document.querySelectorAll('[data-divisor]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, divisor: Number(btn.dataset.divisor) });
    saveState();
    render(true);
  };
}

// Rigid box toggle
el('rigidBoxBtn').onclick = () => {
  state = normalizeConfig({ ...state, rigidBox: !state.rigidBox });
  saveState();
  render();
};

// Sample presets
for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const p = SAMPLE_PRESETS[btn.dataset.preset];
    if (!p) return;
    state = normalizeConfig({
      ...state,
      unit: p.unit,
      length: p.length,
      width: p.width,
      height: p.height,
      weightKg: p.weightKg,
      rigidBox: p.rigidBox
    });
    saveState();
    render(true);
    showToast(messages[currentLang()].sampleLoaded);
  };
}

// Dimension & weight inputs
function wireNumberInput(id, field) {
  const node = el(id);
  if (!node) return;
  node.oninput = () => {
    const raw = node.value.trim();
    if (raw === '') {
      state = normalizeConfig({ ...state, [field]: 0 });
      saveState();
      render();
      return;
    }
    const v = Number(raw);
    if (Number.isFinite(v) && v >= 0) {
      state = normalizeConfig({ ...state, [field]: v });
      saveState();
      render();
    }
  };
  node.onblur = () => { node.value = String(state[field]); };
}

wireNumberInput('lengthInput', 'length');
wireNumberInput('widthInput', 'width');
wireNumberInput('heightInput', 'height');
wireNumberInput('weightInput', 'weightKg');

// Copy summary
el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateParcel(state);
  const text = [
    `PH Parcel Volumetric Weight (${res.courier.name})`,
    `Dimensions: ${res.dimensionsCm.length} × ${res.dimensionsCm.width} × ${res.dimensionsCm.height} cm`,
    `Actual Weight: ${fmtKg(res.actualGrams)}`,
    `Volumetric (÷3500): ${fmtKg(res.vol3500Grams)} | (÷5000): ${fmtKg(res.vol5000Grams)}`,
    `Chargeable (÷${res.config.divisor}): ${fmtKg(res.billableGrams)} (${res.billedBy === 'volumetric' ? 'Volumetric' : 'Actual'})`,
    `Recommended Tier: ${res.recommendedTier ? res.recommendedTier.name : t.recNone}`,
    `Limits: ${res.withinCourierLimits ? 'Within limits' : 'Exceeds courier limits'}`
  ].join('\n');

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

// Print A4 slip
el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

// Reset with Undo
el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render(true);
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render(true);
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Help & Share
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
