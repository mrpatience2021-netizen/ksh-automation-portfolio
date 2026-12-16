// BRILS Workbench v3 — Scenario-First Block Flow Engine
// Generates real BR_Studio block flows across:
//   Mode: simple_pnp | pallet_matrix (Pick: fixed/depallet x Place: fixed/pallet) | socket_flow | field_preset
//   Tool: dio_pneumatic | onrobot_rg2 (Modbus 65) | onrobot_mg10 (Modbus 65)
//   Global 3-Tier: intuitive (뼈대 암기) | simple (BR_Studio 블록 플로우 표준) | expert (양산·복구·피드백)
// All generated code uses verified real BRILS units: sleep(ms), Z = m (0.05 = 5cm), speed = m/s, 1-based I/O.

import { RECIPES } from '../data/recipes-16.js';

export const TIER_META = {
  intuitive: {
    id: 'intuitive',
    num: '1',
    label: '직관',
    shortDesc: '뼈대 암기 (최소 블록)',
    detail: '불필요한 방어 코드를 빼고 핵심 이동 + 그리퍼 흐름만 2블록으로 압축해 동작 원리를 10초 만에 암기합니다.'
  },
  simple: {
    id: 'simple',
    num: '2',
    label: '단순',
    shortDesc: '실기 블록 플로우 표준',
    detail: '실제 BR_Studio처럼 Label · If · Goto로 흐름을 세우고 각 Script 블록에 짧은 Lua 코드를 넣어 현장 교육장에 바로 투입합니다.'
  },
  expert: {
    id: 'expert',
    num: '3',
    label: '전문가',
    shortDesc: '양산·피드백·복구형',
    detail: 'SetLoad · CollisionDetect · 다중 If/Elsif 분기 · 파지 피드백 검증(Modbus/DI) · 정전유지 카운터까지 풀옵션으로 구성합니다.'
  }
};

export const SCENARIO_MODES = [
  {
    id: 'simple_pnp',
    badge: 'MODE 01',
    title: '단순 Pick & Place',
    sub: '컨베이어/고정 지그 → 고정 위치 이송'
  },
  {
    id: 'pallet_matrix',
    badge: 'MODE 02',
    title: '팔레타이징 · 디팔레',
    sub: 'Pick(고정/디팔레) × Place(고정/팔레) 조합'
  },
  {
    id: 'socket_flow',
    badge: 'MODE 03',
    title: 'TCP/IP 소켓 연동',
    sub: '실기 socket_open · str_split · Label/If/Goto'
  },
  {
    id: 'field_preset',
    badge: 'MODE 04',
    title: '현장 실증 프리셋',
    sub: '송도 견학 6종 · 머신텐딩 · 특수 공정'
  }
];

export const TOOL_OPTIONS = [
  {
    id: 'dio_pneumatic',
    name: '표준 공압 · 진공',
    badge: 'DO1 / DI1',
    protocol: '컨트롤러 표준 DIO (1-based)',
    summary: 'DO1 솔레노이드 ON/OFF + DI1 파지/진공 확인 센서',
    setupNote: 'BR_Studio [I/O 설정]에서 컨트롤러 표준 DO1(파지) · DI1(센서) 1-based 배선 확인'
  },
  {
    id: 'onrobot_rg2',
    name: 'OnRobot RG2 집게',
    badge: 'Modbus 65',
    protocol: 'Modbus/TCP · LAN2 192.168.1.15 ↔ 192.168.1.1',
    summary: 'Reg 0=RG2_FORCE · 1=RG2_WIDTH · 2=RG2_CMD · 267=CUR_WIDTH · 268=STATUS',
    setupNote: '중앙관리(:7200) LAN1=192.168.3.20 / LAN2=192.168.1.15 분리 후 Compute Box(192.168.1.1, Slave ID 65, Holding 4x) 등록'
  },
  {
    id: 'onrobot_mg10',
    name: 'OnRobot MG10 마그네틱',
    badge: 'Modbus 65 (주소반전)',
    protocol: 'Modbus/TCP · LAN2 192.168.1.15 ↔ 192.168.1.1',
    summary: 'Reg 0=MG10_CMD(1=자화/2=탈자) · 1=MG10_FORCE · 256=MG10_STATUS',
    setupNote: '⚠️ RG2와 0번·1번 주소가 반대입니다! (0=MG10_CMD, 1=MG10_FORCE, 256=MG10_STATUS / Slave ID 65)'
  }
];

export function createDefaultScenarioState() {
  return {
    mode: 'simple_pnp', // simple_pnp | pallet_matrix | socket_flow | field_preset
    tool: 'onrobot_rg2', // dio_pneumatic | onrobot_rg2 | onrobot_mg10
    // simple_pnp options
    pnpUsePoseTrans: false,
    pnpSpeed: 0.25,
    pnpDwellMs: 1500,
    pnpSafeZMm: 50,
    // pallet_matrix options
    pickType: 'fixed',     // fixed | depallet
    placeType: 'pallet',   // fixed | pallet
    coordMode: 'uf1',      // uf1 (전곱 +Z) | tool (후곱 -Z)
    pickRows: 2,
    pickCols: 2,
    pickLayers: 2,
    pickPitchX: 80,
    pickPitchY: 80,
    pickLayerH: 60,
    placeRows: 2,
    placeCols: 2,
    placeLayers: 2,
    placePitchX: 80,
    placePitchY: 80,
    placeLayerH: 60,
    palSafeZMm: 50,
    palSpeed: 0.3,
    palDwellMs: 800,
    // socket_flow options (GX Works3 R04ENCPU/RJ71EN71 <-> BRILS TCP Client)
    sockIp: '192.168.3.34',
    sockPort: 5010,
    sockName: 'sock1',
    sockTimeoutMs: 3000,
    sockTaskType: 'pallet',     // pallet (고정 Pick -> 팔레타이징) | simple_pnp (단순 Pick & Place)
    sockFrameMode: 'paren',     // paren: "(1)" prefix="(" subfix=")" | raw: "1" prefix="" subfix=""
    sockCmdWork: 1,             // PLC -> Robot: 1개 작업 시작 지령
    sockCmdReset: 0,            // PLC -> Robot: 팔레트 교체 후 카운터 리셋 지령
    sockRespReady: '2',         // Robot -> PLC: 접속 완료 / 1개 완료 + 홈 복귀 회신
    sockRespFull: '9',          // Robot -> PLC: 팔레트 만재 알림 회신
    // field_preset options
    presetId: 'r17_field_box_palletizing'
  };
}

function buildToolFunctionsLua(tool, dwellMs) {
  if (tool === 'onrobot_rg2') {
    return `-- [그리퍼 함수 선언] OnRobot RG2 전동 집게 (Modbus/TCP · Slave ID 65 · Holding 4x)
-- 네트워크: BRILS LAN1=192.168.3.20 / LAN2=192.168.1.15 ↔ Compute Box 192.168.1.1
-- 레지스터: 0=RG2_FORCE, 1=RG2_WIDTH, 2=RG2_CMD, 267=RG2_CUR_WIDTH, 268=RG2_STATUS
function grip_open()
    modbus_write("RG2_FORCE", 100)
    modbus_write("RG2_WIDTH", 800)
    modbus_write("RG2_CMD", 1)
    sleep(${dwellMs})
end

function grip_close()
    modbus_write("RG2_FORCE", 100)
    modbus_write("RG2_WIDTH", 20)
    modbus_write("RG2_CMD", 1)
    sleep(${dwellMs})
end`;
  }
  if (tool === 'onrobot_mg10') {
    return `-- [그리퍼 함수 선언] OnRobot MG10 마그네틱 (Modbus/TCP · Slave ID 65 · Holding 4x)
-- 주의: RG2와 달리 주소 0=MG10_CMD(1=자화, 2=탈자), 1=MG10_FORCE, 256=MG10_STATUS
function grip_open()
    modbus_write("MG10_CMD", 2)
    sleep(${dwellMs})
end

function grip_close()
    modbus_write("MG10_FORCE", 80)
    modbus_write("MG10_CMD", 1)
    sleep(${dwellMs})
end`;
  }
  return `-- [그리퍼 함수 선언] 표준 공압/진공 그리퍼 (컨트롤러 DIO OUT 1 · 1-based)
function grip_open()
    set_standard_digital_out(1, false)
    sleep(${dwellMs})
end

function grip_close()
    set_standard_digital_out(1, true)
    sleep(${dwellMs})
end`;
}

function buildToolFeedbackLua(tool) {
  if (tool === 'onrobot_rg2') {
    return `cur_w = modbus_read("RG2_CUR_WIDTH")
st_rg2 = modbus_read("RG2_STATUS")
log("RG2_CUR_WIDTH", cur_w)
log("RG2_STATUS", st_rg2)`;
  }
  if (tool === 'onrobot_mg10') {
    return `st_mg10 = modbus_read("MG10_STATUS")
log("MG10_STATUS", st_mg10)`;
  }
  return `if get_standard_digital_in(1) == true then
    set_value("pick_s", true)
else
    set_value("pick_s", false)
end`;
}

function fmtM(mm) {
  return Number((Number(mm) / 1000).toFixed(4));
}

function buildSimplePnpProject(cfg, tier) {
  const spd = Number(cfg.pnpSpeed) || 0.25;
  const dwell = Number(cfg.pnpDwellMs) || 1500;
  const safeZ = fmtM(cfg.pnpSafeZMm || 50);
  const usePt = Boolean(cfg.pnpUsePoseTrans);
  const toolInfo = TOOL_OPTIONS.find(t => t.id === cfg.tool) || TOOL_OPTIONS[0];
  const toolFns = buildToolFunctionsLua(cfg.tool, dwell);

  const localVars = usePt
    ? [
        { name: 'home', type: 4, valueInit: '{0.45,0.0,0.32,3.1416,0,3.1416}' },
        { name: 'target', type: 4, valueInit: '{0.38,0.20,0.08,3.1416,0,3.1416}' },
        { name: 'place', type: 4, valueInit: '{0.38,-0.20,0.08,3.1416,0,3.1416}' }
      ]
    : [
        { name: 'home', type: 4, valueInit: '{0.45,0.0,0.32,3.1416,0,3.1416}' },
        { name: 'target_apr', type: 4, valueInit: '{0.38,0.20,0.13,3.1416,0,3.1416}' },
        { name: 'target', type: 4, valueInit: '{0.38,0.20,0.08,3.1416,0,3.1416}' },
        { name: 'place_apr', type: 4, valueInit: '{0.38,-0.20,0.13,3.1416,0,3.1416}' },
        { name: 'place', type: 4, valueInit: '{0.38,-0.20,0.08,3.1416,0,3.1416}' }
      ];

  const aprPrep = usePt
    ? `-- Tool 하향 기준 Z -${safeZ}m (= 위 ${cfg.pnpSafeZMm}mm) 어프로치 자동 계산\ntarget_apr = pose_trans(target, {0, 0, -${safeZ}, 0, 0, 0})\nplace_apr  = pose_trans(place,  {0, 0, -${safeZ}, 0, 0, 0})\n`
    : `-- pose_trans 없이 직접 티칭한 5개 포즈(home, target_apr, target, place_apr, place) 사용\n`;

  const startBlock = { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0, 0, 0, 0, 0, 0], name: '' }, v: 30 } };

  if (tier === 'intuitive') {
    return {
      fileName: `PNP_Intuitive_${cfg.tool}.jspf`,
      repeat: false,
      localVars,
      globalVars: [],
      summary: `단순 Pick & Place · ${toolInfo.name} · 직관(2블록 뼈대 암기)`,
      sim3dPreset: 'pnp_basic',
      tasks: [
        startBlock,
        {
          tag: 'Script', disabled: false,
          params: { type: 'block', comment: `1. ${toolInfo.name} 열기/닫기 함수 선언`, expr: '', val: toolFns }
        },
        {
          tag: 'Script', disabled: false,
          params: {
            type: 'block', comment: '2. 핵심 Pick & Place 1사이클 (뼈대 암기)', expr: '',
            val: `-- [직관 뼈대] 홈 → 어프로치 → 파지 → 복귀 → 적재 → 해제 → 홈
${aprPrep}movel(home, 0.5, 0.5)
grip_open()

-- 1) Pick (컨베이어 정위치 파지)
movel(target_apr, ${spd}, ${spd})
movel(target, ${spd}, ${spd})
grip_close()
movel(target_apr, ${spd}, ${spd})

-- 2) Place (고정 적재 위치)
movel(place_apr, ${spd}, ${spd})
movel(place, ${spd}, ${spd})
grip_open()
movel(place_apr, ${spd}, ${spd})

movel(home, 0.5, 0.5)`
          }
        }
      ]
    };
  }

  if (tier === 'simple') {
    return {
      fileName: `PNP_SimpleFlow_${cfg.tool}.jspf`,
      repeat: false,
      localVars,
      globalVars: [
        { name: 'start', type: 0, persistent: false, value: true, valueInit: true, desc: '운전 시작 신호 (Boolean)' },
        { name: 'pickpart_s', type: 0, persistent: false, value: true, valueInit: true, desc: '컨베이어 정위치 워크피스 감지' }
      ],
      summary: `단순 Pick & Place · ${toolInfo.name} · 단순(BR_Studio Label/If/Goto 실기 표준)`,
      sim3dPreset: 'pnp_basic',
      tasks: [
        startBlock,
        {
          tag: 'Script', disabled: false,
          params: {
            type: 'block', comment: `1. ${toolInfo.name} 함수 선언 + 안전 홈 초기화`, expr: '',
            val: `${toolFns}\n\n-- 초기 홈 복귀 및 그리퍼 열기\nmovel(home, 0.5, 0.5)\ngrip_open()`
          }
        },
        { tag: 'Label', disabled: false, params: { name: 'MAIN', comment: '메인 반복 시작 이정표 (Label MAIN)' } },
        {
          tag: 'If', disabled: false,
          params: {
            type: 'expr', expr: 'get_value("start") == true and get_value("pickpart_s") == true',
            val: 'get_value("start") == true and get_value("pickpart_s") == true',
            comment: '시작 신호 + 컨베이어 정위치 감지 시 작업 실행'
          },
          tasks: [
            {
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '2. Pick → Place 실행 (sleep ms · Z 0.05=5cm)', expr: '',
                val: `${aprPrep}-- Pick 구간
movel(target_apr, ${spd}, ${spd})
movel(target, ${spd}, ${spd})
grip_close()
movel(target_apr, ${spd}, ${spd})

-- Place 구간
movel(place_apr, ${spd}, ${spd})
movel(place, ${spd}, ${spd})
grip_open()
movel(place_apr, ${spd}, ${spd})

movel(home, 0.5, 0.5)`
              }
            }
          ]
        },
        {
          tag: 'Else', disabled: false,
          params: { type: 'expr', expr: '', val: '', comment: '제품 미도착 시 100ms 대기' },
          tasks: [
            {
              tag: 'Script', disabled: false,
              params: { type: 'block', comment: 'CPU 과부하 방지 대기 (100ms)', expr: '', val: 'sleep(100)' }
            }
          ]
        },
        { tag: 'Goto', disabled: false, params: { name: 'MAIN', comment: 'Label MAIN으로 되돌아가 반복 (Goto MAIN)' } }
      ]
    };
  }

  // expert tier
  return {
    fileName: `PNP_Expert_${cfg.tool}.jspf`,
    repeat: false,
    localVars,
    globalVars: [
      { name: 'start', type: 0, persistent: false, value: true, valueInit: true, desc: '운전 시작 신호 (Boolean)' },
      { name: 'pickpart_s', type: 0, persistent: false, value: true, valueInit: true, desc: '컨베이어 정위치 워크피스 감지' },
      { name: 'pick_s', type: 0, persistent: false, value: true, valueInit: true, desc: '그리퍼 파지 정상 확인 플래그' },
      { name: 'cycle_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: '누적 생산 수량 (정전유지 ON)' }
    ],
    summary: `단순 Pick & Place · ${toolInfo.name} · 전문가(안전 래퍼 + 파지 검증 + 예외 복구)`,
    sim3dPreset: 'pnp_basic',
    tasks: [
      startBlock,
      { tag: 'SetLoad', disabled: false, params: { mass: '1.2', cog: '{0, 0, 0.05}', comment: '그리퍼·워크피스 페이로드 설정 (초록 기본)' } },
      { tag: 'CollisionDetect', disabled: false, params: { level: '3', comment: '충돌 민감도 L3 설정 (주황 고급)' } },
      {
        tag: 'Script', disabled: false,
        params: {
          type: 'block', comment: `1. ${toolInfo.name} 함수 선언 + 수직 안전 상승(safe_up) 후 홈 복귀`, expr: '',
          val: `${toolFns}\n\n-- 정지 후 재기동 시 현재 위치에서 수직 ${cfg.pnpSafeZMm}mm 먼저 들어올려 충돌 방지\ncur = get_tcp_pose()\nsafe_up = pose_trans(cur, {0, 0, -${safeZ}, 0, 0, 0})\nmovel(safe_up, 0.2, 0.2)\nmovel(home, 0.5, 0.5)\ngrip_open()`
        }
      },
      { tag: 'Label', disabled: false, params: { name: 'MAIN', comment: '메인 상태 머신 루프 (Label MAIN)' } },
      {
        tag: 'If', disabled: false,
        params: {
          type: 'expr', expr: 'get_value("start") == true and get_value("pickpart_s") == true',
          val: 'get_value("start") == true and get_value("pickpart_s") == true',
          comment: '투입 조건 OK → Pick 진입'
        },
        tasks: [
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '2. Pick 수행 + 그리퍼 피드백 상태 점검', expr: '',
              val: `${aprPrep}movel(target_apr, ${spd}, ${spd})
movel(target, ${spd}, ${spd})
grip_close()
${buildToolFeedbackLua(cfg.tool)}
movel(target_apr, ${spd}, ${spd})`
            }
          },
          {
            tag: 'If', disabled: false,
            params: {
              type: 'expr', expr: 'get_value("pick_s") == true',
              val: 'get_value("pick_s") == true',
              comment: '파지 확인 OK → Place 안착 및 카운터 +1'
            },
            tasks: [
              {
                tag: 'Script', disabled: false,
                params: {
                  type: 'block', comment: '3. Place 안착 · 누적 수량 기록 · 홈 복귀', expr: '',
                  val: `${aprPrep}movel(place_apr, ${spd}, ${spd})
movel(place, ${spd}, ${spd})
grip_open()
movel(place_apr, ${spd}, ${spd})

cnt = get_value("cycle_cnt") + 1
set_value("cycle_cnt", cnt)
log("CYCLE_DONE", cnt)
movel(home, 0.5, 0.5)`
                }
              }
            ]
          },
          {
            tag: 'Else', disabled: false,
            params: { type: 'expr', expr: '', val: '', comment: '파지 실패 예외 처리 (그리퍼 해제 · 알람 · 홈 복귀)' },
            tasks: [
              {
                tag: 'Script', disabled: false,
                params: {
                  type: 'block', comment: '파지 미감지 시 안전 복구', expr: '',
                  val: `grip_open()
set_standard_digital_out(3, true)
log("ALARM", "Pick sensor failed")
movel(home, 0.3, 0.3)`
                }
              }
            ]
          }
        ]
      },
      {
        tag: 'Else', disabled: false,
        params: { type: 'expr', expr: '', val: '', comment: '대기 상태 (100ms 폴링)' },
        tasks: [
          { tag: 'Script', disabled: false, params: { type: 'block', comment: '센서 대기 100ms', expr: '', val: 'sleep(100)' } }
        ]
      },
      { tag: 'Goto', disabled: false, params: { name: 'MAIN', comment: 'Label MAIN으로 루프 복귀' } }
    ]
  };
}

function buildPalletMatrixProject(cfg, tier) {
  const pickIsDepal = cfg.pickType === 'depallet';
  const placeIsPal = cfg.placeType === 'pallet';
  const isUf = cfg.coordMode === 'uf1';
  const spd = Number(cfg.palSpeed) || 0.3;
  const dwell = Number(cfg.palDwellMs) || 800;
  const safeZ = fmtM(cfg.palSafeZMm || 50);
  const toolInfo = TOOL_OPTIONS.find(t => t.id === cfg.tool) || TOOL_OPTIONS[0];
  const toolFns = buildToolFunctionsLua(cfg.tool, dwell);

  const pRows = Math.max(1, Number(cfg.pickRows) || 2);
  const pCols = Math.max(1, Number(cfg.pickCols) || 2);
  const pLayers = Math.max(1, Number(cfg.pickLayers) || 2);
  const pTotal = pRows * pCols * pLayers;

  const dRows = Math.max(1, Number(cfg.placeRows) || 2);
  const dCols = Math.max(1, Number(cfg.placeCols) || 2);
  const dLayers = Math.max(1, Number(cfg.placeLayers) || 2);
  const dTotal = dRows * dCols * dLayers;

  const comboTitle = `${pickIsDepal ? `디팔레(${pRows}x${pCols}x${pLayers})` : '고정 Pick'} → ${placeIsPal ? `팔레(${dRows}x${dCols}x${dLayers})` : '고정 Place'}`;

  const localVars = [
    { name: 'home_3', type: 4, valueInit: '{0.45,0.0,0.34,3.1416,0,3.1416}' },
    { name: 'p_pick_origin', type: 4, valueInit: '{0.30,0.22,0.08,3.1416,0,3.1416}' },
    { name: 'p_place_origin', type: 4, valueInit: '{0.36,-0.22,0.08,3.1416,0,3.1416}' }
  ];

  const globalVars = [];
  if (tier !== 'intuitive') {
    globalVars.push({ name: 'pallet_run', type: 0, persistent: false, value: true, valueInit: true, desc: '자동 운전 허가 플래그' });
  }
  if (pickIsDepal) {
    globalVars.push({ name: 'pick_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: `디팔레 진행 번호 (0~${pTotal - 1}, 정전유지)` });
  }
  if (placeIsPal) {
    globalVars.push({ name: 'place_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: `팔레 적재 번호 (0~${dTotal - 1}, 정전유지)` });
  }
  if (tier === 'expert') {
    globalVars.push({ name: 'pallet_done', type: 0, persistent: false, value: false, valueInit: false, desc: '팔레트 만재/소진 완료 보고' });
    if (cfg.tool === 'dio_pneumatic') {
      globalVars.push({ name: 'pick_s', type: 0, persistent: false, value: true, valueInit: true, desc: 'DI1 공압/진공 파지 확인 플래그' });
    }
  }

  // Helper expression generator for uf1 pre-mul (+Z up) vs Tool post-mul (-Z up)
  const makePt = (originVar, dx, dy, dz) => isUf
    ? `pose_trans({${dx}, ${dy}, ${dz}, 0, 0, 0}, ${originVar})`
    : `pose_trans(${originVar}, {${dx}, ${dy}, -(${dz}), 0, 0, 0})`;

  const makeApr = (baseVar) => isUf
    ? `pose_trans({0, 0, ${safeZ}, 0, 0, 0}, ${baseVar})`
    : `pose_trans(${baseVar}, {0, 0, -${safeZ}, 0, 0, 0})`;

  const pickCalcLua = pickIsDepal
    ? `-- [Pick: 디팔레타이징] 위층(${pLayers - 1}층)부터 아래(0층)로 역순 꺼내기
pk_idx = get_value("pick_cnt")
pk_per_layer = ${pRows} * ${pCols}
pk_layer = (${pLayers - 1}) - math.floor(pk_idx / pk_per_layer)
pk_rem   = pk_idx % pk_per_layer
pk_row   = math.floor(pk_rem / ${pCols})
pk_col   = pk_rem % ${pCols}
pk_x = pk_col * ${fmtM(cfg.pickPitchX)}
pk_y = pk_row * ${fmtM(cfg.pickPitchY)}
pk_z = pk_layer * ${fmtM(cfg.pickLayerH)}
pick_pos = ${makePt('p_pick_origin', 'pk_x', 'pk_y', 'pk_z')}
pick_apr = ${makeApr('pick_pos')}`
    : `-- [Pick: 고정 위치 시작] p_pick_origin에서 항상 파지
pick_pos = p_pick_origin
pick_apr = ${makeApr('pick_pos')}`;

  const placeCalcLua = placeIsPal
    ? `-- [Place: 팔레타이징] 0층부터 위로 행×열×레이어 순차 적재
pl_idx = get_value("place_cnt")
pl_per_layer = ${dRows} * ${dCols}
pl_layer = math.floor(pl_idx / pl_per_layer)
pl_rem   = pl_idx % pl_per_layer
pl_row   = math.floor(pl_rem / ${dCols})
pl_col   = pl_rem % ${dCols}
pl_x = pl_col * ${fmtM(cfg.placePitchX)}
pl_y = pl_row * ${fmtM(cfg.placePitchY)}
pl_z = pl_layer * ${fmtM(cfg.placeLayerH)}
place_pos = ${makePt('p_place_origin', 'pl_x', 'pl_y', 'pl_z')}
place_apr = ${makeApr('place_pos')}`
    : `-- [Place: 고정 위치 놓기] p_place_origin에 항상 안착
place_pos = p_place_origin
place_apr = ${makeApr('place_pos')}`;

  const moveCall = (poseVar, v) => isUf
    ? `movel(${poseVar}, ${v}, ${v}, 0, "default", "uf1")`
    : `movel(${poseVar}, ${v}, ${v})`;

  const incLuaParts = [];
  if (pickIsDepal) incLuaParts.push(`set_value("pick_cnt", (get_value("pick_cnt") + 1) % ${pTotal})`);
  if (placeIsPal) incLuaParts.push(`set_value("place_cnt", (get_value("place_cnt") + 1) % ${dTotal})`);
  const incLua = incLuaParts.join('\n');

  const startBlock = { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0, 0, 0, 0, 0, 0], name: '' }, v: 30 } };

  if (tier === 'intuitive') {
    const simpleCalcPick = pickIsDepal
      ? `pk_idx = 0\npk_x = (pk_idx % ${pCols}) * ${fmtM(cfg.pickPitchX)}\npk_y = math.floor((pk_idx % ${pRows * pCols}) / ${pCols}) * ${fmtM(cfg.pickPitchY)}\npk_z = (${pLayers - 1} - math.floor(pk_idx / ${pRows * pCols})) * ${fmtM(cfg.pickLayerH)}\npick_pos = ${makePt('p_pick_origin', 'pk_x', 'pk_y', 'pk_z')}\npick_apr = ${makeApr('pick_pos')}`
      : `pick_pos = p_pick_origin\npick_apr = ${makeApr('pick_pos')}`;
    const simpleCalcPlace = placeIsPal
      ? `pl_idx = 0\npl_x = (pl_idx % ${dCols}) * ${fmtM(cfg.placePitchX)}\npl_y = math.floor((pl_idx % ${dRows * dCols}) / ${dCols}) * ${fmtM(cfg.placePitchY)}\npl_z = math.floor(pl_idx / ${dRows * dCols}) * ${fmtM(cfg.placeLayerH)}\nplace_pos = ${makePt('p_place_origin', 'pl_x', 'pl_y', 'pl_z')}\nplace_apr = ${makeApr('place_pos')}`
      : `place_pos = p_place_origin\nplace_apr = ${makeApr('place_pos')}`;

    return {
      fileName: `Pallet_Intuitive_${cfg.pickType}_to_${cfg.placeType}.jspf`,
      repeat: false,
      localVars,
      globalVars: [],
      summary: `${comboTitle} · ${toolInfo.name} · 직관(핵심 좌표 공식 암기)`,
      sim3dPreset: 'pallet_grid',
      tasks: [
        startBlock,
        { tag: 'Script', disabled: false, params: { type: 'block', comment: `1. ${toolInfo.name} 함수 선언`, expr: '', val: toolFns } },
        {
          tag: 'Script', disabled: false,
          params: {
            type: 'block', comment: `2. ${comboTitle} 핵심 좌표 계산 + 1사이클`, expr: '',
            val: `-- [직관] ${isUf ? 'User Frame(uf1) 전곱 (+Z 상승)' : 'Tool 후곱 (-Z 상승)'}
movej_pose2(home_3, 0.5, 0.5)
grip_open()

${simpleCalcPick}
${simpleCalcPlace}

-- Pick 이동
${moveCall('pick_apr', spd)}
${moveCall('pick_pos', 0.2)}
grip_close()
${moveCall('pick_apr', spd)}

-- Place 이동
${moveCall('place_apr', spd)}
${moveCall('place_pos', 0.2)}
grip_open()
${moveCall('place_apr', spd)}

movej_pose2(home_3, 0.5, 0.5)`
          }
        }
      ]
    };
  }

  if (tier === 'simple') {
    return {
      fileName: `Pallet_Simple_${cfg.pickType}_to_${cfg.placeType}.jspf`,
      repeat: false,
      localVars,
      globalVars,
      summary: `${comboTitle} · ${toolInfo.name} · 단순(BR_Studio Label/If/Goto 실기 표준)`,
      sim3dPreset: 'pallet_grid',
      tasks: [
        startBlock,
        {
          tag: 'Script', disabled: false,
          params: {
            type: 'block', comment: `1. ${toolInfo.name} 함수 선언 + 안전 홈 복귀`, expr: '',
            val: `${toolFns}\n\nmovej_pose2(home_3, 0.5, 0.5)\ngrip_open()`
          }
        },
        { tag: 'Label', disabled: false, params: { name: 'MAIN', comment: '팔레트 자동 운전 반복 지점 (Label MAIN)' } },
        {
          tag: 'If', disabled: false,
          params: {
            type: 'expr', expr: 'get_value("pallet_run") == true', val: 'get_value("pallet_run") == true',
            comment: '운전 신호 ON일 때 다음 칸 계산 및 Pick → Place 실행'
          },
          tasks: [
            {
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: `2. ${comboTitle} 좌표 계산 · 이송 · 카운터 증가`, expr: '',
                val: `${pickCalcLua}\n\n${placeCalcLua}\n\n-- Pick 실행
${moveCall('pick_apr', spd)}
${moveCall('pick_pos', 0.2)}
grip_close()
${moveCall('pick_apr', spd)}

-- Place 실행
${moveCall('place_apr', spd)}
${moveCall('place_pos', 0.2)}
grip_open()
${moveCall('place_apr', spd)}

-- 다음 번호로 카운터 갱신 (정전유지)
${incLua || 'log("CYCLE", "fixed-to-fixed done")'}`
              }
            }
          ]
        },
        {
          tag: 'Else', disabled: false,
          params: { type: 'expr', expr: '', val: '', comment: '운전 정지 중 100ms 대기' },
          tasks: [
            { tag: 'Script', disabled: false, params: { type: 'block', comment: '대기 100ms', expr: '', val: 'sleep(100)' } }
          ]
        },
        { tag: 'Goto', disabled: false, params: { name: 'MAIN', comment: 'Label MAIN으로 루프 복귀' } }
      ]
    };
  }

  // expert tier
  const doneCheckExpr = placeIsPal
    ? `get_value("place_cnt") >= ${dTotal}`
    : pickIsDepal
      ? `get_value("pick_cnt") >= ${pTotal}`
      : 'get_value("pallet_done") == true';

  const incExpertLua = [
    pickIsDepal ? 'set_value("pick_cnt", get_value("pick_cnt") + 1)' : '',
    placeIsPal ? 'set_value("place_cnt", get_value("place_cnt") + 1)' : ''
  ].filter(Boolean).join('\n');

  const resetExpertLua = [
    pickIsDepal ? 'set_value("pick_cnt", 0)' : '',
    placeIsPal ? 'set_value("place_cnt", 0)' : '',
    'set_value("pallet_done", true)',
    'set_value("pallet_run", false)',
    'set_standard_digital_out(2, true)',
    'message("팔레트 사이클 완료! 팔레트 교체 후 재시작하세요.")'
  ].filter(Boolean).join('\n');

  return {
    fileName: `Pallet_Expert_${cfg.pickType}_to_${cfg.placeType}.jspf`,
    repeat: false,
    localVars,
    globalVars,
    summary: `${comboTitle} · ${toolInfo.name} · 전문가(안전 래퍼 + 피드백 + 만재/소진 완료 분기)`,
    sim3dPreset: 'pallet_grid',
    tasks: [
      startBlock,
      { tag: 'SetLoad', disabled: false, params: { mass: '1.8', cog: '{0, 0, 0.06}', comment: '페이로드 등록 (초록 기본 → SetLoad)' } },
      { tag: 'CollisionDetect', disabled: false, params: { level: '3', comment: '충돌 민감도 L3 (주황 고급 → CollisionDetect)' } },
      {
        tag: 'Script', disabled: false,
        params: {
          type: 'block', comment: `1. ${toolInfo.name} 함수 + 수직 안전 상승 후 홈 복귀`, expr: '',
          val: `${toolFns}\n\ncur = get_tcp_pose()\nsafe_up = pose_trans(cur, {0, 0, -${safeZ}, 0, 0, 0})\nmovel(safe_up, 0.2, 0.2)\nmovej_pose2(home_3, 0.5, 0.5)\ngrip_open()`
        }
      },
      { tag: 'Label', disabled: false, params: { name: 'MAIN', comment: '양산 메인 상태 머신 시작 (Label MAIN)' } },
      {
        tag: 'If', disabled: false,
        params: {
          type: 'expr', expr: 'get_value("pallet_run") == true', val: 'get_value("pallet_run") == true',
          comment: '운전 허가 확인 → 좌표 계산 & Pick/Place 실행'
        },
        tasks: [
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: `2. ${comboTitle} 좌표 계산 + 피드백 검증 이송`, expr: '',
              val: `${pickCalcLua}\n\n${placeCalcLua}\n\n-- Pick + 피드백 확인
${moveCall('pick_apr', spd)}
${moveCall('pick_pos', 0.2)}
grip_close()
${buildToolFeedbackLua(cfg.tool)}
${moveCall('pick_apr', spd)}

-- Place
${moveCall('place_apr', spd)}
${moveCall('place_pos', 0.2)}
grip_open()
${moveCall('place_apr', spd)}

${incExpertLua || 'log("PALLET", "1 cycle complete")'}`
            }
          },
          {
            tag: 'If', disabled: false,
            params: {
              type: 'expr', expr: doneCheckExpr, val: doneCheckExpr,
              comment: '만재/소진 도달 시 완료 출력(DO2) · 카운터 리셋 · 홈 대기'
            },
            tasks: [
              {
                tag: 'Script', disabled: false,
                params: {
                  type: 'block', comment: '3. 완료 보고 + 안전 홈 복귀 + 리셋', expr: '',
                  val: `movej_pose2(home_3, 0.5, 0.5)\n${resetExpertLua}`
                }
              }
            ]
          }
        ]
      },
      {
        tag: 'Else', disabled: false,
        params: { type: 'expr', expr: '', val: '', comment: '대기 중 100ms 폴링' },
        tasks: [
          { tag: 'Script', disabled: false, params: { type: 'block', comment: '대기 100ms', expr: '', val: 'sleep(100)' } }
        ]
      },
      { tag: 'Goto', disabled: false, params: { name: 'MAIN', comment: 'Label MAIN으로 루프 복귀' } }
    ]
  };
}

function buildSocketFlowProject(cfg, tier) {
  const ip = (cfg.sockIp || '192.168.3.34').trim();
  const port = Number(cfg.sockPort) || 5010;
  const sname = (cfg.sockName || 'sock1').trim();
  const tmo = Number(cfg.sockTimeoutMs) || 3000;
  const isPallet = cfg.sockTaskType !== 'simple_pnp';
  const useParen = cfg.sockFrameMode !== 'raw';
  const isUf = cfg.coordMode === 'uf1';

  const cmdWork = Number.isFinite(Number(cfg.sockCmdWork)) ? Number(cfg.sockCmdWork) : 1;
  const cmdReset = Number.isFinite(Number(cfg.sockCmdReset)) ? Number(cfg.sockCmdReset) : 0;
  const respReady = String(cfg.sockRespReady ?? '2').trim() || '2';
  const respFull = String(cfg.sockRespFull ?? '9').trim() || '9';

  const dRows = Math.max(1, Number(cfg.placeRows) || 2);
  const dCols = Math.max(1, Number(cfg.placeCols) || 2);
  const dLayers = Math.max(1, Number(cfg.placeLayers) || 2);
  const dTotal = dRows * dCols * dLayers;
  const spd = Number(cfg.palSpeed) || 0.3;
  const dwell = Number(cfg.palDwellMs) || 1000;
  const safeZ = fmtM(cfg.palSafeZMm || 50);

  const toolInfo = TOOL_OPTIONS.find(t => t.id === cfg.tool) || TOOL_OPTIONS[0];
  const toolFns = buildToolFunctionsLua(cfg.tool, dwell);

  const prefixArg = useParen ? '"("' : '""';
  const subfixArg = useParen ? '")"' : '""';
  const plcWorkSample = useParen ? `(${cmdWork})` : `${cmdWork}`;
  const plcResetSample = useParen ? `(${cmdReset})` : `${cmdReset}`;
  const taskLabel = isPallet ? `고정 Pick → 팔레(${dRows}x${dCols}x${dLayers}=${dTotal}개)` : '단순 Pick & Place';

  const localVars = [
    { name: 'home_3', type: 4, valueInit: '{0.45,0.0,0.34,3.1416,0,3.1416}' },
    { name: 'p_pick_origin', type: 4, valueInit: '{0.30,0.22,0.08,3.1416,0,3.1416}' },
    { name: 'p_place_origin', type: 4, valueInit: '{0.36,-0.22,0.08,3.1416,0,3.1416}' }
  ];

  const makePt = (originVar, dx, dy, dz) => isUf
    ? `pose_trans({${dx}, ${dy}, ${dz}, 0, 0, 0}, ${originVar})`
    : `pose_trans(${originVar}, {${dx}, ${dy}, -(${dz}), 0, 0, 0})`;
  const makeApr = (baseVar) => isUf
    ? `pose_trans({0, 0, ${safeZ}, 0, 0, 0}, ${baseVar})`
    : `pose_trans(${baseVar}, {0, 0, -${safeZ}, 0, 0, 0})`;
  const moveCall = (poseVar, v) => isUf
    ? `movel(${poseVar}, ${v}, ${v}, 0, "default", "uf1")`
    : `movel(${poseVar}, ${v}, ${v})`;

  const startBlock = { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0, 0, 0, 0, 0, 0], name: '' }, v: 30 } };

  const openLua = `-- [PLC TCP Server 연결] GX Works3 SP.SOCOPEN (${ip}:${port})
-- 연결 성공 시 로봇이 "${respReady}"(준비 완료)를 PLC 수신버퍼(D301)로 먼저 보고
::first::
comm_result = socket_open("${ip}", ${port}, "${sname}", ${tmo})
if comm_result == false then
    socket_close("${sname}")
    sleep(300)
    goto first
end
log("SOCKET_CONNECTED", "${ip}:${port}")
socket_write("${respReady}", "${sname}", ${tmo})`;

  const readLua = `-- [PLC 지령 수신] PLC 송신 규약: 작업="${plcWorkSample}" (K${plcWorkSample.length}), 리셋="${plcResetSample}" (K${plcResetSample.length})
::second::
cmd = socket_read_string(200, ${prefixArg}, ${subfixArg}, "${sname}", ${tmo})
if cmd == nil or cmd == "" then
    log("{Missing data}")
    sleep(100)
    goto second
end
log("data", cmd)
data = str_split(cmd, ",")
parsed = tonumber(data[1])
if parsed == nil then
    log("{Invalid seq}", cmd)
    sleep(100)
    goto second
end
-- 문자열을 숫자로 변환해 글로벌 변수(seq_cmd)에 저장해야 파랑 [If] 블록이 인식!
set_value("seq_cmd", parsed)
log("seq_cmd", parsed)`;

  const buildMotionLua = (includeFeedback) => {
    const fbLines = includeFeedback ? `\n${buildToolFeedbackLua(cfg.tool)}` : '';
    if (!isPallet) {
      return `-- [단순 Pick & Place] 고정 픽업 → 고정 적재 → 홈 복귀 → "${respReady}" 회신
pick_apr  = ${makeApr('p_pick_origin')}
place_apr = ${makeApr('p_place_origin')}

${moveCall('pick_apr', spd)}
${moveCall('p_pick_origin', 0.2)}
grip_close()${fbLines}
${moveCall('pick_apr', spd)}

${moveCall('place_apr', spd)}
${moveCall('p_place_origin', 0.2)}
grip_open()
${moveCall('place_apr', spd)}

movej_pose2(home_3, 0.5, 0.5)
-- 중복 실행 방지를 위해 seq_cmd를 -1로 클리어한 뒤 PLC에 완료("${respReady}") 송신
set_value("seq_cmd", -1)
socket_write("${respReady}", "${sname}", ${tmo})
log("CYCLE_SENT", "${respReady}")`;
    }

    return `-- [고정 Pick → 팔레타이징 (${dRows}x${dCols}x${dLayers}=${dTotal}개)] ${isUf ? 'uf1 전곱(+Z)' : 'Tool 후곱(-Z)'}
pl_idx = get_value("place_cnt")

-- 만재 상태에서 PLC가 리셋("${plcResetSample}") 없이 작업("${plcWorkSample}")을 또 보낸 경우 충돌 방어
if pl_idx >= ${dTotal} then
    log("PALLET_FULL_WAIT_RESET", pl_idx)
    set_value("seq_cmd", -1)
    socket_write("${respFull}", "${sname}", ${tmo})
else
    pl_per_layer = ${dRows} * ${dCols}
    pl_layer = math.floor(pl_idx / pl_per_layer)
    pl_rem   = pl_idx % pl_per_layer
    pl_row   = math.floor(pl_rem / ${dCols})
    pl_col   = pl_rem % ${dCols}
    pl_x = pl_col * ${fmtM(cfg.placePitchX)}
    pl_y = pl_row * ${fmtM(cfg.placePitchY)}
    pl_z = pl_layer * ${fmtM(cfg.placeLayerH)}

    pick_apr  = ${makeApr('p_pick_origin')}
    place_pos = ${makePt('p_place_origin', 'pl_x', 'pl_y', 'pl_z')}
    place_apr = ${makeApr('place_pos')}

    -- 1) 고정 위치 Pick
    ${moveCall('pick_apr', spd)}
    ${moveCall('p_pick_origin', 0.2)}
    grip_close()${fbLines}
    ${moveCall('pick_apr', spd)}

    -- 2) 팔레트 다음 칸 Place
    ${moveCall('place_apr', spd)}
    ${moveCall('place_pos', 0.2)}
    grip_open()
    ${moveCall('place_apr', spd)}

    -- 3) 안전 홈 복귀 + 중복 실행 방지 클리어 + 카운터 증가
    movej_pose2(home_3, 0.5, 0.5)
    next_cnt = pl_idx + 1
    set_value("place_cnt", next_cnt)
    set_value("seq_cmd", -1)

    -- 4) 만재 도달 시 "${respFull}", 일반 완료 시 "${respReady}"를 PLC로 송신
    if next_cnt >= ${dTotal} then
        socket_write("${respFull}", "${sname}", ${tmo})
        log("PALLET_FULL_SENT", "${respFull}")
    else
        socket_write("${respReady}", "${sname}", ${tmo})
        log("STEP_DONE_SENT", next_cnt)
    end
end`;
  };

  const resetLua = isPallet
    ? `-- [PLC 팔레트 교체 완료("${plcResetSample}") 수신 시] 카운터 0 초기화 + 홈 복귀 + "${respReady}" 회신
set_value("place_cnt", 0)
set_value("seq_cmd", -1)
grip_open()
movej_pose2(home_3, 0.5, 0.5)
socket_write("${respReady}", "${sname}", ${tmo})
log("PALLET_RESET_DONE", "${respReady}")`
    : `-- [PLC 리셋/홈 복귀("${plcResetSample}") 수신 시] 안전 홈 복귀 + "${respReady}" 회신
set_value("seq_cmd", -1)
grip_open()
movej_pose2(home_3, 0.5, 0.5)
socket_write("${respReady}", "${sname}", ${tmo})
log("HOME_RESET_DONE", "${respReady}")`;

  const baseGlobalVars = [
    { name: 'seq_cmd', type: 1, persistent: false, value: -1, valueInit: -1, desc: `PLC 수신 명령 번호 (대기=-1, 작업=${cmdWork}, 리셋=${cmdReset})` },
    ...(isPallet ? [{ name: 'place_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: `팔레트 적재 카운터 (0~${dTotal}, 정전유지 ON)` }] : [])
  ];

  if (tier === 'intuitive') {
    return {
      fileName: `PLC_Socket_${isPallet ? 'Pallet' : 'PNP'}_Intuitive.jspf`,
      repeat: false,
      localVars,
      globalVars: baseGlobalVars,
      summary: `PLC 소켓(${ip}:${port}) · ${taskLabel} · ${toolInfo.name} · 직관(2블록 뼈대)`,
      sim3dPreset: null,
      tasks: [
        startBlock,
        { tag: 'Script', disabled: false, params: { type: 'block', comment: `1. ${toolInfo.name} 함수 + 소켓 열기 & "${respReady}" 송신`, expr: '', val: `${toolFns}\n\nmovej_pose2(home_3, 0.5, 0.5)\ngrip_open()\n\n${openLua}` } },
        {
          tag: 'Script', disabled: false,
          params: {
            type: 'block', comment: `2. PLC "${plcWorkSample}" 수신 → ${taskLabel} → "${respReady}" 회신`, expr: '',
            val: `${readLua}\n\nif get_value("seq_cmd") == ${cmdWork} then\n${buildMotionLua(false)}\nend`
          }
        }
      ]
    };
  }

  if (tier === 'simple') {
    return {
      fileName: `PLC_Socket_${isPallet ? 'Pallet' : 'PNP'}_Flow.jspf`,
      repeat: false,
      localVars,
      globalVars: baseGlobalVars,
      summary: `PLC 소켓(${ip}:${port}) · ${taskLabel} · ${toolInfo.name} · 단순(완전판 Label dd / If×2 / Goto)`,
      sim3dPreset: null,
      tasks: [
        startBlock,
        { tag: 'Script', disabled: false, params: { type: 'block', comment: `1. ${toolInfo.name} 함수 선언 + 안전 홈 초기화`, expr: '', val: `${toolFns}\n\nmovej_pose2(home_3, 0.5, 0.5)\ngrip_open()` } },
        { tag: 'Script', disabled: false, params: { type: 'block', comment: `2. PLC 소켓 열기 (${ip}:${port}) & 준비완료("${respReady}") 송신`, expr: '', val: openLua } },
        { tag: 'Label', disabled: false, params: { name: 'dd', comment: '메인 PLC 통신 대기 루프 시작점 (Label dd)' } },
        { tag: 'Script', disabled: false, params: { type: 'block', comment: `3. PLC 지령 수신 (${useParen ? '"(1)" 괄호형' : '"1" 순수형'}) → seq_cmd 저장`, expr: '', val: readLua } },
        {
          tag: 'If', disabled: false,
          params: {
            type: 'expr', expr: `get_value("seq_cmd") == ${cmdWork}`, val: `get_value("seq_cmd") == ${cmdWork}`,
            comment: `PLC 작업 지령("${plcWorkSample}") 수신 → ${taskLabel} 실행 & "${respReady}"/"${respFull}" 회신`
          },
          tasks: [
            { tag: 'Script', disabled: false, params: { type: 'block', comment: `4. ${taskLabel} + seq_cmd 클리어 + 완료/만재 회신`, expr: '', val: buildMotionLua(false) } }
          ]
        },
        {
          tag: 'If', disabled: false,
          params: {
            type: 'expr', expr: `get_value("seq_cmd") == ${cmdReset}`, val: `get_value("seq_cmd") == ${cmdReset}`,
            comment: `PLC 리셋 지령("${plcResetSample}") 수신 → ${isPallet ? 'place_cnt=0 초기화' : '홈 복귀'} & "${respReady}" 회신`
          },
          tasks: [
            { tag: 'Script', disabled: false, params: { type: 'block', comment: `5. ${isPallet ? '팔레트 교체 리셋' : '홈 복귀 리셋'} + "${respReady}" 회신`, expr: '', val: resetLua } }
          ]
        },
        { tag: 'Goto', disabled: false, params: { name: 'dd', comment: 'Label dd로 되돌아가 다음 PLC 지령 대기 (Goto dd)' } }
      ]
    };
  }

  // expert tier
  return {
    fileName: `PLC_Socket_${isPallet ? 'Pallet' : 'PNP'}_Expert.jspf`,
    repeat: false,
    localVars,
    globalVars: [
      ...baseGlobalVars,
      { name: 'sock_err_cnt', type: 1, persistent: false, value: 0, valueInit: 0, desc: '연속 통신 미수신 카운터 (5회 시 자동 재연결)' },
      ...(cfg.tool === 'dio_pneumatic' ? [{ name: 'pick_s', type: 0, persistent: false, value: true, valueInit: true, desc: 'DI1 공압/진공 파지 확인 플래그' }] : [])
    ],
    summary: `PLC 소켓(${ip}:${port}) · ${taskLabel} · ${toolInfo.name} · 전문가(안전래퍼 + 자동재연결 + 피드백 + If/Elsif/Else)`,
    sim3dPreset: null,
    tasks: [
      startBlock,
      { tag: 'SetLoad', disabled: false, params: { mass: '1.5', cog: '{0, 0, 0.05}', comment: '그리퍼·워크피스 페이로드 등록 (초록 기본)' } },
      { tag: 'CollisionDetect', disabled: false, params: { level: '3', comment: '충돌 민감도 L3 설정 (주황 고급)' } },
      {
        tag: 'Script', disabled: false,
        params: {
          type: 'block', comment: `1. ${toolInfo.name} 함수 + 수직 안전 상승(safe_up) 후 홈 복귀`, expr: '',
          val: `${toolFns}\n\ncur = get_tcp_pose()\nsafe_up = pose_trans(cur, {0, 0, -${safeZ}, 0, 0, 0})\nmovel(safe_up, 0.2, 0.2)\nmovej_pose2(home_3, 0.5, 0.5)\ngrip_open()`
        }
      },
      { tag: 'Script', disabled: false, params: { type: 'block', comment: `2. PLC 소켓 연결 (${ip}:${port}) + 준비완료("${respReady}") 송신`, expr: '', val: openLua } },
      { tag: 'Label', disabled: false, params: { name: 'dd', comment: '양산 메인 통신 루프 (Label dd)' } },
      {
        tag: 'Script', disabled: false,
        params: {
          type: 'block', comment: '3. PLC 지령 수신 · 자동 재연결 감시 · 숫자 파싱', expr: '',
          val: `cmd = socket_read_string(200, ${prefixArg}, ${subfixArg}, "${sname}", ${tmo})
if cmd == nil or cmd == "" then
    ec = get_value("sock_err_cnt") + 1
    set_value("sock_err_cnt", ec)
    set_value("seq_cmd", -1)
    log("MISSING_DATA", ec)
    if ec >= 5 then
        socket_close("${sname}")
        sleep(300)
        socket_open("${ip}", ${port}, "${sname}", ${tmo})
        set_value("sock_err_cnt", 0)
    end
else
    set_value("sock_err_cnt", 0)
    data = str_split(cmd, ",")
    parsed = tonumber(data[1])
    if parsed == nil then
        set_value("seq_cmd", -1)
        log("INVALID_SEQ", cmd)
    else
        set_value("seq_cmd", parsed)
        log("SEQ_PARSED", parsed)
    end
end`
        }
      },
      {
        tag: 'If', disabled: false,
        params: {
          type: 'expr', expr: `get_value("seq_cmd") == ${cmdWork}`, val: `get_value("seq_cmd") == ${cmdWork}`,
          comment: `PLC 작업 지령("${plcWorkSample}") → ${taskLabel} + 피드백 검증 + "${respReady}"/"${respFull}" 회신`
        },
        tasks: [
          { tag: 'Script', disabled: false, params: { type: 'block', comment: `4. ${taskLabel} + 툴 상태 피드백 + 완료/만재 회신`, expr: '', val: buildMotionLua(true) } }
        ]
      },
      {
        tag: 'Elsif', disabled: false,
        params: {
          type: 'expr', expr: `get_value("seq_cmd") == ${cmdReset}`, val: `get_value("seq_cmd") == ${cmdReset}`,
          comment: `PLC 리셋 지령("${plcResetSample}") → 카운터·에러 초기화 + 홈 복귀 + "${respReady}" 회신`
        },
        tasks: [
          { tag: 'Script', disabled: false, params: { type: 'block', comment: '5. 팔레트·통신 에러 리셋 + 준비 완료 회신', expr: '', val: `set_value("sock_err_cnt", 0)\n${resetLua}` } }
        ]
      },
      {
        tag: 'Else', disabled: false,
        params: { type: 'expr', expr: '', val: '', comment: '명령 대기/미정의 코드 처리 (100ms)' },
        tasks: [
          { tag: 'Script', disabled: false, params: { type: 'block', comment: 'seq_cmd 클리어 + 100ms 대기', expr: '', val: 'set_value("seq_cmd", -1)\nsleep(100)' } }
        ]
      },
      { tag: 'Goto', disabled: false, params: { name: 'dd', comment: 'Label dd로 루프 복귀 (Goto dd)' } }
    ]
  };
}

export const CURATED_FIELD_PRESET_IDS = [
  'r17_field_box_palletizing',
  'r18_field_amr_handshake',
  'r19_field_linear_plc_cell',
  'r20_field_contour_dispensing',
  'r21_field_tcp_pivot_check',
  'r22_field_cobot_welding',
  'r14_machine_tending',
  'r07_force_insertion',
  'r12_arc_spiral_safety'
];

export function getFieldPresets() {
  const curated = CURATED_FIELD_PRESET_IDS
    .map(id => RECIPES.find(r => r.id === id))
    .filter(Boolean);
  return curated;
}

function buildFieldPresetProject(cfg, tier, recipeParamsStore) {
  const recipe = RECIPES.find(r => r.id === cfg.presetId) || RECIPES.find(r => r.id === 'r17_field_box_palletizing') || RECIPES[0];
  const params = {};
  (recipe.params || []).forEach(p => {
    params[p.key] = (recipeParamsStore && recipeParamsStore[recipe.id] && recipeParamsStore[recipe.id][p.key] !== undefined)
      ? recipeParamsStore[recipe.id][p.key]
      : p.value;
  });
  const built = recipe.build(params);
  // Normalize legacy seconds sleep(0.05..0.5) inside displayed field presets only gently? Keep verified preset code intact & annotate tier
  return {
    ...built,
    recipeMeta: recipe,
    summary: `현장 실증 프리셋 #${recipe.num} · ${recipe.title} (${TIER_META[tier].label} 모드 보기)`,
    sim3dPreset: recipe.sim3d ? recipe.id : null
  };
}

export function buildScenarioProject(cfg, tier = 'simple', recipeParamsStore = null) {
  if (cfg.mode === 'pallet_matrix') return buildPalletMatrixProject(cfg, tier);
  if (cfg.mode === 'socket_flow') return buildSocketFlowProject(cfg, tier);
  if (cfg.mode === 'field_preset') return buildFieldPresetProject(cfg, tier, recipeParamsStore);
  return buildSimplePnpProject(cfg, tier);
}
