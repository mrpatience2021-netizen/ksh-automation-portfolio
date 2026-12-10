// BR_Studio 3-Step Setup Guide Renderer (Shared by Recipes Tab & AI Copilot Tab)
// Replaces raw combinedLua code dumps with an actionable, step-by-step field checklist.

import { parseSetupGuide } from '../engine/setup-parser.js';
import { escapeHtml, highlightLua, copyText, tagCss, tagShort } from './utils.js';

export function renderSetupGuide(container, project, options = {}) {
  const guide = parseSetupGuide(project);
  const {
    show3DButton = true,
    onLoadWorkbench,
    onExportBundle,
    onLaunch3D
  } = options;

  const modbusList = guide.ioPins.modbus || [];
  const hasAnyIo = guide.ioPins.di.length > 0 || guide.ioPins.do.length > 0 || guide.ioPins.regs.length > 0 || modbusList.length > 0;
  const safetyClass = guide.coordSafety.mode === 'uf_pre' || guide.coordSafety.mode === 'hybrid'
    ? 'is-uf'
    : guide.coordSafety.mode === 'tool_post'
      ? 'is-tool'
      : 'is-neutral';

  container.innerHTML = `
    <div class="setup-guide">
      <!-- Top Safety Banner (Auto-detected Coordinate Mode) -->
      <div class="safety-banner ${safetyClass}">
        <div class="safety-banner-head">
          <span class="safety-pill">${escapeHtml(guide.coordSafety.badge)}</span>
          <span class="mono-num" style="font-size:11.5px;opacity:0.8;">Main 반복: ${guide.repeat ? 'ON (체크)' : 'OFF (해제)'} · 총 ${guide.steps.length}개 블록</span>
        </div>
        <p>${escapeHtml(guide.coordSafety.message)}</p>
      </div>

      <!-- STEP 1: Pre-Setup Checklist -->
      <section class="sg-section">
        <div class="sg-section-head">
          <span class="sg-step-num">STEP 1</span>
          <div>
            <h3>사전 준비 체크리스트</h3>
            <p class="sg-sub">코드 치기 전에 BR_Studio에서 아래 티칭 포즈 · 글로벌 변수 · I/O 배선부터 먼저 준비하세요</p>
          </div>
        </div>

        <div class="sg-prep-grid">
          <!-- 1-A. Teaching Poses -->
          <div class="sg-card">
            <div class="sg-card-head">
              <strong>티칭할 Pose / Joint (지역 변수)</strong>
              <span class="mono-num sg-count">${guide.teachPoints.length}개</span>
            </div>
            ${guide.teachPoints.length > 0
              ? `<p class="sg-card-hint">로봇을 직접 조그/핸드티칭해 아래 좌표를 <code>[변수 → 지역 변수]</code>에 저장하세요.</p>
                 <div class="teach-list">
                   ${guide.teachPoints.map((pt, i) => `
                     <label class="teach-row">
                       <input type="checkbox" class="teach-chk" data-tid="${i}" />
                       <div class="teach-info">
                         <div class="teach-top">
                           <code class="teach-name">${escapeHtml(pt.name)}</code>
                           <span class="badge badge-diff">${escapeHtml(pt.typeLabel)}</span>
                         </div>
                         <span class="teach-role">${escapeHtml(pt.role)}</span>
                       </div>
                     </label>
                   `).join('')}
                 </div>`
              : `<div class="sg-empty">별도 티칭 Pose 변수가 없습니다 (외부 통신·그리퍼 전용 스크립트).</div>`
            }
            ${guide.otherLocalVars.length > 0
              ? `<div class="sg-sub-list">
                   <span class="sg-mini-label">기타 지역 변수:</span>
                   ${guide.otherLocalVars.map(v => `<code>${escapeHtml(v.name)} (${v.typeLabel}=${escapeHtml(v.valueInit)})</code>`).join(' ')}
                 </div>`
              : ''
            }
          </div>

          <!-- 1-B. Global Variables -->
          <div class="sg-card">
            <div class="sg-card-head">
              <strong>생성할 글로벌 변수 (<code>[변수]</code> 탭)</strong>
              <span class="mono-num sg-count">${guide.globalVars.length}개</span>
            </div>
            ${guide.globalVars.length > 0
              ? `<div class="sg-table-wrap">
                   <table class="sg-table">
                     <thead><tr><th>변수명</th><th>타입</th><th>초기값</th><th>정전유지</th></tr></thead>
                     <tbody>
                       ${guide.globalVars.map(v => `
                         <tr>
                           <td>
                             <code class="var-code">${escapeHtml(v.name)}</code>
                             ${v.desc ? `<div class="sg-var-desc">${escapeHtml(v.desc)}</div>` : ''}
                           </td>
                           <td>${escapeHtml(v.typeLabel)}</td>
                           <td class="mono-num">${escapeHtml(v.valueInit)}</td>
                           <td><span class="badge ${v.persistent ? 'badge-3d' : 'badge-diff'}">${v.persistent ? '유지 (ON)' : '일반'}</span></td>
                         </tr>
                       `).join('')}
                     </tbody>
                   </table>
                 </div>`
              : `<div class="sg-empty">생성할 글로벌 변수가 없습니다 (지역 변수만으로 동작).</div>`
            }
          </div>

          <!-- 1-C. Auto-extracted I/O Pins -->
          <div class="sg-card sg-card-wide">
            <div class="sg-card-head">
              <strong>연결할 I/O 핀 &amp; 레지스터 (코드 자동 추출 · 1-based / Modbus)</strong>
              <span class="mono-num sg-count">DI ${guide.ioPins.di.length} · DO ${guide.ioPins.do.length}${guide.ioPins.regs.length ? ` · REG ${guide.ioPins.regs.length}` : ''}${modbusList.length ? ` · MODBUS ${modbusList.length}` : ''}</span>
            </div>
            ${hasAnyIo
              ? `<div class="io-pin-groups">
                   ${guide.ioPins.di.length ? `
                     <div class="io-pin-row">
                       <span class="io-dir-tag is-in">INPUT (DI)</span>
                       <div class="io-pin-chips">
                         ${guide.ioPins.di.map(d => `<span class="io-pin-badge is-in"><strong>DI${d.pin}</strong> ${escapeHtml(d.label)}</span>`).join('')}
                       </div>
                     </div>` : ''}
                   ${guide.ioPins.do.length ? `
                     <div class="io-pin-row">
                       <span class="io-dir-tag is-out">OUTPUT (DO)</span>
                       <div class="io-pin-chips">
                         ${guide.ioPins.do.map(d => `<span class="io-pin-badge is-out"><strong>DO${d.pin}</strong> ${escapeHtml(d.label)}</span>`).join('')}
                       </div>
                     </div>` : ''}
                   ${guide.ioPins.regs.length ? `
                     <div class="io-pin-row">
                       <span class="io-dir-tag is-reg">PROFINET REG</span>
                       <div class="io-pin-chips">
                         ${guide.ioPins.regs.map(r => `<span class="io-pin-badge is-reg"><strong>${r.typeName} ${r.dir} #${r.num}</strong></span>`).join('')}
                       </div>
                     </div>` : ''}
                   ${modbusList.length ? `
                     <div class="io-pin-row">
                       <span class="io-dir-tag is-reg">MODBUS TCP</span>
                       <div class="io-pin-chips">
                         ${modbusList.map(m => `<span class="io-pin-badge ${m.dir === 'WRITE' ? 'is-out' : 'is-in'}"><strong>${m.dir}</strong> ${escapeHtml(m.name)}</span>`).join('')}
                       </div>
                     </div>` : ''}
                 </div>`
              : `<div class="sg-empty">디지털 I/O 핀 호출이 없는 순수 모션/통신 스크립트입니다.</div>`
            }
          </div>
        </div>
      </section>

      <!-- STEP 2: 1:1 Block Assembly Cards -->
      <section class="sg-section">
        <div class="sg-section-head">
          <span class="sg-step-num">STEP 2</span>
          <div>
            <h3>블록별 1:1 조립 카드</h3>
            <p class="sg-sub">BR_Studio 왼쪽 프로그램 트리에서 <code>Start</code> 블록 아래로 번호 순서대로 블록을 추가하고 복사해 넣으세요</p>
          </div>
        </div>

        <div class="assembly-list">
          ${guide.steps.map((st, idx) => `
            <article class="assembly-card ${st.depth > 0 ? 'is-child' : ''} ${st.disabled ? 'is-disabled' : ''}" style="--depth:${st.depth};">
              <div class="assembly-card-head">
                <div class="assembly-card-title">
                  <span class="step-idx mono-num">#${st.stepNo}</span>
                  <span class="tag-badge ${tagCss(st.tag)}">${tagShort(st.tag)}</span>
                  <strong>${escapeHtml(st.title)}</strong>
                </div>
                ${st.copyLabel ? `<button class="btn btn-ghost btn-xs" data-copy-step="${idx}">${escapeHtml(st.copyLabel)}</button>` : ''}
              </div>
              <p class="assembly-instruction">${escapeHtml(st.instruction)}</p>
              ${st.isCondition
                ? `<div class="assembly-expr"><code>${highlightLua(st.code)}</code></div>`
                : st.isSubprogram
                  ? `<div class="assembly-expr">호출 대상 파일: <code>${escapeHtml(st.code)}</code></div>`
                  : st.isScript
                    ? `<pre class="assembly-code">${highlightLua(st.code)}</pre>`
                    : ''
              }
            </article>
          `).join('')}
        </div>
      </section>

      <!-- STEP 3: Commissioning Safety Check & Export Actions -->
      <section class="sg-section">
        <div class="sg-section-head">
          <span class="sg-step-num">STEP 3</span>
          <div>
            <h3>시운전 안전 체크 &amp; 내보내기</h3>
            <p class="sg-sub">직접 따라 치기 번거로우면 아래 버튼으로 <code>.jspf</code> 파일을 내려받아 BR_Studio에서 바로 열 수 있습니다</p>
          </div>
        </div>

        <div class="sg-finish-bar">
          <div class="sg-check-notes">
            <span>1. BR_Studio 상단 <strong>Main 반복 실행</strong>을 <strong>${guide.repeat ? 'ON' : 'OFF'}</strong>로 설정</span>
            <span>2. 첫 시운전은 반드시 <strong>전역 속도 20%</strong> + 비상정지(EMG) 손 대기</span>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" data-sg-action="workbench">워크벤치로 불러오기</button>
            <button class="btn btn-ghost" data-sg-action="export">.jspf + values.json 저장</button>
            ${show3DButton ? `<button class="btn btn-emerald" data-sg-action="sim3d">3D 랩 실행</button>` : ''}
          </div>
        </div>
      </section>
    </div>
  `;

  // Wire per-block copy buttons
  container.querySelectorAll('[data-copy-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = guide.steps[Number(btn.dataset.copyStep)];
      if (!st) return;
      copyText(st.code, `#${st.stepNo} [${st.title}] ${st.copyLabel} 완료!`);
    });
  });

  // Wire STEP 3 actions
  const wbBtn = container.querySelector('[data-sg-action="workbench"]');
  const expBtn = container.querySelector('[data-sg-action="export"]');
  const simBtn = container.querySelector('[data-sg-action="sim3d"]');
  if (wbBtn && onLoadWorkbench) wbBtn.addEventListener('click', onLoadWorkbench);
  if (expBtn && onExportBundle) expBtn.addEventListener('click', onExportBundle);
  if (simBtn && onLaunch3D) simBtn.addEventListener('click', onLaunch3D);
}
