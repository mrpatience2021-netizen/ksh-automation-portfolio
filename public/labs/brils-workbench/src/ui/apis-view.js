// 204 API Korean Intent Reverse Searcher & DUCO I/O · CIO Code Dictionary

import { API_CATEGORIES, INTENT_CHIPS, APIS, IO_REFERENCE } from '../data/apis-204.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';
import { escapeHtml, highlightLua, copyText } from './utils.js';

export function renderApisView(rootEl, state, actions) {
  rootEl.innerHTML = `
    <div class="apis-topbar">
      <div class="search-box">
        <svg class="search-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input id="api-search-input" type="text" value="${escapeHtml(state.apiQuery)}" placeholder="하고 싶은 동작을 한글로 검색하세요 (예: 위로 5cm, 그리퍼, PLC, 비전, 힘 제어, 충돌, 타이머)" />
        <button id="api-search-clear" class="btn btn-ghost btn-xs" ${state.apiQuery ? '' : 'hidden'}>지우기</button>
      </div>
      <div class="api-mode-pills">
        <button id="btn-toggle-core12" class="pill-toggle ${state.apiCore12Only ? 'active' : ''}">핵심 12개만</button>
        <button id="btn-toggle-sim3d-api" class="pill-toggle ${state.apiSim3dOnly ? 'active' : ''}">3D 호환만</button>
        <button id="btn-toggle-io-dict" class="pill-toggle ${state.ioDictMode ? 'active' : ''}">I/O · Modbus · CIO 사전</button>
      </div>
    </div>

    <div id="api-intent-chips" class="intent-bar">
      ${INTENT_CHIPS.map((c, idx) => `<button class="intent-chip" data-iidx="${idx}">${escapeHtml(c.label)}</button>`).join('')}
    </div>
    <div id="api-cat-pills" class="cat-bar">
      ${API_CATEGORIES.map(c => `<button class="cat-pill ${state.apiCat === c.id ? 'active' : ''}" data-cat="${c.id}">${escapeHtml(c.ko)}</button>`).join('')}
    </div>

    <div id="api-catalog-view" class="api-layout" ${state.ioDictMode ? 'hidden' : ''}>
      <div class="api-list-pane">
        <div class="api-list-meta">
          <span id="api-match-count" class="mono-num">204개 API</span>
          <span class="meta-hint">항목을 선택하면 단위 규칙·예제·함정을 확인하고 워크벤치에 바로 삽입합니다</span>
        </div>
        <div id="api-list" class="api-list"></div>
      </div>
      <aside id="api-detail" class="api-detail"></aside>
    </div>

    <div id="io-dict-view" class="io-dict-view" ${state.ioDictMode ? '' : 'hidden'}></div>
  `;

  // Wire top search & filter controls
  const inp = rootEl.querySelector('#api-search-input');
  inp.addEventListener('input', () => {
    state.apiQuery = inp.value;
    state.ioDictMode = false;
    updateApiResults(rootEl, state, actions);
  });
  rootEl.querySelector('#api-search-clear').addEventListener('click', () => {
    state.apiQuery = '';
    inp.value = '';
    updateApiResults(rootEl, state, actions);
  });
  rootEl.querySelector('#btn-toggle-core12').addEventListener('click', () => {
    state.apiCore12Only = !state.apiCore12Only;
    state.ioDictMode = false;
    renderApisView(rootEl, state, actions);
  });
  rootEl.querySelector('#btn-toggle-sim3d-api').addEventListener('click', () => {
    state.apiSim3dOnly = !state.apiSim3dOnly;
    state.ioDictMode = false;
    renderApisView(rootEl, state, actions);
  });
  rootEl.querySelector('#btn-toggle-io-dict').addEventListener('click', () => {
    state.ioDictMode = !state.ioDictMode;
    renderApisView(rootEl, state, actions);
  });

  rootEl.querySelectorAll('.intent-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const chip = INTENT_CHIPS[Number(btn.dataset.iidx)];
      if (chip.filter === 'core12') {
        state.apiCore12Only = !state.apiCore12Only;
        state.apiQuery = '';
      } else {
        state.apiCore12Only = false;
        state.apiCat = 'ALL';
        state.apiQuery = chip.query;
      }
      state.ioDictMode = false;
      renderApisView(rootEl, state, actions);
    });
  });

  rootEl.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.apiCat = btn.dataset.cat;
      state.ioDictMode = false;
      renderApisView(rootEl, state, actions);
    });
  });

  if (state.ioDictMode) {
    renderIoDictionary(rootEl.querySelector('#io-dict-view'));
  } else {
    updateApiResults(rootEl, state, actions);
  }
}

function updateApiResults(rootEl, state, actions) {
  const customApis = (state.project ? BRILS_ENGINE.extractCustomFunctions(state.project.tasks) : []).map(f => ({
    name: f.name, sig: f.sig, cat: 'Custom', core12: false, sim3d: 'partial',
    ko: '현재 워크벤치 .jspf 스크립트 안에 직접 정의한 사용자 함수입니다 (BR_Studio Custom 자동 감지).',
    intent: `${f.name} 사용자 함수 custom`, unit: '', example: f.sig, pitfall: ''
  }));
  const allApis = [...customApis, ...APIS];

  const tokens = state.apiQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = allApis.filter(api => {
    if (state.apiCore12Only && !api.core12) return false;
    if (state.apiSim3dOnly && api.sim3d === 'real_only') return false;
    if (state.apiCat !== 'ALL' && api.cat !== state.apiCat) return false;
    if (!tokens.length) return true;
    const hay = `${api.name} ${api.sig} ${api.cat} ${api.ko} ${api.intent}`.toLowerCase();
    return tokens.some(tok => hay.includes(tok));
  }).sort((a, b) => {
    const score = (api) => {
      let s = api.core12 ? 3 : 0;
      const hay = `${api.name} ${api.ko} ${api.intent}`.toLowerCase();
      tokens.forEach(tok => {
        if (api.name.toLowerCase().includes(tok)) s += 8;
        if (hay.includes(tok)) s += 4;
      });
      return s;
    };
    return score(b) - score(a);
  });

  rootEl.querySelector('#api-match-count').textContent = `${filtered.length} / ${allApis.length}개 API`;
  rootEl.querySelector('#api-search-clear').hidden = !state.apiQuery;

  if (!filtered.some(a => a.name === state.selectedApiName) && filtered[0]) {
    state.selectedApiName = filtered[0].name;
  }

  const listEl = rootEl.querySelector('#api-list');
  listEl.innerHTML = filtered.map(a => `
    <button class="api-card ${a.name === state.selectedApiName ? 'active' : ''}" data-aname="${escapeHtml(a.name)}">
      <div class="api-card-head">
        <span class="api-card-name">${escapeHtml(a.name)}</span>
        <div class="btn-row">
          ${a.core12 ? '<span class="badge badge-core">핵심 12</span>' : ''}
          <span class="badge ${a.sim3d === 'full' ? 'badge-3d' : a.sim3d === 'partial' ? 'badge-core' : 'badge-real'}">
            ${a.sim3d === 'full' ? '3D 가능' : a.sim3d === 'partial' ? '부분 변환' : '실장비'}
          </span>
        </div>
      </div>
      <div class="api-card-sig">${escapeHtml(a.sig)}</div>
      <div class="api-card-ko">${escapeHtml(a.ko)}</div>
    </button>
  `).join('') || `<div style="padding:24px;color:var(--fg-muted);">검색 결과가 없습니다. 다른 한글 표현(예: 이동, 그리퍼, PLC, 힘)으로 검색해 보세요.</div>`;

  listEl.querySelectorAll('.api-card').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedApiName = btn.dataset.aname;
      updateApiResults(rootEl, state, actions);
    });
  });

  const sel = filtered.find(a => a.name === state.selectedApiName) || allApis.find(a => a.name === state.selectedApiName);
  const detailEl = rootEl.querySelector('#api-detail');
  if (!sel) { detailEl.innerHTML = ''; return; }

  detailEl.innerHTML = `
    <div class="btn-row">
      <span class="meta-chip">${escapeHtml(sel.cat)}</span>
      ${sel.core12 ? '<span class="badge badge-core">현업 95% 핵심 12 API</span>' : ''}
      <span class="badge ${sel.sim3d === 'full' ? 'badge-3d' : sel.sim3d === 'partial' ? 'badge-core' : 'badge-real'}">
        ${sel.sim3d === 'full' ? '3D 시뮬 가능' : sel.sim3d === 'partial' ? '3D 부분 변환 가능' : '실장비(BR_Studio) 전용'}
      </span>
    </div>
    <h3>${escapeHtml(sel.name)}</h3>
    <p style="color:var(--fg-secondary);font-size:13.5px;line-height:1.6;">${escapeHtml(sel.ko)}</p>

    <div class="api-box">
      <h4>BR_Studio 공식 SCRIPT 형식</h4>
      <pre>${highlightLua(sel.sig)}</pre>
    </div>

    ${sel.unit ? `<div class="api-box"><h4>단위 &amp; 채널 규칙</h4><div style="font-size:13px;color:var(--emerald);font-weight:600;">${escapeHtml(sel.unit)}</div></div>` : ''}

    <div class="api-box">
      <h4>실전 사용 예제</h4>
      <pre>${highlightLua(sel.example)}</pre>
    </div>

    ${sel.pitfall ? `<div class="api-pitfall"><strong>실수 주의:</strong> ${escapeHtml(sel.pitfall)}</div>` : ''}

    <div class="btn-row" style="margin-top:4px;">
      <button id="btn-api-insert" class="btn btn-primary" style="flex:1;justify-content:center;">워크벤치 스크립트에 삽입</button>
      <button id="btn-api-copy" class="btn btn-ghost">예제 복사</button>
    </div>
  `;

  detailEl.querySelector('#btn-api-insert').addEventListener('click', () => {
    actions.insertSnippetIntoWorkbench('\n' + sel.example);
  });
  detailEl.querySelector('#btn-api-copy').addEventListener('click', () => {
    copyText(sel.example, `${sel.name} 예제를 복사했습니다.`);
  });
}

function renderIoDictionary(el) {
  el.innerHTML = `
    <div>
      <h2 style="font-size:17px;font-weight:800;letter-spacing:-0.02em;margin-bottom:6px;">DUCO / BRILS 1-Based 인터페이스 채널 전체 매핑</h2>
      <p style="font-size:13px;color:var(--fg-secondary);margin-bottom:14px;">
        <code>br-studio.pages.dev</code>의 모든 I/O·필드버스 채널은 <strong>1번부터 시작(1-based)</strong>합니다. 기존 3D 랩(0-based)과 혼동하지 마세요.
      </p>
      <table class="io-table">
        <thead><tr><th>탭</th><th>INPUT</th><th>OUTPUT</th><th>저장 위치</th><th>연동 Lua API</th><th>현장 주의사항</th></tr></thead>
        <tbody>
          ${IO_REFERENCE.channels.map(c => `
            <tr>
              <td><strong style="color:var(--accent);">${c.tab}</strong></td>
              <td><code>${c.inRange}</code></td>
              <td><code>${c.outRange}</code></td>
              <td>${escapeHtml(c.storage)}</td>
              <td><code>${escapeHtml(c.apis.join(' / '))}</code></td>
              <td>${escapeHtml(c.note)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div style="margin-top:22px;">
      <h2 style="font-size:17px;font-weight:800;letter-spacing:-0.02em;margin-bottom:6px;">산업용 Modbus/TCP · BRILS LAN1/LAN2 망 분리 &amp; OnRobot 레지스터 맵</h2>
      <p style="font-size:13px;color:var(--fg-secondary);margin-bottom:12px;">
        실물 BRILS 중앙관리(<code>:7200</code>)·티칭UI(<code>:7000</code>)와 OnRobot Compute Box(<code>192.168.1.1</code>, <strong>Slave ID 65</strong>, 4x 홀딩 레지스터) 연동 기준입니다.
      </p>
      <table class="io-table" style="margin-bottom:14px;">
        <thead><tr><th>설정 항목</th><th>비유</th><th>셋팅 표준</th><th>현장 적용 예시 (BRILS · MELSEC)</th></tr></thead>
        <tbody>
          ${(IO_REFERENCE.modbusStandards || []).map(r => `
            <tr>
              <td><strong style="color:var(--accent);">${escapeHtml(r.item)}</strong></td>
              <td>${escapeHtml(r.analogy)}</td>
              <td>${escapeHtml(r.standard)}</td>
              <td><code>${escapeHtml(r.example)}</code></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <table class="io-table" style="margin-bottom:14px;">
        <thead><tr><th>BRILS 포트</th><th>방식</th><th>할당 IP</th><th>넷마스크</th><th>용도 및 IP 충돌 방지 원리</th></tr></thead>
        <tbody>
          ${(IO_REFERENCE.brilsLanSplit || []).map(r => `
            <tr>
              <td><strong style="color:var(--emerald);">${escapeHtml(r.port)}</strong></td>
              <td>${escapeHtml(r.mode)}</td>
              <td><code>${escapeHtml(r.ip)}</code></td>
              <td><code>${escapeHtml(r.mask)}</code></td>
              <td>${escapeHtml(r.role)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h3 style="font-size:14px;font-weight:700;margin:10px 0 6px;">OnRobot Compute Box 레지스터 비교표 (Slave ID: 65 · Holding 4x)</h3>
      <table class="io-table">
        <thead><tr><th>등록 이름 (RG2 기준)</th><th>주소</th><th>방향</th><th>집게형 RG2 (직접 실습)</th><th>마그네틱 MG10 (참고 비교)</th></tr></thead>
        <tbody>
          ${(IO_REFERENCE.onrobotRegs || []).map(r => `
            <tr>
              <td><code>${escapeHtml(r.name)}</code></td>
              <td><strong>${escapeHtml(r.addr)}</strong></td>
              <td>${escapeHtml(r.dir)}</td>
              <td>${escapeHtml(r.rg2)}</td>
              <td style="color:var(--fg-secondary);">${escapeHtml(r.mg10)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="cio-grid" style="margin-top:20px;">
      <div class="cio-card">
        <h3>CIO INPUT 기능 코드 (14종 · 1~8번 포트 할당)</h3>
        <div class="cio-chips">
          ${IO_REFERENCE.cioIn.map(c => `<div class="cio-chip"><span class="cio-code">${c.code}</span><span>${escapeHtml(c.label)}</span></div>`).join('')}
        </div>
      </div>
      <div class="cio-card">
        <h3>CIO OUTPUT 기능 코드 (16종 · 1~8번 포트 할당)</h3>
        <div class="cio-chips">
          ${IO_REFERENCE.cioOut.map(c => `<div class="cio-chip"><span class="cio-code">${c.code}</span><span>${escapeHtml(c.label)}</span></div>`).join('')}
        </div>
      </div>
    </div>
  `;
}
