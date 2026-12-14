// BR_Studio Real 6-Color Block Palette & Teach UI Photo Guide Modal

import { BLOCK_PALETTE_CATEGORIES, REAL_FLOW_GALLERY } from '../data/block-catalog.js';
import { escapeHtml } from './utils.js';

export function renderBlockGuideModal(rootEl, state, onClose) {
  if (!state.blockGuideOpen) {
    rootEl.hidden = true;
    rootEl.innerHTML = '';
    return;
  }

  const activeCatId = state.blockGuideCat || 'basic';
  const isGallery = activeCatId === 'gallery';
  const activeCat = BLOCK_PALETTE_CATEGORIES.find(c => c.id === activeCatId) || BLOCK_PALETTE_CATEGORIES[1];

  rootEl.hidden = false;
  rootEl.innerHTML = `
    <div class="modal-backdrop" id="bg-backdrop">
      <div class="modal-card bg-modal-card" role="dialog" aria-modal="true" aria-label="BR_Studio 실물 블럭 팔레트 가이드">
        <div class="modal-head">
          <div>
            <h2>BR_Studio 실물 블럭 추가 가이드 (6색 팔레트 · 현장 캡처)</h2>
            <p class="panel-sub">실제 티치펜던트 우측 아이콘 바 위치와 각 블럭의 역할을 사진으로 바로 확인하세요 (사진 클릭 시 크게 확대)</p>
          </div>
          <button id="bg-close" class="btn btn-ghost btn-sm">닫기</button>
        </div>

        <div class="bg-tabs" role="tablist">
          ${BLOCK_PALETTE_CATEGORIES.map(cat => `
            <button class="bg-tab ${activeCatId === cat.id ? 'active' : ''}" data-bgcat="${cat.id}">
              <span class="bg-dot" style="background:${cat.hex};"></span>
              ${escapeHtml(cat.uiLabel)}
            </button>
          `).join('')}
          <button class="bg-tab ${isGallery ? 'active' : ''}" data-bgcat="gallery">
            <span class="bg-dot" style="background:#0f172a;"></span>
            실물 플로우 조립 예시 (2)
          </button>
        </div>

        <div class="modal-body bg-modal-body">
          ${isGallery ? `
            <div class="bg-gallery-grid">
              ${REAL_FLOW_GALLERY.map(item => `
                <article class="bg-gallery-card">
                  <div class="bg-photo-frame">
                    <img src="${item.photo}" alt="${escapeHtml(item.title)}" class="bg-photo-img" data-zoom-src="${item.photo}" data-zoom-title="${escapeHtml(item.title)}" />
                    <span class="bg-zoom-badge">클릭해서 확대</span>
                  </div>
                  <div class="bg-gallery-info">
                    <h3>${escapeHtml(item.title)}</h3>
                    <p class="bg-gallery-sub">${escapeHtml(item.subtitle)}</p>
                    <ul class="bg-takeaways">
                      ${item.takeaways.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
                    </ul>
                  </div>
                </article>
              `).join('')}
            </div>
          ` : `
            <div class="bg-cat-layout">
              <div class="bg-photo-col">
                <div class="bg-photo-frame">
                  <img src="${activeCat.photo}" alt="${escapeHtml(activeCat.uiLabel)}" class="bg-photo-img" data-zoom-src="${activeCat.photo}" data-zoom-title="${escapeHtml(activeCat.uiLabel)}" />
                  <span class="bg-zoom-badge">클릭해서 크게 보기</span>
                </div>
                <p class="bg-photo-cap">${escapeHtml(activeCat.summary)}</p>
              </div>
              <div class="bg-list-col">
                <div class="bg-cat-head">
                  <span class="bg-cat-pill" style="background:${activeCat.hex};">${escapeHtml(activeCat.uiLabel)}</span>
                  <span class="mono-num" style="font-size:12px;color:var(--text-dim);">${activeCat.blocks.length}개 블럭</span>
                </div>
                <div class="bg-block-list">
                  ${activeCat.blocks.map(b => `
                    <div class="bg-block-row">
                      <div class="bg-block-top">
                        <code class="bg-block-tag" style="border-left:3px solid ${activeCat.hex};">${escapeHtml(b.tag)}</code>
                        <span class="bg-block-ko">${escapeHtml(b.ko)}</span>
                      </div>
                      <p class="bg-block-hint">${escapeHtml(b.hint)}</p>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `}
        </div>
      </div>

      <div id="bg-lightbox" class="bg-lightbox" hidden>
        <div class="bg-lightbox-inner">
          <div class="bg-lightbox-head">
            <strong id="bg-lightbox-title"></strong>
            <button id="bg-lightbox-close" class="btn btn-primary btn-xs">축소 닫기</button>
          </div>
          <img id="bg-lightbox-img" src="" alt="확대 사진" />
        </div>
      </div>
    </div>
  `;

  rootEl.querySelector('#bg-close').addEventListener('click', onClose);
  rootEl.querySelector('#bg-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'bg-backdrop') onClose();
  });

  rootEl.querySelectorAll('.bg-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.blockGuideCat = btn.dataset.bgcat;
      renderBlockGuideModal(rootEl, state, onClose);
    });
  });

  const lb = rootEl.querySelector('#bg-lightbox');
  const lbImg = rootEl.querySelector('#bg-lightbox-img');
  const lbTitle = rootEl.querySelector('#bg-lightbox-title');
  rootEl.querySelectorAll('.bg-photo-img').forEach(img => {
    img.addEventListener('click', () => {
      lbImg.src = img.dataset.zoomSrc;
      lbTitle.textContent = img.dataset.zoomTitle || '';
      lb.hidden = false;
    });
  });
  rootEl.querySelector('#bg-lightbox-close').addEventListener('click', () => { lb.hidden = true; });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.hidden = true; });
}
