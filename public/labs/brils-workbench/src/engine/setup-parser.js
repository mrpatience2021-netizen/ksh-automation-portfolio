// BR_Studio 3-Step Setup Parser
// Automatically extracts:
// 1) STEP 1: Teaching Poses/Joints (localVars type 4/5), Global Variables table, and DI/DO/REG pins from Lua code
// 2) STEP 2: Numbered 1:1 Block Assembly Cards mirroring BR_Studio's left block tree (excluding Start)
// 3) STEP 3: Coordinate System Safety Analysis (User Frame uf1 pre-mul +Z vs Tool TCP post-mul -Z vs Hybrid)

import { BRILS_ENGINE } from './jspf-engine.js';
import { getBlockMeta } from '../data/block-catalog.js';

const POSE_ROLE_HINTS = {
  home_3: '안전 홈 대기 및 Pick/Place 분기 기준점',
  ST_pose: 'Pick 시작 기준점 (팔레트 0,0 또는 공급 지그)',
  place_ST: 'Place 시작 기준점 (적재 팔레트 0,0)',
  p1000: 'User Frame(uf1) 팔레트 1번(0,0,0) 기준점',
  P_CONV: '컨베이어 포토센서 정지 파지점',
  P_MID: '중앙 장애물 상단 안전 경유점',
  p_in_conv: '투입 컨베이어 신품 픽업 위치',
  p_out_conv: '배출 컨베이어 완제품 적재 위치',
  p_mc_enter: '가공기 도어 앞 안전 진입 대기점',
  p_mc_chuck: '가공기 내부 척(Chuck) 파지/투입 위치',
  p_op10_ent: 'OP10(1차 가공기) 도어 앞 안전 진입점',
  p_op10_chk: 'OP10(1차 가공기) 척 파지/투입 위치',
  p_op20_ent: 'OP20(2차 가공기) 도어 앞 안전 진입점',
  p_op20_chk: 'OP20(2차 가공기) 척 파지/투입 위치',
  p_in_g1: '1번 그리퍼 투입 컨베이어 신품 픽업 위치',
  p_mc_swap: '더블 그리퍼 180° 회전 안전 스왑 위치',
  p_mc_g2_pick: '2번 그리퍼 가공기 완제품 취출 위치',
  p_mc_g1_load: '1번 그리퍼 가공기 신품 투입 위치',
  p_out_g2: '2번 그리퍼 배출 컨베이어 완제품 적재 위치',
  insert_start: '힘 제어(Force) 접촉 탐색 시작 상단 위치',
  p_start: '원호(movec) 실링 시작점',
  p_via: '원호(movec) 곡선 경유점',
  p_end: '원호(movec) 실링 종료점',
  // BRILS 송도 현장 실증 6종 (#17~#22) 전용 티칭 포인트 힌트
  home_box: '박스 팔레타이징 안전 대기 홈 위치',
  p_box_pick: '컨베이어/비전 보정 박스 진공 흡착 기준점',
  p_pallet_origin: '팔레트 1층 1번(0,0,0) 적재 기준점',
  home_amr_safe: 'AMR 리프팅·출차 간섭 회피 안전 홈 위치',
  home_cell: '리니어·PLC 체결 셀 안전 대기 홈 위치',
  p_linear_work: '리니어 스테이지 지그 1번 체결 기준점',
  home_disp: '외곽 디스펜싱 안전 대기 홈 위치',
  p_corner_1: '시편 외곽 1번 코너 (시작/종료점)',
  p_corner_2: '시편 외곽 2번 코너 (직선 보간)',
  p_corner_3: '시편 외곽 3번 코너 (직선 보간)',
  p_corner_4: '시편 외곽 4번 코너 (직선 보간)',
  home_tcp: 'TCP 검증 전 안전 대기 홈 위치',
  p_tcp_pin: '고정 핀 끝점 접촉 기준점 (TCP 피벗 중심)',
  home_weld: '아크 용접 셀 안전 대기 홈 위치',
  p_weld_start: '용접 비드 시작점 (토치 경사 자세 포함)',
  p_weld_end: '용접 비드 종료점 (직선/위빙 종착점)',
  // BRILS + OnRobot RG2 단순 컨베이어 Pick & Place 티칭점
  home: '컨베이어 대기 안전 홈 위치',
  target_apr: '컨베이어 정위치 픽업 상단 어프로치 (Z +5cm)',
  target: '컨베이어 정위치 워크피스 파지점',
  place_apr: '목표 적재 위치 상단 어프로치 (Z +5cm)',
  place: '목표 적재 안착 위치'
};

function inferPoseRole(name, type) {
  if (POSE_ROLE_HINTS[name]) return POSE_ROLE_HINTS[name];
  const low = name.toLowerCase();
  if (low.includes('home')) return '안전 대기 홈(Home) 위치';
  if (low.includes('pick') || low.includes('in')) return '공급/픽업 기준 위치';
  if (low.includes('place') || low.includes('out')) return '적재/배출 기준 위치';
  if (low.includes('chk') || low.includes('chuck')) return '가공기 척(Chuck) 체결 위치';
  if (low.includes('ent') || low.includes('mid') || low.includes('swap')) return '충돌 회피 안전 경유 위치';
  return type === 5 ? '로봇 6축 관절(Joint) 직접 티칭점' : '로봇 TCP 포즈(Pose) 직접 티칭점';
}

function inferDiLabel(pin, fullCode) {
  const isFieldVac = /WAIT_VAC|진공\s*흡착|p_box_pick/i.test(fullCode);
  const isFieldAmr = /WAIT_AMR_DOCK|WAIT_AMR_DEPART|home_amr_safe/i.test(fullCode);
  const isFieldLinear = /WAIT_LINEAR_POS|WAIT_TORQUE_OK|p_linear_work/i.test(fullCode);
  const isFieldWeld = /WAIT_ARC_ON|WAIT_JIG_READY|p_weld_start/i.test(fullCode);
  if (isFieldVac && pin === 1) return '진공압 확인 센서 (VAC OK)';
  if (isFieldAmr) {
    if (pin === 2) return 'AMR 하부 도킹 완료 센서';
    if (pin === 3) return 'AMR 안전 출차 이탈 완료';
  }
  if (isFieldLinear) {
    if (pin === 3) return '리니어 스테이지 정위치 완료';
    if (pin === 4) return '스크류 드라이버 토크 OK';
  }
  if (isFieldWeld) {
    if (pin === 5) return '비전/마그네틱 지그 클램프 준비';
    if (pin === 6) return '아크 점화 정상 피드백 (ARC OK)';
  }

  const isDual = /op10|op20/i.test(fullCode);
  const isDouble = /더블\s*그리퍼|p_mc_swap|doGrip2|g2_pick|DI11/i.test(fullCode);
  const isTending = isDual || isDouble || /chuck|door\s*open|머신텐딩/i.test(fullCode);

  if (isDual) {
    const map = {
      1: '핸드 클램프', 2: '핸드 언클램프', 3: '투입 컨베이어 감지', 4: '배출 컨베이어 미감지',
      5: 'OP10 Door Open', 6: 'OP10 Door Close', 7: 'OP10 Chuck', 8: 'OP10 Unchuck',
      9: 'OP20 Door Open', 10: 'OP20 Door Close', 11: 'OP20 Chuck', 12: 'OP20 Unchuck'
    };
    if (map[pin]) return map[pin];
  } else if (isDouble) {
    const map = {
      1: '1번 그리퍼 Clamp', 2: '1번 그리퍼 Unclamp', 3: '투입 컨베이어 감지',
      5: '가공기 Door Open', 6: '가공기 Door Close', 7: '가공기 Chuck', 8: '가공기 Unchuck',
      9: '배출 컨베이어 미감지', 11: '2번 그리퍼 Clamp', 12: '2번 그리퍼 Unclamp'
    };
    if (map[pin]) return map[pin];
  } else if (isTending) {
    const map = {
      1: '핸드 클램프', 2: '핸드 언클램프', 3: '투입 컨베이어 위치완료',
      5: '가공기 Door Open', 6: '가공기 Door Close', 7: '가공기 Chuck', 8: '가공기 Unchuck',
      9: '배출 컨베이어 미감지'
    };
    if (map[pin]) return map[pin];
  }

  if (pin === 1) return 'PLC Start / 핸드 클램프';
  if (pin === 2) return '핸드 언클램프 / 안전';
  if (pin === 3) return '품종 선택 / 투입 감지';
  if (pin === 4) return 'PLC Done Ack / 배출 감지';
  if (pin === 5) return '포토센서 / Door Open';
  return `디지털 입력 포트 #${pin}`;
}

function inferDoLabel(pin, fullCode) {
  const isFieldVac = /WAIT_VAC|진공\s*흡착|p_box_pick/i.test(fullCode);
  const isFieldAmr = /WAIT_AMR_DOCK|WAIT_AMR_DEPART|home_amr_safe/i.test(fullCode);
  const isFieldLinear = /WAIT_LINEAR_POS|WAIT_TORQUE_OK|p_linear_work/i.test(fullCode);
  const isFieldContour = /p_corner_1|dispense_start/i.test(fullCode);
  const isFieldWeld = /WAIT_ARC_ON|WAIT_JIG_READY|p_weld_start/i.test(fullCode);
  if (isFieldVac) {
    if (pin === 1) return '진공 그리퍼 흡착 솔레노이드';
    if (pin === 2) return '진공 해제 에어 블로우';
  }
  if (isFieldAmr && pin === 2) return 'AMR 리프팅·출차 허가 출력';
  if (isFieldLinear) {
    if (pin === 3) return '스크류 드라이버 체결 기동';
    if (pin === 4) return 'PLC/HMI 사이클 완료 보고';
  }
  if (isFieldContour && pin === 1) return '디스펜서/실링 토출 밸브';
  if (isFieldWeld) {
    if (pin === 5) return '용접 보호가스 퍼지 밸브';
    if (pin === 6) return '아크 용접 토치 ON/OFF';
  }

  const isTending = /chuck|door|머신텐딩|op10|p_mc_swap/i.test(fullCode);
  if (isTending) {
    const map = {
      1: '1번 그리퍼 제어', 2: '2번 그리퍼 / 보조', 5: 'Door / OP10 제어',
      6: 'Chuck 체결/해제', 7: 'Cycle Start', 9: 'OP20 가공시작', 10: 'OP20 Chuck'
    };
    if (map[pin]) return map[pin];
  }
  if (pin === 1) return '그리퍼 / Busy 출력';
  if (pin === 2) return '밸브 / Done 출력';
  if (pin === 3) return '알람(Alarm) 출력';
  if (pin === 4) return '컨베이어 모터 구동';
  return `디지털 출력 포트 #${pin}`;
}

function stripComments(code) {
  return String(code || '')
    .split(/\r?\n/)
    .map(l => {
      let inS = null;
      for (let i = 0; i < l.length; i++) {
        const ch = l[i];
        if (inS) { if (ch === '\\') i++; else if (ch === inS) inS = null; continue; }
        if (ch === '"' || ch === "'") { inS = ch; continue; }
        if (ch === '-' && l[i + 1] === '-') return l.slice(0, i);
      }
      return l;
    })
    .join('\n');
}

export function parseSetupGuide(project) {
  const p = project || { fileName: 'Program.jspf', repeat: false, localVars: [], globalVars: [], tasks: [] };

  // 1) Collect all code text (for IO & coordinate analysis)
  const flat = BRILS_ENGINE.flattenTasks(p.tasks || []);
  const allCodeRaw = flat
    .filter(({ task }) => !task.disabled && (task.tag === 'Script' || task.tag === 'If' || task.tag === 'Elsif'))
    .map(({ task }) => task.tag === 'Script' ? (task.params?.val || '') : (task.params?.expr || task.params?.val || ''))
    .join('\n');
  const cleanCode = stripComments(allCodeRaw);

  // 2) STEP 1-A: Teaching Poses & Joints (localVars type 4 or 5)
  const teachPoints = (p.localVars || [])
    .filter(v => Number(v.type) === 4 || Number(v.type) === 5)
    .map(v => ({
      name: v.name,
      type: Number(v.type),
      typeLabel: BRILS_ENGINE.TYPE_LABELS[Number(v.type)] || 'Pose',
      valueInit: BRILS_ENGINE.formatLocalInit(Number(v.type), v.valueInit),
      role: inferPoseRole(v.name, Number(v.type))
    }));

  const otherLocalVars = (p.localVars || [])
    .filter(v => Number(v.type) !== 4 && Number(v.type) !== 5)
    .map(v => ({
      name: v.name,
      typeLabel: BRILS_ENGINE.TYPE_LABELS[Number(v.type)] || String(v.type),
      valueInit: BRILS_ENGINE.formatLocalInit(Number(v.type), v.valueInit)
    }));

  // 3) STEP 1-B: Global Variables table
  const globalVars = (p.globalVars || []).map(v => {
    const typ = Number(v.type);
    const valDisp = (typ === 4 || typ === 5)
      ? `{${(Array.isArray(v.valueInit) ? v.valueInit : [0, 0, 0, 0, 0, 0]).join(',')}}`
      : String(v.valueInit);
    return {
      name: v.name,
      typeLabel: BRILS_ENGINE.TYPE_LABELS[typ] || String(typ),
      valueInit: valDisp,
      persistent: Boolean(v.persistent),
      desc: v.desc || ''
    };
  });

  // 4) STEP 1-C: Auto-extract DI / DO / PROFINET Register pins
  const diSet = new Set();
  const doSet = new Set();
  const regMap = new Map();

  const diRegexes = [
    /\bget_standard_digital_in\s*\(\s*(\d+)\s*\)/g,
    /\bwait_(?:di_timeout|dio|di_ok)\s*\(\s*(\d+)\b/g
  ];
  for (const re of diRegexes) {
    let m;
    while ((m = re.exec(cleanCode)) !== null) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 16) diSet.add(n);
    }
  }

  const doRe = /\bset_standard_digital_out\s*\(\s*(\d+)\s*,/g;
  let dm;
  while ((dm = doRe.exec(cleanCode)) !== null) {
    const n = Number(dm[1]);
    if (n >= 1 && n <= 16) doSet.add(n);
  }

  const readRegRe = /\bread_reg\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g;
  let rm;
  while ((rm = readRegRe.exec(cleanCode)) !== null) {
    const key = `IN_${rm[1]}_${rm[2]}`;
    regMap.set(key, { dir: 'IN', num: Number(rm[1]), typeName: Number(rm[2]) === 2 ? 'WORD' : `TYPE ${rm[2]}` });
  }
  const writeRegRe = /\bwrite_reg\s*\(\s*(\d+)\s*,\s*(\d+)\s*,/g;
  let wm;
  while ((wm = writeRegRe.exec(cleanCode)) !== null) {
    const key = `OUT_${wm[1]}_${wm[2]}`;
    regMap.set(key, { dir: 'OUT', num: Number(wm[1]), typeName: Number(wm[2]) === 2 ? 'WORD' : `TYPE ${wm[2]}` });
  }

  const modbusMap = new Map();
  const mbWriteRe = /\bmodbus_write\s*\(\s*["']([^"']+)["']/g;
  let mbw;
  while ((mbw = mbWriteRe.exec(cleanCode)) !== null) {
    modbusMap.set(`W_${mbw[1]}`, { name: mbw[1], dir: 'WRITE' });
  }
  const mbReadRe = /\bmodbus_read\s*\(\s*["']([^"']+)["']/g;
  let mbr;
  while ((mbr = mbReadRe.exec(cleanCode)) !== null) {
    modbusMap.set(`R_${mbr[1]}`, { name: mbr[1], dir: 'READ' });
  }

  const ioPins = {
    di: Array.from(diSet).sort((a, b) => a - b).map(pin => ({ pin, label: inferDiLabel(pin, allCodeRaw) })),
    do: Array.from(doSet).sort((a, b) => a - b).map(pin => ({ pin, label: inferDoLabel(pin, allCodeRaw) })),
    regs: Array.from(regMap.values()),
    modbus: Array.from(modbusMap.values())
  };

  // 5) STEP 2: Numbered 1:1 Block Assembly Cards (excluding Start)
  const steps = [];
  let stepCounter = 0;
  function walkBlocks(tasks, depth = 0) {
    (tasks || []).forEach(task => {
      if (task.tag === 'Start') return;
      stepCounter += 1;
      const comment = task.params?.comment || '';
      const meta = getBlockMeta(task.tag);
      if (task.tag === 'If' || task.tag === 'Elsif' || task.tag === 'While') {
        const expr = task.params?.expr || task.params?.val || '';
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: task.tag,
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || (task.tag === 'While' ? '반복 루프' : task.tag === 'If' ? '조건 분기 시작' : '추가 조건 분기'),
          instruction: `BR_Studio 우측 팔레트 [${meta.uiPath}] 추가 후 아래 조건식을 입력하세요.`,
          code: expr,
          copyLabel: '조건식 복사',
          isCondition: true
        });
        walkBlocks(task.tasks || [], depth + 1);
      } else if (task.tag === 'Else' || task.tag === 'Group' || task.tag === 'Pallet') {
        const extra = task.tag === 'Pallet'
          ? `모드: ${task.params?.mode || 'pallet'} · ${task.params?.rows || 2}x${task.params?.cols || 2}x${task.params?.layers || 2}`
          : '';
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: task.tag,
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || (task.tag === 'Else' ? '그 외 예외 분기' : task.tag === 'Pallet' ? '팔레트화/디팔레트화 블록' : '블록 그룹'),
          instruction: `BR_Studio 우측 팔레트 [${meta.uiPath}]를 추가하고 하위 블록을 배치하세요.`,
          code: extra,
          copyLabel: '',
          isCondition: false
        });
        walkBlocks(task.tasks || [], depth + 1);
      } else if (task.tag === 'Label' || task.tag === 'Goto') {
        const lblName = task.params?.name || 'main';
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: task.tag,
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || `${task.tag} ${lblName}`,
          instruction: task.tag === 'Label'
            ? `[${meta.uiPath}] 블록을 넣고 레이블 이름을 "${lblName}"으로 지정하세요.`
            : `[${meta.uiPath}] 블록을 넣고 점프 대상 레이블을 "${lblName}"으로 선택하세요.`,
          code: lblName,
          copyLabel: '라벨명 복사',
          isFlowTag: true
        });
      } else if (task.tag === 'SetLoad' || task.tag === 'CollisionDetect' || task.tag === 'Set' || task.tag === 'Wait' || task.tag === 'MoveJ' || task.tag === 'MoveL') {
        const summary = task.tag === 'SetLoad'
          ? `mass = ${task.params?.mass || '1.2'} kg, CoG = ${task.params?.cog || '{0,0,0.05}'}`
          : task.tag === 'CollisionDetect'
            ? `충돌 민감도 레벨 = L${task.params?.level || '3'}`
            : task.tag === 'Set'
              ? `${task.params?.target || 'DO1'} = ${task.params?.value || 'true'}`
              : task.tag === 'Wait'
                ? `${task.params?.mode === 'di' ? 'DI 대기' : '시간 대기'} (${task.params?.value || '500'})`
                : `목표: ${task.params?.target || 'home'} (v=${task.params?.speed || '0.3'}, a=${task.params?.accel || '0.3'})`;
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: task.tag,
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || `${task.tag} 설정`,
          instruction: `[${meta.uiPath}] 블록을 추가하고 아래 파라미터를 설정하세요.`,
          code: summary,
          copyLabel: '설정값 복사',
          isSetting: true
        });
      } else if (task.tag === 'Subprogram') {
        const subName = task.params?.name || 'Sub_Program.jspf';
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: 'Subprogram',
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || `서브프로그램 호출 (${subName})`,
          instruction: `${depth > 0 ? '위 조건 블록 내부에 ' : ''}[${meta.uiPath}]을 넣고 아래 파일명을 지정하세요.`,
          code: subName,
          copyLabel: '파일명 복사',
          isSubprogram: true
        });
      } else {
        const scriptBody = task.params?.val || '';
        steps.push({
          stepNo: stepCounter,
          depth,
          tag: 'Script',
          uiPath: meta.uiPath,
          disabled: Boolean(task.disabled),
          title: comment || 'Lua 스크립트 실행',
          instruction: depth > 0
            ? `위 조건 블록 안쪽에 [${meta.uiPath}]를 넣고 아래 코드를 붙여넣으세요.`
            : `BR_Studio에서 [${meta.uiPath}]를 추가하고 우측 스크립트 창에 아래 코드를 붙여넣으세요.`,
          code: scriptBody,
          copyLabel: '이 블록만 복사',
          isScript: true
        });
      }
    });
  }
  walkBlocks(p.tasks || [], 0);

  // 6) STEP 3: Coordinate Safety Analysis (Pre-mul User Frame vs Post-mul Tool TCP)
  const hasPreMul = /pose_trans\s*\(\s*\{[^}]+\}\s*,\s*[^)]+\)/.test(cleanCode);
  const ufMatch = cleanCode.match(/movel\s*\([^)]*,\s*["']default["']\s*,\s*["']([^"']+)["']/);
  const ufName = (ufMatch && ufMatch[1] !== 'default') ? ufMatch[1] : (cleanCode.includes('"uf1"') ? 'uf1' : null);
  const hasPostMul = /pose_trans\s*\(\s*[^,{][^,]*,\s*\{[^}]+\}\s*\)/.test(cleanCode);

  let coordSafety;
  if ((hasPreMul || ufName) && hasPostMul) {
    coordSafety = {
      mode: 'hybrid',
      ufName: ufName || 'uf1',
      badge: `혼합 좌표계 주의 (User Frame ${ufName || 'uf1'} 전곱 + Tool 후곱)`,
      message: `⚠️ Place 적재는 User Frame(${ufName || 'uf1'}) 전곱 방식이라 어프로치 상승이 +Z(+0.05m)이고, Pick 픽업은 Tool(TCP) 후곱 방식이라 -Z(-0.05m)입니다. 첫 실행은 반드시 전역 속도 20%로 방향을 확인하세요.`
    };
  } else if (hasPreMul || ufName) {
    coordSafety = {
      mode: 'uf_pre',
      ufName: ufName || 'uf1',
      badge: `User Frame(${ufName || 'uf1'}) 전곱 방식 (+Z 상승)`,
      message: `⚠️ User Frame(${ufName || 'uf1'}) 전곱 방식 — 어프로치 상승 방향은 +Z(+0.05m)입니다. BR_Studio에서 "${ufName || 'uf1'}" 사용자 좌표계를 먼저 등록하고, 첫 실행은 전역 속도 20%로 확인하세요.`
    };
  } else if (hasPostMul) {
    coordSafety = {
      mode: 'tool_post',
      ufName: null,
      badge: 'Tool(TCP) 후곱 방식 (-Z 상승)',
      message: '⚠️ Tool(TCP) 후곱 방식 — 하향 그리퍼 기준 어프로치 상승은 -Z(-0.05m)입니다. 그리퍼 방향에 따라 부호가 바뀔 수 있으므로 첫 실행은 전역 속도 20%로 확인하세요.'
    };
  } else {
    coordSafety = {
      mode: 'none',
      ufName: null,
      badge: '기본 직교/관절 모션',
      message: '안전 점검 — 티칭한 모든 포즈(Pose)의 진입 경로에 간섭이 없는지 확인하고, 첫 시운전은 전역 속도 20%에서 단계별로 확인하세요.'
    };
  }

  return {
    fileName: p.fileName || 'Program.jspf',
    repeat: Boolean(p.repeat),
    teachPoints,
    otherLocalVars,
    globalVars,
    ioPins,
    steps,
    coordSafety
  };
}
