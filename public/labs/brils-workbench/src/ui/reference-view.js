// Tab 3: 원리 2D 랩 · API / I/O / Modbus 통합 사전 View

import { renderVisualLabView, stopVisualLabTimers } from './visual-lab-view.js';
import { renderApisView } from './apis-view.js';

export function stopReferenceTimers() {
  stopVisualLabTimers();
}

export function renderReferenceView(rootEl, state, actions) {
  const sub = state.refSubTab || 'sim2d';

  rootEl.innerHTML = `
    <div class="ref-shell">
      <div class="ref-subbar">
        <div class="ref-sub-pills" role="tablist">
          <button class="ref-pill ${sub === 'sim2d' ? 'active' : ''}" data-refsub="sim2d">
            원리 2D 시뮬레이터 <span class="tab-num">5</span>
          </button>
          <button class="ref-pill ${sub === 'apis' ? 'active' : ''}" data-refsub="apis">
            204 API · I/O · Modbus 사전 <span class="tab-num">204</span>
          </button>
        </div>
        <button id="ref-open-block-guide" class="btn btn-ghost btn-sm">BR_Studio 실물 블럭 팔레트 사진</button>
      </div>
      <div id="ref-content" class="ref-content"></div>
    </div>
  `;

  rootEl.querySelectorAll('[data-refsub]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.refSubTab === 'sim2d' && btn.dataset.refsub !== 'sim2d') {
        stopVisualLabTimers();
      }
      state.refSubTab = btn.dataset.refsub;
      renderReferenceView(rootEl, state, actions);
    });
  });

  rootEl.querySelector('#ref-open-block-guide').addEventListener('click', () => actions.openBlockGuide('move'));

  const contentEl = rootEl.querySelector('#ref-content');
  if (sub === 'apis') {
    renderApisView(contentEl, state, actions);
  } else {
    if (state.visualLab) state.visualLab.subMode = 'sim2d';
    renderVisualLabView(contentEl, state, actions);
  }
}
