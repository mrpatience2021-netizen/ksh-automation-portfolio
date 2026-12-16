// Tab 1: 상황별 플로우 빌더 (Unified Scenario-First Block Flow Builder)
// Replaces scattered 5-Step Builder + 22 Recipes + Separate Linter with ONE coherent BR_Studio workflow:
//   Left: Situation (Simple P&P | Pallet/Depallet Matrix | TCP Socket | Field Presets) + Gripper Tool + Core Params
//   Right: Real BR_Studio-style Block Flow Tree <-> Selected Block Config & Lua + Live Linter + Pre-Setup Checklist

import { APIS } from '../data/apis-204.js';
import { getBlockMeta } from '../data/block-catalog.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';
import { parseSetupGuide } from '../engine/setup-parser.js';
import {
  TIER_META,
  SCENARIO_MODES,
  TOOL_OPTIONS,
  getFieldPresets,
  buildScenarioProject
} from '../engine/scenario-engine.js';
import { escapeHtml, highlightLua, copyText, exportProjectBundle, launchIn3DLab, showToast, tagCss, tagShort } from './utils.js';

function getBlockDetailSummary(task) {
  const p = task.params || {};
  if (task.tag === 'If' || task.tag === 'Elsif' || task.tag === 'While') {
    return { kind: '조건식 (Condition)', text: p.expr || p.val || '' };
  }
  if (task.tag === 'Label' || task.tag === 'Goto') {
    return { kind: task.tag === 'Label' ? '이정표 이름 (Label)' : '점프 대상 (Goto)', text: p.name || 'main' };
  }
  if (task.tag === 'SetLoad') {
    return { kind: '페이로드 설정', text: `질량(mass) = ${p.mass || '1.2'} kg · 무게중심(CoG) = ${p.cog || '{0, 0, 0.05}'}` };
  }
  if (task.tag === 'CollisionDetect') {
    return { kind: '충돌 민감도', text: `충돌 레벨 = L${p.level || '3'} (현장 시운전 L3 권장)` };
  }
  if (task.tag === 'Subprogram') {
    return { kind: '호출할 서브프로그램', text: p.name || 'Sub_Program.jspf' };
  }
  if (task.tag === 'Else') {
    return { kind: '예외/대기 분기', text: '조건식 없음 — 위 If 조건이 거짓일 때 하위 블록 실행' };
  }
  return { kind: '블록 설정', text: p.comment || task.tag };
}

function renderFlowTreeHtml(tasks, selectedId, depth = 0) {
  return (tasks || []).map(task => {
    const meta = getBlockMeta(task.tag);
    const isSel = task.id === selectedId;
    const isStart = task.tag === 'Start';
    const labelText = task.tag === 'Label' || task.tag === 'Goto'
      ? `${task.tag} ${task.params?.name || 'main'}`
      : (task.params?.comment || task.tag);
    const childrenHtml = Array.isArray(task.tasks) && task.tasks.length > 0
      ? `<div class="sf-tree-children">${renderFlowTreeHtml(task.tasks, selectedId, depth + 1)}</div>`
      : '';
    return `
      <div class="sf-tree-node">
        <button class="sf-tree-row ${isSel ? 'active' : ''} ${isStart ? 'is-start' : ''}" data-sfblock="${task.id}" style="padding-left:${10 + depth * 16}px;">
          <span class="tag-badge ${tagCss(task.tag)}">${tagShort(task.tag)}</span>
          <span class="sf-tree-text">${escapeHtml(labelText)}</span>
          ${!isStart ? `<span class="sf-tree-pal">${escapeHtml(meta.uiPath.split('→')[0].trim())}</span>` : ''}
        </button>
        ${childrenHtml}
      </div>
    `;
  }).join('');
}

export function renderScenarioBuilderView(rootEl, state, actions) {
  const cfg = state.scenario;
  const tier = state.globalTier || 'simple';
  const tierInfo = TIER_META[tier] || TIER_META.simple;
  const toolInfo = TOOL_OPTIONS.find(t => t.id === cfg.tool) || TOOL_OPTIONS[0];

  // Build project live from current scenario + global tier
  const builtRaw = buildScenarioProject(cfg, tier, state.recipeParams);
  const builtProject = {
    ...builtRaw,
    tasks: (builtRaw.tasks || []).map(BRILS_ENGINE.cloneTaskWithIds)
  };
  state.scenarioProject = builtProject;

  const flat = BRILS_ENGINE.flattenTasks(builtProject.tasks);
  const selectable = flat.filter(x => x.task.tag !== 'Start');
  if (!state.scenarioBlockId || !selectable.some(x => x.task.id === state.scenarioBlockId)) {
    const firstScript = selectable.find(x => x.task.tag === 'Script') || selectable[0];
    state.scenarioBlockId = firstScript ? firstScript.task.id : null;
  }
  const activeEntry = selectable.find(x => x.task.id === state.scenarioBlockId) || selectable[0];
  const activeTask = activeEntry ? activeEntry.task : null;
  const activeMeta = activeTask ? getBlockMeta(activeTask.tag) : null;

  const lintIssues = BRILS_ENGINE.lintProject(builtProject, APIS);
  const errCount = lintIssues.filter(x => x.severity === 'error').length;
  const warnCount = lintIssues.filter(x => x.severity === 'warn').length;
  const guide = parseSetupGuide(builtProject);
  const presets = getFieldPresets();
  const activePreset = builtProject.recipeMeta || null;

  const combinedAllScripts = selectable
    .map((entry, idx) => {
      const t = entry.task;
      if (t.tag === 'Script') return `-- [블록 ${idx + 1}: Script] ${t.params?.comment || ''}\n${t.params?.val || ''}`;
      if (t.tag === 'If' || t.tag === 'Elsif' || t.tag === 'While') return `-- [블록 ${idx + 1}: ${t.tag}] 조건: ${t.params?.expr || t.params?.val || ''}`;
      if (t.tag === 'Label' || t.tag === 'Goto') return `-- [블록 ${idx + 1}: ${t.tag} ${t.params?.name || ''}]`;
      return `-- [블록 ${idx + 1}: ${t.tag}] ${t.params?.comment || ''}`;
    })
    .join('\n\n');

  rootEl.innerHTML = `
    <div class="sf-layout">
      <!-- LEFT COLUMN: Scenario Configurator -->
      <aside class="sf-config-col">
        <!-- 1. Mode Selection -->
        <div class="sf-card">
          <div class="sf-card-title">
            <span class="sf-step-dot">1</span>
            <strong>작업 상황 선택</strong>
          </div>
          <div class="sf-mode-grid">
            ${SCENARIO_MODES.map(m => `
              <button class="sf-mode-btn ${cfg.mode === m.id ? 'active' : ''}" data-sfmode="${m.id}">
                <span class="sf-mode-badge">${m.badge}</span>
                <strong>${escapeHtml(m.title)}</strong>
                <span>${escapeHtml(m.sub)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 2. Situation-Specific Detail -->
        <div class="sf-card">
          <div class="sf-card-title">
            <span class="sf-step-dot">2</span>
            <strong>${cfg.mode === 'simple_pnp' ? 'Pick & Place 방식 설정' : cfg.mode === 'pallet_matrix' ? 'Pick(출발) × Place(도착) 조합' : cfg.mode === 'socket_flow' ? 'TCP/IP 소켓 연결 설정' : '현장 실증 프리셋 선택'}</strong>
          </div>

          ${cfg.mode === 'simple_pnp' ? `
            <div class="sf-seg-row">
              <button class="sf-seg-btn ${!cfg.pnpUsePoseTrans ? 'active' : ''}" data-pnppt="0">직접 티칭 5점 (단순 정위치)</button>
              <button class="sf-seg-btn ${cfg.pnpUsePoseTrans ? 'active' : ''}" data-pnppt="1">pose_trans 자동 어프로치</button>
            </div>
            <p class="sf-mini-hint">
              ${!cfg.pnpUsePoseTrans
                ? '컨베이어 정위치 도착 → 티칭 5점(home, target_apr, target, place_apr, place)만으로 직관 실행'
                : '기준점 2개(target, place)만 티칭하고 Z 오프셋(-0.05m = 위 5cm)을 자동 계산'}
            </p>
            <div class="sf-param-grid">
              <label class="sf-field"><span>이동 속도 (m/s)</span><input type="number" step="0.05" min="0.05" max="1.0" data-sffield="pnpSpeed" value="${cfg.pnpSpeed}" /></label>
              <label class="sf-field"><span>그리퍼 대기 (ms)</span><input type="number" step="100" min="100" max="4000" data-sffield="pnpDwellMs" value="${cfg.pnpDwellMs}" /></label>
              <label class="sf-field"><span>안전 상승 Z (mm)</span><input type="number" step="10" min="20" max="200" data-sffield="pnpSafeZMm" value="${cfg.pnpSafeZMm}" /></label>
            </div>
          ` : cfg.mode === 'pallet_matrix' ? `
            <div class="sf-matrix-box">
              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">출발 (Pick 위치)</span>
                <div class="sf-seg-row">
                  <button class="sf-seg-btn ${cfg.pickType === 'fixed' ? 'active' : ''}" data-picktype="fixed">고정 위치 시작</button>
                  <button class="sf-seg-btn ${cfg.pickType === 'depallet' ? 'active' : ''}" data-picktype="depallet">디팔레타이징 (격자·단)</button>
                </div>
                ${cfg.pickType === 'depallet' ? `
                  <div class="sf-param-grid is-3">
                    <label class="sf-field"><span>행(Row)</span><input type="number" min="1" max="10" data-sffield="pickRows" value="${cfg.pickRows}" /></label>
                    <label class="sf-field"><span>열(Col)</span><input type="number" min="1" max="10" data-sffield="pickCols" value="${cfg.pickCols}" /></label>
                    <label class="sf-field"><span>레이어(단)</span><input type="number" min="1" max="10" data-sffield="pickLayers" value="${cfg.pickLayers}" /></label>
                    <label class="sf-field"><span>X피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="pickPitchX" value="${cfg.pickPitchX}" /></label>
                    <label class="sf-field"><span>Y피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="pickPitchY" value="${cfg.pickPitchY}" /></label>
                    <label class="sf-field"><span>층고(mm)</span><input type="number" step="5" min="10" max="300" data-sffield="pickLayerH" value="${cfg.pickLayerH}" /></label>
                  </div>
                ` : ''}
              </div>

              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">도착 (Place 위치)</span>
                <div class="sf-seg-row">
                  <button class="sf-seg-btn ${cfg.placeType === 'fixed' ? 'active' : ''}" data-placetype="fixed">고정 위치 놓기</button>
                  <button class="sf-seg-btn ${cfg.placeType === 'pallet' ? 'active' : ''}" data-placetype="pallet">팔레타이징 (격자·단)</button>
                </div>
                ${cfg.placeType === 'pallet' ? `
                  <div class="sf-param-grid is-3">
                    <label class="sf-field"><span>행(Row)</span><input type="number" min="1" max="10" data-sffield="placeRows" value="${cfg.placeRows}" /></label>
                    <label class="sf-field"><span>열(Col)</span><input type="number" min="1" max="10" data-sffield="placeCols" value="${cfg.placeCols}" /></label>
                    <label class="sf-field"><span>레이어(단)</span><input type="number" min="1" max="10" data-sffield="placeLayers" value="${cfg.placeLayers}" /></label>
                    <label class="sf-field"><span>X피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="placePitchX" value="${cfg.placePitchX}" /></label>
                    <label class="sf-field"><span>Y피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="placePitchY" value="${cfg.placePitchY}" /></label>
                    <label class="sf-field"><span>층고(mm)</span><input type="number" step="5" min="10" max="300" data-sffield="placeLayerH" value="${cfg.placeLayerH}" /></label>
                  </div>
                ` : ''}
              </div>

              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">좌표계 &amp; 공통 수치</span>
                <div class="sf-seg-row">
                  <button class="sf-seg-btn ${cfg.coordMode === 'uf1' ? 'active' : ''}" data-coordmode="uf1">User Frame uf1 전곱 (+Z)</button>
                  <button class="sf-seg-btn ${cfg.coordMode === 'tool' ? 'active' : ''}" data-coordmode="tool">Tool TCP 후곱 (-Z)</button>
                </div>
                <div class="sf-param-grid is-3" style="margin-top:6px;">
                  <label class="sf-field"><span>속도(m/s)</span><input type="number" step="0.05" min="0.05" max="1.0" data-sffield="palSpeed" value="${cfg.palSpeed}" /></label>
                  <label class="sf-field"><span>대기(ms)</span><input type="number" step="100" min="100" max="3000" data-sffield="palDwellMs" value="${cfg.palDwellMs}" /></label>
                  <label class="sf-field"><span>안전Z(mm)</span><input type="number" step="10" min="20" max="200" data-sffield="palSafeZMm" value="${cfg.palSafeZMm}" /></label>
                </div>
              </div>
            </div>
          ` : cfg.mode === 'socket_flow' ? (() => {
            const isPal = cfg.sockTaskType !== 'simple_pnp';
            const useParen = cfg.sockFrameMode !== 'raw';
            const wStr = useParen ? `(${cfg.sockCmdWork})` : `${cfg.sockCmdWork}`;
            const rStr = useParen ? `(${cfg.sockCmdReset})` : `${cfg.sockCmdReset}`;
            return `
            <div class="sf-matrix-box">
              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">로봇 수행 작업 (PLC 지령 수신 시)</span>
                <div class="sf-seg-row">
                  <button class="sf-seg-btn ${isPal ? 'active' : ''}" data-socktask="pallet">고정 Pick → 팔레타이징</button>
                  <button class="sf-seg-btn ${!isPal ? 'active' : ''}" data-socktask="simple_pnp">단순 Pick &amp; Place</button>
                </div>
              </div>

              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">PLC 서버 연결 (GX Works3 SP.SOCOPEN)</span>
                <div class="sf-param-grid">
                  <label class="sf-field"><span>PLC IP</span><input type="text" data-sfstr="sockIp" value="${escapeHtml(cfg.sockIp)}" /></label>
                  <label class="sf-field"><span>포트 (Port)</span><input type="number" data-sffield="sockPort" value="${cfg.sockPort}" /></label>
                  <label class="sf-field"><span>소켓 이름</span><input type="text" data-sfstr="sockName" value="${escapeHtml(cfg.sockName)}" /></label>
                  <label class="sf-field"><span>타임아웃 (ms)</span><input type="number" step="500" data-sffield="sockTimeoutMs" value="${cfg.sockTimeoutMs}" /></label>
                </div>
              </div>

              <div class="sf-matrix-group">
                <span class="sf-matrix-lbl">패킷 프레임 &amp; 숫자 프로토콜 규약</span>
                <div class="sf-seg-row">
                  <button class="sf-seg-btn ${useParen ? 'active' : ''}" data-sockframe="paren">괄호 프레임 "(1)" 추천</button>
                  <button class="sf-seg-btn ${!useParen ? 'active' : ''}" data-sockframe="raw">순수 숫자 "1"</button>
                </div>
                <div class="sf-param-grid" style="margin-top:6px;">
                  <label class="sf-field"><span>PLC→로봇 작업</span><input type="number" data-sffield="sockCmdWork" value="${cfg.sockCmdWork}" /></label>
                  <label class="sf-field"><span>PLC→로봇 리셋</span><input type="number" data-sffield="sockCmdReset" value="${cfg.sockCmdReset}" /></label>
                  <label class="sf-field"><span>로봇→PLC 완료</span><input type="text" data-sfstr="sockRespReady" value="${escapeHtml(cfg.sockRespReady)}" /></label>
                  <label class="sf-field"><span>로봇→PLC 만재</span><input type="text" data-sfstr="sockRespFull" value="${escapeHtml(cfg.sockRespFull)}" /></label>
                </div>
                <div class="sf-plc-map">
                  <div><strong>GX Works3 송신 (1회 펄스):</strong> <code>MOV K${wStr.length} D500</code> · <code>$MOV "${escapeHtml(wStr)}" D501</code></div>
                  <div><strong>팔레트 리셋 송신:</strong> <code>MOV K${rStr.length} D500</code> · <code>$MOV "${escapeHtml(rStr)}" D501</code></div>
                  <div><strong>PLC 수신 (D301):</strong> 완료 <code>"${escapeHtml(cfg.sockRespReady)}"</code>${isPal ? ` · 만재 <code>"${escapeHtml(cfg.sockRespFull)}"</code>` : ''}</div>
                </div>
              </div>

              ${isPal ? `
                <div class="sf-matrix-group">
                  <span class="sf-matrix-lbl">팔레트 격자 &amp; 좌표계 (총 ${cfg.placeRows * cfg.placeCols * cfg.placeLayers}개)</span>
                  <div class="sf-seg-row">
                    <button class="sf-seg-btn ${cfg.coordMode === 'uf1' ? 'active' : ''}" data-coordmode="uf1">uf1 전곱 (+Z)</button>
                    <button class="sf-seg-btn ${cfg.coordMode === 'tool' ? 'active' : ''}" data-coordmode="tool">Tool 후곱 (-Z)</button>
                  </div>
                  <div class="sf-param-grid is-3">
                    <label class="sf-field"><span>행(Row)</span><input type="number" min="1" max="10" data-sffield="placeRows" value="${cfg.placeRows}" /></label>
                    <label class="sf-field"><span>열(Col)</span><input type="number" min="1" max="10" data-sffield="placeCols" value="${cfg.placeCols}" /></label>
                    <label class="sf-field"><span>레이어(단)</span><input type="number" min="1" max="10" data-sffield="placeLayers" value="${cfg.placeLayers}" /></label>
                    <label class="sf-field"><span>X피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="placePitchX" value="${cfg.placePitchX}" /></label>
                    <label class="sf-field"><span>Y피치(mm)</span><input type="number" step="5" min="10" max="400" data-sffield="placePitchY" value="${cfg.placePitchY}" /></label>
                    <label class="sf-field"><span>층고(mm)</span><input type="number" step="5" min="10" max="300" data-sffield="placeLayerH" value="${cfg.placeLayerH}" /></label>
                  </div>
                </div>
              ` : ''}
            </div>
            <button id="sf-open-sock-photo" class="btn btn-ghost btn-xs" style="margin-top:8px;width:100%;">실물 소켓 플로우 사진 2장 보기</button>
          `;
          })() : `
            <div class="sf-preset-list">
              ${presets.map(r => `
                <button class="sf-preset-item ${cfg.presetId === r.id ? 'active' : ''}" data-sfpreset="${r.id}">
                  <div class="sf-preset-top">
                    <span class="mono-num">#${r.num}</span>
                    ${r.fieldVerified ? '<span class="badge badge-field">송도 실증</span>' : `<span class="badge badge-diff">${escapeHtml(r.difficulty)}</span>`}
                  </div>
                  <strong>${escapeHtml(r.title)}</strong>
                </button>
              `).join('')}
            </div>
            ${activePreset && activePreset.params && activePreset.params.length ? `
              <div class="sf-param-grid" style="margin-top:8px;">
                ${activePreset.params.map(pr => `
                  <label class="sf-field">
                    <span>${escapeHtml(pr.label)}</span>
                    <input type="${pr.type === 'number' ? 'number' : 'text'}" data-presetparam="${pr.key}"
                      value="${escapeHtml(state.recipeParams[activePreset.id]?.[pr.key] ?? pr.value)}"
                      ${pr.step ? `step="${pr.step}"` : ''} ${pr.min !== undefined ? `min="${pr.min}"` : ''} ${pr.max !== undefined ? `max="${pr.max}"` : ''} />
                  </label>
                `).join('')}
              </div>
            ` : ''}
          `}
        </div>

        <!-- 3. Gripper / Tool Selector -->
        ${cfg.mode !== 'field_preset' ? `
          <div class="sf-card">
            <div class="sf-card-title">
              <span class="sf-step-dot">3</span>
              <strong>그리퍼 · 엔드이펙터 선택</strong>
            </div>
            <div class="sf-tool-stack">
              ${TOOL_OPTIONS.map(t => `
                <button class="sf-tool-btn ${cfg.tool === t.id ? 'active' : ''}" data-sftool="${t.id}">
                  <div class="sf-tool-head">
                    <strong>${escapeHtml(t.name)}</strong>
                    <span class="badge ${t.id === 'onrobot_mg10' ? 'badge-warn' : 'badge-3d'}">${escapeHtml(t.badge)}</span>
                  </div>
                  <span class="sf-tool-sub">${escapeHtml(t.summary)}</span>
                </button>
              `).join('')}
            </div>
            <div class="sf-tool-note">${escapeHtml(toolInfo.setupNote)}</div>
          </div>
        ` : `
          <div class="sf-card">
            <div class="sf-card-title">
              <span class="sf-step-dot">i</span>
              <strong>현장 실증 포인트</strong>
            </div>
            <p class="sf-mini-hint" style="margin:0;">${escapeHtml(activePreset?.analogy || '')}</p>
            ${activePreset?.pitfall ? `<div class="sf-tool-note" style="margin-top:8px;">${escapeHtml(activePreset.pitfall)}</div>` : ''}
          </div>
        `}
      </aside>

      <!-- RIGHT COLUMN: BR_Studio Block Flow Workspace -->
      <section class="sf-main-col">
        <!-- Summary + Action Bar -->
        <div class="sf-topbar-card">
          <div class="sf-summary-wrap">
            <div class="sf-summary-badges">
              <span class="sf-tier-chip is-${tier}">${tierInfo.num}. ${tierInfo.label} 모드</span>
              <span class="pill-count ${errCount > 0 ? 'err' : warnCount > 0 ? 'warn' : 'ok'}">
                린터 ${errCount > 0 ? `에러 ${errCount}` : warnCount > 0 ? `경고 ${warnCount}` : 'PASS (0 오류)'}
              </span>
              <span class="mono-num sf-file-pill">${escapeHtml(builtProject.fileName)}</span>
            </div>
            <h2 class="sf-title">${escapeHtml(builtProject.summary || builtProject.fileName)}</h2>
            <p class="sf-tier-desc">${escapeHtml(tierInfo.detail)}</p>
          </div>
          <div class="sf-action-row">
            <button id="sf-btn-guide" class="btn btn-ghost btn-sm">블럭 사진 가이드</button>
            <button id="sf-btn-save-lib" class="btn btn-ghost btn-sm">보관함 저장</button>
            <button id="sf-btn-to-wb" class="btn btn-accent btn-sm">내 작업실에서 수정</button>
            ${builtProject.sim3dPreset ? '<button id="sf-btn-3d" class="btn btn-ghost btn-sm">3D 시뮬</button>' : ''}
            <button id="sf-btn-export" class="btn btn-primary btn-sm">.jspf 저장</button>
          </div>
        </div>

        <!-- Interactive BR_Studio Mirror: Left Block Tree <-> Right Selected Block Inspector -->
        <div class="sf-studio-split">
          <div class="sf-tree-pane">
            <div class="sf-pane-head">
              <strong>BR_Studio 블록 플로우 트리</strong>
              <span class="mono-num">${selectable.length}개 블록</span>
            </div>
            <p class="sf-pane-hint">블록을 클릭하면 우측에 설정값과 Lua 코드가 열립니다. 실제 장비에서도 이 순서대로 블록을 쌓으세요.</p>
            <div class="sf-tree-scroll">
              ${renderFlowTreeHtml(builtProject.tasks, state.scenarioBlockId)}
            </div>
          </div>

          <div class="sf-inspector-pane">
            ${activeTask ? (() => {
              const isScript = activeTask.tag === 'Script';
              const detail = getBlockDetailSummary(activeTask);
              return `
                <div class="sf-pane-head">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    <span class="tag-badge ${tagCss(activeTask.tag)}">${tagShort(activeTask.tag)}</span>
                    <strong class="sf-insp-title">${escapeHtml(activeTask.params?.comment || activeTask.tag)}</strong>
                  </div>
                  <div class="btn-row">
                    <button id="sf-open-cat-photo" class="btn btn-ghost btn-xs" data-cat="${activeMeta.category}">팔레트 사진</button>
                    <button id="sf-toggle-allcode" class="btn btn-ghost btn-xs">${state.scenarioShowAllCode ? '선택 블록만' : '전체 코드 보기'}</button>
                    <button id="sf-copy-block" class="btn btn-primary btn-xs">${state.scenarioShowAllCode ? '전체 복사' : (isScript ? '이 블록 복사' : '설정값 복사')}</button>
                  </div>
                </div>

                <div class="sf-pal-banner">
                  <span class="sf-pal-where">추가 위치: <strong>${escapeHtml(activeMeta.uiPath)}</strong></span>
                  <span class="sf-pal-tip">${escapeHtml(activeMeta.settingHint)}</span>
                </div>

                ${state.scenarioShowAllCode ? `
                  <pre class="code-box sf-code-box"><code>${highlightLua(combinedAllScripts)}</code></pre>
                ` : isScript ? `
                  <pre class="code-box sf-code-box"><code>${highlightLua(activeTask.params?.val || '')}</code></pre>
                ` : `
                  <div class="sf-setting-box">
                    <span class="sf-setting-kind">${escapeHtml(detail.kind)}</span>
                    <code class="sf-setting-val">${escapeHtml(detail.text)}</code>
                    <p class="sf-setting-sub">BR_Studio에서 <strong>${escapeHtml(activeMeta.uiPath)}</strong> 블록을 추가한 뒤 위 값을 입력하세요. 하위 블록이 있는 경우 이 블록 안쪽에 자식 블록을 배치합니다.</p>
                  </div>
                `}
              `;
            })() : '<div class="sg-empty">선택할 블록이 없습니다.</div>'}
          </div>
        </div>

        <!-- Bottom Pre-Setup Checklist (Auto-Extracted Teaching Points, Global Vars, I/O & Modbus) -->
        <div class="sf-setup-card">
          <div class="sf-setup-head">
            <div>
              <strong>사전 준비 체크리스트 (티칭 좌표 · 글로벌 변수 · I/O &amp; Modbus)</strong>
              <span class="sf-safety-inline">${escapeHtml(guide.coordSafety.badge)}</span>
            </div>
            <span class="mono-num" style="font-size:11.5px;color:var(--text-dim);">
              포즈 ${guide.teachPoints.length} · 글로벌 ${guide.globalVars.length} · DI ${guide.ioPins.di.length} · DO ${guide.ioPins.do.length}${guide.ioPins.modbus.length ? ` · Modbus ${guide.ioPins.modbus.length}` : ''}
            </span>
          </div>

          <div class="sf-setup-grid">
            <div class="sf-mini-box">
              <div class="sf-mini-box-head"><strong>티칭할 포즈 (지역 변수)</strong><span>${guide.teachPoints.length}개</span></div>
              ${guide.teachPoints.length ? `
                <ul class="sf-mini-list">
                  ${guide.teachPoints.map(pt => `<li><code>${escapeHtml(pt.name)}</code> <span>${escapeHtml(pt.role)}</span></li>`).join('')}
                </ul>
              ` : '<p class="sf-mini-empty">티칭 포즈 없음</p>'}
            </div>

            <div class="sf-mini-box">
              <div class="sf-mini-box-head"><strong>글로벌 변수 ([변수] 탭)</strong><span>${guide.globalVars.length}개</span></div>
              ${guide.globalVars.length ? `
                <ul class="sf-mini-list">
                  ${guide.globalVars.map(v => `<li><code>${escapeHtml(v.name)}</code> <span class="badge ${v.persistent ? 'badge-3d' : 'badge-diff'}">${v.typeLabel}=${escapeHtml(v.valueInit)}${v.persistent ? ' · 유지' : ''}</span></li>`).join('')}
                </ul>
              ` : '<p class="sf-mini-empty">글로벌 변수 불필요 (지역 변수만으로 실행)</p>'}
            </div>

            <div class="sf-mini-box">
              <div class="sf-mini-box-head"><strong>I/O 핀 &amp; Modbus 레지스터</strong><span>자동 추출</span></div>
              <div class="sf-io-chips">
                ${guide.ioPins.di.map(d => `<span class="io-pin-badge is-in"><strong>DI${d.pin}</strong> ${escapeHtml(d.label)}</span>`).join('')}
                ${guide.ioPins.do.map(d => `<span class="io-pin-badge is-out"><strong>DO${d.pin}</strong> ${escapeHtml(d.label)}</span>`).join('')}
                ${guide.ioPins.modbus.map(m => `<span class="io-pin-badge is-reg"><strong>MB ${m.dir === 'WRITE' ? 'W' : 'R'}</strong> ${escapeHtml(m.name)}</span>`).join('')}
                ${!guide.ioPins.di.length && !guide.ioPins.do.length && !guide.ioPins.modbus.length
                  ? '<p class="sf-mini-empty">직접 DIO/Modbus 호출 없음 (소켓 또는 순수 모션)</p>' : ''}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  // ---- Wire Events ----
  const rerender = () => renderScenarioBuilderView(rootEl, state, actions);

  rootEl.querySelectorAll('[data-sfmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.mode = btn.dataset.sfmode;
      state.scenarioBlockId = null;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-pnppt]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.pnpUsePoseTrans = btn.dataset.pnppt === '1';
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-picktype]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.pickType = btn.dataset.picktype;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-placetype]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.placeType = btn.dataset.placetype;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-coordmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.coordMode = btn.dataset.coordmode;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-socktask]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.sockTaskType = btn.dataset.socktask;
      state.scenarioBlockId = null;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sockframe]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.sockFrameMode = btn.dataset.sockframe;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sftool]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.tool = btn.dataset.sftool;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sfpreset]').forEach(btn => {
    btn.addEventListener('click', () => {
      cfg.presetId = btn.dataset.sfpreset;
      state.scenarioBlockId = null;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sffield]').forEach(inp => {
    inp.addEventListener('change', () => {
      const n = Number(inp.value);
      if (Number.isFinite(n)) cfg[inp.dataset.sffield] = n;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sfstr]').forEach(inp => {
    inp.addEventListener('change', () => {
      cfg[inp.dataset.sfstr] = inp.value.trim();
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-presetparam]').forEach(inp => {
    inp.addEventListener('change', () => {
      if (!activePreset) return;
      if (!state.recipeParams[activePreset.id]) state.recipeParams[activePreset.id] = {};
      state.recipeParams[activePreset.id][inp.dataset.presetparam] = inp.type === 'number' ? Number(inp.value) : inp.value;
      rerender();
    });
  });

  rootEl.querySelectorAll('[data-sfblock]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.scenarioBlockId = btn.dataset.sfblock;
      state.scenarioShowAllCode = false;
      rerender();
    });
  });

  const sockPhotoBtn = rootEl.querySelector('#sf-open-sock-photo');
  if (sockPhotoBtn) sockPhotoBtn.addEventListener('click', () => actions.openBlockGuide('gallery'));

  rootEl.querySelector('#sf-btn-guide').addEventListener('click', () => actions.openBlockGuide('basic'));

  const catPhotoBtn = rootEl.querySelector('#sf-open-cat-photo');
  if (catPhotoBtn) {
    catPhotoBtn.addEventListener('click', () => {
      const cat = catPhotoBtn.dataset.cat;
      actions.openBlockGuide(['move', 'basic', 'flow', 'comm', 'advanced', 'extension'].includes(cat) ? cat : 'basic');
    });
  }

  const toggleAllBtn = rootEl.querySelector('#sf-toggle-allcode');
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      state.scenarioShowAllCode = !state.scenarioShowAllCode;
      rerender();
    });
  }

  const copyBtn = rootEl.querySelector('#sf-copy-block');
  if (copyBtn && activeTask) {
    copyBtn.addEventListener('click', () => {
      if (state.scenarioShowAllCode) {
        copyText(combinedAllScripts, '전체 블록 코드를 복사했습니다!');
      } else if (activeTask.tag === 'Script') {
        copyText(activeTask.params?.val || '', `[${activeTask.params?.comment || 'Script'}] 코드를 복사했습니다!`);
      } else {
        copyText(getBlockDetailSummary(activeTask).text, '블록 설정값을 복사했습니다!');
      }
    });
  }

  rootEl.querySelector('#sf-btn-to-wb').addEventListener('click', () => {
    actions.loadProjectIntoWorkbench(builtProject, true);
    showToast('내 작업실로 불러왔습니다! 블록을 자유롭게 수정·저장해 보세요.');
  });

  rootEl.querySelector('#sf-btn-save-lib').addEventListener('click', () => {
    actions.saveFlowToLibrary(builtProject);
  });

  rootEl.querySelector('#sf-btn-export').addEventListener('click', () => {
    exportProjectBundle(builtProject);
  });

  const btn3d = rootEl.querySelector('#sf-btn-3d');
  if (btn3d) {
    btn3d.addEventListener('click', () => launchIn3DLab(builtProject, builtProject.sim3dPreset));
  }
}
