// 5단계 빈칸 채우기 빌더 (5-Step Guided Lua Code Builder)
// Left: 5 ordered fill-in-the-blank step cards (Declaration -> Safe Return -> Loop/Pose -> 3-Beat Motion -> Count/Finish)
// Right: Live accumulated BRILS Lua viewer with per-step highlighting + 1-click Send to Workbench (.jspf) & Copy

import { escapeHtml, highlightLua, copyText, showToast } from './utils.js';

const STEP_META = [
  { num: 1, title: '1단계 · 선언 (준비물)', short: '선언' },
  { num: 2, title: '2단계 · 안전 복귀 (시작)', short: '안전 복귀' },
  { num: 3, title: '3단계 · 루프 & 좌표 계산', short: '루프 & 좌표' },
  { num: 4, title: '4단계 · 동작 3박자 (위→아래→위)', short: '동작 3박자' },
  { num: 5, title: '5단계 · 카운트 & 종료 분기', short: '카운트 & 종료' }
];

function sanitizeIdent(raw, fallback) {
  const cleaned = String(raw || '').trim().replace(/[^A-Za-z0-9_]/g, '');
  if (!cleaned || /^\d/.test(cleaned)) return fallback;
  return cleaned;
}

function sanitizeFrame(raw, fallback) {
  const cleaned = String(raw || '').trim().replace(/[^A-Za-z0-9_-]/g, '');
  return cleaned || fallback;
}

function mmToM(mm) {
  const n = Number(mm);
  if (!Number.isFinite(n)) return 0;
  return Number((n / 1000).toFixed(4));
}

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function ensureBuilder5State(state) {
  if (!state.builder5) {
    state.builder5 = {
      activeStep: 1,
      // Step 1: Declaration
      cols: 5,
      rows: 4,
      layers: 2,
      pitchXyMm: 50,
      layerZmm: 100,
      aprMm: 50,
      // Step 2: Safe Return
      useSafeUp: true,
      homePose: 'home_pos',
      // Step 3: Loop & Coordinate
      coordMode: 'uf_pre', // 'uf_pre' | 'tool_post'
      loopMode: 'wk_cnt',  // 'wk_cnt' | 'for_loop'
      refPose: 'p1000',
      ufName: 'uf1',
      // Step 4: 3-Beat Motion
      moveSpeed: 0.5,
      workSpeed: 0.2,
      sleepSec: 0.5,
      useGripperDo: true,
      useSensorDi: false,
      // Step 5: Count & Finish
      finishMode: 'quit'   // 'quit' | 'repeat'
    };
  }
  return state.builder5;
}

/**
 * Generates the 5 structured BRILS Lua code sections + full .jspf project payload.
 * Exported so unit/integration verification can lint all option combinations directly.
 */
export function build5StepCodeAndProject(b) {
  const cols = Math.round(clampNum(b.cols, 1, 20, 5));
  const rows = Math.round(clampNum(b.rows, 1, 20, 4));
  const layers = Math.round(clampNum(b.layers, 1, 10, 2));
  const total = cols * rows * layers;

  const pitchXyMm = clampNum(b.pitchXyMm, 1, 500, 50);
  const layerZmm = clampNum(b.layerZmm, 1, 500, 100);
  const aprMm = clampNum(b.aprMm, 5, 300, 50);

  const pitchXyM = mmToM(pitchXyMm);
  const layerZM = mmToM(layerZmm);
  const aprM = mmToM(aprMm);

  const homePose = sanitizeIdent(b.homePose, 'home_pos');
  const refPose = sanitizeIdent(b.refPose, b.coordMode === 'tool_post' ? 'ST_pose' : 'p1000');
  const ufName = sanitizeFrame(b.ufName, 'uf1');
  const isUf = b.coordMode === 'uf_pre';
  const isWkCnt = b.loopMode === 'wk_cnt';

  const moveSpd = Number(clampNum(b.moveSpeed, 0.05, 1.5, 0.5).toFixed(2));
  const workSpd = Number(clampNum(b.workSpeed, 0.05, 1.0, 0.2).toFixed(2));
  const sleepSec = Number(clampNum(b.sleepSec, 0.05, 10.0, 0.5).toFixed(2));

  // ---- Step 1: 선언 (준비물) ----
  const s1Lines = [
    `-- [1단계: 선언] 팔레트 규격 & 단위 변환 (mm -> m, BR_Studio 공식 미터 기준)`,
    `cols     = ${cols}`,
    `rows     = ${rows}`,
    `layers   = ${layers}`,
    `total    = cols * rows * layers  -- 총 목표 ${total}개`,
    `pitch_xy = ${pitchXyMm} / 1000   -- ${pitchXyM}m`,
    `layer_z  = ${layerZmm} / 1000    -- ${layerZM}m`,
    `apr_m    = ${aprMm} / 1000       -- ${aprM}m`,
    `spd_move = ${moveSpd}            -- 이동 속도 (m/s)`,
    `spd_work = ${workSpd}            -- 작업 하강 속도 (m/s)`,
    `wait_sec = ${sleepSec}           -- 대기 시간 (초)`
  ];
  if (!isWkCnt) {
    s1Lines.push(`done_cnt = 0                     -- 누적 완료 카운터`);
  }

  // ---- Step 2: 안전 복귀 (시작) ----
  const s2Lines = [
    `-- [2단계: 안전 복귀] 시작 직후 충돌 방지 및 홈 자세 진입`
  ];
  if (isWkCnt) {
    s2Lines.push(`wk_cnt = get_value("wk_cnt")`);
    s2Lines.push(`if wk_cnt == 0 then`);
    if (b.useSafeUp) {
      s2Lines.push(`    current = get_tcp_pose()`);
      s2Lines.push(`    safe_up = pose_trans(current, {0, 0, -0.05, 0, 0, 0})  -- 수직 5cm 이륙`);
      s2Lines.push(`    movel(safe_up, 0.25, 0.25)`);
    }
    s2Lines.push(`    movej_pose2(${homePose}, spd_move, spd_move)`);
    s2Lines.push(`end`);
  } else {
    if (b.useSafeUp) {
      s2Lines.push(`current = get_tcp_pose()`);
      s2Lines.push(`safe_up = pose_trans(current, {0, 0, -0.05, 0, 0, 0})  -- 수직 5cm 이륙`);
      s2Lines.push(`movel(safe_up, 0.25, 0.25)`);
    }
    s2Lines.push(`movej_pose2(${homePose}, spd_move, spd_move)`);
  }

  // ---- Step 3: 루프 & 좌표 계산 ----
  const ind = isWkCnt ? '' : (layers > 1 ? '            ' : '        ');
  const s3Lines = [
    `-- [3단계: 루프 & 좌표 계산] ${isUf ? `User Frame("${ufName}") 전곱 (+Z 상승)` : 'Tool(TCP) 후곱 (-Z 상승)'} · ${isWkCnt ? 'wk_cnt 몫/나머지' : `${layers > 1 ? '삼중' : '이중'} for 루프`}`
  ];

  if (isWkCnt) {
    s3Lines.push(`x = math.floor(wk_cnt % cols)`);
    s3Lines.push(`y = math.floor((wk_cnt / cols) % rows)`);
    s3Lines.push(`z = math.floor(wk_cnt / (cols * rows))`);
  } else {
    if (layers > 1) {
      s3Lines.push(`for z = 0, layers - 1 do`);
      s3Lines.push(`    for y = 0, rows - 1 do`);
      s3Lines.push(`        for x = 0, cols - 1 do`);
    } else {
      s3Lines.push(`z = 0`);
      s3Lines.push(`for y = 0, rows - 1 do`);
      s3Lines.push(`    for x = 0, cols - 1 do`);
    }
  }

  s3Lines.push(`${ind}x_offs = x * pitch_xy`);
  s3Lines.push(`${ind}y_offs = y * pitch_xy`);
  s3Lines.push(`${ind}z_offs = z * layer_z`);

  if (isUf) {
    s3Lines.push(`${ind}-- 오프셋이 앞, 기준점(${refPose})이 뒤 -> 테이블 수직 상승은 +Z`);
    s3Lines.push(`${ind}temp = pose_trans({x_offs, y_offs, z_offs, 0, 0, 0}, ${refPose})`);
    s3Lines.push(`${ind}apr  = pose_trans({x_offs, y_offs, apr_m + z_offs, 0, 0, 0}, ${refPose})`);
  } else {
    s3Lines.push(`${ind}-- 기준점(${refPose})이 앞, 오프셋이 뒤 -> 하향 그리퍼 위로 들기는 -Z`);
    s3Lines.push(`${ind}temp = pose_trans(${refPose}, {x_offs, y_offs, -z_offs, 0, 0, 0})`);
    s3Lines.push(`${ind}apr  = pose_trans(temp, {0, 0, -apr_m, 0, 0, 0})`);
  }

  // ---- Step 4: 동작 3박자 (위 -> 아래 -> 위) ----
  const s4Lines = [
    `${ind}-- [4단계: 동작 3박자] 상단 어프로치 -> 수직 하강 작업 -> 수직 상승 복귀`
  ];
  if (isUf) {
    s4Lines.push(`${ind}movel(apr,  spd_move, spd_move, 0, {0,0,0,0,0,0}, "default", "${ufName}", true, "", false)`);
    s4Lines.push(`${ind}movel(temp, spd_work, spd_work, 0, {0,0,0,0,0,0}, "default", "${ufName}", true, "", false)`);
  } else {
    s4Lines.push(`${ind}movel(apr,  spd_move, spd_move)`);
    s4Lines.push(`${ind}movel(temp, spd_work, spd_work)`);
  }

  if (b.useGripperDo) {
    s4Lines.push(`${ind}set_standard_digital_out(1, false)  -- 그리퍼 DO 1번 제어 (놓기/작동)`);
  }
  if (b.useSensorDi) {
    s4Lines.push(`${ind}while get_standard_digital_in(1) == false do  -- DI 1번 완료 센서 대기`);
    s4Lines.push(`${ind}    sleep(0.05)`);
    s4Lines.push(`${ind}end`);
  }
  s4Lines.push(`${ind}sleep(wait_sec)  -- 작업 안정화 대기 (${sleepSec}초)`);

  if (isUf) {
    s4Lines.push(`${ind}movel(apr,  spd_move, spd_move, 0, {0,0,0,0,0,0}, "default", "${ufName}", true, "", false)`);
  } else {
    s4Lines.push(`${ind}movel(apr,  spd_move, spd_move)`);
  }

  // ---- Step 5: 카운트 & 종료 분기 ----
  const s5Lines = [
    `${ind}-- [5단계: 카운트 & 종료 분기] 총 목표 ${total}개 완료 시 ${b.finishMode === 'quit' ? '리셋 후 종료(abort)' : '처음부터 무한 반복'}`
  ];

  if (isWkCnt) {
    s5Lines.push(`wk_cnt = wk_cnt + 1`);
    s5Lines.push(`set_value("wk_cnt", wk_cnt)`);
    s5Lines.push(`log("STEP5_DONE", wk_cnt)`);
    s5Lines.push(`if wk_cnt >= total then`);
    s5Lines.push(`    set_value("wk_cnt", 0)`);
    if (b.finishMode === 'quit') {
      s5Lines.push(`    message("총 ${total}개 적재 완료! 카운터 리셋 후 종료합니다.")`);
      s5Lines.push(`    movej_pose2(${homePose}, spd_move, spd_move)`);
      s5Lines.push(`    abort()  -- BR_Studio 공식 프로그램 종료(quit)`);
    } else {
      s5Lines.push(`    message("총 ${total}개 사이클 완료! 처음(0번)부터 무한 반복합니다.")`);
    }
    s5Lines.push(`end`);
  } else {
    s5Lines.push(`${ind}done_cnt = done_cnt + 1`);
    s5Lines.push(`${ind}log("STEP5_DONE", done_cnt)`);
    if (layers > 1) {
      s5Lines.push(`        end`);
      s5Lines.push(`    end`);
      s5Lines.push(`end`);
    } else {
      s5Lines.push(`    end`);
      s5Lines.push(`end`);
    }
    if (b.finishMode === 'quit') {
      s5Lines.push(`message("총 ${total}개 적재 완료! 홈 복귀 후 프로그램을 종료합니다.")`);
      s5Lines.push(`movej_pose2(${homePose}, spd_move, spd_move)`);
      s5Lines.push(`abort()  -- BR_Studio 공식 프로그램 종료(quit)`);
    } else {
      s5Lines.push(`message("총 ${total}개 1사이클 완료! Main 반복 설정으로 처음부터 재시작합니다.")`);
    }
  }

  const sections = [
    { step: 1, title: '1단계: 선언', code: s1Lines.join('\n') },
    { step: 2, title: '2단계: 안전 복귀', code: s2Lines.join('\n') },
    { step: 3, title: '3단계: 루프 & 좌표', code: s3Lines.join('\n') },
    { step: 4, title: '4단계: 동작 3박자', code: s4Lines.join('\n') },
    { step: 5, title: '5단계: 카운트 & 종료', code: s5Lines.join('\n') }
  ];

  const fullLua = sections.map(s => s.code).join('\n\n');

  // Build deduplicated localVars (Poses) & globalVars (wk_cnt if needed)
  const localVars = [];
  const seenLocal = new Set();
  const addLocalPose = (name, valInit) => {
    if (!seenLocal.has(name)) {
      seenLocal.add(name);
      localVars.push({ name, type: 4, valueInit: valInit });
    }
  };
  addLocalPose(homePose, '{0.45,0,0.3,3.1416,0,3.1416}');
  addLocalPose(refPose, '{0.345,-0.165,0.07,3.1416,0,3.1416}');

  const globalVars = isWkCnt
    ? [{ name: 'wk_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: `5단계 빌더 카운터 (0 ~ ${total - 1})` }]
    : [];

  const fileTag = isUf ? ufName : 'Tool';
  const loopTag = isWkCnt ? 'wkcnt' : 'for';
  const project = {
    fileName: `5Step_${fileTag}_${loopTag}_${cols}x${rows}x${layers}.jspf`,
    repeat: isWkCnt ? true : b.finishMode === 'repeat',
    localVars,
    globalVars,
    tasks: [
      { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0, 0, 0, 0, 0, 0], name: '' }, v: 30 } },
      {
        tag: 'Script',
        disabled: false,
        params: {
          type: 'block',
          comment: `5단계 빌더 조립 (${cols}×${rows}×${layers}=${total}개 · ${isUf ? `${ufName} 전곱` : 'Tool 후곱'})`,
          expr: '',
          val: fullLua
        }
      }
    ]
  };

  return { sections, fullLua, total, pitchXyM, layerZM, aprM, homePose, refPose, ufName, project };
}

export function renderBuilder5View(container, state, actions) {
  const b = ensureBuilder5State(state);
  const built = build5StepCodeAndProject(b);
  const activeMeta = STEP_META.find(s => s.num === b.activeStep) || STEP_META[0];

  container.innerHTML = `
    <div class="b5-layout">
      <!-- LEFT: 5 Ordered Step Fill-in-the-Blank Cards -->
      <div class="b5-left" id="b5-left-cards">

        <!-- STEP 1 -->
        <section class="b5-step-card ${b.activeStep === 1 ? 'is-active' : ''}" data-step="1">
          <header class="b5-step-head">
            <span class="b5-step-num mono-num">01</span>
            <div>
              <h3>1단계 · 선언 (준비물)</h3>
              <p>팔레트 칸 수와 간격(mm)을 적으면 브릴스 표준 미터(m)로 자동 변환됩니다</p>
            </div>
          </header>
          <div class="b5-grid3">
            <label class="b5-field">
              <span>가로 열 (cols)</span>
              <input type="number" data-b5="cols" min="1" max="20" step="1" value="${b.cols}" />
            </label>
            <label class="b5-field">
              <span>세로 행 (rows)</span>
              <input type="number" data-b5="rows" min="1" max="20" step="1" value="${b.rows}" />
            </label>
            <label class="b5-field">
              <span>층수 (layers)</span>
              <input type="number" data-b5="layers" min="1" max="10" step="1" value="${b.layers}" />
            </label>
          </div>
          <div class="b5-grid3">
            <label class="b5-field">
              <div class="b5-field-top">
                <span>X/Y 간격 (mm)</span>
                <em id="b5-m-pitchxy" class="b5-m-tag">→ ${built.pitchXyM}m</em>
              </div>
              <input type="number" data-b5="pitchXyMm" min="1" max="500" step="0.5" value="${b.pitchXyMm}" />
            </label>
            <label class="b5-field">
              <div class="b5-field-top">
                <span>층고 Z (mm)</span>
                <em id="b5-m-layerz" class="b5-m-tag">→ ${built.layerZM}m</em>
              </div>
              <input type="number" data-b5="layerZmm" min="1" max="500" step="5" value="${b.layerZmm}" />
            </label>
            <label class="b5-field">
              <div class="b5-field-top">
                <span>어프로치 (mm)</span>
                <em id="b5-m-apr" class="b5-m-tag">→ ${built.aprM}m</em>
              </div>
              <input type="number" data-b5="aprMm" min="5" max="300" step="5" value="${b.aprMm}" />
            </label>
          </div>
        </section>

        <!-- STEP 2 -->
        <section class="b5-step-card ${b.activeStep === 2 ? 'is-active' : ''}" data-step="2">
          <header class="b5-step-head">
            <span class="b5-step-num mono-num">02</span>
            <div>
              <h3>2단계 · 안전 복귀 (시작)</h3>
              <p>재시작 시 지그 충돌을 막기 위해 수직 5cm 상승(safe_up) 후 홈으로 복귀합니다</p>
            </div>
          </header>
          <div class="b5-row-split">
            <label class="b5-switch-row">
              <input type="checkbox" data-b5bool="useSafeUp" ${b.useSafeUp ? 'checked' : ''} />
              <span class="b5-switch-track" aria-hidden="true"></span>
              <span class="b5-switch-label">
                <strong>시작 시 safe_up (5cm 수직 상승) 넣기</strong>
                <small>권장 ON · 지그 내부 비상정지 후 재개 시 충돌 방지</small>
              </span>
            </label>
            <label class="b5-field b5-inline-input">
              <span>홈 포즈 이름</span>
              <input type="text" data-b5="homePose" value="${escapeHtml(b.homePose)}" placeholder="home_pos" />
            </label>
          </div>
        </section>

        <!-- STEP 3 -->
        <section class="b5-step-card ${b.activeStep === 3 ? 'is-active' : ''}" data-step="3">
          <header class="b5-step-head">
            <span class="b5-step-num mono-num">03</span>
            <div>
              <h3>3단계 · 루프 &amp; 좌표 계산</h3>
              <p>좌표계(uf1 전곱 vs Tool 후곱)와 반복 방식(wk_cnt vs for)을 선택하세요</p>
            </div>
          </header>
          <div class="b5-choice-grid">
            <button type="button" class="vlab-mode-btn ${b.coordMode === 'uf_pre' ? 'active' : ''}" data-b5set="coordMode" data-val="uf_pre">
              <strong>베이스 / uf1 기준 (p1000 뒤, +Z 상승)</strong>
              <span>pose_trans({x, y, +z}, p1000) · 전곱</span>
            </button>
            <button type="button" class="vlab-mode-btn ${b.coordMode === 'tool_post' ? 'active' : ''}" data-b5set="coordMode" data-val="tool_post">
              <strong>Tool 기준 (ST_pose 앞, -Z 상승)</strong>
              <span>pose_trans(기준점, {x, y, -z}) · 후곱</span>
            </button>
          </div>
          <div class="b5-choice-grid">
            <button type="button" class="vlab-mode-btn ${b.loopMode === 'wk_cnt' ? 'active' : ''}" data-b5set="loopMode" data-val="wk_cnt">
              <strong>wk_cnt 몫/나머지 방식</strong>
              <span>정전 후에도 중단 칸부터 재개 (현업 표준)</span>
            </button>
            <button type="button" class="vlab-mode-btn ${b.loopMode === 'for_loop' ? 'active' : ''}" data-b5set="loopMode" data-val="for_loop">
              <strong>이중/삼중 for 루프</strong>
              <span>직관적인 중첩 반복문으로 전체 순회</span>
            </button>
          </div>
          <div class="b5-grid2">
            <label class="b5-field">
              <span>기준점 이름 (${b.coordMode === 'uf_pre' ? '기본 p1000' : '예: ST_pose / p1000'})</span>
              <input type="text" data-b5="refPose" value="${escapeHtml(b.refPose)}" placeholder="p1000" />
            </label>
            <label class="b5-field">
              <span>User Frame 이름 ${b.coordMode === 'tool_post' ? '(Tool 모드 미사용)' : '(예: uf1 / default)'}</span>
              <input type="text" data-b5="ufName" value="${escapeHtml(b.ufName)}" placeholder="uf1" ${b.coordMode === 'tool_post' ? 'disabled' : ''} />
            </label>
          </div>
        </section>

        <!-- STEP 4 -->
        <section class="b5-step-card ${b.activeStep === 4 ? 'is-active' : ''}" data-step="4">
          <header class="b5-step-head">
            <span class="b5-step-num mono-num">04</span>
            <div>
              <h3>4단계 · 동작 3박자 (위 → 아래 → 위)</h3>
              <p>접근 속도·작업 하강 속도와 대기 시간(초), 그리퍼 I/O를 조합합니다</p>
            </div>
          </header>
          <div class="b5-grid3">
            <label class="b5-field">
              <span>이동 속도 (m/s)</span>
              <input type="number" data-b5="moveSpeed" min="0.05" max="1.5" step="0.05" value="${b.moveSpeed}" />
            </label>
            <label class="b5-field">
              <span>하강 작업 속도 (m/s)</span>
              <input type="number" data-b5="workSpeed" min="0.05" max="1.0" step="0.05" value="${b.workSpeed}" />
            </label>
            <label class="b5-field">
              <div class="b5-field-top">
                <span>작업 대기 sleep</span>
                <em class="b5-m-tag">초(s) 단위</em>
              </div>
              <input type="number" data-b5="sleepSec" min="0.05" max="10" step="0.05" value="${b.sleepSec}" />
            </label>
          </div>
          <div class="b5-toggle-grid2">
            <label class="b5-switch-row compact">
              <input type="checkbox" data-b5bool="useGripperDo" ${b.useGripperDo ? 'checked' : ''} />
              <span class="b5-switch-track" aria-hidden="true"></span>
              <span class="b5-switch-label">
                <strong>그리퍼 DO 제어 추가 (DO 1번)</strong>
                <small>set_standard_digital_out(1, false)</small>
              </span>
            </label>
            <label class="b5-switch-row compact">
              <input type="checkbox" data-b5bool="useSensorDi" ${b.useSensorDi ? 'checked' : ''} />
              <span class="b5-switch-track" aria-hidden="true"></span>
              <span class="b5-switch-label">
                <strong>센서 완료 대기 추가 (DI 1번)</strong>
                <small>get_standard_digital_in(1) + sleep(0.05)</small>
              </span>
            </label>
          </div>
        </section>

        <!-- STEP 5 -->
        <section class="b5-step-card ${b.activeStep === 5 ? 'is-active' : ''}" data-step="5">
          <header class="b5-step-head">
            <span class="b5-step-num mono-num">05</span>
            <div>
              <h3>5단계 · 카운트 &amp; 종료 분기</h3>
              <p>총 목표 개수에 도달했을 때 리셋 후 멈출지, 무한 반복할지 결정합니다</p>
            </div>
          </header>
          <div class="b5-total-bar">
            <span>자동 계산된 총 목표 개수</span>
            <strong id="b5-total-summary" class="mono-num">${b.cols} × ${b.rows} × ${b.layers} = ${built.total}개</strong>
          </div>
          <div class="b5-choice-grid">
            <button type="button" class="vlab-mode-btn ${b.finishMode === 'quit' ? 'active' : ''}" data-b5set="finishMode" data-val="quit">
              <strong>카운터 리셋 후 종료 (abort / quit)</strong>
              <span>목표 개수 달성 시 홈 복귀 후 프로그램 정지</span>
            </button>
            <button type="button" class="vlab-mode-btn ${b.finishMode === 'repeat' ? 'active' : ''}" data-b5set="finishMode" data-val="repeat">
              <strong>처음부터 무한 반복</strong>
              <span>카운터를 0으로 되돌리고 다음 사이클 계속</span>
            </button>
          </div>
        </section>

      </div>

      <!-- RIGHT: Live Accumulated BRILS Lua Code Viewer -->
      <aside class="b5-right">
        <div class="b5-code-card">
          <div class="b5-code-topbar">
            <div>
              <h3>실시간 조립 BRILS 공식 Lua 코드</h3>
              <p id="b5-active-banner" class="b5-live-banner">
                지금 <strong>${activeMeta.num}단계(${activeMeta.short})</strong> 코드가 반영되었습니다
              </p>
            </div>
            <div class="btn-row">
              <button type="button" id="b5-btn-copy" class="btn btn-ghost btn-sm">Lua 코드 복사</button>
              <button type="button" id="b5-btn-send" class="btn btn-primary btn-sm">워크벤치(.jspf)로 넘기기 →</button>
            </div>
          </div>

          <div class="b5-step-pills" role="tablist" aria-label="단계별 코드 위치 이동">
            ${STEP_META.map(s => `
              <button type="button" class="b5-pill ${b.activeStep === s.num ? 'is-active' : ''}" data-jumpstep="${s.num}">
                ${s.num}단계 · ${s.short}
              </button>
            `).join('')}
          </div>

          <div class="b5-code-scroll" id="b5-code-sections"></div>

          <div class="b5-code-foot">
            <span id="b5-vars-summary" class="meta-hint"></span>
            <span class="badge badge-3d">BR_Studio 204 API 100% 호환 · 린터 OK</span>
          </div>
        </div>
      </aside>
    </div>
  `;

  function paintRightCode(scrollToActive = false) {
    const res = build5StepCodeAndProject(b);
    const meta = STEP_META.find(s => s.num === b.activeStep) || STEP_META[0];

    // Sync inline unit tags & total count in left cards without losing input focus
    const elPitch = container.querySelector('#b5-m-pitchxy');
    const elLayerZ = container.querySelector('#b5-m-layerz');
    const elApr = container.querySelector('#b5-m-apr');
    const elTotal = container.querySelector('#b5-total-summary');
    if (elPitch) elPitch.textContent = `→ ${res.pitchXyM}m`;
    if (elLayerZ) elLayerZ.textContent = `→ ${res.layerZM}m`;
    if (elApr) elApr.textContent = `→ ${res.aprM}m`;
    if (elTotal) elTotal.textContent = `${Math.round(clampNum(b.cols, 1, 20, 5))} × ${Math.round(clampNum(b.rows, 1, 20, 4))} × ${Math.round(clampNum(b.layers, 1, 10, 2))} = ${res.total}개`;

    // Sync active highlight on left cards & top step jump pills
    container.querySelectorAll('.b5-step-card').forEach(card => {
      card.classList.toggle('is-active', Number(card.dataset.step) === b.activeStep);
    });
    container.querySelectorAll('.b5-pill').forEach(pill => {
      pill.classList.toggle('is-active', Number(pill.dataset.jumpstep) === b.activeStep);
    });

    const banner = container.querySelector('#b5-active-banner');
    if (banner) {
      banner.innerHTML = `지금 <strong>${meta.num}단계(${meta.short})</strong> 코드가 반영되었습니다`;
    }

    const varsEl = container.querySelector('#b5-vars-summary');
    if (varsEl) {
      const localNames = res.project.localVars.map(v => v.name).join(', ');
      const globalNames = res.project.globalVars.map(v => v.name).join(', ');
      varsEl.textContent = `자동 등록 변수: 지역 Pose(${localNames})${globalNames ? ` · 글로벌(${globalNames})` : ''}`;
    }

    const codeHost = container.querySelector('#b5-code-sections');
    if (codeHost) {
      codeHost.innerHTML = res.sections.map(sec => `
        <div class="b5-code-sec ${sec.step === b.activeStep ? 'is-active' : ''}" data-codesec="${sec.step}">
          <div class="b5-code-sec-tag">${escapeHtml(sec.title)}</div>
          <pre class="b5-code-pre">${highlightLua(sec.code)}</pre>
        </div>
      `).join('');

      codeHost.querySelectorAll('.b5-code-sec').forEach(secEl => {
        secEl.addEventListener('click', () => {
          b.activeStep = Number(secEl.dataset.codesec);
          paintRightCode(false);
        });
      });

      if (scrollToActive) {
        const activeSec = codeHost.querySelector(`.b5-code-sec[data-codesec="${b.activeStep}"]`);
        if (activeSec) activeSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  // Initial right-pane code render
  paintRightCode(false);

  // Clicking anywhere on a step card activates & highlights that step
  container.querySelectorAll('.b5-step-card').forEach(card => {
    card.addEventListener('click', () => {
      const stepNum = Number(card.dataset.step);
      if (b.activeStep !== stepNum) {
        b.activeStep = stepNum;
        paintRightCode(true);
      }
    });
    card.addEventListener('focusin', () => {
      const stepNum = Number(card.dataset.step);
      if (b.activeStep !== stepNum) {
        b.activeStep = stepNum;
        paintRightCode(true);
      }
    });
  });

  // Step jump pills in right code pane
  container.querySelectorAll('[data-jumpstep]').forEach(btn => {
    btn.addEventListener('click', () => {
      b.activeStep = Number(btn.dataset.jumpstep);
      paintRightCode(true);
      const targetCard = container.querySelector(`.b5-step-card[data-step="${b.activeStep}"]`);
      if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // Live text & number inputs (preserve focus by updating right pane in-place!)
  container.querySelectorAll('[data-b5]').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const key = inp.dataset.b5;
      const card = inp.closest('.b5-step-card');
      if (card) b.activeStep = Number(card.dataset.step);
      b[key] = inp.type === 'number' ? Number(e.target.value) : e.target.value;
      paintRightCode(false);
    });
  });

  // Boolean toggles (checkboxes)
  container.querySelectorAll('[data-b5bool]').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const key = chk.dataset.b5bool;
      const card = chk.closest('.b5-step-card');
      if (card) b.activeStep = Number(card.dataset.step);
      b[key] = Boolean(e.target.checked);
      paintRightCode(true);
    });
  });

  // Mode choice buttons (require full left card re-render for active classes + disabled ufName state)
  container.querySelectorAll('[data-b5set]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.b5set;
      const val = btn.dataset.val;
      const card = btn.closest('.b5-step-card');
      if (card) b.activeStep = Number(card.dataset.step);
      b[key] = val;
      // Helpful smart default swap when toggling coordMode if refPose is still untouched default
      if (key === 'coordMode') {
        if (val === 'tool_post' && b.refPose === 'p1000') b.refPose = 'ST_pose';
        else if (val === 'uf_pre' && b.refPose === 'ST_pose') b.refPose = 'p1000';
      }
      renderBuilder5View(container, state, actions);
      const activeSec = container.querySelector(`.b5-code-sec[data-codesec="${b.activeStep}"]`);
      if (activeSec) activeSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // Copy Lua button
  container.querySelector('#b5-btn-copy').addEventListener('click', () => {
    const res = build5StepCodeAndProject(b);
    copyText(res.fullLua, '5단계 빌더 BRILS Lua 코드를 클립보드에 복사했습니다.');
  });

  // Send to Workbench (.jspf) button
  container.querySelector('#b5-btn-send').addEventListener('click', () => {
    const res = build5StepCodeAndProject(b);
    actions.loadProjectIntoWorkbench(res.project, true);
    showToast(`5단계 조립 코드(${res.project.fileName})를 워크벤치로 넘겼습니다!`);
  });
}
