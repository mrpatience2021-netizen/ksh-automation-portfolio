import {
  JOINT_LIMITS,
  forwardKinematics,
  inverseKinematics,
  normalizeBrilsPose,
  poseTrans,
  lerpPose,
  sampleArc3D,
  sampleSpiral3D,
  clampJoints
} from '../engine/kinematics.js';
import { DI_DEFS, DO_DEFS, VirtualPlcIO } from '../engine/plc-io.js';
import { LuaRunner, LuaAbortError } from '../engine/lua-runtime.js';
import { AmrSimulator, AMR_WAYPOINTS } from '../engine/amr-sim.js';
import { DEFAULT_HOME_JOINTS, DEFAULT_POSES, ARM_PRESETS, AMR_PRESETS } from '../presets/scripts.js';
import { ArmScene3D, WORKCELL_META } from '../scene/arm-scene.js';
import { AmrScene3D } from '../scene/amr-scene.js';

// ---------- App State ----------
const state = {
  mode: 'arm', // 'arm' | 'amr'
  theme: localStorage.getItem('brils_3d_theme') || 'light',
  speedMult: 1,
  jointStep: 5,
  cartStep: 25,
  joints: [...DEFAULT_HOME_JOINTS],
  poses: JSON.parse(JSON.stringify(DEFAULT_POSES)),
  armCode: ARM_PRESETS[0].code,
  amrCode: AMR_PRESETS[0].code,
  activeArmPresetId: ARM_PRESETS[0].id,
  activeAmrPresetId: AMR_PRESETS[0].id,
  obstacleVisible: false,
  manualDrive: { v: 0, w: 0 },
  globalVars: { wk_cnt: 0, home_s: false, step_next: false, part_type: 1 },
  extDI: {},
  extDO: {},
  registers: { 100: 1, 101: 0, 200: 0 },
  globalSpeedPct: 100,
  blendRad: 0
};

const plc = new VirtualPlcIO();
const luaRunner = new LuaRunner();
const amrSim = new AmrSimulator();

let armScene = null;
let amrScene = null;
let activeLine = null;
let toastTimer = null;

// ---------- Helpers ----------
function $(id) { return document.getElementById(id); }

function showToast(msg) {
  const el = $('toastMsg');
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
}

async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg || '복사했습니다.');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(msg || '복사했습니다.');
  }
}

function logConsole(text, level = 'info') {
  const box = $('consoleLog');
  const now = new Date();
  const ts = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  const div = document.createElement('div');
  div.className = `log-line ${level === 'ok' ? 'is-ok' : level === 'warn' ? 'is-warn' : level === 'err' ? 'is-err' : ''}`;
  div.innerHTML = `<span class="log-time">[${ts}]</span>${escapeHtml(text)}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  try { localStorage.setItem('brils_3d_theme', state.theme); } catch {}
  const btn = $('btnToggleTheme');
  if (btn) btn.textContent = state.theme === 'light' ? '🌙 다크 모드' : '☀️ 라이트 모드';
  if (armScene) armScene.setTheme(state.theme);
  if (amrScene) amrScene.setTheme(state.theme);
}

function setStatusPill(text, variant = 'idle') {
  const pill = $('hmiStatusPill');
  pill.textContent = text;
  pill.className = `status-pill is-${variant}`;
}

function showAlarmBanner(text, isWarn = false) {
  const el = $('alarmBanner');
  if (!text) {
    el.classList.add('is-hidden');
    return;
  }
  el.textContent = text;
  el.className = `alarm-banner ${isWarn ? 'is-warn' : ''}`;
}

function sleepAbortable(ms) {
  const scaled = Math.max(10, ms / state.speedMult);
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const tick = () => {
      if (luaRunner._aborted || (state.mode === 'arm' && !plc.getDI(1))) {
        reject(new LuaAbortError('비상정지 또는 실행 중단'));
        return;
      }
      if (performance.now() - start >= scaled) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// ---------- Editor Line Numbers & Active Line ----------
function updateEditorGutter() {
  const ta = $('luaEditor');
  const lines = ta.value.split('\n').length;
  let nums = '';
  for (let i = 1; i <= lines; i++) nums += i + (i < lines ? '\n' : '');
  $('editorGutter').textContent = nums;
  updateActiveLineHighlight();
}

function updateActiveLineHighlight() {
  const bar = $('activeLineBar');
  const ta = $('luaEditor');
  if (!activeLine) {
    bar.style.display = 'none';
    return;
  }
  const top = 10 + (activeLine - 1) * 20 - ta.scrollTop;
  bar.style.display = 'block';
  bar.style.top = `${top}px`;
}

function insertIntoEditor(snippet) {
  const ta = $('luaEditor');
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? ta.value.length;
  const prefix = start > 0 && ta.value[start - 1] !== '\n' ? '\n' : '';
  const nextVal = ta.value.slice(0, start) + prefix + snippet + '\n' + ta.value.slice(end);
  ta.value = nextVal;
  if (state.mode === 'arm') state.armCode = nextVal;
  else state.amrCode = nextVal;
  updateEditorGutter();
  ta.focus();
  showToast(`Lua 에디터에 삽입됨: ${snippet}`);
}

// ---------- Kinematics & UI Sync ----------
function applyRobotJoints(jointsDeg, recordTrail = false) {
  state.joints = clampJoints(jointsDeg);
  const fk = forwardKinematics(state.joints);
  if (armScene) {
    armScene.applyJoints(state.joints);
    if (recordTrail) armScene.pushTrailPoint(fk.tcp);
    if (!plc.getDI(1)) armScene.setStatusColor(0xef4444);
    else if (fk.wristSingularity || fk.floorCollision) armScene.setStatusColor(0xf59e0b);
    else if (luaRunner.status === 'running') armScene.setStatusColor(0x10b981);
    else armScene.setStatusColor(0x38bdf8);
  }
  syncArmTelemetryUI(fk);
  return fk;
}

function syncArmTelemetryUI(fk) {
  const { tcp } = fk;
  $('hudTcpPos').textContent = `X:${tcp.x.toFixed(1)}  Y:${tcp.y.toFixed(1)}  Z:${tcp.z.toFixed(1)}`;
  $('hudTcpRpy').textContent = `Rx:${tcp.rx.toFixed(1)}  Ry:${tcp.ry.toFixed(1)}  Rz:${tcp.rz.toFixed(1)}`;
  $('hudGripper').textContent = armScene && armScene.gripperClosed
    ? (armScene.heldWorkpiece ? 'CLOSED (파지됨)' : 'CLOSED')
    : 'OPEN';

  const j5Abs = Math.abs(state.joints[4]);
  const j5El = $('hudJ5');
  j5El.textContent = fk.wristSingularity ? `${j5Abs.toFixed(1)}° (특이점 위험!)` : `${j5Abs.toFixed(1)}° (안전)`;
  j5El.style.color = fk.wristSingularity ? '#fbbf24' : '#34d399';

  if (fk.warning && plc.getDI(1)) showAlarmBanner(`⚠ ${fk.warning}`, true);
  else if (plc.getDI(1) && luaRunner.status !== 'idle') showAlarmBanner(null);
  else if (plc.getDI(1)) showAlarmBanner(null);

  // Sync Joint sliders
  state.joints.forEach((v, i) => {
    const sl = document.querySelector(`[data-jslider="${i}"]`);
    const vl = document.querySelector(`[data-jval="${i}"]`);
    if (sl) sl.value = String(v);
    if (vl) vl.textContent = `${v.toFixed(1)}°`;
  });

  // Sync Cartesian sliders
  const cartVals = { x: tcp.x, y: tcp.y, z: tcp.z, rx: tcp.rx, ry: tcp.ry, rz: tcp.rz };
  for (const [axis, val] of Object.entries(cartVals)) {
    const sl = document.querySelector(`[data-cslider="${axis}"]`);
    const vl = document.querySelector(`[data-cval="${axis}"]`);
    if (sl) sl.value = String(val);
    if (vl) vl.textContent = axis.startsWith('r') ? `${val.toFixed(0)}°` : `${val.toFixed(0)}mm`;
  }
}

// ---------- Motion Executors (MoveJ / MoveL) ----------
async function executeMoveJ(target, speedPct = 60) {
  let targetJoints;
  if (Array.isArray(target)) {
    targetJoints = clampJoints(target);
  } else if (target && typeof target === 'object' && target[1] !== undefined) {
    // Lua 1-based joint array {0, 20, 80, 0, 80, 0}
    targetJoints = clampJoints([target[1], target[2], target[3], target[4], target[5], target[6]]);
  } else if (target && typeof target === 'object') {
    const ik = inverseKinematics(target, state.joints);
    if (!ik.ok) {
      logConsole(`[WARN] MoveJ 목표 좌표 도달 정밀도 저하 (오차 ${ik.posErr.toFixed(1)}mm)`, 'warn');
    }
    targetJoints = ik.joints;
  } else {
    throw new Error('MoveJ에 유효한 포즈 변수 또는 관절 배열이 필요합니다.');
  }

  const startJ = [...state.joints];
  const maxDelta = Math.max(...targetJoints.map((v, i) => Math.abs(v - startJ[i])), 1);
  const spd = Math.max(10, Math.min(100, Number(speedPct) || 60));
  const durationMs = Math.max(220, (maxDelta / (spd * 1.6)) * 1000);
  const steps = Math.max(14, Math.round(durationMs / 18));

  armScene.beginTrail('MoveJ');
  for (let s = 1; s <= steps; s++) {
    if (luaRunner._aborted || !plc.getDI(1)) throw new LuaAbortError();
    const rawT = s / steps;
    // Smooth S-curve easing
    const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
    const cur = startJ.map((v, i) => v + (targetJoints[i] - v) * t);
    applyRobotJoints(cur, true);
    await sleepAbortable(durationMs / steps);
  }
}

async function executeMoveL(targetPose, speedPct = 45) {
  if (!targetPose || typeof targetPose !== 'object') {
    throw new Error('MoveL에는 직교 포즈 변수({x,y,z,rx,ry,rz})가 필요합니다.');
  }
  const startFk = forwardKinematics(state.joints);
  const startPose = startFk.tcp;
  const distMm = Math.hypot(
    (targetPose.x ?? startPose.x) - startPose.x,
    (targetPose.y ?? startPose.y) - startPose.y,
    (targetPose.z ?? startPose.z) - startPose.z
  );
  const spd = Math.max(10, Math.min(100, Number(speedPct) || 45));
  const durationMs = Math.max(220, (distMm / (spd * 4.5)) * 1000);
  const steps = Math.max(16, Math.round(Math.max(distMm / 10, durationMs / 18)));

  const fullTarget = {
    x: targetPose.x ?? startPose.x,
    y: targetPose.y ?? startPose.y,
    z: targetPose.z ?? startPose.z,
    rx: targetPose.rx ?? startPose.rx,
    ry: targetPose.ry ?? startPose.ry,
    rz: targetPose.rz ?? startPose.rz
  };

  armScene.beginTrail('MoveL');
  for (let s = 1; s <= steps; s++) {
    if (luaRunner._aborted || !plc.getDI(1)) throw new LuaAbortError();
    const t = s / steps;
    const interp = lerpPose(startPose, fullTarget, t);
    const ik = inverseKinematics(interp, state.joints, { maxIter: 40 });
    const fk = applyRobotJoints(ik.joints, true);
    if (fk.wristSingularity) {
      logConsole(`[WARN] MoveL 경로 중 손목 특이점 근접 (|J5|=${Math.abs(ik.joints[4]).toFixed(1)}°)`, 'warn');
    }
    await sleepAbortable(durationMs / steps);
  }
}

async function executeMoveC(viaPose, endPose, speedPct = 40) {
  if (!viaPose || !endPose) throw new Error('movec에는 경유점(via)과 목표점(end) 2개 포즈가 필요합니다.');
  const startPose = forwardKinematics(state.joints).tcp;
  const fullVia = { ...startPose, ...viaPose };
  const fullEnd = { ...startPose, ...endPose };
  const pts = sampleArc3D(startPose, fullVia, fullEnd, 34);
  const spd = Math.max(10, Math.min(100, (Number(speedPct) || 40) * (state.globalSpeedPct / 100)));
  const stepMs = Math.max(14, Math.round(900 / spd));

  armScene.beginTrail('MoveC');
  for (const p of pts) {
    if (luaRunner._aborted || !plc.getDI(1)) throw new LuaAbortError();
    const ik = inverseKinematics(p, state.joints, { maxIter: 35 });
    applyRobotJoints(ik.joints, true);
    await sleepAbortable(stepMs);
  }
}

async function executeMoveSpiral(centerPose, maxRadiusMm = 48, turns = 2.5, speedPct = 42) {
  const startPose = forwardKinematics(state.joints).tcp;
  const fullCenter = centerPose && typeof centerPose === 'object' ? { ...startPose, ...centerPose } : startPose;
  const pts = sampleSpiral3D(fullCenter, Number(maxRadiusMm) || 48, Number(turns) || 2.5, 64);
  const spd = Math.max(10, Math.min(100, (Number(speedPct) || 42) * (state.globalSpeedPct / 100)));
  const stepMs = Math.max(12, Math.round(680 / spd));

  armScene.beginTrail('MoveSpiral');
  for (const p of pts) {
    if (luaRunner._aborted || !plc.getDI(1)) throw new LuaAbortError();
    const ik = inverseKinematics(p, state.joints, { maxIter: 32 });
    applyRobotJoints(ik.joints, true);
    await sleepAbortable(stepMs);
  }
}

// ---------- Build Controls UI ----------
function buildJogUI() {
  $('jointSliders').innerHTML = JOINT_LIMITS.map((j, idx) => `
    <div class="axis-row">
      <span class="axis-label">${j.name}</span>
      <button type="button" class="step-btn" data-jdec="${idx}">-</button>
      <input type="range" class="axis-slider" data-jslider="${idx}" min="${j.min}" max="${j.max}" step="0.5" value="${state.joints[idx]}" />
      <button type="button" class="step-btn" data-jinc="${idx}">+</button>
      <span class="axis-val" data-jval="${idx}">${state.joints[idx].toFixed(1)}°</span>
    </div>
  `).join('');

  const cartDefs = [
    { key: 'x', label: 'X', min: 80, max: 640 },
    { key: 'y', label: 'Y', min: -460, max: 460 },
    { key: 'z', label: 'Z', min: 30, max: 560 },
    { key: 'rx', label: 'Rx', min: -180, max: 180 },
    { key: 'ry', label: 'Ry', min: -90, max: 90 },
    { key: 'rz', label: 'Rz', min: -180, max: 180 }
  ];

  $('cartSliders').innerHTML = cartDefs.map((c) => `
    <div class="axis-row">
      <span class="axis-label is-cart">${c.label}</span>
      <button type="button" class="step-btn" data-cdec="${c.key}">-</button>
      <input type="range" class="axis-slider" data-cslider="${c.key}" min="${c.min}" max="${c.max}" step="1" value="0" />
      <button type="button" class="step-btn" data-cinc="${c.key}">+</button>
      <span class="axis-val" data-cval="${c.key}">0</span>
    </div>
  `).join('');
}

function renderPoseList() {
  const box = $('poseList');
  box.innerHTML = Object.entries(state.poses).map(([name, p]) => `
    <div class="pose-card">
      <div class="pose-card-head">
        <span class="pose-name">${escapeHtml(name)}</span>
        <span style="font-size:10.5px; color:var(--muted);">${escapeHtml(p.desc || '사용자 포즈')}</span>
      </div>
      <div class="pose-coords">X:${p.x} Y:${p.y} Z:${p.z} | RPY(${p.rx}, ${p.ry}, ${p.rz})</div>
      <div class="pose-actions">
        <button type="button" class="btn-xs" data-pose-move="${escapeHtml(name)}">이동</button>
        <button type="button" class="btn-xs" data-pose-update="${escapeHtml(name)}">현재값 덮어쓰기</button>
        <button type="button" class="btn-xs" data-pose-ins-j="${escapeHtml(name)}">+MoveJ</button>
        <button type="button" class="btn-xs" data-pose-ins-l="${escapeHtml(name)}">+MoveL</button>
        ${DEFAULT_POSES[name] ? '' : `<button type="button" class="btn-xs" data-pose-del="${escapeHtml(name)}">삭제</button>`}
      </div>
    </div>
  `).join('');
}

function renderPlcUI() {
  const snap = plc.snapshot();
  $('chkAutoAck').checked = snap.autoHandshake;

  $('plcDiList').innerHTML = DI_DEFS.map((d) => {
    const on = snap.di[d.pin];
    const isEmgOff = d.pin === 1 && !on;
    return `
      <div class="io-row is-clickable" data-toggle-di="${d.pin}">
        <div class="io-meta">
          <strong>DI_${d.pin} · ${d.name}</strong>
          <small>${d.plcAddr} — ${d.desc}</small>
        </div>
        <span class="io-led ${isEmgOff ? 'is-alarm' : on ? 'is-on' : ''}">${isEmgOff ? 'EMG' : on ? 'ON' : 'OFF'}</span>
      </div>
    `;
  }).join('');

  $('plcDoList').innerHTML = DO_DEFS.map((d) => {
    const on = snap.do[d.pin];
    const isAlarm = d.pin === 2 && on;
    return `
      <div class="io-row">
        <div class="io-meta">
          <strong>DO_${d.pin} · ${d.name}</strong>
          <small>${d.plcAddr} — ${d.desc}</small>
        </div>
        <span class="io-led ${isAlarm ? 'is-alarm' : on ? 'is-on' : ''}">${on ? 'ON' : 'OFF'}</span>
      </div>
    `;
  }).join('');

  // Sync conveyor motor DO_3 -> 3D Conveyor animation
  if (armScene) armScene.setConveyorRunning(snap.do[3]);

  // EMG B-contact drop triggers instant stop
  if (!snap.di[1]) {
    if (luaRunner.status !== 'idle') luaRunner.stop();
    setStatusPill('EMG STOP (DI_1 OFF)', 'alarm');
    showAlarmBanner('🚨 비상정지(EMG) 작동 중 — PLC 탭에서 DI_1(Y21)을 ON으로 복구하세요.', false);
    if (armScene) armScene.setStatusColor(0xef4444);
  } else if (luaRunner.status === 'idle') {
    setStatusPill('IDLE · POWER ON', 'idle');
    showAlarmBanner(null);
  }
}

function renderPresetSelect() {
  const sel = $('presetSelect');
  const list = state.mode === 'arm' ? ARM_PRESETS : AMR_PRESETS;
  const activeId = state.mode === 'arm' ? state.activeArmPresetId : state.activeAmrPresetId;
  sel.innerHTML = list.map((p) => `<option value="${p.id}" ${p.id === activeId ? 'selected' : ''}>${escapeHtml(p.title)}</option>`).join('');

  const strip = $('apiQuickStrip');
  if (state.mode === 'arm') {
    strip.innerHTML = [
      'movel(P_PICK, 0.3, 0.3)',
      'movej_pose2(P_HOME, 0.5, 0.5)',
      'get_tcp_pose()',
      'pose_trans(P_PICK, {0,0,-0.08,0,0,0})',
      'set_standard_digital_out(1, true)',
      'get_value("wk_cnt")'
    ].map((c) => `<code data-api-ins="${escapeHtml(c)}">${escapeHtml(c)}</code>`).join('');
  } else {
    strip.innerHTML = [
      'amr_move_to(-2.2, 0.35, 90)',
      'amr_move_to(0.9, -1.7, 0)',
      'amr_set_keepout(true)',
      'amr_dock()',
      'amr_battery()',
      'sleep(0.5)'
    ].map((c) => `<code data-api-ins="${escapeHtml(c)}">${escapeHtml(c)}</code>`).join('');
  }
}

function renderGuidesModal(focusPresetId = null) {
  const all = [
    ...ARM_PRESETS.map((p) => ({ ...p, mode: 'arm' })),
    ...AMR_PRESETS.map((p) => ({ ...p, mode: 'amr' }))
  ];
  const sorted = focusPresetId
    ? [...all.filter((p) => p.id === focusPresetId), ...all.filter((p) => p.id !== focusPresetId)]
    : all;

  $('guideModalBody').innerHTML = sorted.map((p) => `
    <div class="guide-item">
      <div class="guide-item-head">
        <div>
          <span class="guide-badge">${p.mode === 'arm' ? '6축 로봇팔' : '3D AMR'} · ${escapeHtml(p.category)}</span>
          <strong style="margin-left:8px; font-size:13.5px;">${escapeHtml(p.title)}</strong>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-xs" data-guide-copy="${p.id}">Lua 복붙 복사</button>
          <button type="button" class="btn-blue" style="padding:4px 10px; font-size:11.5px;" data-guide-load="${p.id}" data-guide-mode="${p.mode}">에디터에 불러오기</button>
        </div>
      </div>
      <p style="margin:7px 0 6px; font-size:12px; color:var(--muted);">${escapeHtml(p.summary)}</p>
      <ul class="guide-steps">
        ${p.setupGuide.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ul>
      <pre class="guide-code-preview">${escapeHtml(p.code)}</pre>
    </div>
  `).join('');

  $('guideModal').classList.remove('is-hidden');
}

function applyWorkcellMode(mode, notify = false) {
  if (!armScene) return;
  const validMode = mode in WORKCELL_META ? mode : 'standard';
  armScene.setWorkcellMode(validMode);
  state.obstacleVisible = validMode === 'obstacle';
  $('btnToggleObstacle').classList.toggle('is-active', state.obstacleVisible);
  const sel = $('workcellSelect');
  if (sel) sel.value = validMode;
  if (notify) {
    const meta = WORKCELL_META[validMode];
    logConsole(`[WORKCELL] ${meta.badge} — ${meta.label} 레이아웃으로 자동 전환`, 'ok');
    showToast(`워크셀 전환: ${meta.label}`);
  }
}

function loadPreset(presetId, targetMode) {
  if (targetMode && targetMode !== state.mode) switchMode(targetMode);
  const list = state.mode === 'arm' ? ARM_PRESETS : AMR_PRESETS;
  const preset = list.find((p) => p.id === presetId);
  if (!preset) return;

  if (state.mode === 'arm') {
    state.activeArmPresetId = preset.id;
    state.armCode = preset.code;
    $('luaEditor').value = preset.code;
    if (armScene && preset.workcellMode) {
      applyWorkcellMode(preset.workcellMode, false);
    }
    plc.reset();
    state.extDI = {};
    state.extDO = {};
    state.globalVars = { wk_cnt: 0, home_s: false, step_next: false, part_type: 1 };
    state.registers = { 100: 1, 101: 0, 200: 0 };
    applyRobotJoints(DEFAULT_HOME_JOINTS);
  } else {
    state.activeAmrPresetId = preset.id;
    state.amrCode = preset.code;
    $('luaEditor').value = preset.code;
    amrSim.reset();
    $('chkKeepout').checked = amrSim.keepoutEnabled;
    if (amrScene) amrScene.syncFromSim();
  }

  renderPresetSelect();
  updateEditorGutter();
  const wcMeta = preset.workcellMode && WORKCELL_META[preset.workcellMode];
  logConsole(
    `공정 프리셋 로드: ${preset.title}${wcMeta ? ` [${wcMeta.badge}: ${wcMeta.label}]` : ''}`,
    'ok'
  );
  showToast(`불러옴: ${preset.title}`);
}

// ---------- Mode Switch (Arm <-> AMR) ----------
function switchMode(nextMode) {
  if (luaRunner.status !== 'idle') luaRunner.stop();
  state.mode = nextMode;

  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.mode === nextMode);
  });

  const isArm = nextMode === 'arm';
  $('armLeftPanel').classList.toggle('is-hidden', !isArm);
  $('amrLeftPanel').classList.toggle('is-hidden', isArm);
  $('armViewport').classList.toggle('is-hidden', !isArm);
  $('amrViewport').classList.toggle('is-hidden', isArm);
  $('armHudTools').classList.toggle('is-hidden', !isArm);
  $('armLegend').classList.toggle('is-hidden', !isArm);
  $('amrLegend').classList.toggle('is-hidden', isArm);
  $('armTelemetryBar').classList.toggle('is-hidden', !isArm);

  $('luaEditor').value = isArm ? state.armCode : state.amrCode;
  activeLine = null;
  renderPresetSelect();
  updateEditorGutter();

  if (!isArm) {
    if (!amrScene) {
      try {
        amrScene = new AmrScene3D($('amrViewport'), amrSim);
        amrScene.setTheme(state.theme);
        amrScene.onFloorClick = (x, y) => {
          const ok = amrSim.setGoal(x, y);
          if (ok) {
            logConsole(`Nav2 3D 목표 설정: (${x.toFixed(2)}m, ${y.toFixed(2)}m)`, 'ok');
            showToast(`AMR 자율주행 → (${x.toFixed(1)}m, ${y.toFixed(1)}m)`);
          } else {
            logConsole(`경로 차단됨: 장애물 또는 금지구역 내부 (${x.toFixed(2)}, ${y.toFixed(2)})`, 'warn');
            showToast('장애물/금지구역 내부는 이동할 수 없습니다.');
          }
        };
      } catch (err) {
        logConsole(`[AMR 3D 초기화 오류] ${err.message}`, 'err');
      }
    }
    requestAnimationFrame(() => {
      if (amrScene) {
        amrScene._onResize();
        amrScene.syncFromSim();
      }
    });
    logConsole('3D AMR · Nav2 랩 활성화됨. 3D 바닥을 클릭하거나 왼쪽 목적지 버튼 / ▶ 실행을 눌러보세요.', 'ok');
  } else {
    requestAnimationFrame(() => {
      if (armScene) armScene._onResize();
    });
  }
}

// ---------- Lua Execution Bridge ----------
function buildLuaGlobals() {
  const globals = {
    print: (...args) => logConsole(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
    sleep: (sec) => sleepAbortable(Number(sec || 0) * 1000),
    wait: (sec) => sleepAbortable(Number(sec || 0) * 1000)
  };

  if (state.mode === 'arm') {
    // Inject every Pose Variable into Lua global scope
    for (const [k, v] of Object.entries(state.poses)) {
      globals[k] = { x: v.x, y: v.y, z: v.z, rx: v.rx, ry: v.ry, rz: v.rz };
    }
    // Helper: BRILS official speed (m/s or rad/s <= 2.5) OR legacy 3D percentage (> 2.5)
    const toSimSpeed = (v, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n) || n <= 0) return fallback;
      if (n <= 2.5) return Math.min(100, Math.max(18, Math.round(n * 115)));
      return Math.min(100, Math.max(10, n));
    };

    // Legacy + Official BRILS Motion APIs
    globals.MoveJ = (pose, spd) => executeMoveJ(normalizeBrilsPose(pose), toSimSpeed(spd, 65));
    globals.moveJ = globals.MoveJ;
    globals.movej_pose2 = (pose, v) => executeMoveJ(normalizeBrilsPose(pose), toSimSpeed(v, 65));
    globals.movej2 = (joints, v) => {
      if (!joints || typeof joints !== 'object') throw new Error('movej2에는 6축 관절 배열({j1..j6})이 필요합니다.');
      const arr = Array.isArray(joints)
        ? joints
        : [joints[1] || 0, joints[2] || 0, joints[3] || 0, joints[4] || 0, joints[5] || 0, joints[6] || 0];
      const maxAbs = Math.max(...arr.map((x) => Math.abs(Number(x) || 0)));
      const degArr = maxAbs <= 6.5 ? arr.map((r) => (Number(r) * 180) / Math.PI) : arr.map(Number);
      return executeMoveJ(degArr, toSimSpeed(v, 65));
    };

    globals.MoveL = (pose, spd) => executeMoveL(normalizeBrilsPose(pose), toSimSpeed(spd, 45));
    globals.moveL = globals.MoveL;
    globals.movel = (pose, v) => executeMoveL(normalizeBrilsPose(pose), toSimSpeed(v, 45));
    globals.movec = (viaPose, endPose, v) =>
      executeMoveC(normalizeBrilsPose(viaPose), normalizeBrilsPose(endPose), toSimSpeed(v, 40));
    globals.move_spiral = (centerPose, radiusMm = 48, turns = 2.5, v = 0.25) => {
      const normalized = centerPose && typeof centerPose === 'object' ? normalizeBrilsPose(centerPose) : null;
      const rMm = Number(radiusMm) <= 1 ? Number(radiusMm) * 1000 : Number(radiusMm);
      return executeMoveSpiral(normalized, rMm || 48, Number(turns) || 2.5, toSimSpeed(v, 42));
    };
    globals.tcp_move = (offsetArr, v = 0.15) => {
      const cur = forwardKinematics(state.joints).tcp;
      const target = poseTrans(cur, offsetArr);
      return executeMoveL(target, toSimSpeed(v, 30));
    };

    // Motion & Safety Wrappers (BRILS Official)
    globals.enable_singularity_control = (on) => {
      logConsole(`[SAFETY] 특이점 보호 제어(Singularity Control): ${on ? 'ON' : 'OFF'}`, 'ok');
    };
    globals.set_blend_ahead = (rad) => {
      state.blendRad = Number(rad) || 0;
      logConsole(`[MOTION] 연속 궤적 블렌드 반경(blend) = ${(state.blendRad * 1000).toFixed(1)}mm`, 'info');
    };
    globals.set_global_speed = (pct) => {
      state.globalSpeedPct = Math.max(10, Math.min(100, Number(pct) || 100));
      logConsole(`[MOTION] 글로벌 속도 배율 = ${state.globalSpeedPct}%`, 'info');
    };
    globals.collision_detect = (on, level = 3) => {
      logConsole(`[SAFETY] 충돌 감지(Collision Detect): ${on ? 'ON' : 'OFF'} (감도 Lv.${level})`, 'ok');
    };
    globals.get_collision_state = () => false;
    globals.set_load_data = (massKg, cog) => {
      logConsole(`[PAYLOAD] 툴 페이로드 설정: ${Number(massKg || 0).toFixed(2)}kg (CoG=${JSON.stringify(cog || [0, 0, 0])})`, 'info');
    };

    // Official BRILS Pose & Kinematics Queries
    globals.get_tcp_pose = () => ({ ...forwardKinematics(state.joints).tcp });
    globals.get_actual_joints_position = () => {
      const out = {};
      state.joints.forEach((deg, idx) => { out[idx + 1] = (deg * Math.PI) / 180; });
      return out;
    };
    globals.pose_trans = (a, b, frame) => poseTrans(a, b, frame);

    // Gripper & Legacy 0-based PLC I/O
    globals.set_gripper = (closed) => {
      if (armScene) armScene.setGripper(Boolean(closed));
      syncArmTelemetryUI(forwardKinematics(state.joints));
    };
    globals.get_di = (pin) => plc.getDI(Number(pin));
    globals.set_do = (pin, val) => plc.setDO(Number(pin), Boolean(val));
    globals.wait_di = async (pin, expected, timeoutSec = 5) => {
      const p = Number(pin);
      const exp = Boolean(expected);
      const limitMs = Math.max(100, (Number(timeoutSec) || 5) * 1000 / state.speedMult);
      const start = performance.now();
      while (performance.now() - start < limitMs) {
        if (luaRunner._aborted || !plc.getDI(1)) throw new LuaAbortError();
        if (plc.getDI(p) === exp) return true;
        await new Promise((r) => setTimeout(r, 40));
      }
      return false;
    };

    // Official BRILS 1-based Standard Digital I/O (1..16) + CNC Machine Tending Sequencer
    const isTendingCell = () =>
      armScene && ['tending_single', 'tending_dual', 'tending_double'].includes(armScene.workcellMode);

    // Pre-initialize CNC ready DIs when entering tending mode
    if (isTendingCell()) {
      state.extDI[6] = true;  // OP10 Door Open
      state.extDI[7] = true;  // OP10 Machining Done / Ready
      state.extDI[8] = true;  // OP10 Unclamped
      state.extDI[9] = true;  // IN Buffer Part Present
      state.extDI[10] = true; // OP20 Door Open
      state.extDI[11] = true; // OP20 Ready
      state.extDI[12] = true; // OP20 Unclamped
    }

    globals.get_standard_digital_in = (pin) => {
      const p = Math.round(Number(pin));
      if (p >= 1 && p <= 5) return plc.getDI(p - 1);
      return Boolean(state.extDI[p]);
    };

    globals.set_standard_digital_out = (pin, val) => {
      const p = Math.round(Number(pin));
      const b = Boolean(val);
      state.extDO[p] = b;
      if (p === 1) {
        globals.set_gripper(b);
        logConsole(`[BRILS DO1] 그리퍼 #1 ${b ? '닫기(CLAMP)' : '열기(OPEN)'}`, 'info');
      } else if (isTendingCell() && p >= 2 && p <= 10) {
        // CNC Machine Tending Virtual I/O Sequencer (OP10 & OP20)
        if (p === 2 && b) {
          armScene.setCncDoor(1, true);
          state.extDI[6] = true;
          logConsole('[CNC OP10] DO2 도어 열림(OPEN) 완료 → DI6=ON', 'ok');
        } else if (p === 3 && b) {
          armScene.setCncDoor(1, false);
          state.extDI[6] = false;
          logConsole('[CNC OP10] DO3 도어 닫힘(CLOSE) 완료 → DI6=OFF', 'info');
        } else if (p === 4 && b) {
          armScene.setCncStatus(1, 'machining');
          state.extDI[7] = false;
          logConsole('[CNC OP10] DO4 가공 사이클 시작 (Spindle ON)...', 'warn');
          setTimeout(() => {
            if (armScene) armScene.setCncStatus(1, 'done');
            state.extDI[7] = true;
            logConsole('[CNC OP10] 가공 완료! → DI7(CYCLE_DONE)=ON', 'ok');
          }, Math.max(350, 900 / state.speedMult));
        } else if (p === 5) {
          state.extDI[8] = !b;
          logConsole(`[CNC OP10] DO5 척(Chuck) ${b ? '클램프(CLAMP)' : '언클램프(UNCLAMP)'}`, 'info');
        } else if (p === 6 && b) {
          armScene.setCncDoor(2, true);
          state.extDI[10] = true;
          logConsole('[CNC OP20] DO6 도어 열림(OPEN) 완료 → DI10=ON', 'ok');
        } else if (p === 7 && b) {
          armScene.setCncDoor(2, false);
          state.extDI[10] = false;
          logConsole('[CNC OP20] DO7 도어 닫힘(CLOSE) 완료 → DI10=OFF', 'info');
        } else if (p === 8 && b) {
          armScene.setCncStatus(2, 'machining');
          state.extDI[11] = false;
          logConsole('[CNC OP20] DO8 2차 정삭 가공 시작 (Spindle ON)...', 'warn');
          setTimeout(() => {
            if (armScene) armScene.setCncStatus(2, 'done');
            state.extDI[11] = true;
            logConsole('[CNC OP20] 2차 가공 완료! → DI11(OP20_DONE)=ON', 'ok');
          }, Math.max(350, 900 / state.speedMult));
        } else if (p === 9) {
          state.extDI[12] = !b;
          logConsole(`[CNC OP20] DO9 척(Chuck) ${b ? '클램프(CLAMP)' : '언클램프(UNCLAMP)'}`, 'info');
        } else if (p === 10) {
          globals.set_gripper(b);
          logConsole(`[BRILS DO10] 더블 그리퍼 #2(완제품측) ${b ? '닫기(CLAMP)' : '열기(OPEN)'}`, 'info');
        }
      } else if (p >= 2 && p <= 4) {
        plc.setDO(p - 1, b);
      } else {
        logConsole(`[BRILS DO${p}] = ${b}`, 'info');
      }
    };

    // PROFINET / EtherNet-IP Virtual Registers
    globals.read_reg = (addr) => {
      const k = String(addr);
      const val = k in state.registers ? state.registers[k] : 0;
      logConsole(`[PROFINET READ] Reg[${k}] = ${val}`, 'info');
      return val;
    };
    globals.write_reg = (addr, val) => {
      const k = String(addr);
      state.registers[k] = Number(val);
      logConsole(`[PROFINET WRITE] Reg[${k}] <- ${val}`, 'ok');
      return true;
    };

    // Vision Camera Virtual TCP Socket & BRILS String/List Helpers
    const openSockets = new Map();
    globals.socket_open = (ip, port, name = 'cam') => {
      openSockets.set(String(name), { ip, port, lastCmd: '' });
      logConsole(`[VISION TCP] 연결 성공 -> ${ip}:${port} (${name})`, 'ok');
      return true;
    };
    globals.socket_write = (name, payload) => {
      const s = openSockets.get(String(name));
      if (s) s.lastCmd = String(payload);
      if (armScene) armScene.flashVisionScan();
      logConsole(`[VISION TCP TX] (${name}) "${String(payload).trim()}" -> 카메라 촬영 플래시!`, 'ok');
      return true;
    };
    globals.socket_read_string = async (name) => {
      await sleepAbortable(220);
      const resp = 'OK,12.0,14.0,15.0';
      logConsole(`[VISION TCP RX] (${name}) "${resp}" (dX=+12mm, dY=+14mm, dRz=+15°)`, 'ok');
      return resp;
    };
    globals.socket_close = (name) => {
      openSockets.delete(String(name));
      logConsole(`[VISION TCP] 소켓 종료 (${name})`, 'info');
      return true;
    };
    globals.str_split = (str, sep = ',') => {
      const parts = String(str ?? '').split(String(sep));
      const tbl = {};
      parts.forEach((p, i) => { tbl[i + 1] = p.trim(); });
      return tbl;
    };
    globals.str2num = (s) => Number(s);
    globals.num2str = (n) => String(n);
    globals.list_len = (tbl) => (tbl && typeof tbl === 'object' ? Object.keys(tbl).length : 0);

    // Force Control (6-Axis F/T Sensor Emulator)
    let simFt = { 1: 0.1, 2: -0.1, 3: 0.2, 4: 0.0, 5: 0.0, 6: 0.0 };
    globals.fc_config = (frame, axes, targetF) => {
      logConsole(`[FORCE] F/T 제어 설정: axes=${JSON.stringify(axes || [0,0,1,0,0,0])}, target=${JSON.stringify(targetF || [0,0,15,0,0,0])}`, 'info');
      return true;
    };
    globals.fc_start = () => {
      if (armScene) armScene.setForceActive(true);
      logConsole('[FORCE] 힘 제어(Force Control) 루프 활성화 (F/T 센서 링 점등)', 'ok');
      return true;
    };
    globals.fc_wait_ft = async (axis = 3, targetForce = 15, timeoutSec = 5) => {
      const targetN = Math.abs(Number(targetForce) || 15);
      const cur = forwardKinematics(state.joints).tcp;
      const contactZ = Math.max(82, cur.z - 42);
      logConsole(`[FORCE] Z축 접촉 탐색 하강 시작 (목표 반력 ${targetN.toFixed(1)}N)...`, 'info');
      await executeMoveL({ ...cur, z: contactZ }, 22);
      simFt = { 1: 0.2, 2: -0.1, 3: Number((targetN + 0.3).toFixed(1)), 4: 0.01, 5: -0.02, 6: 0.0 };
      logConsole(`[FORCE] ★ 접촉 감지! Fz = ${simFt[3]} N (>= ${targetN.toFixed(1)} N) — 정압 누름 유지`, 'ok');
      return true;
    };
    globals.fc_get_ft = () => ({ ...simFt });
    globals.fc_stop = () => {
      if (armScene) armScene.setForceActive(false);
      simFt = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      logConsole('[FORCE] 힘 제어 종료 (위치 제어 모드 복귀)', 'info');
      return true;
    };
    globals.fc_guard_act = (on) => {
      logConsole(`[FORCE] 접촉 가드 액션: ${on ? 'ARMED' : 'OFF'}`, 'info');
      return true;
    };

    // Modbus TCP & Wrist RS-485 Electric Gripper Emulator
    const modbusRegs = { 256: 1, 258: 800, 512: 1 };
    globals.modbus_write = (slaveOrReg, regOrVal, maybeVal) => {
      const reg = maybeVal === undefined ? slaveOrReg : regOrVal;
      const val = maybeVal === undefined ? regOrVal : maybeVal;
      modbusRegs[reg] = Number(val);
      if (Number(reg) === 258 || Number(reg) === 1000) {
        const closed = Number(val) < 400;
        globals.set_gripper(closed);
        logConsole(`[MODBUS TX] Reg[${reg}] <- ${val} (전동 그리퍼 ${closed ? '파지 닫힘' : '개방 열림'})`, 'ok');
      } else {
        logConsole(`[MODBUS TX] Reg[${reg}] <- ${val}`, 'info');
      }
      return true;
    };
    globals.modbus_read = (slaveOrReg, maybeReg) => {
      const reg = maybeReg === undefined ? slaveOrReg : maybeReg;
      const val = modbusRegs[reg] ?? 1;
      logConsole(`[MODBUS RX] Reg[${reg}] = ${val}`, 'info');
      return val;
    };
    globals.int16_to_byte_list = (val) => {
      const n = Number(val) & 0xffff;
      return { 1: (n >> 8) & 0xff, 2: n & 0xff };
    };
    globals.tool_write_raw_data_485 = (bytes) => {
      const arr = Array.isArray(bytes)
        ? bytes
        : Object.keys(bytes || {}).sort((a, b) => Number(a) - Number(b)).map((k) => Number(bytes[k]));
      const hex = arr.map((b) => (b & 0xff).toString(16).padStart(2, '0').toUpperCase()).join(' ');
      if (arr.length >= 6) {
        const posVal = (arr[4] << 8) | arr[5];
        globals.set_gripper(posVal < 400);
      }
      logConsole(`[RS-485 HEX TX] [${hex}]`, 'ok');
      return true;
    };

    // Official BRILS Global Variables (values.json emulation) & Utilities
    globals.get_value = (key) => {
      const k = String(key);
      return k in state.globalVars ? state.globalVars[k] : 0;
    };
    globals.set_value = (key, val) => {
      const k = String(key);
      state.globalVars[k] = val;
      logConsole(`[GLOBAL] ${k} = ${typeof val === 'object' ? JSON.stringify(val) : String(val)}`, 'info');
    };
    globals.message = (txt) => logConsole(`[MSG] ${String(txt)}`, 'ok');
    globals.log = (tag, val) => logConsole(`[LOG] ${String(tag)}: ${val ?? ''}`, 'info');
    globals.deg2rad = (d) => (Number(d) * Math.PI) / 180;
    globals.rad2deg = (r) => (Number(r) * 180) / Math.PI;
    let simTimerStart = performance.now();
    globals.timer_start = () => { simTimerStart = performance.now(); return 1; };
    globals.timer_end = () => Number(((performance.now() - simTimerStart) / 1000).toFixed(3));
    globals.abort = () => { throw new LuaAbortError('abort() 호출로 스크립트 종료'); };
    globals.quit = () => { throw new LuaAbortError('quit() 호출로 프로그램 정상 종료'); };
  } else {
    globals.amr_move_to = async (x, y, yaw = null) => {
      const ok = amrSim.setGoal(Number(x), Number(y), yaw !== null ? Number(yaw) : null);
      if (!ok) {
        logConsole(`[WARN] AMR 경로 생성 실패: (${x}, ${y})`, 'warn');
        return false;
      }
      while (amrSim.path.length > 0) {
        if (luaRunner._aborted) throw new LuaAbortError();
        await new Promise((r) => setTimeout(r, 35));
      }
      return true;
    };
    globals.amr_dock = () => globals.amr_move_to(AMR_WAYPOINTS.DOCK.x, AMR_WAYPOINTS.DOCK.y, AMR_WAYPOINTS.DOCK.yaw);
    globals.amr_set_keepout = (enabled) => {
      amrSim.keepoutEnabled = Boolean(enabled);
      $('chkKeepout').checked = amrSim.keepoutEnabled;
      if (amrScene) amrScene.syncFromSim();
    };
    globals.amr_battery = () => Math.round(amrSim.battery);
  }

  return globals;
}

async function startLua(startPaused = false) {
  if (state.mode === 'arm' && !plc.getDI(1)) {
    showToast('비상정지(DI_1 OFF) 상태입니다. PLC 탭에서 DI_1을 먼저 ON으로 복구하세요.');
    return;
  }
  if (luaRunner.status === 'paused' && !startPaused) {
    luaRunner.resume();
    setStatusPill('RUNNING', 'running');
    return;
  }
  if (luaRunner.status !== 'idle') {
    luaRunner.stop();
    await new Promise((r) => setTimeout(r, 60));
  }

  const code = $('luaEditor').value;
  setStatusPill(startPaused ? 'STEP PAUSED' : 'RUNNING', startPaused ? 'paused' : 'running');
  logConsole(startPaused ? '--- 한 줄 실행(Step) 모드 시작 ---' : '--- Lua 스크립트 실행 시작 ---', 'ok');

  try {
    await luaRunner.run(code, buildLuaGlobals(), {
      startPaused,
      onLine: (line) => {
        activeLine = line;
        updateActiveLineHighlight();
      },
      onStateChange: (st) => {
        if (st === 'paused') setStatusPill('PAUSED (STEP)', 'paused');
      }
    });
    logConsole('--- 실행 정상 완료 ---', 'ok');
    setStatusPill('IDLE · POWER ON', 'idle');
  } catch (err) {
    if (err instanceof LuaAbortError) {
      logConsole(`■ 실행 중단됨: ${err.message}`, 'warn');
      if (plc.getDI(1)) setStatusPill('IDLE · POWER ON', 'idle');
    } else {
      logConsole(`[Lua 오류] ${err.message}`, 'err');
      setStatusPill('SCRIPT ERROR', 'alarm');
    }
  } finally {
    activeLine = null;
    updateActiveLineHighlight();
    if (armScene) applyRobotJoints(state.joints);
  }
}

// ---------- AMR 60fps Loop ----------
let lastAmrTick = performance.now();
function amrLoop(now) {
  const dt = Math.min(0.05, (now - lastAmrTick) / 1000);
  lastAmrTick = now;

  if (state.mode === 'amr') {
    if (state.manualDrive.v !== 0 || state.manualDrive.w !== 0) {
      amrSim.manualDrive(state.manualDrive.v, state.manualDrive.w, dt);
    } else {
      amrSim.step(dt, state.speedMult);
    }
    if (amrScene) amrScene.syncFromSim();

    $('amrStatX').textContent = amrSim.x.toFixed(2);
    $('amrStatY').textContent = amrSim.y.toFixed(2);
    $('amrStatYaw').textContent = `${amrSim.yaw.toFixed(1)}°`;
    $('amrStatState').textContent = amrSim.status;
    $('amrBatteryBadge').textContent = `BAT ${Math.round(amrSim.battery)}%`;
  }
  requestAnimationFrame(amrLoop);
}

// ---------- Event Listeners ----------
function wireEvents() {
  // Mode switcher
  document.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('.mode-btn');
    if (modeBtn) { switchMode(modeBtn.dataset.mode); return; }

    // Left sub-tabs
    const ltab = e.target.closest('.sub-tab');
    if (ltab) {
      document.querySelectorAll('.sub-tab').forEach((b) => b.classList.toggle('is-active', b === ltab));
      document.querySelectorAll('.ltab-body').forEach((p) => p.classList.toggle('is-active', p.id === `ltab-${ltab.dataset.ltab}`));
      return;
    }

    // Speed multiplier
    const spdBtn = e.target.closest('.speed-btn');
    if (spdBtn) {
      state.speedMult = Number(spdBtn.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('is-active', b === spdBtn));
      showToast(`시뮬레이션 속도: ${state.speedMult}x`);
      return;
    }

    // Camera presets
    const camBtn = e.target.closest('[data-cam]');
    if (camBtn) {
      if (state.mode === 'arm' && armScene) armScene.setCameraPreset(camBtn.dataset.cam);
      if (state.mode === 'amr' && amrScene) amrScene.setCameraPreset(camBtn.dataset.cam);
      return;
    }

    // Joint & Cart step selectors
    const jstepBtn = e.target.closest('[data-jstep]');
    if (jstepBtn) {
      state.jointStep = Number(jstepBtn.dataset.jstep);
      document.querySelectorAll('[data-jstep]').forEach((b) => b.classList.toggle('is-active', b === jstepBtn));
      return;
    }
    const cstepBtn = e.target.closest('[data-cstep]');
    if (cstepBtn) {
      state.cartStep = Number(cstepBtn.dataset.cstep);
      document.querySelectorAll('[data-cstep]').forEach((b) => b.classList.toggle('is-active', b === cstepBtn));
      return;
    }

    // Joint +/- step jog
    const jdec = e.target.closest('[data-jdec]');
    if (jdec) {
      const i = Number(jdec.dataset.jdec);
      const next = [...state.joints];
      next[i] -= state.jointStep;
      applyRobotJoints(next);
      return;
    }
    const jinc = e.target.closest('[data-jinc]');
    if (jinc) {
      const i = Number(jinc.dataset.jinc);
      const next = [...state.joints];
      next[i] += state.jointStep;
      applyRobotJoints(next);
      return;
    }

    // Cartesian +/- step jog via IK
    const cdec = e.target.closest('[data-cdec]');
    const cinc = e.target.closest('[data-cinc]');
    if (cdec || cinc) {
      const key = (cdec || cinc).dataset.cdec || (cdec || cinc).dataset.cinc;
      const sign = cdec ? -1 : 1;
      const delta = key.startsWith('r') ? (state.jointStep * sign) : (state.cartStep * sign);
      const cur = forwardKinematics(state.joints).tcp;
      const target = { ...cur, [key]: cur[key] + delta };
      const ik = inverseKinematics(target, state.joints);
      applyRobotJoints(ik.joints);
      if (!ik.ok) showToast('작업 반경 한계에 도달했습니다.');
      return;
    }

    // Pose Variable Actions
    const moveP = e.target.closest('[data-pose-move]');
    if (moveP) {
      const p = state.poses[moveP.dataset.poseMove];
      if (p) {
        const ik = inverseKinematics(p, state.joints);
        applyRobotJoints(ik.joints);
        showToast(`${moveP.dataset.poseMove} 위치로 이동`);
      }
      return;
    }
    const updP = e.target.closest('[data-pose-update]');
    if (updP) {
      const name = updP.dataset.poseUpdate;
      const tcp = forwardKinematics(state.joints).tcp;
      state.poses[name] = { ...state.poses[name], ...tcp };
      renderPoseList();
      showToast(`${name}을(를) 현재 TCP 좌표로 갱신했습니다.`);
      return;
    }
    const insJ = e.target.closest('[data-pose-ins-j]');
    if (insJ) { insertIntoEditor(`MoveJ(${insJ.dataset.poseInsJ}, 70)`); return; }
    const insL = e.target.closest('[data-pose-ins-l]');
    if (insL) { insertIntoEditor(`MoveL(${insL.dataset.poseInsL}, 45)`); return; }
    const delP = e.target.closest('[data-pose-del]');
    if (delP) {
      delete state.poses[delP.dataset.poseDel];
      renderPoseList();
      return;
    }

    // PLC DI toggle
    const diRow = e.target.closest('[data-toggle-di]');
    if (diRow) {
      plc.toggleDI(Number(diRow.dataset.toggleDi));
      return;
    }

    // API quick chip insert
    const apiChip = e.target.closest('[data-api-ins]');
    if (apiChip) { insertIntoEditor(apiChip.dataset.apiIns); return; }

    // AMR quick waypoints
    const wpBtn = e.target.closest('[data-amr-wp]');
    if (wpBtn) {
      const wp = AMR_WAYPOINTS[wpBtn.dataset.amrWp];
      if (wp) {
        const ok = amrSim.setGoal(wp.x, wp.y, wp.yaw);
        logConsole(ok ? `AMR 목적지: ${wp.label} (${wp.x}, ${wp.y})` : `경로 차단됨: ${wp.label}`, ok ? 'ok' : 'warn');
        showToast(ok ? `AMR → ${wp.label} 자율주행 시작` : `경로 차단됨: ${wp.label}`);
      }
      return;
    }

    // Guide Modal copy / load
    const gCopy = e.target.closest('[data-guide-copy]');
    if (gCopy) {
      const found = [...ARM_PRESETS, ...AMR_PRESETS].find((p) => p.id === gCopy.dataset.guideCopy);
      if (found) copyText(found.code, `${found.title} Lua 코드를 복사했습니다.`);
      return;
    }
    const gLoad = e.target.closest('[data-guide-load]');
    if (gLoad) {
      loadPreset(gLoad.dataset.guideLoad, gLoad.dataset.guideMode);
      $('guideModal').classList.add('is-hidden');
      return;
    }

    // Individual buttons
    if (e.target.closest('#btnGripOpen')) { armScene.setGripper(false); syncArmTelemetryUI(forwardKinematics(state.joints)); return; }
    if (e.target.closest('#btnGripClose')) { armScene.setGripper(true); syncArmTelemetryUI(forwardKinematics(state.joints)); return; }
    if (e.target.closest('#btnGoHome')) { applyRobotJoints(DEFAULT_HOME_JOINTS); showToast('HOME 자세 복귀'); return; }
    if (e.target.closest('#btnQuickSavePose')) {
      const idx = Object.keys(state.poses).length + 1;
      const name = `P_USER_${idx}`;
      const tcp = forwardKinematics(state.joints).tcp;
      state.poses[name] = { ...tcp, desc: '사용자 티칭 포즈' };
      renderPoseList();
      showToast(`현재 자세를 ${name} 변수로 저장했습니다!`);
      return;
    }
    if (e.target.closest('#btnAddPose')) {
      const raw = $('newPoseName').value.trim().replace(/[^A-Za-z0-9_]/g, '_');
      if (!raw) { showToast('영문/숫자 변수명을 입력해 주세요 (예: P_TEST)'); return; }
      const tcp = forwardKinematics(state.joints).tcp;
      state.poses[raw] = { ...tcp, desc: '사용자 지정 포즈' };
      $('newPoseName').value = '';
      renderPoseList();
      showToast(`포즈 변수 ${raw} 저장 완료!`);
      return;
    }
    if (e.target.closest('#btnClearTrails')) { armScene.clearTrails(); showToast('3D 궤적선 초기화'); return; }
    if (e.target.closest('#btnResetCell')) { armScene.resetWorkcell(); plc.reset(); showToast('워크셀 작업물 & I/O 리셋'); return; }
    if (e.target.closest('#btnToggleObstacle')) {
      state.obstacleVisible = !state.obstacleVisible;
      armScene.setObstacleVisible(state.obstacleVisible);
      $('btnToggleObstacle').classList.toggle('is-active', state.obstacleVisible);
      return;
    }
    if (e.target.closest('#btnPlcReset')) { plc.reset(); showToast('가상 PLC I/O 초기화'); return; }
    if (e.target.closest('#btnAmrReset')) { amrSim.reset(); $('chkKeepout').checked = false; if (amrScene) amrScene.syncFromSim(); showToast('AMR 리셋 완료'); return; }
    if (e.target.closest('#btnRunLua')) { startLua(false); return; }
    if (e.target.closest('#btnPauseLua')) {
      if (luaRunner.status === 'running') { luaRunner.pause(); setStatusPill('PAUSED', 'paused'); }
      else if (luaRunner.status === 'paused') { luaRunner.resume(); setStatusPill('RUNNING', 'running'); }
      return;
    }
    if (e.target.closest('#btnStepLua')) {
      if (luaRunner.status === 'idle') startLua(true);
      else if (luaRunner.status === 'paused') luaRunner.stepOnce();
      return;
    }
    if (e.target.closest('#btnStopLua')) { luaRunner.stop(); return; }
    if (e.target.closest('#btnEmgStop')) {
      luaRunner.stop();
      amrSim.path = [];
      amrSim.status = 'EMG_STOP';
      state.manualDrive = { v: 0, w: 0 };
      if (state.mode === 'arm') {
        plc.setDI(1, false);
        plc.setDO(3, false);
      }
      logConsole('🚨 EMG 비상정지 발동! 모든 모션 및 주행 즉시 차단.', 'err');
      return;
    }
    if (e.target.closest('#btnToggleTheme')) {
      applyTheme(state.theme === 'light' ? 'dark' : 'light');
      showToast(state.theme === 'light' ? '☀️ 라이트 모드로 전환했습니다.' : '🌙 다크 모드로 전환했습니다.');
      return;
    }
    if (e.target.closest('#btnClearLua')) {
      const template = state.mode === 'arm'
        ? '-- 나만의 브릴스 Lua 공정 스크립트\nprint("새 공정 시작")\nMoveJ(P_HOME, 70)\n'
        : '-- 나만의 AMR 자율주행 스크립트\nprint("새 주행 시작")\namr_move_to(-2.2, 0.35, 90)\n';
      $('luaEditor').value = template;
      if (state.mode === 'arm') state.armCode = template;
      else state.amrCode = template;
      updateEditorGutter();
      $('luaEditor').focus();
      showToast('에디터를 비웠습니다. 원하는 Lua 코드를 자유롭게 작성하고 ▶ 실행하세요!');
      return;
    }
    if (e.target.closest('#btnCopyLua')) { copyText($('luaEditor').value, '현재 Lua 스크립트를 복사했습니다.'); return; }
    if (e.target.closest('#btnClearConsole')) { $('consoleLog').innerHTML = ''; return; }
    if (e.target.closest('#btnOpenGuides')) { renderGuidesModal(); return; }
    if (e.target.closest('#btnShowCurrentGuide')) {
      renderGuidesModal(state.mode === 'arm' ? state.activeArmPresetId : state.activeAmrPresetId);
      return;
    }
    if (e.target.closest('#btnCloseGuides') || e.target === $('guideModal')) {
      $('guideModal').classList.add('is-hidden');
    }
  });

  // Sliders live drag
  document.addEventListener('input', (e) => {
    if (e.target.dataset.jslider !== undefined) {
      const i = Number(e.target.dataset.jslider);
      const next = [...state.joints];
      next[i] = Number(e.target.value);
      applyRobotJoints(next);
    } else if (e.target.dataset.cslider !== undefined) {
      const key = e.target.dataset.cslider;
      const cur = forwardKinematics(state.joints).tcp;
      const target = { ...cur, [key]: Number(e.target.value) };
      const ik = inverseKinematics(target, state.joints);
      applyRobotJoints(ik.joints);
    } else if (e.target.id === 'luaEditor') {
      if (state.mode === 'arm') state.armCode = e.target.value;
      else state.amrCode = e.target.value;
      updateEditorGutter();
    }
  });

  $('luaEditor').addEventListener('scroll', () => {
    $('editorGutter').scrollTop = $('luaEditor').scrollTop;
    updateActiveLineHighlight();
  });

  $('presetSelect').addEventListener('change', (e) => {
    loadPreset(e.target.value, state.mode);
  });

  const wcSel = $('workcellSelect');
  if (wcSel) {
    wcSel.addEventListener('change', (e) => {
      applyWorkcellMode(e.target.value, true);
    });
  }

  $('chkAutoAck').addEventListener('change', (e) => {
    plc.setAutoHandshake(e.target.checked);
  });

  $('chkKeepout').addEventListener('change', (e) => {
    amrSim.keepoutEnabled = e.target.checked;
    if (amrScene) amrScene.syncFromSim();
    logConsole(`Keepout 금지구역: ${amrSim.keepoutEnabled ? '활성화' : '해제'}`, 'info');
  });

  // AMR D-Pad: supports BOTH crisp single-tap impulse AND press-and-hold continuous drive
  const setDrive = (dir) => {
    if (dir === 'fwd') state.manualDrive = { v: 1.8, w: 0 };
    else if (dir === 'back') state.manualDrive = { v: -1.4, w: 0 };
    else if (dir === 'left') state.manualDrive = { v: 0, w: 120 };
    else if (dir === 'right') state.manualDrive = { v: 0, w: -120 };
    else {
      amrSim.path = [];
      amrSim.status = 'IDLE';
      state.manualDrive = { v: 0, w: 0 };
    }
  };

  document.querySelectorAll('[data-drive]').forEach((btn) => {
    btn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const dir = btn.dataset.drive;
      if (dir === 'stop') {
        setDrive('stop');
        return;
      }
      // Immediate visible tap step so clicking once clearly moves/turns the AMR
      if (dir === 'fwd') amrSim.manualDrive(1.8, 0, 0.22);
      else if (dir === 'back') amrSim.manualDrive(-1.4, 0, 0.22);
      else if (dir === 'left') amrSim.manualDrive(0, 120, 0.22);
      else if (dir === 'right') amrSim.manualDrive(0, -120, 0.22);
      if (amrScene) amrScene.syncFromSim();
      setDrive(dir);
    });
    btn.addEventListener('pointerup', () => { state.manualDrive = { v: 0, w: 0 }; });
    btn.addEventListener('pointerleave', () => { state.manualDrive = { v: 0, w: 0 }; });
    btn.addEventListener('pointercancel', () => { state.manualDrive = { v: 0, w: 0 }; });
  });

  // WASD keyboard control in AMR mode (when not typing in editor/input)
  window.addEventListener('keydown', (e) => {
    if (state.mode !== 'amr') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'w') setDrive('fwd');
    else if (k === 's') setDrive('back');
    else if (k === 'a') setDrive('left');
    else if (k === 'd') setDrive('right');
  });
  window.addEventListener('keyup', (e) => {
    if (['w', 'a', 's', 'd'].includes(e.key.toLowerCase())) setDrive('stop');
  });
}

// ---------- Workbench -> 3D Lab 1-Click Import Receiver ----------
function applyWorkbenchImportFromHash() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#preset=')) {
    const presetId = decodeURIComponent(hash.slice('#preset='.length));
    const found = ARM_PRESETS.find((p) => p.id === presetId);
    if (found) {
      loadPreset(found.id, 'arm');
      history.replaceState(null, '', window.location.pathname);
      return true;
    }
  }
  if (!hash.startsWith('#import=')) return false;
  try {
    const b64 = decodeURIComponent(hash.slice('#import='.length));
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const lua = new TextDecoder('utf-8').decode(bytes);
    if (!lua.trim()) return false;

    if (state.mode !== 'arm') {
      const armBtn = document.querySelector('.mode-btn[data-mode="arm"]');
      if (armBtn) armBtn.click();
    }
    state.armCode = lua;
    const editor = $('luaEditor');
    if (editor) {
      editor.value = lua;
      updateEditorGutter();
      editor.scrollTop = 0;
    }
    // Auto-select matching 3D factory workcell layout for imported Workbench code
    if (armScene) {
      let inferred = 'standard';
      if (/P_CNC2|OP20/i.test(lua)) inferred = 'tending_dual';
      else if (/double_grip|DO10|더블\s*그리퍼/i.test(lua)) inferred = 'tending_double';
      else if (/P_CNC1|OP10|머신텐딩|Unchuck/i.test(lua)) inferred = 'tending_single';
      else if (/movec|move_spiral|fc_start|fc_config|modbus_write|tool_write_raw_data_485/i.test(lua)) inferred = 'sealing';
      else if (/socket_open|VISION/i.test(lua)) inferred = 'vision';
      else if (/read_reg|P_BIN_A|PROFINET/i.test(lua)) inferred = 'sorting';
      else if (/P_MID|enable_singularity_control|장애물/i.test(lua)) inferred = 'obstacle';
      else if (/P_CONV|컨베이어/i.test(lua)) inferred = 'conveyor';
      else if (/P_PALLET_0|wk_cnt|uf1/i.test(lua)) inferred = 'pallet';
      applyWorkcellMode(inferred, true);
    }
    logConsole('[BRILS Bridge] 워크벤치에서 자동 변환된 Lua 코드를 불러왔습니다. ▶ 실행 버튼으로 확인하세요!', 'ok');
    showToast('BRILS 워크벤치 Lua 코드 자동 로드 완료! ▶ 실행해 보세요.');
    history.replaceState(null, '', window.location.pathname);
    return true;
  } catch (err) {
    logConsole(`[BRILS Bridge] Import 파싱 실패: ${err.message}`, 'warn');
    return false;
  }
}

// ---------- Boot ----------
function init() {
  buildJogUI();
  renderPoseList();
  plc.onChange(() => renderPlcUI());
  renderPlcUI();

  armScene = new ArmScene3D($('armViewport'));
  applyTheme(state.theme);
  armScene.onSensorChange = (detected) => {
    plc.setDI(4, detected);
    if (detected) logConsole('[SENSOR] 컨베이어 포토센서(DI_4) 제품 감지!', 'ok');
  };

  applyRobotJoints(DEFAULT_HOME_JOINTS);
  $('luaEditor').value = state.armCode;
  renderPresetSelect();
  updateEditorGutter();
  wireEvents();

  // If embedded inside portfolio FullscreenLabModal, switch cleanly via parent message
  const wbBtn = $('btnOpenWorkbench');
  if (wbBtn && window.parent && window.parent !== window) {
    wbBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.parent.postMessage({ type: 'BRILS_SWITCH_LAB', labId: 'brils-workbench' }, window.location.origin);
    });
  }

  logConsole('BRILS 3D Robotics & AMR Lua Lab 준비 완료.', 'ok');
  const imported = applyWorkbenchImportFromHash();
  if (!imported) {
    logConsole('▶ 실행 버튼으로 바로 시뮬레이션을 돌리거나, 왼쪽 슬라이더로 자유 조그 후 포즈 변수를 저장해 보세요.');
  }
  window.addEventListener('hashchange', applyWorkbenchImportFromHash);
  requestAnimationFrame(amrLoop);
}

init();
