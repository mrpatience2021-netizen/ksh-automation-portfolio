// Engine Settings Modal — Keeps the top header ultra-clean (1-row)
// Consolidates Gemini API Key, Model, Antigravity Bridge, and Local AI settings in one popover dialog.

import { escapeHtml, safeStorageSet, safeStorageDel, showToast } from './utils.js';

export function getEngineBadgeInfo(state) {
  if (state.cpEngine === 'antigravity') {
    return { text: 'Antigravity 브리지', tone: 'is-accent' };
  }
  if (state.cpEngine === 'local') {
    return { text: `Local AI · ${state.cpLocalModel || 'localhost'}`, tone: 'is-accent' };
  }
  if (state.cpGeminiKey && state.cpGeminiKey.trim()) {
    const shortModel = state.cpGeminiModel === 'gemini-2.5-pro' ? 'Gemini 2.5 Pro' : 'Gemini 2.5 Flash';
    return { text: shortModel, tone: 'is-live' };
  }
  return { text: '오프라인 데모', tone: 'is-demo' };
}

export function renderSettingsModal(modalRoot, state, onChange) {
  if (!state.settingsOpen) {
    modalRoot.innerHTML = '';
    modalRoot.hidden = true;
    return;
  }

  modalRoot.hidden = false;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
        <div class="modal-head">
          <div>
            <h2 id="settings-modal-title">AI 코파일럿 엔진 설정</h2>
            <p class="modal-sub">닫힌 지식(204 공식 API · 머신텐딩 DI · uf1 전곱 규칙)이 모든 엔진에 자동 주입됩니다</p>
          </div>
          <button class="btn btn-ghost btn-xs" data-close-modal="1">닫기</button>
        </div>

        <div class="modal-body">
          <div class="engine-radio-grid">
            <button class="engine-card ${state.cpEngine === 'gemini' ? 'active' : ''}" data-pick-engine="gemini">
              <strong>Gemini API</strong>
              <span>브라우저에서 직접 실시간 3-Tier 생성 (키 없으면 예시 4종 오프라인 데모)</span>
            </button>
            <button class="engine-card ${state.cpEngine === 'antigravity' ? 'active' : ''}" data-pick-engine="antigravity">
              <strong>프롬프트 브리지 (외부 AI)</strong>
              <span>API 키 불필요 · 닫힌 지식 프롬프트 복사 → 외부 LLM 답변 JSON 바로 적용</span>
            </button>
            <button class="engine-card ${state.cpEngine === 'local' ? 'active' : ''}" data-pick-engine="local">
              <strong>Local AI (OpenAI 호환)</strong>
              <span>로컬 LM Studio / Ollama (localhost:1234) 오프라인 연결</span>
            </button>
          </div>

          ${state.cpEngine === 'gemini' ? `
            <div class="modal-field-group">
              <div class="modal-field">
                <label for="m-gemini-key">Gemini API Key (브라우저 localStorage 저장)</label>
                <div class="btn-row">
                  <input id="m-gemini-key" type="password" class="input-sm" style="flex:1;font-family:var(--font-mono);" value="${escapeHtml(state.cpGeminiKey)}" placeholder="AIza... (비워두면 오프라인 데모 모드)" autocomplete="off" />
                  <button id="m-clear-key" class="btn btn-ghost btn-sm" title="브라우저 저장소의 API 키 즉시 삭제">키 삭제</button>
                </div>
                <span class="meta-hint">API 키는 서버로 전송되지 않으며 브라우저 로컬에만 저장됩니다. 공용 PC 사용 시 종료 전 [키 삭제]를 권장합니다.</span>
              </div>
              <div class="modal-field">
                <label for="m-gemini-model">Gemini 모델</label>
                <select id="m-gemini-model" class="select-sm">
                  <option value="gemini-2.5-flash" ${state.cpGeminiModel === 'gemini-2.5-flash' ? 'selected' : ''}>gemini-2.5-flash (빠름 · 기본 추천)</option>
                  <option value="gemini-2.5-pro" ${state.cpGeminiModel === 'gemini-2.5-pro' ? 'selected' : ''}>gemini-2.5-pro (복잡한 다중 인터락 추론)</option>
                </select>
              </div>
            </div>
          ` : ''}

          ${state.cpEngine === 'antigravity' ? `
            <div class="modal-field-group">
              <div class="modal-info-box">
                <strong>외부 AI 프롬프트 브리지 연동 방법 (무료 · API 키 불필요)</strong>
                <ol>
                  <li>코파일럿 탭에 현장 조건을 적고 <strong>[프롬프트 복사]</strong>를 누릅니다.</li>
                  <li>사용 중인 AI 채팅(Gemini · ChatGPT · Antigravity 등)에 그대로 붙여넣고 3-Tier JSON 답변을 받습니다.</li>
                  <li>받은 JSON을 코파일럿의 <strong>[JSON 붙여넣기]</strong> 창에 넣으면 3단계 셋업 지시서와 자동 린터가 즉시 렌더링됩니다.</li>
                </ol>
              </div>
            </div>
          ` : ''}

          ${state.cpEngine === 'local' ? `
            <div class="modal-field-group">
              <div class="modal-field">
                <label for="m-local-url">OpenAI 호환 Chat Completions URL</label>
                <input id="m-local-url" type="text" class="input-sm" style="font-family:var(--font-mono);" value="${escapeHtml(state.cpLocalUrl)}" />
              </div>
              <div class="modal-field">
                <label for="m-local-model">로컬 모델명</label>
                <input id="m-local-model" type="text" class="input-sm" style="font-family:var(--font-mono);" value="${escapeHtml(state.cpLocalModel)}" />
              </div>
              <span class="meta-hint">LM Studio Server 설정에서 CORS 허용(Enable CORS)을 켜야 브라우저에서 호출됩니다.</span>
            </div>
          ` : ''}
        </div>

        <div class="modal-foot">
          <span class="meta-chip">닫힌 지식 204 API 자동 주입 활성</span>
          <button class="btn btn-primary btn-sm" data-close-modal="1">적용 및 닫기</button>
        </div>
      </div>
    </div>
  `;

  modalRoot.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) {
        state.settingsOpen = false;
        onChange();
      }
    });
  });

  modalRoot.querySelectorAll('[data-pick-engine]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.cpEngine = btn.dataset.pickEngine;
      safeStorageSet('brils_cp_engine', state.cpEngine);
      onChange();
    });
  });

  const keyInp = modalRoot.querySelector('#m-gemini-key');
  if (keyInp) {
    keyInp.addEventListener('input', (e) => {
      state.cpGeminiKey = e.target.value.trim();
      safeStorageSet('brils_gemini_key', state.cpGeminiKey);
      onChange(false);
    });
  }
  const clearBtn = modalRoot.querySelector('#m-clear-key');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.cpGeminiKey = '';
      safeStorageDel('brils_gemini_key');
      showToast('저장된 Gemini API Key를 즉시 삭제했습니다.');
      onChange();
    });
  }
  const modelSel = modalRoot.querySelector('#m-gemini-model');
  if (modelSel) {
    modelSel.addEventListener('change', (e) => {
      state.cpGeminiModel = e.target.value;
      safeStorageSet('brils_gemini_model', state.cpGeminiModel);
      onChange(false);
    });
  }
  const localUrl = modalRoot.querySelector('#m-local-url');
  if (localUrl) {
    localUrl.addEventListener('input', (e) => {
      state.cpLocalUrl = e.target.value.trim();
      safeStorageSet('brils_local_url', state.cpLocalUrl);
      onChange(false);
    });
  }
  const localModel = modalRoot.querySelector('#m-local-model');
  if (localModel) {
    localModel.addEventListener('input', (e) => {
      state.cpLocalModel = e.target.value.trim();
      safeStorageSet('brils_local_model', state.cpLocalModel);
      onChange(false);
    });
  }
}
