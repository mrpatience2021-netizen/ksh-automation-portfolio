// AI Copilot Tab View — Clean Diet Layout (All Engine Config moved into Settings Modal!)
// Right panel renders 3-Tier (Intuitive / Simple / Expert) via the unified 3-Step BR_Studio Setup Guide + Self-Healing Linter.

import { APIS } from '../data/apis-204.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';
import { BRILS_COPILOT } from '../engine/copilot-engine.js';
import { renderSetupGuide } from './setup-guide.js';
import { getEngineBadgeInfo } from './settings-modal.js';
import { escapeHtml, copyText, exportProjectBundle, launchIn3DLab, showToast } from './utils.js';

export function renderCopilotView(rootEl, state, actions) {
  const engineInfo = getEngineBadgeInfo(state);

  rootEl.innerHTML = `
    <div class="copilot-layout">
      <!-- Left: Chat & Example Prompts -->
      <aside class="cp-chat-pane">
        <div class="cp-chat-head">
          <div>
            <h2>AI 설계 코파일럿</h2>
            <p class="panel-sub">현장 조건을 입력하면 직관 · 단순 · 전문가 3단 셋업 지시서를 생성합니다</p>
          </div>
          <div class="btn-row">
            <button id="cp-open-settings" class="engine-status-pill ${engineInfo.tone}" title="엔진 · API 키 · 모델 변경">
              <span class="dot"></span>${escapeHtml(engineInfo.text)}
            </button>
            <button id="cp-reset-chat" class="btn btn-ghost btn-xs">초기화</button>
          </div>
        </div>

        <div id="cp-example-chips" class="cp-examples">
          ${BRILS_COPILOT.EXAMPLE_PROMPTS.map((ex, i) =>
            `<button class="cp-example-chip" data-cpex="${i}">${escapeHtml(ex.label)}</button>`
          ).join('')}
        </div>

        <div id="cp-paste-drawer" class="cp-paste-drawer" ${state.cpPasteOpen ? '' : 'hidden'}>
          <div class="cp-paste-head">
            <strong>Antigravity 채팅 응답 JSON 붙여넣기</strong>
            <button id="cp-paste-close" class="btn btn-ghost btn-xs">닫기</button>
          </div>
          <textarea id="cp-paste-textarea" class="cp-paste-ta" placeholder='{ "explanation": "...", "intuitive": {...}, "simple": {...}, "expert": {...} }'></textarea>
          <div id="cp-paste-err" class="cp-paste-err" hidden></div>
          <div class="btn-row" style="justify-content:flex-end;">
            <button id="cp-paste-apply" class="btn btn-primary btn-xs">3단계 지시서에 적용 &amp; 린터 검증</button>
          </div>
        </div>

        <div id="cp-messages" class="cp-messages">
          ${state.cpMessages.map(m => `
            <div class="cp-msg ${m.role}">
              <div class="cp-msg-meta">${m.role === 'user' ? 'USER' : m.role === 'error' ? 'ERROR' : escapeHtml(m.source || 'BRILS COPILOT')}</div>
              <div>${escapeHtml(m.text).replace(/\n/g, '<br/>')}</div>
            </div>
          `).join('')}
        </div>

        <div class="cp-composer">
          <textarea id="cp-input" class="cp-input" rows="3" placeholder="예: 5x4 2단(40개) 팔레타이징, uf1 좌표계, X/Y 11.5mm, Z 100mm, DI1~2 인터락"></textarea>
          <div class="cp-composer-foot">
            <button id="cp-toggle-paste" class="btn btn-ghost btn-xs">JSON 붙여넣기</button>
            <div class="btn-row">
              <button id="cp-copy-bridge" class="btn btn-ghost btn-sm" title="닫힌 지식(204 API + DI표 + uf1) 프롬프트 복사">Antigravity용 복사</button>
              <button id="cp-send-btn" class="btn btn-primary btn-sm" ${state.cpLoading ? 'disabled' : ''}>
                ${state.cpLoading ? '설계 생성 중...' : (state.cpEngine === 'antigravity' ? '프롬프트 복사' : '3-Tier 설계 생성')}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- Right: 3-Tier Tabs + Auto-Linter + 3-Step Setup Guide -->
      <section class="cp-result-pane">
        <div class="cp-tier-bar">
          <div class="cp-tier-tabs" role="tablist">
            <button class="cp-tier-tab ${state.cpTier === 'intuitive' ? 'active' : ''}" data-tier="intuitive">
              <span>1. 직관 모델</span>
              <span id="cp-lint-intuitive" class="pill-count ok">-</span>
            </button>
            <button class="cp-tier-tab ${state.cpTier === 'simple' ? 'active' : ''}" data-tier="simple">
              <span>2. 단순 모델</span>
              <span id="cp-lint-simple" class="pill-count ok">-</span>
            </button>
            <button class="cp-tier-tab ${state.cpTier === 'expert' ? 'active' : ''}" data-tier="expert">
              <span>3. 전문가 모델</span>
              <span id="cp-lint-expert" class="pill-count ok">-</span>
            </button>
          </div>
          <div class="btn-row">
            <button id="cp-heal-btn" class="btn btn-accent btn-sm" hidden>린터 에러 자동 수정</button>
          </div>
        </div>

        <div id="cp-result-body" class="cp-result-body"></div>
      </section>
    </div>
  `;

  // Scroll messages to bottom
  const msgEl = rootEl.querySelector('#cp-messages');
  msgEl.scrollTop = msgEl.scrollHeight;

  // Wire left chat controls
  rootEl.querySelector('#cp-open-settings').addEventListener('click', () => actions.openSettings());
  rootEl.querySelector('#cp-reset-chat').addEventListener('click', () => {
    state.cpMessages = [{
      role: 'assistant', source: 'BRILS COPILOT',
      text: '새 대화를 시작했습니다. 위 예시 칩을 클릭하거나 현장 조건을 입력해 주세요.'
    }];
    renderCopilotView(rootEl, state, actions);
  });

  rootEl.querySelectorAll('.cp-example-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = BRILS_COPILOT.EXAMPLE_PROMPTS[Number(btn.dataset.cpex)];
      rootEl.querySelector('#cp-input').value = ex.prompt;
      submitCopilot(rootEl, state, actions, ex.prompt);
    });
  });

  rootEl.querySelector('#cp-toggle-paste').addEventListener('click', () => {
    state.cpPasteOpen = !state.cpPasteOpen;
    rootEl.querySelector('#cp-paste-drawer').hidden = !state.cpPasteOpen;
  });
  rootEl.querySelector('#cp-paste-close').addEventListener('click', () => {
    state.cpPasteOpen = false;
    rootEl.querySelector('#cp-paste-drawer').hidden = true;
  });
  const pasteTa = rootEl.querySelector('#cp-paste-textarea');
  const applyPastedJson = (rawText) => {
    const raw = String(rawText || '').trim();
    if (!raw) { showToast('붙여넣을 JSON 텍스트를 입력하세요.'); return false; }
    try {
      const parsed = BRILS_COPILOT.parseResponse(raw, BRILS_ENGINE);
      state.cpResult = parsed;
      state.cpPasteOpen = false;
      state.cpMessages.push({ role: 'assistant', source: 'ANTIGRAVITY RESPONSE', text: parsed.explanation });
      renderCopilotView(rootEl, state, actions);
      const resBody = rootEl.querySelector('#cp-result-body');
      if (resBody) {
        resBody.scrollTop = 0;
        resBody.classList.add('is-flash');
        setTimeout(() => resBody.classList.remove('is-flash'), 700);
      }
      showToast(`적용 완료: ${parsed[state.cpTier].fileName} (3단계 셋업 지시서 갱신됨)`);
      return true;
    } catch (err) {
      const errBox = rootEl.querySelector('#cp-paste-err');
      if (errBox) { errBox.textContent = `JSON 파싱 오류: ${err.message}`; errBox.hidden = false; }
      showToast(`JSON 적용 오류: ${err.message}`);
      return false;
    }
  };

  rootEl.querySelector('#cp-paste-apply').addEventListener('click', () => {
    applyPastedJson(pasteTa.value);
  });

  // Auto-apply immediately when valid 3-Tier JSON is pasted into the drawer
  pasteTa.addEventListener('paste', () => {
    setTimeout(() => {
      if (/"(?:intuitive|simple|expert)"/.test(pasteTa.value)) {
        applyPastedJson(pasteTa.value);
      }
    }, 30);
  });

  const inp = rootEl.querySelector('#cp-input');
  // Auto-apply if user pastes a 3-Tier JSON directly into the main chat box!
  inp.addEventListener('paste', () => {
    setTimeout(() => {
      if (/"(?:intuitive|simple|expert)"/.test(inp.value) && inp.value.includes('{')) {
        if (applyPastedJson(inp.value)) inp.value = '';
      }
    }, 30);
  });

  rootEl.querySelector('#cp-send-btn').addEventListener('click', () => {
    if (/"(?:intuitive|simple|expert)"/.test(inp.value) && inp.value.includes('{')) {
      if (applyPastedJson(inp.value)) { inp.value = ''; return; }
    }
    submitCopilot(rootEl, state, actions);
  });
  rootEl.querySelector('#cp-copy-bridge').addEventListener('click', async () => {
    const txt = inp.value.trim() || state.cpLastPrompt;
    const prompt = BRILS_COPILOT.buildAntigravityBridgePrompt(APIS, txt, null);
    await copyText(prompt, 'Antigravity 채팅용 프롬프트(204 API + DI표 + uf1 규칙)를 복사했습니다!');
    state.cpPasteOpen = true;
    rootEl.querySelector('#cp-paste-drawer').hidden = false;
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (/"(?:intuitive|simple|expert)"/.test(inp.value) && inp.value.includes('{')) {
        if (applyPastedJson(inp.value)) { inp.value = ''; return; }
      }
      submitCopilot(rootEl, state, actions);
    }
  });

  rootEl.querySelectorAll('.cp-tier-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.cpTier = btn.dataset.tier;
      if (actions.setGlobalTier) actions.setGlobalTier(btn.dataset.tier, false);
      renderCopilotRightPane(rootEl, state, actions);
    });
  });

  rootEl.querySelector('#cp-heal-btn').addEventListener('click', () => {
    if (!state.cpResult) return;
    const tierObj = state.cpResult[state.cpTier];
    const issues = BRILS_ENGINE.lintProject(tierObj, APIS);
    const summary = issues.map(i => `- [${state.cpTier} / ${i.blockLabel} Ln ${i.line}] (${i.severity}) ${i.msg}`).join('\n');
    submitCopilot(rootEl, state, actions, state.cpLastPrompt, summary);
  });

  renderCopilotRightPane(rootEl, state, actions);
}

function renderCopilotRightPane(rootEl, state, actions) {
  const bodyEl = rootEl.querySelector('#cp-result-body');
  const healBtn = rootEl.querySelector('#cp-heal-btn');

  if (!state.cpResult) {
    ['intuitive', 'simple', 'expert'].forEach(k => {
      const el = rootEl.querySelector(`#cp-lint-${k}`);
      if (el) { el.textContent = '-'; el.className = 'pill-count ok'; }
    });
    healBtn.hidden = true;
    bodyEl.innerHTML = `<div class="cp-summary-card"><p style="color:var(--fg-muted);">좌측에서 예시 칩을 누르거나 현장 시나리오를 입력하면 <strong>직관 · 단순 · 전문가</strong> 3가지 BR_Studio 3단계 셋업 지시서가 자동 생성됩니다.</p></div>`;
    return;
  }

  const lintMap = {};
  ['intuitive', 'simple', 'expert'].forEach(k => {
    const proj = state.cpResult[k];
    const issues = BRILS_ENGINE.lintProject(proj, APIS);
    const errs = issues.filter(i => i.severity === 'error').length;
    const warns = issues.filter(i => i.severity === 'warn').length;
    lintMap[k] = { issues, errs, warns };
    const badge = rootEl.querySelector(`#cp-lint-${k}`);
    if (badge) {
      badge.textContent = errs > 0 ? `에러 ${errs}` : warns > 0 ? `경고 ${warns}` : 'OK';
      badge.className = `pill-count ${errs > 0 ? 'err' : warns > 0 ? 'warn' : 'ok'}`;
    }
  });

  rootEl.querySelectorAll('.cp-tier-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tier === state.cpTier);
  });

  const tierObj = state.cpResult[state.cpTier];
  const lintInfo = lintMap[state.cpTier];
  healBtn.hidden = lintInfo.errs === 0 && lintInfo.warns === 0;

  const tierLabels = {
    intuitive: '1. 직관 모델 — 빠른 궤적 검증',
    simple: '2. 단순 모델 — 안전 상승 + 센서 대기',
    expert: '3. 전문가 모델 — If/Elsif 블록 릴레이 + 인터락'
  };

  bodyEl.innerHTML = `
    <div class="cp-summary-card">
      <div class="btn-row" style="justify-content:space-between;">
        <div class="btn-row">
          <span class="meta-chip">${tierLabels[state.cpTier]}</span>
          <span class="badge badge-diff">${escapeHtml(tierObj.fileName)}</span>
        </div>
        <span class="pill-count ${lintInfo.errs ? 'err' : lintInfo.warns ? 'warn' : 'ok'}">
          ${lintInfo.errs ? `린터 에러 ${lintInfo.errs}건` : lintInfo.warns ? `린터 경고 ${lintInfo.warns}건` : '자동 린터 통과 (OK)'}
        </span>
      </div>
      <p style="font-size:13.5px;color:var(--fg);font-weight:600;">${escapeHtml(tierObj.summary || state.cpResult.explanation)}</p>
    </div>

    ${lintInfo.issues.length > 0 ? `
      <div class="cp-lint-strip ${lintInfo.errs ? 'has-err' : ''}">
        <strong>자동 린터 감지 항목 (${lintInfo.issues.length}건) — 상단 [린터 에러 자동 수정]으로 AI 자동 보정 가능</strong>
        ${lintInfo.issues.map(iss => `<div style="font-size:12px;">• [${escapeHtml(iss.blockLabel)} Ln ${iss.line}] ${escapeHtml(iss.msg)}</div>`).join('')}
      </div>
    ` : ''}

    <div id="cp-setup-guide-mount"></div>
  `;

  renderSetupGuide(bodyEl.querySelector('#cp-setup-guide-mount'), tierObj, {
    show3DButton: true,
    onLoadWorkbench: () => {
      actions.loadProjectIntoWorkbench(tierObj, true);
      showToast(`코파일럿 [${state.cpTier}] 모델을 워크벤치로 불러왔습니다.`);
    },
    onExportBundle: () => exportProjectBundle(tierObj),
    onLaunch3D: () => launchIn3DLab(tierObj)
  });
}

async function submitCopilot(rootEl, state, actions, overrideText, healContext = null) {
  const inp = rootEl.querySelector('#cp-input');
  const prompt = (overrideText !== undefined ? overrideText : inp.value).trim();
  if (!prompt) {
    showToast('현장 시나리오나 조건을 입력해 주세요.');
    return;
  }

  state.cpLastPrompt = prompt;
  if (!healContext) {
    state.cpMessages.push({ role: 'user', text: prompt });
    inp.value = '';
  } else {
    state.cpMessages.push({ role: 'user', text: `[Self-Healing 자동 수정]\n${healContext}` });
  }

  // Mode 1: Antigravity Chat Bridge
  if (state.cpEngine === 'antigravity') {
    const bridgePrompt = BRILS_COPILOT.buildAntigravityBridgePrompt(APIS, prompt, healContext);
    await copyText(bridgePrompt, 'Antigravity 채팅용 프롬프트(닫힌 지식 포함)를 복사했습니다!');
    state.cpPasteOpen = true;
    const demoFallback = !healContext ? BRILS_COPILOT.getOfflineDemo(prompt, BRILS_ENGINE) : null;
    if (demoFallback) {
      state.cpResult = demoFallback;
      state.cpMessages.push({
        role: 'assistant', source: 'ANTIGRAVITY BRIDGE',
        text: '프롬프트를 복사했습니다! Antigravity 채팅방에 붙여넣고 받은 JSON을 [JSON 붙여넣기] 창에 넣으세요. (예시 칩이라 먼저 오프라인 3단계 지시서를 띄워두었습니다.)'
      });
    } else {
      state.cpMessages.push({
        role: 'assistant', source: 'ANTIGRAVITY BRIDGE',
        text: '닫힌 지식(204 API + DI표 + uf1 규칙) 프롬프트를 복사했습니다. Antigravity 채팅에 붙여넣고 받은 JSON을 위 입력창에 적용하세요.'
      });
    }
    renderCopilotView(rootEl, state, actions);
    return;
  }

  // Mode 2: Gemini without key -> Offline Demo fallback
  if (state.cpEngine === 'gemini' && !state.cpGeminiKey.trim() && !healContext) {
    const demo = BRILS_COPILOT.getOfflineDemo(prompt, BRILS_ENGINE);
    if (demo) {
      state.cpResult = demo;
      state.cpMessages.push({
        role: 'assistant', source: 'OFFLINE 3-TIER DEMO',
        text: `${demo.explanation}\n\n(오프라인 데모로 즉시 시연되었습니다. 상단 엔진 배지 클릭 → Gemini API Key 입력 또는 Antigravity 브리지로 자유 시나리오를 생성하세요.)`
      });
      renderCopilotView(rootEl, state, actions);
      showToast('오프라인 3-Tier 셋업 지시서 생성 & 자동 린터 통과!');
      return;
    }
  }

  // Live Call (Gemini or Local AI)
  state.cpLoading = true;
  renderCopilotView(rootEl, state, actions);
  try {
    const sysPrompt = BRILS_COPILOT.buildSystemPrompt(APIS);
    const finalPrompt = healContext
      ? `이전 요구사항: ${prompt}\n\n자동 린터 오류:\n${healContext}\n\n모든 오류를 고친 3-Tier 순수 JSON을 다시 출력하세요.\n기존 JSON: ${JSON.stringify(state.cpResult).slice(0, 5000)}`
      : prompt;

    const rawText = state.cpEngine === 'gemini'
      ? await BRILS_COPILOT.callGemini({
          apiKey: state.cpGeminiKey,
          model: state.cpGeminiModel,
          systemPrompt: sysPrompt,
          userPrompt: finalPrompt,
          history: state.cpMessages.slice(-4)
        })
      : await BRILS_COPILOT.callLocalAI({
          endpoint: state.cpLocalUrl,
          model: state.cpLocalModel,
          systemPrompt: sysPrompt,
          userPrompt: finalPrompt,
          history: state.cpMessages.slice(-4)
        });

    const parsed = BRILS_COPILOT.parseResponse(rawText, BRILS_ENGINE);
    state.cpResult = parsed;
    state.cpMessages.push({
      role: 'assistant',
      source: state.cpEngine === 'gemini' ? `GEMINI · ${state.cpGeminiModel}` : `LOCAL AI · ${state.cpLocalModel}`,
      text: parsed.explanation
    });
    showToast('3-Tier 셋업 지시서 생성 및 자동 린터 검수 완료!');
  } catch (err) {
    state.cpMessages.push({ role: 'error', text: err.message });
    showToast(`호출 오류: ${err.message}`);
  } finally {
    state.cpLoading = false;
    renderCopilotView(rootEl, state, actions);
  }
}
