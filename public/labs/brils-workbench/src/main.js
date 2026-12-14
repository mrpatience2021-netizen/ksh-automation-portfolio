// BRILS Studio Workbench v3 — Unified 4-Tab + Global 3-Tier Block Flow Entry Point
// 1) 상황별 플로우 빌더 (Default: Simple P&P | Pallet/Depallet Matrix | TCP Socket | Field Presets)
// 2) 내 작업실 (.jspf 직접 편집 · 린터 · 자주 쓰는 플로우 보관함)
// 3) 원리 2D 랩 · 204 API / I/O / Modbus 사전
// 4) AI 코파일럿 (전역 3-Tier 연동)

import { RECIPES } from './data/recipes-16.js';
import { BRILS_ENGINE } from './engine/jspf-engine.js';
import { BRILS_COPILOT } from './engine/copilot-engine.js';
import { createDefaultScenarioState, buildScenarioProject } from './engine/scenario-engine.js';
import { renderScenarioBuilderView } from './ui/scenario-builder-view.js';
import { renderWorkbenchView, insertTextIntoActiveEditor } from './ui/workbench-view.js';
import { renderReferenceView, stopReferenceTimers } from './ui/reference-view.js';
import { renderCopilotView } from './ui/copilot-view.js';
import { renderSettingsModal, getEngineBadgeInfo } from './ui/settings-modal.js';
import { renderBlockGuideModal } from './ui/block-guide-modal.js';
import { safeStorageGet, safeStorageSet, exportProjectBundle, showToast } from './ui/utils.js';

const MOON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const SUN_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';

const SAVED_FLOWS_KEY = 'brils_saved_flows_v3';

function loadSavedFlows() {
  try {
    const raw = safeStorageGet(SAVED_FLOWS_KEY, '[]');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedFlows(list) {
  safeStorageSet(SAVED_FLOWS_KEY, JSON.stringify(list.slice(0, 30)));
}

const initialTier = ['intuitive', 'simple', 'expert'].includes(safeStorageGet('brils_global_tier', 'simple'))
  ? safeStorageGet('brils_global_tier', 'simple')
  : 'simple';

const state = {
  activeTab: 'scenario', // scenario | workbench | reference | copilot
  globalTier: initialTier, // intuitive | simple | expert (GLOBAL across entire workbench!)
  settingsOpen: false,
  blockGuideOpen: false,
  blockGuideCat: 'basic',

  // Tab 1: Scenario Flow Builder
  scenario: createDefaultScenarioState(),
  scenarioProject: null,
  scenarioBlockId: null,
  scenarioShowAllCode: false,
  recipeParams: {},

  // Tab 2: Workbench + Saved Flows Library
  project: null,
  selectedBlockId: null,
  wbLeftTab: 'blocks',
  wbRightTab: 'lint',
  varScope: 'global',
  edMode: 'code',
  savedFlows: loadSavedFlows(),

  // Tab 3: Reference (2D Lab + 204 API / I/O / Modbus)
  refSubTab: 'sim2d', // sim2d | apis
  apiQuery: '',
  apiCat: 'ALL',
  apiCore12Only: false,
  apiSim3dOnly: false,
  ioDictMode: false,
  selectedApiName: 'pose_trans',

  // Tab 4: AI Copilot (synced with globalTier!)
  cpEngine: safeStorageGet('brils_cp_engine', 'gemini'),
  cpGeminiKey: safeStorageGet('brils_gemini_key', ''),
  cpGeminiModel: safeStorageGet('brils_gemini_model', 'gemini-2.5-flash'),
  cpLocalUrl: safeStorageGet('brils_local_url', 'http://localhost:1234/v1/chat/completions'),
  cpLocalModel: safeStorageGet('brils_local_model', 'local-model'),
  cpMessages: [{
    role: 'assistant', source: 'BRILS COPILOT',
    text: '안녕하세요! 204개 공식 API · OnRobot RG2/MG10 Modbus 맵 · TCP 소켓 패턴이 닫힌 지식으로 주입되어 있습니다.\n\n• 상단 전역 [직관 · 단순 · 전문가] 스위치를 바꾸면 코파일럿과 상황별 빌더가 동시에 전환됩니다.\n• 키가 없어도 위 예시 칩을 누르면 3단 셋업 지시서 데모가 즉시 시연됩니다.'
  }],
  cpResult: null,
  cpTier: initialTier,
  cpLastPrompt: '5x4 2단(40개) 팔레타이징, uf1 좌표계, X/Y 11.5mm, Z 100mm',
  cpPasteOpen: false,
  cpLoading: false
};

RECIPES.forEach(r => {
  state.recipeParams[r.id] = {};
  (r.params || []).forEach(p => { state.recipeParams[r.id][p.key] = p.value; });
});

function mountShell() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="topbar topbar-v3">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div class="brand-text">
          <h1>BRILS Workbench</h1>
        </div>
      </div>

      <nav class="main-tabs" role="tablist" aria-label="워크벤치 메인 탭">
        <button class="tab-btn active" data-tab="scenario" role="tab">
          1. 상황별 플로우 빌더
        </button>
        <button class="tab-btn" data-tab="workbench" role="tab">
          2. 내 작업실 <span id="nav-lint-badge" class="pill-count ok">OK</span>
        </button>
        <button class="tab-btn" data-tab="reference" role="tab">
          3. 2D 랩 · API/Modbus
        </button>
        <button class="tab-btn" data-tab="copilot" role="tab">
          4. AI 코파일럿
        </button>
      </nav>

      <!-- GLOBAL 3-TIER MODE SWITCHER -->
      <div class="global-tier-switch" role="group" aria-label="전역 난이도 모드">
        <button class="gtier-btn ${state.globalTier === 'intuitive' ? 'active' : ''}" data-gtier="intuitive" title="뼈대 암기 (최소 2블록)">직관</button>
        <button class="gtier-btn ${state.globalTier === 'simple' ? 'active' : ''}" data-gtier="simple" title="BR_Studio 실기 블록 플로우 표준">단순</button>
        <button class="gtier-btn ${state.globalTier === 'expert' ? 'active' : ''}" data-gtier="expert" title="양산·피드백·복구 풀옵션">전문가</button>
      </div>

      <div class="topbar-actions">
        <button id="top-block-guide-btn" class="btn btn-ghost btn-sm" title="실제 BR_Studio 6색 블럭 팔레트 및 조립 사진 보기">블럭 사진</button>
        <button id="top-engine-btn" class="engine-status-pill is-demo" title="AI 엔진 · API 키 · 모델 설정 열기">
          <span class="dot"></span><span id="top-engine-label">오프라인 데모</span>
        </button>
        <label class="btn btn-ghost btn-sm" title="기존 BR_Studio .jspf 또는 values.json 불러오기">
          열기
          <input id="file-import-input" type="file" accept=".jspf,.json" hidden />
        </label>
        <button id="btn-export-top" class="btn btn-primary btn-sm">.jspf 저장</button>
        <button id="btn-theme" class="btn btn-icon" title="라이트 / 옵시디언 다크 전환" aria-label="테마 전환">${MOON_SVG}</button>
      </div>
    </header>

    <main class="workspace">
      <section id="view-scenario" class="view active"></section>
      <section id="view-workbench" class="view"></section>
      <section id="view-reference" class="view"></section>
      <section id="view-copilot" class="view"></section>
    </main>

    <div id="settings-modal-root" hidden></div>
    <div id="block-guide-modal-root" hidden></div>
  `;
}

function updateTopEnginePill() {
  const info = getEngineBadgeInfo(state);
  const btn = document.getElementById('top-engine-btn');
  const lbl = document.getElementById('top-engine-label');
  if (!btn || !lbl) return;
  btn.className = `engine-status-pill ${info.tone}`;
  lbl.textContent = info.text;
}

function syncGlobalTierButtons() {
  document.querySelectorAll('.gtier-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.gtier === state.globalTier);
  });
}

const actions = {
  setGlobalTier(tier, rerender = true) {
    if (!['intuitive', 'simple', 'expert'].includes(tier)) return;
    state.globalTier = tier;
    state.cpTier = tier;
    state.scenarioBlockId = null;
    safeStorageSet('brils_global_tier', tier);
    syncGlobalTierButtons();
    if (rerender) renderActiveTab();
  },
  switchTab(tab) {
    if (state.activeTab === 'reference' && tab !== 'reference') {
      stopReferenceTimers();
      if (state.visualLab) state.visualLab.eggPlaying = false;
    }
    state.activeTab = tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${tab}`));
    renderActiveTab();
  },
  loadProjectIntoWorkbench(builtProject, switchToWorkbench = false) {
    state.project = {
      fileName: builtProject.fileName || 'Program.jspf',
      repeat: Boolean(builtProject.repeat),
      tasks: (builtProject.tasks || []).map(BRILS_ENGINE.cloneTaskWithIds),
      localVars: JSON.parse(JSON.stringify(builtProject.localVars || [])),
      globalVars: JSON.parse(JSON.stringify(builtProject.globalVars || []))
    };
    const flat = BRILS_ENGINE.flattenTasks(state.project.tasks);
    const firstEditable = flat.find(x => x.task.tag === 'Script') || flat[0];
    state.selectedBlockId = firstEditable ? firstEditable.task.id : null;
    if (switchToWorkbench) actions.switchTab('workbench');
    else renderWorkbenchView(document.getElementById('view-workbench'), state, actions);
  },
  insertSnippetIntoWorkbench(snippet) {
    actions.switchTab('workbench');
    insertTextIntoActiveEditor(document.getElementById('view-workbench'), snippet);
  },
  openIoDictionary() {
    state.refSubTab = 'apis';
    state.ioDictMode = true;
    actions.switchTab('reference');
  },
  openSettings() {
    state.settingsOpen = true;
    syncSettingsModal();
  },
  openBlockGuide(cat = 'basic') {
    state.blockGuideCat = cat;
    state.blockGuideOpen = true;
    syncBlockGuideModal();
  },
  saveFlowToLibrary(projectObj) {
    if (!projectObj) return;
    const defaultTitle = projectObj.summary || projectObj.fileName || '내 현장 플로우';
    const input = typeof window !== 'undefined' ? window.prompt('보관함에 저장할 플로우 이름을 입력하세요:', defaultTitle) : defaultTitle;
    if (input === null) return;
    const title = input.trim() || defaultTitle;
    const now = new Date();
    const savedAt = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry = {
      id: `flow_${Date.now()}`,
      title,
      fileName: projectObj.fileName || 'Custom_Flow.jspf',
      savedAt,
      project: {
        fileName: projectObj.fileName || 'Custom_Flow.jspf',
        repeat: Boolean(projectObj.repeat),
        tasks: JSON.parse(JSON.stringify(projectObj.tasks || [])),
        localVars: JSON.parse(JSON.stringify(projectObj.localVars || [])),
        globalVars: JSON.parse(JSON.stringify(projectObj.globalVars || []))
      }
    };
    state.savedFlows = [entry, ...(state.savedFlows || [])];
    persistSavedFlows(state.savedFlows);
    showToast(`"${title}" 플로우를 내 작업실 보관함에 저장했습니다!`);
  },
  deleteSavedFlow(id) {
    state.savedFlows = (state.savedFlows || []).filter(x => x.id !== id);
    persistSavedFlows(state.savedFlows);
    showToast('보관함에서 삭제했습니다.');
  },
  updateTopLintBadge(errs, warns) {
    const el = document.getElementById('nav-lint-badge');
    if (!el) return;
    el.textContent = errs > 0 ? `에러 ${errs}` : warns > 0 ? `경고 ${warns}` : 'OK';
    el.className = `pill-count ${errs > 0 ? 'err' : warns > 0 ? 'warn' : 'ok'}`;
  }
};

function syncSettingsModal(rerenderModal = true) {
  updateTopEnginePill();
  if (rerenderModal) {
    renderSettingsModal(document.getElementById('settings-modal-root'), state, (rerender = true) => {
      syncSettingsModal(rerender);
      if (state.activeTab === 'copilot' && !state.settingsOpen) {
        renderCopilotView(document.getElementById('view-copilot'), state, actions);
      }
    });
  }
}

function syncBlockGuideModal() {
  renderBlockGuideModal(document.getElementById('block-guide-modal-root'), state, () => {
    state.blockGuideOpen = false;
    syncBlockGuideModal();
  });
}

function renderActiveTab() {
  if (state.activeTab === 'scenario') {
    renderScenarioBuilderView(document.getElementById('view-scenario'), state, actions);
  } else if (state.activeTab === 'workbench') {
    renderWorkbenchView(document.getElementById('view-workbench'), state, actions);
  } else if (state.activeTab === 'reference') {
    renderReferenceView(document.getElementById('view-reference'), state, actions);
  } else if (state.activeTab === 'copilot') {
    state.cpTier = state.globalTier;
    renderCopilotView(document.getElementById('view-copilot'), state, actions);
  }
}

function wireTopbarEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => actions.switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('.gtier-btn').forEach(btn => {
    btn.addEventListener('click', () => actions.setGlobalTier(btn.dataset.gtier, true));
  });

  document.getElementById('top-block-guide-btn').addEventListener('click', () => actions.openBlockGuide('basic'));
  document.getElementById('top-engine-btn').addEventListener('click', () => actions.openSettings());

  document.getElementById('btn-export-top').addEventListener('click', () => {
    const target = state.activeTab === 'scenario' && state.scenarioProject ? state.scenarioProject : state.project;
    if (target) exportProjectBundle(target);
  });

  document.getElementById('btn-theme').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.getElementById('btn-theme').innerHTML = next === 'dark' ? SUN_SVG : MOON_SVG;
  });

  document.getElementById('file-import-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (/"(?:intuitive|simple|expert)"/.test(text) && text.includes('{')) {
        const parsed = BRILS_COPILOT.parseResponse(text, BRILS_ENGINE);
        state.cpResult = parsed;
        state.cpMessages.push({ role: 'assistant', source: 'FILE IMPORT', text: parsed.explanation });
        actions.switchTab('copilot');
        showToast(`3-Tier 코파일럿 JSON(${file.name})을 적용했습니다!`);
      } else if (file.name.includes('values')) {
        state.project.globalVars = BRILS_ENGINE.parseValuesJson(text);
        showToast(`글로벌 변수 ${state.project.globalVars.length}개를 불러왔습니다 (${file.name}).`);
        if (state.activeTab !== 'workbench') actions.switchTab('workbench');
        else renderActiveTab();
      } else {
        const imported = BRILS_ENGINE.parseJspfJson(text);
        actions.loadProjectIntoWorkbench({ ...imported, globalVars: state.project ? state.project.globalVars : [] }, true);
        showToast(`${imported.fileName} 불러오기 완료! 린터가 자동 점검했습니다.`);
      }
    } catch (err) {
      showToast(`불러오기 오류: ${err.message}`);
    }
    e.target.value = '';
  });
}

// ---- Backward-Compatible Hash Routing (Supports /robotics & /robotics/brils-visit deep links!) ----
function applyIframeHashRoute() {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (!raw) return;
  const params = new URLSearchParams(raw.includes('=') ? raw : `tab=${raw}`);
  const recipeId = params.get('recipe');
  const groupId = params.get('group');
  const tabId = params.get('tab');

  if (recipeId && RECIPES.some(r => r.id === recipeId)) {
    state.scenario.mode = 'field_preset';
    state.scenario.presetId = recipeId;
    state.scenarioBlockId = null;
    actions.switchTab('scenario');
    return;
  }
  if (groupId === 'field_verified') {
    state.scenario.mode = 'field_preset';
    state.scenario.presetId = 'r17_field_box_palletizing';
    state.scenarioBlockId = null;
    actions.switchTab('scenario');
    return;
  }
  if (tabId) {
    const map = {
      'scenario': 'scenario',
      'recipes': 'scenario',
      'workbench': 'workbench',
      'reference': 'reference',
      'visual-lab': 'reference',
      'apis': 'reference',
      'copilot': 'copilot'
    };
    if (tabId === 'apis') state.refSubTab = 'apis';
    if (tabId === 'visual-lab') state.refSubTab = 'sim2d';
    if (map[tabId]) actions.switchTab(map[tabId]);
  }
}

// ---- Boot ----
mountShell();
wireTopbarEvents();

const initialScenarioProj = buildScenarioProject(state.scenario, state.globalTier, state.recipeParams);
actions.loadProjectIntoWorkbench(initialScenarioProj, false);
state.cpResult = BRILS_COPILOT.getOfflineDemo(state.cpLastPrompt, BRILS_ENGINE);
updateTopEnginePill();
renderActiveTab();
applyIframeHashRoute();
window.addEventListener('hashchange', applyIframeHashRoute);
