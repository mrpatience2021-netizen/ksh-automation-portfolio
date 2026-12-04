// 기초 2D 랩 (Visual 2D Lab) — Pure SVG + CSS Animation + Vanilla JS
// 5 Interactive Simulators for intuitive mastery of BRILS Cobot Lua fundamentals:
// 1) pose_trans 앞/뒤 방향 (Tool 후곱 -Z vs User Frame uf1 전곱 +Z)
// 2) wk_cnt 계란판 (몫/나머지 3D 배열 계산)
// 3) safe_up 안전 상승 충돌 비교 (직선 충돌 vs 수직 5cm 회피)
// 4) 머신텐딩 DI 신호등 인터락 (DI3 / DI5 / DI8 / DI9)
// 5) 그리퍼 TCP · 페이로드 · I/O 셋팅 (회전축 오프셋 · 무게 등록 · DO/sleep/DI)

import { escapeHtml, highlightLua, copyText } from './utils.js';
import { renderBuilder5View } from './builder-5step-view.js';

const LAB_CARDS = [
  {
    id: 'pose_trans',
    num: '01',
    title: 'pose_trans 앞/뒤 방향',
    sub: 'Tool 후곱(-Z) vs uf1 전곱(+Z)'
  },
  {
    id: 'wk_cnt',
    num: '02',
    title: 'wk_cnt 계란판 배열',
    sub: '숫자 1개로 몫·나머지 3D 적재'
  },
  {
    id: 'safe_up',
    num: '03',
    title: 'safe_up 안전 상승',
    sub: '대각선 충돌 vs 수직 5cm 회피'
  },
  {
    id: 'mt_interlock',
    num: '04',
    title: '머신텐딩 DI 인터락',
    sub: 'DI3·DI5·DI8·DI9 신호등 검증'
  },
  {
    id: 'gripper_tcp',
    num: '05',
    title: '그리퍼 TCP·페이로드·I/O',
    sub: '회전축(TCP) · 무게 · DO/DI 셋팅'
  }
];

let eggTimer = null;
let animTimer = null;

export function stopVisualLabTimers() {
  if (eggTimer) { clearInterval(eggTimer); eggTimer = null; }
  if (animTimer) { clearTimeout(animTimer); animTimer = null; }
}

function ensureLabState(state) {
  if (!state.visualLab) {
    state.visualLab = {
      subMode: 'sim2d', // 'sim2d' | 'builder5'
      activeSim: 'pose_trans',
      // 1) pose_trans
      ptMode: 'tool_post', // 'tool_post' | 'uf_pre'
      ptAprMm: 50,
      ptLifted: false,
      ptPrevLiftPx: 0,
      // 2) wk_cnt
      eggCols: 5,
      eggRows: 4,
      eggLayers: 2,
      eggCnt: 0,
      eggPlaying: false,
      // 3) safe_up
      suMode: 'idle', // 'idle' | 'danger' | 'safe'
      suPhase: 0,
      suPrevX: 150,
      suPrevY: 260,
      // 4) mt_interlock
      mtDi3: true,
      mtDi5: false,
      mtDi8: true,
      mtDi9: true,
      mtPrevDoorY: 0,
      mtPrevJawDelta: 0,
      mtPrevArmX: 215,
      mtPrevArmY: 188,
      mtStatus: 'idle', // 'idle' | 'blocked' | 'entering' | 'success' | 'discharged'
      mtReason: '아래 DI 스위치를 켜고 [로봇 투입 테스트]를 눌러 인터락을 확인해 보세요.',
      // 5) gripper_tcp
      grTcpMm: 150,
      grPivot: 'idle', // 'idle' | 'flange' | 'tcp'
      grAngle: 0,
      grPrevAngle: 0,
      grPayloadSet: true,
      grDo1: false,
      grDi1: false,
      grIoPhase: 'open', // 'open' | 'closing' | 'closed' | 'opening'
      grPrevJawGap: 20
    };
  }
  return state.visualLab;
}

export function renderVisualLabView(rootEl, state, actions) {
  const vl = ensureLabState(state);
  if (!vl.subMode) vl.subMode = 'sim2d';
  if (!vl.eggPlaying && eggTimer) { clearInterval(eggTimer); eggTimer = null; }

  const isSim = vl.subMode === 'sim2d';

  rootEl.innerHTML = `
    <div class="vlab-wrap ${isSim ? '' : 'is-builder-mode'}">
      <!-- Top 2-Way Segmented Switcher (Zero Extra Main Tabs) -->
      <div class="vlab-mode-bar">
        <div class="vlab-seg-switch" role="tablist" aria-label="기초 2D 랩 모드 선택">
          <button type="button" class="vlab-seg-btn ${isSim ? 'active' : ''}" data-submode="sim2d" role="tab" aria-selected="${isSim}">
            <span class="vlab-seg-num mono-num">1</span>
            <span>2D 원리 시뮬레이터</span>
            <span class="vlab-seg-badge">5종</span>
          </button>
          <button type="button" class="vlab-seg-btn ${!isSim ? 'active' : ''}" data-submode="builder5" role="tab" aria-selected="${!isSim}">
            <span class="vlab-seg-num mono-num">2</span>
            <span>5단계 코드 조립 빌더</span>
            <span class="vlab-seg-badge">실시간 Lua</span>
          </button>
        </div>
        <p class="vlab-mode-hint">
          ${isSim
            ? '눈으로 5대 핵심 원리를 익힌 뒤, 오른쪽 [5단계 코드 조립 빌더]에서 직접 코드를 조립해 보세요.'
            : '1~5단계 빈칸을 위에서 아래로 채우면 우측에 브릴스 공식 Lua 코드가 실시간 누적됩니다.'}
        </p>
      </div>

      ${isSim ? `
        <!-- Top 4-Card Principle Switcher -->
        <div class="vlab-switcher" role="tablist" aria-label="기초 2D 원리 선택">
          ${LAB_CARDS.map(c => `
            <button class="vlab-card-btn ${vl.activeSim === c.id ? 'active' : ''}" data-sim="${c.id}" role="tab" aria-selected="${vl.activeSim === c.id}">
              <span class="vlab-card-num mono-num">${c.num}</span>
              <div class="vlab-card-text">
                <strong>${escapeHtml(c.title)}</strong>
                <span>${escapeHtml(c.sub)}</span>
              </div>
            </button>
          `).join('')}
        </div>

        <!-- Main Stage: Left 2D SVG Canvas | Right Controls + Core Formula + Lua Code -->
        <div id="vlab-stage" class="vlab-stage"></div>
      ` : `
        <!-- 5-Step Guided Builder Host -->
        <div id="vlab-builder-host" class="vlab-builder-host"></div>
      `}
    </div>
  `;

  rootEl.querySelectorAll('.vlab-seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.submode;
      if (vl.subMode === next) return;
      stopVisualLabTimers();
      vl.eggPlaying = false;
      vl.subMode = next;
      renderVisualLabView(rootEl, state, actions);
    });
  });

  if (!isSim) {
    renderBuilder5View(rootEl.querySelector('#vlab-builder-host'), state, actions);
    return;
  }

  rootEl.querySelectorAll('.vlab-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      stopVisualLabTimers();
      vl.eggPlaying = false;
      vl.activeSim = btn.dataset.sim;
      renderVisualLabView(rootEl, state, actions);
    });
  });

  const stage = rootEl.querySelector('#vlab-stage');
  if (vl.activeSim === 'pose_trans') renderPoseTransSim(stage, vl, actions);
  else if (vl.activeSim === 'wk_cnt') renderWkCntSim(stage, vl, actions);
  else if (vl.activeSim === 'safe_up') renderSafeUpSim(stage, vl, actions);
  else if (vl.activeSim === 'mt_interlock') renderMtInterlockSim(stage, vl, actions);
  else if (vl.activeSim === 'gripper_tcp') renderGripperTcpSim(stage, vl, actions);
}

// =========================================================================
// 1) pose_trans 앞/뒤 방향 시뮬레이터 (TCP 후곱 vs uf1 전곱)
// =========================================================================
function renderPoseTransSim(stage, vl, actions) {
  const isTool = vl.ptMode === 'tool_post';
  const aprM = Number((vl.ptAprMm / 1000).toFixed(4));
  const liftPx = vl.ptLifted ? Math.round((vl.ptAprMm / 150) * 115 + 28) : 0;
  const startLiftPx = vl.ptPrevLiftPx ?? liftPx;
  vl.ptPrevLiftPx = liftPx;
  const gripperY = 235 - liftPx;
  const arrowTopY = gripperY + 32;
  const arrowBotY = 267;

  const luaCode = isTool
    ? `-- [Tool 후곱] 기준점(ST_pose)이 앞! 하향 그리퍼 위로 들기 = -Z\napr = pose_trans(ST_pose, {0, 0, -${aprM}, 0, 0, 0})\nmovel(apr, 0.4, 0.4)`
    : `-- [uf1 전곱] 오프셋이 앞, 기준점(p1000)이 뒤! 테이블 수직 상승 = +Z\napr = pose_trans({0, 0, ${aprM}, 0, 0, 0}, p1000)\nmovel(apr, 0.4, 0.4, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)`;

  stage.innerHTML = `
    <div class="vlab-canvas-card">
      <div class="vlab-canvas-head">
        <div>
          <h3>${isTool ? 'Tool(TCP) 기준 후곱 — 그리퍼 손끝 축으로 상승' : 'User Frame(uf1) 기준 전곱 — 테이블 수직 축으로 상승'}</h3>
          <p class="meta-hint">측면 도식 · 그리퍼가 바닥을 내려다볼 때 Z축 화살표 방향을 눈으로 비교하세요</p>
        </div>
        <span class="badge ${isTool ? 'badge-core' : 'badge-3d'}">${isTool ? '위로 들기 = -Z' : '위로 들기 = +Z'}</span>
      </div>

      <div class="vlab-svg-box">
        <svg viewBox="0 0 560 360" class="vlab-svg" role="img" aria-label="pose_trans 2D 측면 도식">
          <defs>
            <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
            </marker>
            <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
            </marker>
            <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
          </defs>

          <!-- Background Grid -->
          <rect x="0" y="0" width="560" height="360" fill="transparent" />
          <line x1="40" y1="305" x2="520" y2="305" stroke="var(--border-strong)" stroke-width="2" />
          <rect x="60" y="305" width="440" height="22" rx="4" fill="var(--surface-subtle)" stroke="var(--border-strong)" />
          <text x="280" y="320" text-anchor="middle" font-size="11.5" fill="var(--fg-muted)" font-family="var(--font-sans)">작업 테이블 / 지그 바닥면 (Base · uf1 기준면)</text>

          <!-- Workpiece on table -->
          <rect x="242" y="268" width="76" height="37" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8" />
          <text x="280" y="291" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">작업물</text>
          <circle cx="280" cy="268" r="4" fill="var(--accent)" />
          <text x="330" y="274" font-size="11" font-family="var(--font-mono)" fill="var(--fg-secondary)">${isTool ? 'ST_pose (기준점)' : 'p1000 (uf1 기준점)'}</text>

          <!-- User Frame uf1 Triad on Table Left -->
          <g transform="translate(95, 295)" opacity="${isTool ? '0.45' : '1'}">
            <line x1="0" y1="0" x2="0" y2="-68" stroke="#059669" stroke-width="${isTool ? '1.8' : '3'}" marker-end="url(#arr-green)" />
            <line x1="0" y1="0" x2="58" y2="0" stroke="#2563EB" stroke-width="2" marker-end="url(#arr-blue)" />
            <text x="-8" y="-74" font-size="12" font-weight="800" fill="#059669" font-family="var(--font-mono)">+Z (위)</text>
            <text x="64" y="4" font-size="11" font-weight="700" fill="#2563EB" font-family="var(--font-mono)">+X</text>
            <text x="0" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg-secondary)">uf1 좌표계</text>
          </g>

          <!-- Motion Lift Trail Arrow -->
          ${vl.ptLifted ? `
            <line x1="280" y1="${arrowBotY}" x2="280" y2="${arrowTopY + 6}" stroke="${isTool ? '#D97706' : '#059669'}" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#${isTool ? 'arr-amber' : 'arr-green'})" />
            <rect x="294" y="${Math.round((arrowBotY + arrowTopY) / 2) - 13}" width="160" height="24" rx="6" fill="var(--surface)" stroke="${isTool ? '#D97706' : '#059669'}" />
            <text x="374" y="${Math.round((arrowBotY + arrowTopY) / 2) + 3}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--font-mono)" fill="${isTool ? '#B45309' : '#059669'}">
              ${isTool ? `Tool -Z (-${aprM}m)` : `uf1 +Z (+${aprM}m)`}
            </text>
          ` : ''}

          <!-- Animated Robot Wrist & Gripper Group -->
          <g id="vl-pt-gripper" class="svg-move-smooth" style="transform: translateY(${-startLiftPx}px);">
            <!-- Arm Link -->
            <rect x="266" y="40" width="28" height="150" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2" />
            <circle cx="280" cy="190" r="14" fill="var(--surface-subtle)" stroke="var(--fg-muted)" stroke-width="2" />
            <!-- Flange / Gripper Body -->
            <rect x="252" y="202" width="56" height="24" rx="5" fill="var(--ink)" />
            <text x="280" y="218" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink-fg)" font-family="var(--font-mono)">TCP</text>
            <!-- Gripper Fingers -->
            <rect x="256" y="226" width="8" height="38" rx="3" fill="var(--fg-secondary)" />
            <rect x="296" y="226" width="8" height="38" rx="3" fill="var(--fg-secondary)" />
            <!-- TCP Tip Dot -->
            <circle cx="280" cy="264" r="4.5" fill="#D97706" />

            <!-- Tool Coordinate Arrows attached to Gripper -->
            <g opacity="${isTool ? '1' : '0.35'}">
              <line x1="234" y1="226" x2="234" y2="274" stroke="#DC2626" stroke-width="2" stroke-dasharray="3 2" />
              <text x="226" y="276" text-anchor="end" font-size="11" font-weight="700" fill="#DC2626" font-family="var(--font-mono)">Tool +Z (바닥)</text>
              <line x1="234" y1="220" x2="234" y2="176" stroke="#D97706" stroke-width="${isTool ? '3' : '1.8'}" marker-end="url(#arr-amber)" />
              <text x="226" y="180" text-anchor="end" font-size="11.5" font-weight="800" fill="#B45309" font-family="var(--font-mono)">Tool -Z (위)</text>
            </g>
          </g>
        </svg>
      </div>
    </div>

    <aside class="vlab-ctrl-card">
      <div class="vlab-ctrl-block">
        <h4>1. 좌표계 기준 전환</h4>
        <div class="vlab-toggle-pair">
          <button class="vlab-mode-btn ${isTool ? 'active' : ''}" data-ptmode="tool_post">
            <strong>기준점이 앞: Tool 후곱</strong>
            <span>pose_trans(기준점, 오프셋) → -Z 상승</span>
          </button>
          <button class="vlab-mode-btn ${!isTool ? 'active' : ''}" data-ptmode="uf_pre">
            <strong>기준점이 뒤: uf1 전곱</strong>
            <span>pose_trans(오프셋, 기준점) → +Z 상승</span>
          </button>
        </div>
      </div>

      <div class="vlab-ctrl-block">
        <div class="vlab-slider-head">
          <h4>2. 어프로치 높이 조절</h4>
          <span class="mono-num vlab-val-pill">${vl.ptAprMm} mm → ${isTool ? `-${aprM}` : `+${aprM}`} m</span>
        </div>
        <input id="vl-pt-slider" type="range" min="20" max="150" step="5" value="${vl.ptAprMm}" class="vlab-slider" />
        <div class="btn-row" style="margin-top:8px;">
          <button id="vl-pt-play" class="btn btn-primary" style="flex:1;justify-content:center;">${vl.ptLifted ? '원위치로 하강' : '동작 재생 (어프로치 상승)'}</button>
        </div>
      </div>

      <div class="vlab-formula-box ${isTool ? 'is-amber' : 'is-green'}">
        <strong>1줄 핵심 공식</strong>
        <p>${isTool
          ? '그리퍼(손전등)가 바닥(+Z)을 비추고 있으므로, 뒤로 빼서 위로 올리려면 <strong>음수(-Z)</strong>를 넣습니다.'
          : '테이블(uf1)은 하늘이 <strong>+Z</strong>이므로, 오프셋을 앞에 곱하면 직관대로 <strong>양수(+Z)</strong>로 위로 뜹니다.'}</p>
      </div>

      <div class="vlab-code-box">
        <div class="vlab-code-head">
          <span>실제 BR_Studio Lua 코드 (실시간 mm → m)</span>
          <button id="vl-pt-copy" class="btn btn-ghost btn-xs">복사</button>
        </div>
        <pre class="vlab-pre">${highlightLua(luaCode)}</pre>
      </div>
    </aside>
  `;

  const ptGrip = stage.querySelector('#vl-pt-gripper');
  if (ptGrip && startLiftPx !== liftPx) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ptGrip.style.transform = `translateY(${-liftPx}px)`;
      });
    });
  }

  stage.querySelectorAll('[data-ptmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      vl.ptMode = btn.dataset.ptmode;
      vl.ptLifted = true;
      renderPoseTransSim(stage, vl, actions);
    });
  });

  stage.querySelector('#vl-pt-slider').addEventListener('input', (e) => {
    vl.ptAprMm = Number(e.target.value);
    vl.ptLifted = true;
    renderPoseTransSim(stage, vl, actions);
  });

  stage.querySelector('#vl-pt-play').addEventListener('click', () => {
    if (vl.ptLifted) {
      vl.ptLifted = false;
      renderPoseTransSim(stage, vl, actions);
    } else {
      vl.ptLifted = true;
      renderPoseTransSim(stage, vl, actions);
    }
  });

  stage.querySelector('#vl-pt-copy').addEventListener('click', () => {
    copyText(luaCode, 'pose_trans Lua 예제를 복사했습니다.');
  });
}

// =========================================================================
// 2) wk_cnt 계란판(몫/나머지) 배열 시뮬레이터
// =========================================================================
function renderWkCntSim(stage, vl, actions) {
  const cols = vl.eggCols;
  const rows = vl.eggRows;
  const layers = vl.eggLayers;
  const perLayer = cols * rows;
  const total = perLayer * layers;
  if (vl.eggCnt >= total) vl.eggCnt = total - 1;
  if (vl.eggCnt < 0) vl.eggCnt = 0;

  const wk = vl.eggCnt;
  const x = Math.floor(wk % cols);
  const y = Math.floor((wk / cols) % rows);
  const z = Math.floor(wk / perLayer);

  // Build SVG grid cells
  const padX = 56, padY = 66, gridW = 448, gridH = 248;
  const cellW = Math.floor(gridW / cols);
  const cellH = Math.floor(gridH / rows);
  let cellsSvg = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idxOnThisLayer = z * perLayer + r * cols + c;
      const isCurrent = (c === x && r === y);
      const isFilled = idxOnThisLayer < wk;
      const cx = padX + c * cellW;
      const cy = padY + r * cellH;
      const fill = isCurrent ? 'var(--accent)' : isFilled ? 'var(--emerald-soft)' : 'var(--surface)';
      const stroke = isCurrent ? 'var(--accent)' : isFilled ? 'var(--emerald)' : 'var(--border-strong)';
      const txtFill = isCurrent ? '#FFFFFF' : isFilled ? 'var(--emerald)' : 'var(--fg-muted)';
      cellsSvg += `
        <g class="egg-cell" data-egg-idx="${idxOnThisLayer}" style="cursor:pointer;">
          <rect x="${cx + 4}" y="${cy + 4}" width="${cellW - 8}" height="${cellH - 8}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${isCurrent ? '2.5' : '1.4'}" />
          <text x="${cx + cellW / 2}" y="${cy + cellH / 2 - 2}" text-anchor="middle" font-size="13" font-weight="800" font-family="var(--font-mono)" fill="${txtFill}">#${idxOnThisLayer}</text>
          <text x="${cx + cellW / 2}" y="${cy + cellH / 2 + 14}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="${isCurrent ? 'rgba(255,255,255,0.85)' : 'var(--fg-muted)'}">(${c},${r})</text>
        </g>
      `;
    }
  }

  const luaCode = `wk_cnt = ${wk}  -- 총 ${total}개 중 ${wk + 1}번째\nx = math.floor(wk_cnt % ${cols})             -- 가로 칸 = ${x}\ny = math.floor((wk_cnt / ${cols}) % ${rows})      -- 세로 줄 = ${y}\nz = math.floor(wk_cnt / ${perLayer})            -- 층수   = ${z} (${z + 1}층)`;

  stage.innerHTML = `
    <div class="vlab-canvas-card">
      <div class="vlab-canvas-head">
        <div>
          <h3>계란판 2D 배열 (${cols}열 × ${rows}행 × ${layers}층 = 총 ${total}칸)</h3>
          <p class="meta-hint">원하는 칸을 직접 클릭하거나 슬라이더를 움직여 몫/나머지 계산을 눈으로 확인하세요</p>
        </div>
        <div class="btn-row">
          ${Array.from({ length: layers }, (_, i) => `
            <span class="badge ${i === z ? 'badge-3d' : 'badge-diff'}">${i + 1}층 (z=${i})</span>
          `).join('')}
        </div>
      </div>

      <div class="vlab-svg-box">
        <svg viewBox="0 0 560 350" class="vlab-svg" role="img" aria-label="wk_cnt 계란판 2D 시뮬레이터">
          <!-- Axis Headers -->
          <text x="${padX + gridW / 2}" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)" font-family="var(--font-mono)">X (가로 열: 0 ~ ${cols - 1}) →</text>
          <text x="24" y="${padY + gridH / 2}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg-secondary)" font-family="var(--font-mono)" transform="rotate(-90 24 ${padY + gridH / 2})">Y (세로 행: 0 ~ ${rows - 1}) →</text>
          ${Array.from({ length: cols }, (_, c) => `<text x="${padX + c * cellW + cellW / 2}" y="54" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--fg-muted)">x=${c}</text>`).join('')}
          ${Array.from({ length: rows }, (_, r) => `<text x="44" y="${padY + r * cellH + cellH / 2 + 4}" text-anchor="end" font-size="11" font-family="var(--font-mono)" fill="var(--fg-muted)">y=${r}</text>`).join('')}
          ${cellsSvg}
          <text x="280" y="336" text-anchor="middle" font-size="11.5" fill="var(--fg-muted)">파란 칸 = 현재 작업 위치 (wk_cnt=${wk}) · 초록 칸 = 이미 적재 완료</text>
        </svg>
      </div>
    </div>

    <aside class="vlab-ctrl-card">
      <div class="vlab-ctrl-block">
        <h4>1. 팔레트 크기 설정</h4>
        <div class="vlab-mini-grid3">
          <label class="param-field"><span>가로 (cols)</span><input id="vl-cols" type="number" min="2" max="8" value="${cols}" /></label>
          <label class="param-field"><span>세로 (rows)</span><input id="vl-rows" type="number" min="2" max="6" value="${rows}" /></label>
          <label class="param-field"><span>층수 (layers)</span><input id="vl-layers" type="number" min="1" max="4" value="${layers}" /></label>
        </div>
      </div>

      <div class="vlab-ctrl-block">
        <div class="vlab-slider-head">
          <h4>2. 단일 카운터 <code>wk_cnt</code></h4>
          <span class="mono-num vlab-val-pill">${wk} / ${total - 1}</span>
        </div>
        <input id="vl-egg-slider" type="range" min="0" max="${total - 1}" step="1" value="${wk}" class="vlab-slider" />
        <div class="btn-row" style="margin-top:8px;">
          <button id="vl-egg-play" class="btn ${vl.eggPlaying ? 'btn-accent' : 'btn-primary'}" style="flex:1;justify-content:center;">${vl.eggPlaying ? '일시 정지' : '자동 순차 재생'}</button>
          <button id="vl-egg-reset" class="btn btn-ghost">0 리셋</button>
        </div>
      </div>

      <div class="vlab-calc-grid">
        <div class="vlab-calc-item"><span>가로 칸 (x)</span><strong>${x}</strong><small>${wk} % ${cols}</small></div>
        <div class="vlab-calc-item"><span>세로 줄 (y)</span><strong>${y}</strong><small>floor(${wk}/${cols}) % ${rows}</small></div>
        <div class="vlab-calc-item"><span>층수 (z)</span><strong>${z + 1}층</strong><small>floor(${wk}/${perLayer}) = ${z}</small></div>
      </div>

      <div class="vlab-code-box">
        <div class="vlab-code-head">
          <span>실시간 BRILS Lua 연산</span>
          <button id="vl-egg-copy" class="btn btn-ghost btn-xs">복사</button>
        </div>
        <pre class="vlab-pre">${highlightLua(luaCode)}</pre>
      </div>
    </aside>
  `;

  stage.querySelector('#vl-cols').addEventListener('change', (e) => {
    vl.eggCols = Math.min(8, Math.max(2, Number(e.target.value) || 5));
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelector('#vl-rows').addEventListener('change', (e) => {
    vl.eggRows = Math.min(6, Math.max(2, Number(e.target.value) || 4));
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelector('#vl-layers').addEventListener('change', (e) => {
    vl.eggLayers = Math.min(4, Math.max(1, Number(e.target.value) || 2));
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelector('#vl-egg-slider').addEventListener('input', (e) => {
    vl.eggCnt = Number(e.target.value);
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelectorAll('.egg-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      vl.eggCnt = Number(cell.dataset.eggIdx);
      renderWkCntSim(stage, vl, actions);
    });
  });
  stage.querySelector('#vl-egg-reset').addEventListener('click', () => {
    vl.eggPlaying = false;
    if (eggTimer) { clearInterval(eggTimer); eggTimer = null; }
    vl.eggCnt = 0;
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelector('#vl-egg-play').addEventListener('click', () => {
    vl.eggPlaying = !vl.eggPlaying;
    if (eggTimer) { clearInterval(eggTimer); eggTimer = null; }
    if (vl.eggPlaying) {
      eggTimer = setInterval(() => {
        const maxTotal = vl.eggCols * vl.eggRows * vl.eggLayers;
        vl.eggCnt = (vl.eggCnt + 1) % maxTotal;
        renderWkCntSim(stage, vl, actions);
      }, 450);
    }
    renderWkCntSim(stage, vl, actions);
  });
  stage.querySelector('#vl-egg-copy').addEventListener('click', () => {
    copyText(luaCode, 'wk_cnt 몫/나머지 Lua 코드를 복사했습니다.');
  });
}

// =========================================================================
// 3) safe_up 안전 상승 충돌 비교 시뮬레이터
// =========================================================================
function renderSafeUpSim(stage, vl, actions) {
  // Robot TCP coordinates in SVG:
  // Start inside jig: (150, 260) | Jig Wall: x=220..242, y=165..305 | Safe Up point: (150, 125) | Home: (440, 105)
  let tcpX = 150, tcpY = 260;
  let statusBadge = '<span class="badge badge-diff">대기 중 — 아래 두 방식을 비교해 보세요</span>';

  if (vl.suMode === 'danger') {
    if (vl.suPhase >= 1) { tcpX = 216; tcpY = 224; }
    statusBadge = '<span class="pill-count err">충돌 발생! 지그 벽과 정면 충돌</span>';
  } else if (vl.suMode === 'safe') {
    if (vl.suPhase === 1) { tcpX = 150; tcpY = 125; statusBadge = '<span class="badge badge-3d">1단계: 수직 5cm 안전 상승 (지그 탈출!)</span>'; }
    else if (vl.suPhase >= 2) { tcpX = 440; tcpY = 105; statusBadge = '<span class="badge badge-3d">2단계: home_pos 안전 도달 완료!</span>'; }
  }
  const prevX = vl.suPrevX ?? tcpX;
  const prevY = vl.suPrevY ?? tcpY;
  vl.suPrevX = tcpX;
  vl.suPrevY = tcpY;

  const luaCode = vl.suMode === 'danger'
    ? `-- [위험 패턴] 현재 위치에서 바로 홈 이동 -> 지그 벽 충돌!\nmovel(home_pos, 0.5, 0.5)  -- 절대 금지!`
    : `-- [안전 패턴] 현재 위치 읽기 -> 수직 5cm 상승 -> 홈 복귀\ncurrent = get_tcp_pose()\nsafe_up = pose_trans(current, {0, 0, -0.05, 0, 0, 0})\nmovel(safe_up, 0.25, 0.25)\nmovej_pose2(home_pos, 0.5, 0.5)`;

  stage.innerHTML = `
    <div class="vlab-canvas-card">
      <div class="vlab-canvas-head">
        <div>
          <h3>시작 직후 지그(벽) 충돌 비교 시뮬레이터</h3>
          <p class="meta-hint">비상정지 후 재시작했을 때, 로봇이 지그 안에 있다면 바로 홈으로 가면 안 됩니다</p>
        </div>
        ${statusBadge}
      </div>

      <div class="vlab-svg-box">
        <svg viewBox="0 0 560 350" class="vlab-svg" role="img" aria-label="safe_up 충돌 비교 2D 시뮬레이터">
          <defs>
            <marker id="su-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
            </marker>
            <marker id="su-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
          </defs>

          <!-- Floor -->
          <line x1="35" y1="305" x2="525" y2="305" stroke="var(--border-strong)" stroke-width="2" />
          <!-- Jig Box Walls -->
          <rect x="78" y="165" width="22" height="140" rx="4" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.8" />
          <rect x="220" y="165" width="24" height="140" rx="4" fill="${vl.suMode === 'danger' && vl.suPhase >= 1 ? 'var(--rose-soft)' : 'var(--surface-subtle)'}" stroke="${vl.suMode === 'danger' && vl.suPhase >= 1 ? '#DC2626' : 'var(--border-strong)'}" stroke-width="2" />
          <text x="160" y="324" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--fg-muted)">지그(Jig) 내부 영역</text>
          <text x="232" y="155" text-anchor="middle" font-size="11" font-weight="700" fill="${vl.suMode === 'danger' ? '#DC2626' : 'var(--fg-secondary)'}">지그 벽</text>

          <!-- Workpiece inside jig -->
          <rect x="122" y="274" width="56" height="31" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" />
          <text x="150" y="294" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">작업물</text>

          <!-- Home Target -->
          <circle cx="440" cy="105" r="18" fill="var(--emerald-soft)" stroke="#059669" stroke-width="2" stroke-dasharray="4 3" />
          <circle cx="440" cy="105" r="5" fill="#059669" />
          <text x="440" y="78" text-anchor="middle" font-size="12" font-weight="800" font-family="var(--font-mono)" fill="#059669">home_pos</text>

          <!-- Danger Path (Diagonal Red Dashed) -->
          <line x1="150" y1="260" x2="430" y2="110" stroke="#DC2626" stroke-width="${vl.suMode === 'danger' ? '3' : '1.5'}" stroke-dasharray="7 5" opacity="${vl.suMode === 'danger' ? '1' : '0.35'}" marker-end="url(#su-red)" />

          <!-- Safe Path (Vertical Up -> Horizontal Home) -->
          <polyline points="150,260 150,125 426,106" fill="none" stroke="#059669" stroke-width="${vl.suMode === 'safe' ? '3.2' : '1.6'}" opacity="${vl.suMode === 'safe' ? '1' : '0.4'}" marker-end="url(#su-green)" />
          <circle cx="150" cy="125" r="5" fill="#059669" opacity="${vl.suMode === 'safe' ? '1' : '0.5'}" />
          <text x="150" y="108" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--font-mono)" fill="#059669">safe_up (+5cm)</text>

          <!-- Animated Robot TCP Head -->
          <g id="vl-su-tcp" class="svg-move-smooth" style="transform: translate(${prevX - 150}px, ${prevY - 260}px);">
            <rect x="132" y="218" width="36" height="22" rx="5" fill="var(--ink)" />
            <text x="150" y="233" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink-fg)" font-family="var(--font-mono)">TCP</text>
            <rect x="136" y="240" width="6" height="22" rx="2" fill="var(--fg-secondary)" />
            <rect x="158" y="240" width="6" height="22" rx="2" fill="var(--fg-secondary)" />
            <circle cx="150" cy="260" r="4.5" fill="#2563EB" />
          </g>

          <!-- Crash Burst Badge -->
          ${vl.suMode === 'danger' && vl.suPhase >= 1 ? `
            <g transform="translate(226, 220)">
              <circle cx="0" cy="0" r="22" fill="rgba(220,38,38,0.18)" stroke="#DC2626" stroke-width="2" />
              <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="900" fill="#DC2626">!</text>
              <rect x="28" y="-15" width="112" height="28" rx="6" fill="#DC2626" />
              <text x="84" y="3" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">충돌 발생!</text>
            </g>
          ` : ''}
        </svg>
      </div>
    </div>

    <aside class="vlab-ctrl-card">
      <div class="vlab-ctrl-block">
        <h4>1. 두 가지 복귀 방식 비교 실행</h4>
        <div class="vlab-toggle-pair">
          <button id="vl-su-danger" class="vlab-mode-btn is-danger ${vl.suMode === 'danger' ? 'active' : ''}">
            <strong>위험: 바로 홈 이동</strong>
            <span>지그 안에서 대각선 직행 → 벽 충돌!</span>
          </button>
          <button id="vl-su-safe" class="vlab-mode-btn is-safe ${vl.suMode === 'safe' ? 'active' : ''}">
            <strong>안전: safe_up 5cm 후 이동</strong>
            <span>수직 이륙 후 안전하게 home_pos 복귀</span>
          </button>
        </div>
        <button id="vl-su-reset" class="btn btn-ghost btn-sm" style="margin-top:8px;width:100%;justify-content:center;">초기 위치(지그 안)로 리셋</button>
      </div>

      <div class="vlab-formula-box ${vl.suMode === 'danger' ? 'is-red' : 'is-green'}">
        <strong>1줄 핵심 원리 (헬리콥터 이륙 법칙)</strong>
        <p>프로그램 첫 줄에 <code>get_tcp_pose()</code>로 현재 손끝 위치를 읽어 <strong>수직 5cm(safe_up)</strong> 먼저 띄운 뒤 홈으로 보내야 어떤 중단 지점에서 재시작해도 지그를 부수지 않습니다.</p>
      </div>

      <div class="vlab-code-box">
        <div class="vlab-code-head">
          <span>실제 BR_Studio Lua 코드</span>
          <button id="vl-su-copy" class="btn btn-ghost btn-xs">복사</button>
        </div>
        <pre class="vlab-pre">${highlightLua(luaCode)}</pre>
      </div>
    </aside>
  `;

  const suTcp = stage.querySelector('#vl-su-tcp');
  if (suTcp && (prevX !== tcpX || prevY !== tcpY)) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        suTcp.style.transform = `translate(${tcpX - 150}px, ${tcpY - 260}px)`;
      });
    });
  }

  stage.querySelector('#vl-su-danger').addEventListener('click', () => {
    stopVisualLabTimers();
    vl.suMode = 'danger';
    vl.suPhase = 0;
    renderSafeUpSim(stage, vl, actions);
    animTimer = setTimeout(() => {
      vl.suPhase = 1;
      renderSafeUpSim(stage, vl, actions);
    }, 80);
  });

  stage.querySelector('#vl-su-safe').addEventListener('click', () => {
    stopVisualLabTimers();
    vl.suMode = 'safe';
    vl.suPhase = 0;
    renderSafeUpSim(stage, vl, actions);
    animTimer = setTimeout(() => {
      vl.suPhase = 1;
      renderSafeUpSim(stage, vl, actions);
      animTimer = setTimeout(() => {
        vl.suPhase = 2;
        renderSafeUpSim(stage, vl, actions);
      }, 650);
    }, 80);
  });

  stage.querySelector('#vl-su-reset').addEventListener('click', () => {
    stopVisualLabTimers();
    vl.suMode = 'idle';
    vl.suPhase = 0;
    renderSafeUpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-su-copy').addEventListener('click', () => {
    copyText(luaCode, 'safe_up 안전 상승 코드를 복사했습니다.');
  });
}

// =========================================================================
// 4) 머신텐딩 DI 신호등 인터락 시뮬레이터 (DI3 / DI5 / DI8 / DI9)
// =========================================================================
function renderMtInterlockSim(stage, vl, actions) {
  const doorOpen = vl.mtDi5;
  const unchucked = vl.mtDi8;
  const inReady = vl.mtDi3;
  const outEmpty = vl.mtDi9;

  // Robot arm position by mtStatus
  let armX = 215, armY = 188;
  if (vl.mtStatus === 'entering' || vl.mtStatus === 'success') { armX = 345; armY = 178; }
  else if (vl.mtStatus === 'discharged') { armX = 478; armY = 218; }
  else if (vl.mtStatus === 'blocked') { armX = 252; armY = 188; }

  const doorTargetY = doorOpen ? -94 : 0;
  const jawTargetDelta = unchucked ? -12 : 0;
  const prevDoorY = vl.mtPrevDoorY ?? doorTargetY;
  const prevJawDelta = vl.mtPrevJawDelta ?? jawTargetDelta;
  const prevArmX = vl.mtPrevArmX ?? armX;
  const prevArmY = vl.mtPrevArmY ?? armY;
  vl.mtPrevDoorY = doorTargetY;
  vl.mtPrevJawDelta = jawTargetDelta;
  vl.mtPrevArmX = armX;
  vl.mtPrevArmY = armY;

  const luaCode = `-- [머신텐딩 안전 인터락] DI3(투입) · DI5(Door Open) · DI8(Unchuck) · DI9(배출 미감지)
if get_standard_digital_in(3) == false then
    message("[차단] DI3(투입 컨베이어) 미감지!"); abort()
end
if get_standard_digital_in(5) == false or get_standard_digital_in(8) == false then
    message("[차단] DI5(Door Open) 또는 DI8(Unchuck) 미확인!"); abort()
end
movel(p_mc_chuck, 0.2, 0.2) -- 안전 진입 허용!`;

  const bannerTone = vl.mtStatus === 'blocked' ? 'is-red' : (vl.mtStatus === 'success' || vl.mtStatus === 'discharged') ? 'is-green' : 'is-amber';

  stage.innerHTML = `
    <div class="vlab-canvas-card">
      <div class="vlab-canvas-head">
        <div>
          <h3>1:1 머신텐딩 공정 &amp; DI 신호등 인터락</h3>
          <p class="meta-hint">DI5(문 열림)와 DI8(척 풀림)을 토글하면 가공기 문과 척이 실제로 열리고 닫힙니다</p>
        </div>
        <span class="pill-count ${vl.mtStatus === 'blocked' ? 'err' : (vl.mtStatus === 'success' || vl.mtStatus === 'discharged') ? 'ok' : 'warn'}">
          ${vl.mtStatus === 'blocked' ? '진입 차단됨' : vl.mtStatus === 'success' ? '가공기 투입 성공' : vl.mtStatus === 'discharged' ? '배출 적재 완료' : '인터락 대기'}
        </span>
      </div>

      <div class="vlab-svg-box">
        <svg viewBox="0 0 560 350" class="vlab-svg" role="img" aria-label="머신텐딩 DI 인터락 2D 시뮬레이터">
          <!-- Floor -->
          <line x1="20" y1="305" x2="540" y2="305" stroke="var(--border-strong)" stroke-width="2" />

          <!-- 1. Input Conveyor -->
          <rect x="28" y="242" width="110" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.8" />
          <text x="83" y="262" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg-secondary)">투입 컨베이어</text>
          <circle cx="83" cy="290" r="6" fill="${inReady ? '#059669' : '#DC2626'}" />
          <text x="95" y="294" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="${inReady ? '#059669' : '#DC2626'}">DI3 ${inReady ? 'ON' : 'OFF'}</text>
          ${inReady ? `<rect x="63" y="212" width="40" height="30" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8" /><text x="83" y="231" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">신품</text>` : ''}

          <!-- 2. Robot Base -->
          <rect x="180" y="255" width="70" height="50" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.8" />
          <text x="215" y="284" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg)">BRILS 로봇</text>

          <!-- 3. CNC Machine Housing -->
          <rect x="292" y="95" width="142" height="210" rx="10" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="2" />
          <text x="363" y="118" text-anchor="middle" font-size="12" font-weight="800" fill="var(--fg)">CNC 가공기</text>
          <!-- Machine Interior -->
          <rect x="308" y="132" width="110" height="122" rx="6" fill="var(--bg)" stroke="var(--border)" />

          <!-- Chuck Jaws (open when DI8 ON, closed when DI8 OFF) -->
          <rect x="384" y="164" width="24" height="58" rx="4" fill="var(--fg-muted)" />
          <rect id="vl-mt-jaw-top" class="svg-move-smooth" x="358" y="174" width="26" height="12" rx="3" fill="${unchucked ? '#059669' : '#D97706'}" style="transform: translateY(${prevJawDelta}px);" />
          <rect id="vl-mt-jaw-bot" class="svg-move-smooth" x="358" y="200" width="26" height="12" rx="3" fill="${unchucked ? '#059669' : '#D97706'}" style="transform: translateY(${-prevJawDelta}px);" />
          <text x="363" y="244" text-anchor="middle" font-size="10.5" font-weight="700" font-family="var(--font-mono)" fill="${unchucked ? '#059669' : '#B45309'}">DI8: ${unchucked ? 'Unchuck (열림)' : 'Chuck (잠김)'}</text>

          <!-- Machine Sliding Door (slides up when DI5 ON!) -->
          <rect id="vl-mt-door" class="svg-move-smooth" x="294" y="132" width="14" height="122" rx="4" fill="${doorOpen ? '#059669' : '#DC2626'}" style="transform: translateY(${prevDoorY}px);" />
          <text x="301" y="286" text-anchor="middle" font-size="10.5" font-weight="700" font-family="var(--font-mono)" fill="${doorOpen ? '#059669' : '#DC2626'}">DI5: ${doorOpen ? 'Door Open' : 'Door Close'}</text>

          <!-- 4. Output Conveyor -->
          <rect x="448" y="242" width="96" height="32" rx="6" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.8" />
          <text x="496" y="262" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg-secondary)">배출 컨베이어</text>
          <circle cx="464" cy="290" r="6" fill="${outEmpty ? '#059669' : '#DC2626'}" />
          <text x="475" y="294" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="${outEmpty ? '#059669' : '#DC2626'}">DI9 ${outEmpty ? '비어있음' : '적체!'}</text>
          ${!outEmpty ? `<rect x="474" y="212" width="44" height="30" rx="4" fill="var(--rose-soft)" stroke="#DC2626" stroke-width="1.8" /><text x="496" y="231" text-anchor="middle" font-size="10" font-weight="700" fill="#DC2626">적체물</text>` : ''}

          <!-- Robot Arm Connector & Hand -->
          <line id="vl-mt-arm-line" x1="215" y1="255" x2="${prevArmX}" y2="${prevArmY}" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" />
          <circle cx="215" cy="255" r="9" fill="var(--accent)" />
          <circle id="vl-mt-hand" cx="${prevArmX}" cy="${prevArmY}" r="11" fill="${vl.mtStatus === 'blocked' ? '#DC2626' : '#2563EB'}" stroke="#FFFFFF" stroke-width="2" />

          <!-- Interlock Blocked X Marker -->
          ${vl.mtStatus === 'blocked' ? `
            <g transform="translate(274, 188)">
              <circle cx="0" cy="0" r="16" fill="#DC2626" />
              <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">✕</text>
            </g>
          ` : ''}
        </svg>
      </div>
    </div>

    <aside class="vlab-ctrl-card">
      <div class="vlab-ctrl-block">
        <h4>1. 가상 DI 신호등 스위치 (클릭 토글)</h4>
        <div class="di-switch-list">
          ${[
            { key: 'mtDi3', pin: 'DI3', name: '투입 컨베이어 감지', val: vl.mtDi3, onTxt: '제품 도착', offTxt: '미감지' },
            { key: 'mtDi5', pin: 'DI5', name: '가공기 Door Open', val: vl.mtDi5, onTxt: '문 열림', offTxt: '문 닫힘' },
            { key: 'mtDi8', pin: 'DI8', name: '가공기 Unchuck', val: vl.mtDi8, onTxt: '척 풀림', offTxt: '척 잠김' },
            { key: 'mtDi9', pin: 'DI9', name: '배출 컨베이어 미감지', val: vl.mtDi9, onTxt: '비어있음', offTxt: '제품 적체' }
          ].map(d => `
            <button class="di-toggle-row ${d.val ? 'is-on' : 'is-off'}" data-dikey="${d.key}">
              <div class="di-toggle-left">
                <span class="di-led"></span>
                <code>${d.pin}</code>
                <span>${d.name}</span>
              </div>
              <span class="di-state-tag">${d.val ? `ON · ${d.onTxt}` : `OFF · ${d.offTxt}`}</span>
            </button>
          `).join('')}
        </div>
        <div class="btn-row" style="margin-top:10px;">
          <button id="vl-mt-load" class="btn btn-primary" style="flex:1;justify-content:center;">로봇 투입 테스트</button>
          <button id="vl-mt-unload" class="btn btn-emerald" style="flex:1;justify-content:center;">완제품 배출 테스트</button>
        </div>
      </div>

      <div class="vlab-formula-box ${bannerTone}">
        <strong>인터락 판정 결과</strong>
        <p>${escapeHtml(vl.mtReason)}</p>
      </div>

      <div class="vlab-code-box">
        <div class="vlab-code-head">
          <span>실제 BR_Studio 인터락 코드</span>
          <button id="vl-mt-copy" class="btn btn-ghost btn-xs">복사</button>
        </div>
        <pre class="vlab-pre">${highlightLua(luaCode)}</pre>
      </div>
    </aside>
  `;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const doorEl = stage.querySelector('#vl-mt-door');
      const jawTop = stage.querySelector('#vl-mt-jaw-top');
      const jawBot = stage.querySelector('#vl-mt-jaw-bot');
      if (doorEl) doorEl.style.transform = `translateY(${doorTargetY}px)`;
      if (jawTop) jawTop.style.transform = `translateY(${jawTargetDelta}px)`;
      if (jawBot) jawBot.style.transform = `translateY(${-jawTargetDelta}px)`;
    });
  });

  if (prevArmX !== armX || prevArmY !== armY) {
    const lineEl = stage.querySelector('#vl-mt-arm-line');
    const handEl = stage.querySelector('#vl-mt-hand');
    const t0 = performance.now();
    const dur = 360;
    const stepArm = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const cx = prevArmX + (armX - prevArmX) * ease;
      const cy = prevArmY + (armY - prevArmY) * ease;
      if (lineEl) { lineEl.setAttribute('x2', cx.toFixed(1)); lineEl.setAttribute('y2', cy.toFixed(1)); }
      if (handEl) { handEl.setAttribute('cx', cx.toFixed(1)); handEl.setAttribute('cy', cy.toFixed(1)); }
      if (t < 1) requestAnimationFrame(stepArm);
    };
    requestAnimationFrame(stepArm);
  }

  stage.querySelectorAll('[data-dikey]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.dikey;
      vl[k] = !vl[k];
      vl.mtStatus = 'idle';
      vl.mtReason = '신호 상태가 변경되었습니다. [로봇 투입 테스트] 또는 [완제품 배출 테스트]를 눌러 확인하세요.';
      renderMtInterlockSim(stage, vl, actions);
    });
  });

  stage.querySelector('#vl-mt-load').addEventListener('click', () => {
    if (!vl.mtDi3) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI3(투입 컨베이어 감지) OFF — 투입될 신품이 없어 로봇 동작을 차단했습니다!';
    } else if (!vl.mtDi5) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI5(Door Open) 미확인으로 진입 차단! 가공기 문이 닫힌 상태에서 진입하면 정면 충돌합니다.';
    } else if (!vl.mtDi8) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI8(Unchuck) 미확인으로 진입 차단! 척이 풀리지 않아 부품을 삽입할 수 없습니다.';
    } else {
      vl.mtStatus = 'success';
      vl.mtReason = 'DI3(신품) · DI5(Door Open) · DI8(Unchuck) 모두 ON 확인! 로봇이 가공기 내부 척으로 안전 진입했습니다.';
    }
    renderMtInterlockSim(stage, vl, actions);
  });

  stage.querySelector('#vl-mt-unload').addEventListener('click', () => {
    if (!vl.mtDi5) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI5(Door Open) 미확인 — 가공기 문이 열려야 완제품을 취출할 수 있습니다!';
    } else if (!vl.mtDi8) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI8(Unchuck) 미확인 — 척이 풀려야 완제품을 꺼낼 수 있습니다!';
    } else if (!vl.mtDi9) {
      vl.mtStatus = 'blocked';
      vl.mtReason = 'DI9(배출 컨베이어 미감지) OFF — 배출 컨베이어에 이미 제품이 쌓여(적체) 배출을 차단했습니다!';
    } else {
      vl.mtStatus = 'discharged';
      vl.mtReason = 'DI5 · DI8 · DI9(배출 비어있음) 모두 확인! 완제품을 배출 컨베이어에 안전하게 내려놓았습니다.';
    }
    renderMtInterlockSim(stage, vl, actions);
  });

  stage.querySelector('#vl-mt-copy').addEventListener('click', () => {
    copyText(luaCode, '머신텐딩 DI 인터락 코드를 복사했습니다.');
  });
}

// =========================================================================
// 5) 그리퍼 TCP · 페이로드 · I/O 셋팅 시뮬레이터
// =========================================================================
function renderGripperTcpSim(stage, vl, actions) {
  const tcpMm = vl.grTcpMm ?? 150;
  const tcpM = Number((tcpMm / 1000).toFixed(4));
  const cogZM = Number((tcpM * 0.533).toFixed(2)) || 0.02;
  const payloadKg = vl.grPayloadSet ? 1.5 : 0;

  // Visual geometry: Target TCP tip is at (276, 276) at 0 deg.
  // Flange center sits directly above at (276, flangeY).
  const tipX = 276;
  const tipY = 276;
  const tcpLenPx = Math.round(28 + (tcpMm / 200) * 96); // 28px (0mm) .. 124px (200mm)
  const flangeY = tipY - tcpLenPx;
  const jawHeight = Math.max(20, Math.round(tcpLenPx * 0.38));
  const bodyHeight = Math.max(12, tcpLenPx - jawHeight - 12);

  // Rotation pivot & angle
  const pivotX = tipX;
  const pivotY = vl.grPivot === 'flange' ? flangeY : tipY;
  const targetAngle = vl.grPivot === 'idle' ? 0 : -34;
  const prevAngle = vl.grPrevAngle ?? targetAngle;
  vl.grPrevAngle = targetAngle;

  // Drift calculation when rotating around flange (uncalibrated TCP!)
  const rad34 = (34 * Math.PI) / 180;
  const driftMm = Math.round(tcpMm * Math.sin(rad34));
  const sweptTipX = Math.round(tipX + tcpLenPx * Math.sin(rad34));
  const sweptTipY = Math.round(flangeY + tcpLenPx * Math.cos(rad34));
  const isFlangeCrash = vl.grPivot === 'flange' && tcpMm >= 40;

  // Jaw gap (half-offset from center): open = 20px, closed = 8px
  const targetJawGap = vl.grDo1 ? 8 : 20;
  const prevJawGap = vl.grPrevJawGap ?? targetJawGap;
  vl.grPrevJawGap = targetJawGap;

  // Status badge top-right
  let statusBadge = '<span class="badge badge-diff">대기 중 — 아래 회전 · 페이로드 · I/O를 테스트하세요</span>';
  if (vl.grPivot === 'flange') {
    statusBadge = isFlangeCrash
      ? `<span class="pill-count err">충돌 위험! 손끝 ${driftMm}mm 이탈</span>`
      : '<span class="pill-count warn">플랜지 기준 회전 (길이 0mm 근접)</span>';
  } else if (vl.grPivot === 'tcp') {
    statusBadge = '<span class="badge badge-3d">TCP 손끝 고정 회전 성공! (이탈 0mm)</span>';
  }

  // Live BRILS Official Lua Code
  const loadComment = vl.grPayloadSet ? '' : '  -- ⚠️ 미설정(0kg): 충돌 오감지 위험!';
  const luaCode = `-- [그리퍼 셋팅 3원칙] ① TCP 길이(${tcpMm}mm -> ${tcpM}m) · ② 페이로드(${payloadKg}kg) · ③ DO/sleep/DI
set_tool_data("gripper_1", {0, 0, ${tcpM}, 0, 0, 0}, ${payloadKg}, {0,0,0,0,0,0})${loadComment}
set_load_data({${payloadKg}, 0, 0, ${cogZM}})

-- 공압 그리퍼 ${vl.grDo1 ? '닫기(파지)' : '열기(해제)'} & 완료 센서(DI 1) 확인
set_standard_digital_out(1, ${vl.grDo1 ? 'true' : 'false'})
sleep(0.25)
if get_standard_digital_in(1) == ${vl.grDo1 ? 'false' : 'true'} then
    message("[경고] DI 1(그리퍼 ${vl.grDo1 ? '파지' : '열림'} 센서) 상태 미확인!")
end`;

  stage.innerHTML = `
    <div class="vlab-canvas-card">
      <div class="vlab-canvas-head">
        <div>
          <h3>로봇 6축 플랜지 + 그리퍼 TCP · 페이로드 · I/O 시뮬레이터</h3>
          <p class="meta-hint">TCP를 등록하지 않으면 회전 시 플랜지를 축으로 그리퍼가 크게 휘둘려 지그와 충돌합니다</p>
        </div>
        ${statusBadge}
      </div>

      <div class="vlab-svg-box">
        <svg viewBox="0 0 560 365" class="vlab-svg" role="img" aria-label="그리퍼 TCP 및 페이로드 2D 측면 도식">
          <defs>
            <marker id="gr-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB" />
            </marker>
            <marker id="gr-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
            </marker>
          </defs>

          <!-- Payload Safety Callout (Top-Left inside SVG) -->
          ${!vl.grPayloadSet ? `
            <g transform="translate(16, 16)">
              <rect x="0" y="0" width="218" height="44" rx="8" fill="var(--amber-soft)" stroke="#D97706" stroke-width="1.8" />
              <text x="12" y="19" font-size="11.5" font-weight="800" fill="#B45309">⚠️ 충돌 오감지 위험 (무게 미등록)</text>
              <text x="12" y="35" font-size="10.5" font-weight="600" fill="#B45309" font-family="var(--font-mono)">Payload: 0 kg → 급가감속 보호정지 유발</text>
            </g>
          ` : `
            <g transform="translate(16, 16)">
              <rect x="0" y="0" width="194" height="36" rx="8" fill="var(--emerald-soft)" stroke="#059669" stroke-width="1.6" />
              <text x="12" y="22" font-size="11.5" font-weight="800" fill="#059669">✓ 페이로드 1.5 kg 등록 완료</text>
            </g>
          `}

          <!-- DI 1 / DO 1 Live Sensor Lamp (Top-Right inside SVG) -->
          <g transform="translate(384, 16)">
            <rect x="0" y="0" width="160" height="58" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" />
            <circle cx="18" cy="20" r="5.5" fill="${vl.grDo1 ? '#2563EB' : 'var(--border-strong)'}" />
            <text x="30" y="24" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="${vl.grDo1 ? '#2563EB' : 'var(--fg-muted)'}">DO 1: ${vl.grDo1 ? 'ON (닫기)' : 'OFF (열기)'}</text>
            <circle cx="18" cy="42" r="5.5" fill="${vl.grDi1 ? '#059669' : (vl.grIoPhase === 'closing' ? '#D97706' : 'var(--border-strong)')}" />
            <text x="30" y="46" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="${vl.grDi1 ? '#059669' : (vl.grIoPhase === 'closing' ? '#D97706' : 'var(--fg-muted)')}">
              DI 1: ${vl.grDi1 ? 'ON (파지 완료)' : (vl.grIoPhase === 'closing' ? 'sleep(0.25)...' : 'OFF (미감지)')}
            </text>
          </g>

          <!-- Work Table Surface -->
          <line x1="36" y1="316" x2="524" y2="316" stroke="var(--border-strong)" stroke-width="2" />
          <rect x="46" y="316" width="468" height="18" rx="4" fill="var(--surface-subtle)" stroke="var(--border)" />
          <text x="280" y="329" text-anchor="middle" font-size="10.5" fill="var(--fg-muted)">작업 테이블 / 지그 기준면</text>

          <!-- Side Obstacle / Jig Wall (shows why uncalibrated flange swing crashes!) -->
          <rect x="348" y="210" width="34" height="106" rx="5"
            fill="${isFlangeCrash ? 'var(--rose-soft)' : 'var(--surface-subtle)'}"
            stroke="${isFlangeCrash ? '#DC2626' : 'var(--border-strong)'}" stroke-width="2" />
          <text x="365" y="200" text-anchor="middle" font-size="10.5" font-weight="700" fill="${isFlangeCrash ? '#DC2626' : 'var(--fg-muted)'}">주변 장애물</text>

          <!-- Target Workpiece at TCP Tip -->
          <rect x="${tipX - 11}" y="${tipY - 4}" width="22" height="44" rx="4"
            fill="${vl.grDi1 ? 'var(--emerald-soft)' : 'var(--accent-soft)'}"
            stroke="${vl.grDi1 ? '#059669' : 'var(--accent)'}" stroke-width="1.8" />
          <text x="${tipX}" y="309" text-anchor="middle" font-size="9.5" font-weight="700" fill="${vl.grDi1 ? '#059669' : 'var(--accent)'}">부품</text>

          <!-- TCP Z Dimension Guide (left of gripper) -->
          <g opacity="0.9">
            <line x1="168" y1="${flangeY}" x2="228" y2="${flangeY}" stroke="var(--border-strong)" stroke-dasharray="3 3" />
            <line x1="168" y1="${tipY}" x2="228" y2="${tipY}" stroke="var(--border-strong)" stroke-dasharray="3 3" />
            <line x1="180" y1="${flangeY + 3}" x2="180" y2="${tipY - 3}" stroke="#2563EB" stroke-width="2" marker-start="url(#gr-arr-blue)" marker-end="url(#gr-arr-blue)" />
            <rect x="76" y="${Math.round((flangeY + tipY) / 2) - 13}" width="96" height="24" rx="6" fill="var(--surface)" stroke="var(--accent-border)" />
            <text x="124" y="${Math.round((flangeY + tipY) / 2) + 3}" text-anchor="middle" font-size="11" font-weight="800" font-family="var(--font-mono)" fill="#2563EB">Z = ${tcpMm}mm</text>
          </g>

          <!-- Flange-Swing Danger Arc (shown in Flange Uncalibrated mode) -->
          ${vl.grPivot === 'flange' ? `
            <path d="M ${tipX} ${tipY} A ${tcpLenPx} ${tcpLenPx} 0 0 0 ${sweptTipX} ${sweptTipY}"
              fill="none" stroke="#DC2626" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#gr-arr-red)" />
            ${isFlangeCrash ? `
              <g transform="translate(394, 248)">
                <rect x="0" y="-16" width="144" height="32" rx="7" fill="#DC2626" />
                <text x="72" y="4" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">충돌 위험! (${driftMm}mm 이탈)</text>
              </g>
            ` : ''}
          ` : ''}

          <!-- Fixed TCP Crosshair Marker (Target Reference) -->
          <circle cx="${tipX}" cy="${tipY}" r="11" fill="none" stroke="${vl.grPivot === 'tcp' ? '#059669' : 'var(--border-strong)'}" stroke-width="${vl.grPivot === 'tcp' ? '2.4' : '1.4'}" stroke-dasharray="3 2" />
          <circle cx="${tipX}" cy="${tipY}" r="3.5" fill="${vl.grPivot === 'tcp' ? '#059669' : '#2563EB'}" />

          <!-- Rotating Robot 6-Axis Wrist + Flange + Gripper Assembly -->
          <g id="vl-gr-assembly" transform="rotate(${prevAngle} ${pivotX} ${pivotY})">
            <!-- Robot 6-Axis Wrist Link -->
            <rect x="${tipX - 15}" y="${flangeY - 76}" width="30" height="64" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2" />
            <circle cx="${tipX}" cy="${flangeY - 66}" r="11" fill="var(--surface-subtle)" stroke="var(--fg-muted)" stroke-width="1.8" />
            <text x="${tipX}" y="${flangeY - 36}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg-muted)" font-family="var(--font-mono)">J6 손목</text>

            <!-- 6-Axis Flange Plate -->
            <rect x="${tipX - 28}" y="${flangeY - 12}" width="56" height="14" rx="3" fill="var(--ink)" />
            <text x="${tipX}" y="${flangeY - 2}" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--ink-fg)" font-family="var(--font-mono)">6축 플랜지</text>

            <!-- Pneumatic Gripper Body -->
            <rect x="${tipX - 22}" y="${flangeY + 2}" width="44" height="${bodyHeight + 10}" rx="5" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.8" />
            <!-- CoG Dot inside gripper -->
            <circle cx="${tipX}" cy="${flangeY + Math.round(tcpLenPx * 0.48)}" r="4.5" fill="${vl.grPayloadSet ? '#059669' : '#D97706'}" />
            <text x="${tipX + 27}" y="${flangeY + Math.round(tcpLenPx * 0.48) + 4}" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="${vl.grPayloadSet ? '#059669' : '#B45309'}">
              ${vl.grPayloadSet ? '1.5kg CoG' : '0kg?'}
            </text>

            <!-- Left & Right Pneumatic Jaws (animated inward/outward) -->
            <rect id="vl-gr-jaw-l" x="${tipX - prevJawGap - 7}" y="${tipY - jawHeight}" width="7" height="${jawHeight + 6}" rx="2.5"
              fill="${vl.grDi1 ? '#059669' : 'var(--fg-secondary)'}" />
            <rect id="vl-gr-jaw-r" x="${tipX + prevJawGap}" y="${tipY - jawHeight}" width="7" height="${jawHeight + 6}" rx="2.5"
              fill="${vl.grDi1 ? '#059669' : 'var(--fg-secondary)'}" />

            <!-- TCP Tip Dot on Gripper -->
            <circle cx="${tipX}" cy="${tipY}" r="4.5" fill="${vl.grPivot === 'flange' ? '#DC2626' : '#059669'}" stroke="#FFFFFF" stroke-width="1.5" />

            <!-- Active Pivot Ring Indicator -->
            ${vl.grPivot === 'flange' ? `
              <circle cx="${tipX}" cy="${flangeY}" r="9" fill="rgba(220,38,38,0.2)" stroke="#DC2626" stroke-width="2.4" />
            ` : vl.grPivot === 'tcp' ? `
              <circle cx="${tipX}" cy="${tipY}" r="9" fill="rgba(5,150,105,0.22)" stroke="#059669" stroke-width="2.4" />
            ` : ''}
          </g>

          <!-- Pivot Explanation Pill at Bottom-Left -->
          <text x="48" y="354" font-size="11" font-weight="700" fill="${vl.grPivot === 'flange' ? '#DC2626' : vl.grPivot === 'tcp' ? '#059669' : 'var(--fg-muted)'}">
            ${vl.grPivot === 'flange'
              ? '🔴 회전축 = 6축 플랜지 (TCP 미설정) → 손끝이 원호를 그리며 장애물 쪽으로 이탈!'
              : vl.grPivot === 'tcp'
                ? '🟢 회전축 = 그리퍼 손끝 (TCP 정상 등록) → 손끝 고정 상태로 손목만 깔끔하게 회전!'
                : '💡 회전 비교 버튼을 눌러 플랜지 기준 vs TCP 손끝 기준 회전 차이를 확인하세요.'}
          </text>
        </svg>
      </div>
    </div>

    <aside class="vlab-ctrl-card">
      <div class="vlab-formula-box ${!vl.grPayloadSet ? 'is-amber' : 'is-green'}">
        <strong>그리퍼 장착 3원칙 (핵심 공식)</strong>
        <p><strong>① TCP 길이(m) 등록</strong> → <strong>② 페이로드(kg) 입력</strong> → <strong>③ DO 출력 후 sleep(0.25) &amp; DI 확인</strong></p>
      </div>

      <div class="vlab-ctrl-block">
        <div class="vlab-slider-head">
          <h4>1. TCP 오프셋 길이 (TCP Z)</h4>
          <span class="mono-num vlab-val-pill">${tcpMm} mm → ${tcpM} m</span>
        </div>
        <input id="vl-gr-slider" type="range" min="0" max="200" step="5" value="${tcpMm}" class="vlab-slider" />
        <div class="vlab-toggle-pair">
          <button id="vl-gr-flange" class="vlab-mode-btn is-danger ${vl.grPivot === 'flange' ? 'active' : ''}">
            <strong>TCP 미설정(플랜지) 회전</strong>
            <span>플랜지 축 회전 → 손끝 휘둘림</span>
          </button>
          <button id="vl-gr-tcp" class="vlab-mode-btn is-safe ${vl.grPivot === 'tcp' ? 'active' : ''}">
            <strong>TCP 정상 설정(손끝) 회전</strong>
            <span>손끝 고정 · 손목만 깔끔 회전</span>
          </button>
        </div>
      </div>

      <div class="vlab-ctrl-block">
        <h4>2. 페이로드(무게) 안전 체크 &amp; 공압 I/O 테스트</h4>
        <div class="vlab-toggle-pair">
          <button id="vl-gr-load-off" class="vlab-mode-btn is-danger ${!vl.grPayloadSet ? 'active' : ''}">
            <strong>페이로드 미설정 (0 kg)</strong>
            <span>⚠️ 충돌 오감지 위험</span>
          </button>
          <button id="vl-gr-load-on" class="vlab-mode-btn is-safe ${vl.grPayloadSet ? 'active' : ''}">
            <strong>페이로드 정상 (1.5 kg)</strong>
            <span>무게·무게중심 정상 등록</span>
          </button>
        </div>

        <div class="btn-row" style="margin-top:4px;">
          <button id="vl-gr-close" class="btn ${vl.grDo1 ? 'btn-primary' : 'btn-ghost'}" style="flex:1;justify-content:center;">그리퍼 닫기 (DO 1 ON)</button>
          <button id="vl-gr-open" class="btn ${!vl.grDo1 ? 'btn-primary' : 'btn-ghost'}" style="flex:1;justify-content:center;">그리퍼 열기 (DO 1 OFF)</button>
        </div>

        <div class="gr-io-flow">
          <span class="gr-io-node ${vl.grDo1 ? 'is-blue' : ''}">DO 1 ${vl.grDo1 ? 'ON' : 'OFF'}</span>
          <span class="gr-io-arrow">→</span>
          <span class="gr-io-node ${vl.grIoPhase === 'closing' || vl.grIoPhase === 'opening' ? 'is-amber' : (vl.grDi1 ? 'is-green' : '')}">sleep(0.25)</span>
          <span class="gr-io-arrow">→</span>
          <span class="gr-io-node ${vl.grDi1 ? 'is-green' : ''}">DI 1 ${vl.grDi1 ? 'ON (파지 완료)' : 'OFF'}</span>
        </div>
      </div>

      <div class="vlab-code-box">
        <div class="vlab-code-head">
          <span>실시간 BRILS 공식 Lua 셋팅 코드</span>
          <button id="vl-gr-copy" class="btn btn-ghost btn-xs">복사</button>
        </div>
        <pre class="vlab-pre">${highlightLua(luaCode)}</pre>
      </div>
    </aside>
  `;

  // Smooth rAF animation for rotation angle & pneumatic jaws
  const asmEl = stage.querySelector('#vl-gr-assembly');
  const jawL = stage.querySelector('#vl-gr-jaw-l');
  const jawR = stage.querySelector('#vl-gr-jaw-r');

  if (asmEl && prevAngle !== targetAngle) {
    const t0 = performance.now();
    const dur = 460;
    const stepRot = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const ang = prevAngle + (targetAngle - prevAngle) * ease;
      asmEl.setAttribute('transform', `rotate(${ang.toFixed(2)} ${pivotX} ${pivotY})`);
      if (t < 1) requestAnimationFrame(stepRot);
    };
    requestAnimationFrame(stepRot);
  }

  if (jawL && jawR && prevJawGap !== targetJawGap) {
    const t0 = performance.now();
    const dur = 240;
    const stepJaw = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const gap = prevJawGap + (targetJawGap - prevJawGap) * ease;
      jawL.setAttribute('x', (tipX - gap - 7).toFixed(1));
      jawR.setAttribute('x', (tipX + gap).toFixed(1));
      if (t < 1) requestAnimationFrame(stepJaw);
    };
    requestAnimationFrame(stepJaw);
  }

  stage.querySelector('#vl-gr-slider').addEventListener('input', (e) => {
    vl.grTcpMm = Number(e.target.value);
    vl.grPrevAngle = targetAngle;
    renderGripperTcpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-gr-flange').addEventListener('click', () => {
    vl.grPivot = vl.grPivot === 'flange' ? 'idle' : 'flange';
    vl.grPrevAngle = vl.grPivot === 'idle' ? -34 : 0;
    renderGripperTcpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-gr-tcp').addEventListener('click', () => {
    vl.grPivot = vl.grPivot === 'tcp' ? 'idle' : 'tcp';
    vl.grPrevAngle = vl.grPivot === 'idle' ? -34 : 0;
    renderGripperTcpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-gr-load-off').addEventListener('click', () => {
    vl.grPayloadSet = false;
    vl.grPrevAngle = targetAngle;
    renderGripperTcpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-gr-load-on').addEventListener('click', () => {
    vl.grPayloadSet = true;
    vl.grPrevAngle = targetAngle;
    renderGripperTcpSim(stage, vl, actions);
  });

  stage.querySelector('#vl-gr-close').addEventListener('click', () => {
    if (animTimer) { clearTimeout(animTimer); animTimer = null; }
    vl.grDo1 = true;
    vl.grDi1 = false;
    vl.grIoPhase = 'closing';
    vl.grPrevAngle = targetAngle;
    renderGripperTcpSim(stage, vl, actions);
    animTimer = setTimeout(() => {
      vl.grDi1 = true;
      vl.grIoPhase = 'closed';
      vl.grPrevAngle = targetAngle;
      renderGripperTcpSim(stage, vl, actions);
    }, 280);
  });

  stage.querySelector('#vl-gr-open').addEventListener('click', () => {
    if (animTimer) { clearTimeout(animTimer); animTimer = null; }
    vl.grDo1 = false;
    vl.grDi1 = false;
    vl.grIoPhase = 'opening';
    vl.grPrevAngle = targetAngle;
    renderGripperTcpSim(stage, vl, actions);
    animTimer = setTimeout(() => {
      vl.grIoPhase = 'open';
      vl.grPrevAngle = targetAngle;
      renderGripperTcpSim(stage, vl, actions);
    }, 250);
  });

  stage.querySelector('#vl-gr-copy').addEventListener('click', () => {
    copyText(luaCode, '그리퍼 TCP · 페이로드 · I/O 셋팅 코드를 복사했습니다.');
  });
}
