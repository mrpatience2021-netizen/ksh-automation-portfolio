// BRILS Studio Workbench v2.2 — Native ES Module Entry Point
// Clean 1-row top header, 5 tabs (Visual 2D Lab default), Engine Settings Modal, and shared store.

import { RECIPES } from './data/recipes-16.js';
import { BRILS_ENGINE } from './engine/jspf-engine.js';
import { BRILS_COPILOT } from './engine/copilot-engine.js';
import { renderVisualLabView, stopVisualLabTimers } from './ui/visual-lab-view.js';
import { renderRecipesView } from './ui/recipes-view.js';
import { renderWorkbenchView, insertTextIntoActiveEditor } from './ui/workbench-view.js';
import { renderApisView } from './ui/apis-view.js';
import { renderCopilotView } from './ui/copilot-view.js';
import { renderSettingsModal, getEngineBadgeInfo } from './ui/settings-modal.js';
import { safeStorageGet, exportProjectBundle, showToast } from './ui/utils.js';

const MOON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const SUN_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';

const state = {
  activeTab: 'visual-lab',
  settingsOpen: false,

  // Tab 1: Recipes (16 scenarios)
  recipeGroup: 'ALL',
  selectedRecipeId: 'r16_pallet_uf1_modulo',
  recipeParams: {},

  // Tab 2: Workbench
  project: null,
  selectedBlockId: null,
  wbLeftTab: 'blocks',
  wbRightTab: 'lint',
  varScope: 'global',
  edMode: 'code',

  // Tab 3: API Reverse Search
  apiQuery: '',
  apiCat: 'ALL',
  apiCore12Only: false,
  apiSim3dOnly: false,
  ioDictMode: false,
  selectedApiName: 'pose_trans',

  // Tab 4: AI Copilot
  cpEngine: safeStorageGet('brils_cp_engine', 'gemini'),
  cpGeminiKey: safeStorageGet('brils_gemini_key', ''),
  cpGeminiModel: safeStorageGet('brils_gemini_model', 'gemini-2.5-flash'),
  cpLocalUrl: safeStorageGet('brils_local_url', 'http://localhost:1234/v1/chat/completions'),
  cpLocalModel: safeStorageGet('brils_local_model', 'local-model'),
  cpMessages: [{
    role: 'assistant', source: 'BRILS COPILOT',
    text: '안녕하세요! 204개 공식 API · 머신텐딩 DI1~12 표 · uf1 전곱 규칙이 닫힌 지식으로 주입되어 있습니다.\n\n• 우측 상단 [엔진 설정]에서 Gemini API Key / Antigravity 브리지 / Local AI를 전환할 수 있습니다.\n• 키가 없어도 위 예시 4개 칩을 누르면 3단계 셋업 지시서 데모가 즉시 시연됩니다.'
  }],
  cpResult: null,
  cpTier: 'expert',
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
    <header class="topbar">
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
        <button class="tab-btn active" data-tab="visual-lab" role="tab">
          기초 2D 랩 <span class="tab-num">5</span>
        </button>
        <button class="tab-btn" data-tab="recipes" role="tab">
          실전 레시피 <span class="tab-num">22</span>
        </button>
        <button class="tab-btn" data-tab="workbench" role="tab">
          .jspf 조립 &amp; 린터 <span id="nav-lint-badge" class="pill-count ok">OK</span>
        </button>
        <button class="tab-btn" data-tab="apis" role="tab">
          API · I/O <span class="tab-num">204</span>
        </button>
        <button class="tab-btn" data-tab="copilot" role="tab">
          AI 코파일럿 <span class="tab-num">3-Tier</span>
        </button>
      </nav>

      <div class="topbar-actions">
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
      <section id="view-visual-lab" class="view active"></section>
      <section id="view-recipes" class="view"></section>
      <section id="view-workbench" class="view"></section>
      <section id="view-apis" class="view"></section>
      <section id="view-copilot" class="view"></section>
    </main>

    <div id="settings-modal-root" hidden></div>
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

const actions = {
  switchTab(tab) {
    if (state.activeTab === 'visual-lab' && tab !== 'visual-lab') {
      stopVisualLabTimers();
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
    state.ioDictMode = true;
    actions.switchTab('apis');
  },
  openSettings() {
    state.settingsOpen = true;
    syncSettingsModal();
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

function renderActiveTab() {
  if (state.activeTab === 'visual-lab') {
    renderVisualLabView(document.getElementById('view-visual-lab'), state, actions);
  } else if (state.activeTab === 'recipes') {
    renderRecipesView(document.getElementById('view-recipes'), state, actions);
  } else if (state.activeTab === 'workbench') {
    renderWorkbenchView(document.getElementById('view-workbench'), state, actions);
  } else if (state.activeTab === 'apis') {
    renderApisView(document.getElementById('view-apis'), state, actions);
  } else if (state.activeTab === 'copilot') {
    renderCopilotView(document.getElementById('view-copilot'), state, actions);
  }
}

function wireTopbarEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => actions.switchTab(btn.dataset.tab));
  });

  document.getElementById('top-engine-btn').addEventListener('click', () => actions.openSettings());

  document.getElementById('btn-export-top').addEventListener('click', () => {
    if (state.project) exportProjectBundle(state.project);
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

// ---- Boot ----
mountShell();
wireTopbarEvents();

function applyIframeHashRoute() {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (!raw) return;
  const params = new URLSearchParams(raw.includes('=') ? raw : `tab=${raw}`);
  const recipeId = params.get('recipe');
  const groupId = params.get('group');
  const tabId = params.get('tab');

  if (recipeId && RECIPES.some(r => r.id === recipeId)) {
    const target = RECIPES.find(r => r.id === recipeId);
    state.selectedRecipeId = target.id;
    state.recipeGroup = target.fieldVerified ? 'field_verified' : (groupId || 'ALL');
    actions.loadProjectIntoWorkbench(target.build(state.recipeParams[target.id]), false);
    actions.switchTab('recipes');
    return;
  }
  if (groupId) {
    state.recipeGroup = groupId;
    actions.switchTab('recipes');
    return;
  }
  if (tabId && ['visual-lab', 'recipes', 'workbench', 'apis', 'copilot'].includes(tabId)) {
    actions.switchTab(tabId);
  }
}

const initialRecipe = RECIPES.find(r => r.id === state.selectedRecipeId) || RECIPES[0];
actions.loadProjectIntoWorkbench(initialRecipe.build(state.recipeParams[initialRecipe.id]), false);
state.cpResult = BRILS_COPILOT.getOfflineDemo(state.cpLastPrompt, BRILS_ENGINE);
updateTopEnginePill();
renderActiveTab();
applyIframeHashRoute();
window.addEventListener('hashchange', applyIframeHashRoute);
