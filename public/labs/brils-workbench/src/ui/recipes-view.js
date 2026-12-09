// Recipes Tab View — 16 Field Scenarios rendered with 3-Step BR_Studio Setup Guide

import { RECIPE_GROUPS, RECIPES, RECIPE_FLOW_MAP } from '../data/recipes-16.js';
import { APIS } from '../data/apis-204.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';
import { renderSetupGuide } from './setup-guide.js';
import { escapeHtml, exportProjectBundle, launchIn3DLab, showToast } from './utils.js';

export function renderRecipesView(rootEl, state, actions) {
  const filtered = RECIPES.filter(r => {
    if (state.recipeGroup === 'ALL') return true;
    if (state.recipeGroup === 'field_verified') return Boolean(r.fieldVerified);
    if (state.recipeGroup === 'sim3d') return r.sim3d;
    if (state.recipeGroup === 'real_only') return !r.sim3d;
    return r.group === state.recipeGroup;
  });

  if (!filtered.some(r => r.id === state.selectedRecipeId) && filtered[0]) {
    state.selectedRecipeId = filtered[0].id;
  }

  rootEl.innerHTML = `
    <div class="recipes-layout">
      <aside class="recipes-sidebar">
        <div class="panel-head">
          <h2>현장 시나리오 북</h2>
          <p class="panel-sub">상황을 선택하면 BR_Studio 3단계 셋업 지시서가 자동 생성됩니다</p>
        </div>
        <div id="recipe-filter-pills" class="chip-row">
          ${RECIPE_GROUPS.map(g =>
            `<button class="filter-chip ${state.recipeGroup === g.id ? 'active' : ''}" data-group="${g.id}">${escapeHtml(g.label)}</button>`
          ).join('')}
        </div>
        <div id="recipe-list" class="recipe-list">
          ${filtered.map(r => `
            <button class="recipe-card ${r.id === state.selectedRecipeId ? 'active' : ''} ${r.fieldVerified ? 'is-field' : ''}" data-rid="${r.id}">
              <div class="recipe-card-top">
                <span class="recipe-num">RECIPE ${r.num}</span>
                ${r.fieldVerified
                  ? `<span class="badge badge-field">현장 실증</span>`
                  : `<span class="badge ${r.sim3d ? 'badge-3d' : 'badge-real'}">${r.sim3d ? '3D 시뮬 가능' : '실장비 전용'}</span>`
                }
              </div>
              <div class="recipe-title">${escapeHtml(r.title.replace(/^⭐\s*/, ''))}</div>
              <div class="recipe-tags">
                <span class="badge badge-diff">${escapeHtml(r.difficulty)}</span>
                ${r.tags.slice(0, 3).map(t => `<span class="recipe-tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </button>
          `).join('')}
        </div>
      </aside>

      <div id="recipe-detail" class="recipe-detail"></div>
    </div>
  `;

  rootEl.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.recipeGroup = btn.dataset.group;
      renderRecipesView(rootEl, state, actions);
    });
  });

  rootEl.querySelectorAll('.recipe-card').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedRecipeId = btn.dataset.rid;
      renderRecipesView(rootEl, state, actions);
    });
  });

  renderRecipeDetailPane(rootEl.querySelector('#recipe-detail'), state, actions);
}

function renderRecipeDetailPane(container, state, actions) {
  const r = RECIPES.find(x => x.id === state.selectedRecipeId);
  if (!r || !container) return;

  const params = state.recipeParams[r.id] || {};
  const built = r.build(params);
  const flowSteps = RECIPE_FLOW_MAP[r.id] || ['초기화', '좌표 계산', '동작 실행', '완료 보고'];
  const lintIssues = BRILS_ENGINE.lintProject(built, APIS);
  const lintErrs = lintIssues.filter(i => i.severity === 'error').length;
  const lintWarns = lintIssues.filter(i => i.severity === 'warn').length;
  const lintOk = lintErrs === 0 && lintWarns === 0;

  const mediaHtml = r.media ? `
    <div class="field-media-card">
      <div class="field-media-stage">
        ${r.media.type === 'video'
          ? `<video class="field-media-el" src="${escapeHtml(r.media.src)}" poster="${escapeHtml(r.media.poster || '')}" autoplay loop muted playsinline controls onerror="this.closest('.field-media-card').style.display='none'"></video>`
          : `<img class="field-media-el" src="${escapeHtml(r.media.src)}" alt="${escapeHtml(r.title)}" onerror="this.closest('.field-media-card').style.display='none'" />`
        }
      </div>
      <div class="field-media-info">
        <div class="btn-row">
          <span class="badge badge-field">${escapeHtml(r.fieldBadge || 'BRILS 송도 현장 실증')}</span>
          <span class="pill-count ${lintOk ? 'ok' : lintErrs > 0 ? 'err' : 'warn'}">${lintOk ? '린터 검증 PASS (0 오류)' : `에러 ${lintErrs} · 경고 ${lintWarns}`}</span>
        </div>
        <h3>${escapeHtml(r.media.sourceRef || 'BRILS 송도 본사 쇼룸 실증')}</h3>
        <p class="field-media-caption">${escapeHtml(r.media.caption || '')}</p>
        <div class="recipe-tags">
          ${(r.media.tags || []).map(t => `<span class="meta-chip">${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="field-media-actions">
          <button type="button" class="btn btn-accent btn-sm" id="btn-field-open-wb">워크벤치에서 Lua · 린터 바로 열기</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-field-export">.jspf + values.json 저장</button>
        </div>
      </div>
    </div>
  ` : '';

  container.innerHTML = `
    <div class="detail-hero">
      <div class="detail-hero-top">
        <div>
          <div class="btn-row">
            <span class="recipe-num">RECIPE ${r.num}</span>
            ${r.fieldVerified
              ? `<span class="badge badge-field">BRILS 송도 실증</span>`
              : `<span class="badge ${r.sim3d ? 'badge-3d' : 'badge-real'}">${r.sim3d ? '3D 시뮬 가능' : '실장비(BR_Studio) 전용'}</span>`
            }
            <span class="badge badge-diff">${escapeHtml(r.difficulty)}</span>
            <span class="meta-chip">${escapeHtml(built.fileName)}</span>
          </div>
          <h2>${escapeHtml(r.title.replace(/^⭐\s*/, ''))}</h2>
        </div>
      </div>

      ${mediaHtml}

      <div class="flow-strip" aria-label="공정 실행 흐름">
        <span class="flow-label">공정 흐름</span>
        ${flowSteps.map((st, idx) => `${idx > 0 ? '<span class="flow-arrow">→</span>' : ''}<span class="flow-step">${idx + 1}. ${escapeHtml(st)}</span>`).join('')}
      </div>

      <div class="info-grid">
        <div class="info-card">
          <h4>쉬운 1줄 비유</h4>
          <p>${escapeHtml(r.analogy)}</p>
        </div>
        <div class="info-card">
          <h4>현장에서 언제 쓰나?</h4>
          <p>${escapeHtml(r.whenToUse)}</p>
        </div>
        <div class="info-card warn-card">
          <h4>현장 함정 주의</h4>
          <p>${escapeHtml(r.pitfall)}</p>
        </div>
      </div>
    </div>

    ${(r.params && r.params.length) ? `
      <div class="param-box">
        <div class="param-box-head">
          <h3>현장 파라미터 커스터마이징</h3>
          <span class="meta-hint">값을 변경하면 아래 3단계 셋업 지시서의 변수·I/O·블록 코드가 즉시 갱신됩니다</span>
        </div>
        <div class="param-grid">
          ${r.params.map(p => {
            const val = params[p.key];
            const convNote = p.label.includes('(mm)')
              ? `<span class="param-conv">→ BR_Studio 자동 변환: ${(Number(val) / 1000).toFixed(4)} m</span>`
              : '';
            return `
              <div class="param-field">
                <label>${escapeHtml(p.label)}</label>
                <input data-pkey="${p.key}" type="${p.type || 'number'}" value="${escapeHtml(val)}"
                  ${p.min !== undefined ? `min="${p.min}"` : ''}
                  ${p.max !== undefined ? `max="${p.max}"` : ''}
                  ${p.step !== undefined ? `step="${p.step}"` : ''} />
                ${convNote}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : ''}

    <div id="recipe-setup-guide-mount"></div>
  `;

  container.querySelectorAll('.param-field input').forEach(inp => {
    inp.addEventListener('input', () => {
      const key = inp.dataset.pkey;
      state.recipeParams[r.id][key] = inp.type === 'number' ? Number(inp.value) : inp.value;
      renderRecipeDetailPane(container, state, actions);
    });
  });

  const fieldOpenBtn = container.querySelector('#btn-field-open-wb');
  if (fieldOpenBtn) {
    fieldOpenBtn.addEventListener('click', () => {
      actions.loadProjectIntoWorkbench(built, true);
      showToast(`"${r.title.replace(/^⭐\s*/, '')}" 현장 실증 레시피를 워크벤치로 불러왔습니다.`);
    });
  }
  const fieldExportBtn = container.querySelector('#btn-field-export');
  if (fieldExportBtn) {
    fieldExportBtn.addEventListener('click', () => exportProjectBundle(built));
  }

  renderSetupGuide(container.querySelector('#recipe-setup-guide-mount'), built, {
    show3DButton: Boolean(r.sim3d),
    onLoadWorkbench: () => {
      actions.loadProjectIntoWorkbench(built, true);
      showToast(`"${r.title.replace(/^⭐\s*/, '')}" 레시피를 워크벤치로 불러왔습니다.`);
    },
    onExportBundle: () => exportProjectBundle(built),
    onLaunch3D: () => launchIn3DLab(built, r.id)
  });
}
