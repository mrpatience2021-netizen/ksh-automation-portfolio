// BRILS Field Recipe Book — 12 Real-World Cobot Scenarios
// Each recipe builds genuine BR_Studio (.jspf + values.json) block trees & variables dynamically from user parameters.

export const RECIPE_GROUPS = [
  { id: 'ALL', label: '전체 16종' },
  { id: 'sim3d', label: '3D 시뮬 가능 (8)' },
  { id: 'real_only', label: '실장비 전용 (8)' },
  { id: 'motion', label: '모션 · 팔레트' },
  { id: 'tending', label: '머신텐딩 (3)' },
  { id: 'io', label: 'PLC · 센서 · 레지스터' },
  { id: 'advanced', label: '비전 · 힘제어 · 통신' }
];

function mmToM(mm) {
  return Number((Number(mm) / 1000).toFixed(4));
}

export const RECIPES = [
  // 01
  {
    id: 'r01_safe_pick_place',
    num: '01',
    title: '안전 상승(safe_up) & 표준 3단계 Pick & Place',
    group: 'motion',
    sim3d: true,
    difficulty: '입문',
    tags: ['get_tcp_pose', 'pose_trans', 'movel', 'movej_pose2'],
    analogy: '헬리콥터가 제자리에서 수직 이륙한 뒤 목적지 상공으로 이동해 수직 착륙하는 원리입니다.',
    whenToUse: '프로그램 시작 직후 대각선 충돌을 막고, 지그(Jig)에서 물건을 꺼내 다른 위치에 정확히 내려놓는 모든 기본 공정.',
    pitfall: 'Tool 좌표계 기준 그리퍼가 바닥을 향하면 위로 띄우는 값이 -Z(예: -0.05m)입니다. 첫 시운전은 전역 속도 20%로 확인하세요.',
    params: [
      { key: 'aprMm', label: '어프로치 높이 (mm)', type: 'number', value: 80, min: 20, max: 200, step: 10 },
      { key: 'speedMs', label: '작업 속도 (m/s)', type: 'number', value: 0.4, min: 0.1, max: 1.0, step: 0.1 },
      { key: 'gripPort', label: '그리퍼 DO 핀 (1~16)', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'dwellSec', label: '그리퍼 안정화 (초)', type: 'number', value: 0.3, min: 0.1, max: 2.0, step: 0.1 }
    ],
    build(p) {
      const aprZ = -mmToM(p.aprMm);
      const fast = Number(p.speedMs);
      const slow = Number(Math.max(0.15, fast * 0.5).toFixed(2));
      return {
        fileName: '01_Safe_Pick_Place.jspf',
        repeat: false,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.38,-0.2,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '시작 안전 상승 + 3단계 Pick & Place', expr: '',
              val: `-- [01] 안전 상승(safe_up) 후 표준 Pick & Place (어프로치 ${p.aprMm}mm = ${aprZ}m)
apr_z = ${aprZ}

-- 1. 현재 위치에서 수직 안전 상승 후 홈 복귀
current = get_tcp_pose()
safe_up = pose_trans(current, {0, 0, apr_z, 0, 0, 0})
movel(safe_up, ${slow}, ${slow})
movej_pose2(home_3, ${fast}, ${fast})

-- 2. Pick / Place 상단 어프로치 자동 계산
pick_apr  = pose_trans(ST_pose, {0, 0, apr_z, 0, 0, 0})
place_apr = pose_trans(place_ST, {0, 0, apr_z, 0, 0, 0})

-- 3. 픽업 (상단 진입 -> 저속 수직 하강 -> 그리퍼 닫기 -> 상승)
movej_pose2(pick_apr, ${fast}, ${fast})
movel(ST_pose, ${slow}, ${slow})
set_standard_digital_out(${p.gripPort}, true)
sleep(${p.dwellSec})
movel(pick_apr, ${fast}, ${fast})

-- 4. 적재 (상단 진입 -> 저속 수직 하강 -> 그리퍼 열기 -> 상승)
movej_pose2(place_apr, ${fast}, ${fast})
movel(place_ST, ${slow}, ${slow})
set_standard_digital_out(${p.gripPort}, false)
sleep(${p.dwellSec})
movel(place_apr, ${fast}, ${fast})

movej_pose2(home_3, ${fast}, ${fast})
message("Pick & Place 1사이클 완료")`
            }
          }
        ]
      };
    }
  },

  // 02
  {
    id: 'r02_pallet_state_machine',
    num: '02',
    title: 'N×M 팔레타이징 (단일 스크립트 상태분기 + 센서 대기)',
    group: 'motion',
    sim3d: true,
    difficulty: '실전',
    tags: ['pose_trans', 'get_value', 'goto', 'g_pick_s', 'g_place_s'],
    analogy: '빈손(pick==place)이면 집으러 가고, 손에 들고 있으면(pick>place) 놓으러 가는 배달 기사의 자동 판단 루프입니다.',
    whenToUse: '브릴스 12/03 실습 완성형 구조! 기준점 2개(ST_pose, place_ST)만으로 격자 전체를 순차 적재하며 그리퍼 센서를 대기할 때.',
    pitfall: '대기 루프(::WAIT_PICK::) 안에 sleep(0.05)를 넣어야 제어기 CPU 과부하를 막고, 변수 탭에 home_s / g_pick_s / g_place_s를 꼭 등록해야 합니다.',
    params: [
      { key: 'cols', label: '가로 열 수 (col)', type: 'number', value: 3, min: 2, max: 6, step: 1 },
      { key: 'rows', label: '세로 행 수 (row)', type: 'number', value: 3, min: 2, max: 6, step: 1 },
      { key: 'pitchXmm', label: 'X 간격 (mm)', type: 'number', value: 100, min: 30, max: 250, step: 5 },
      { key: 'pitchYmm', label: 'Y 간격 (mm)', type: 'number', value: 100, min: 30, max: 250, step: 5 },
      { key: 'aprMm', label: '어프로치 높이 (mm)', type: 'number', value: 50, min: 20, max: 150, step: 10 }
    ],
    build(p) {
      const dx = mmToM(p.pitchXmm);
      const dy = mmToM(p.pitchYmm);
      const aprZ = -mmToM(p.aprMm);
      return {
        fileName: `02_Pallet_${p.cols}x${p.rows}_Sensor.jspf`,
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [
          { name: 'home_s', type: 0, persistent: false, value: true, valueInit: true, desc: '작업 시작/대기 신호' },
          { name: 'g_pick_s', type: 0, persistent: false, value: false, valueInit: false, desc: '그리퍼 파지 완료 센서' },
          { name: 'g_place_s', type: 0, persistent: false, value: false, valueInit: false, desc: '그리퍼 해제 완료 센서' }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: `${p.cols}x${p.rows} 팔레타이징 상태분기 + 센서 대기`, expr: '',
              val: `-- [02] ${p.cols}x${p.rows} 팔레타이징 (피치 ${p.pitchXmm}x${p.pitchYmm}mm, 어프로치 ${p.aprMm}mm)
x_distance = ${dx}
y_distance = ${dy}
apr_z = ${aprZ}

col = 0
row = 0
pick_count = 0
place_count = 0

-- 시작 시 현재 위치에서 안전 상승 후 홈 복귀
current = get_tcp_pose()
safe_up = pose_trans(current, {0, 0, apr_z, 0, 0, 0})
movel(safe_up, 0.3, 0.3)
movel(home_3, 0.5, 0.5)

::MAIN_LOOP::
if get_value("home_s") == true then

    -- [분기 1] 빈손 상태 (pick == place) -> Pick 동작
    if pick_count == place_count then
        movel(home_3, 0.5, 0.5)
        pick_pose = pose_trans(ST_pose, {col * x_distance, row * y_distance, 0, 0, 0, 0})
        pick_apr  = pose_trans(pick_pose, {0, 0, apr_z, 0, 0, 0})

        movel(pick_apr, 0.5, 0.5)
        movel(pick_pose, 0.2, 0.2)

        ::WAIT_PICK::
        if get_value("g_pick_s") == false then
            sleep(0.05)
            goto WAIT_PICK
        end

        movel(pick_apr, 0.5, 0.5)
        movel(home_3, 0.5, 0.5)
        pick_count = pick_count + 1

    -- [분기 2] 물건 든 상태 (pick > place) -> Place 동작
    elseif pick_count > place_count then
        place_pose = pose_trans(place_ST, {col * x_distance, row * y_distance, 0, 0, 0, 0})
        place_apr  = pose_trans(place_pose, {0, 0, apr_z, 0, 0, 0})

        movel(place_apr, 0.5, 0.5)
        movel(place_pose, 0.2, 0.2)

        ::WAIT_PLACE::
        if get_value("g_place_s") == false then
            sleep(0.05)
            goto WAIT_PLACE
        end

        movel(place_apr, 0.5, 0.5)
        movel(home_3, 0.5, 0.5)
        place_count = place_count + 1

        col = col + 1
        if col == ${p.cols} then
            col = 0
            row = row + 1
        end
        if row == ${p.rows} then
            row = 0
        end
    end

    goto MAIN_LOOP
else
    sleep(0.05)
    goto MAIN_LOOP
end`
            }
          }
        ]
      };
    }
  },

  // 03
  {
    id: 'r03_plc_block_relay',
    num: '03',
    title: '⭐ 강사님 현업 블록 릴레이 구조 (PLC 스텝 제어)',
    group: 'motion',
    sim3d: true,
    difficulty: '핵심',
    tags: ['If', 'Elsif', 'set_value', 'PLC스텝', '블록트리'],
    analogy: 'PLC 래더의 자기유지 스텝 릴레이(M10 해제 → M20 SET → M30 SET)를 BR_Studio의 If 블록으로 그대로 옮긴 현업 표준입니다.',
    whenToUse: '실제 공장 라인에서 비상정지 후 중단된 스텝만 재개하거나, 유지보수자가 트리 화면만 보고 공정 상태를 한눈에 파악해야 할 때.',
    pitfall: '반드시 Main 모듈의 "반복 실행(repeat=true)"을 켜고, 각 If 블록 끝에서 자기 신호를 false로 끈 뒤 다음 스텝 신호를 true로 넘겨야 합니다.',
    params: [
      { key: 'cols', label: '가로 열 수', type: 'number', value: 3, min: 2, max: 6, step: 1 },
      { key: 'rows', label: '세로 행 수', type: 'number', value: 3, min: 2, max: 6, step: 1 },
      { key: 'pitchMm', label: '칸 간격 (mm)', type: 'number', value: 100, min: 30, max: 200, step: 10 },
      { key: 'aprMm', label: '어프로치 (mm)', type: 'number', value: 50, min: 20, max: 150, step: 10 }
    ],
    build(p) {
      const pitch = mmToM(p.pitchMm);
      const aprZ = -mmToM(p.aprMm);
      return {
        fileName: '03_Field_Block_Relay.jspf',
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [
          { name: 'step_init', type: 0, persistent: false, value: true, valueInit: true, desc: '0단계: 최초 초기화 플래그' },
          { name: 'step_home', type: 0, persistent: false, value: false, valueInit: false, desc: '1단계: 홈 복귀 스텝' },
          { name: 'step_pick', type: 0, persistent: false, value: false, valueInit: false, desc: '2단계: 픽업 스텝' },
          { name: 'step_place', type: 0, persistent: false, value: false, valueInit: false, desc: '3단계: 적재 스텝' },
          { name: 'g_col', type: 1, persistent: true, value: 0, valueInit: 0, desc: '현재 열 인덱스 (정전 유지)' },
          { name: 'g_row', type: 1, persistent: true, value: 0, valueInit: 0, desc: '현재 행 인덱스 (정전 유지)' }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'If', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("step_init") == true', expr: 'get_value("step_init") == true', comment: 'STEP 0: 최초 1회 안전 상승 & 초기화' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '안전 상승 후 HOME 스텝 인계', expr: '',
                val: `apr_z = ${aprZ}
current = get_tcp_pose()
safe_up = pose_trans(current, {0, 0, apr_z, 0, 0, 0})
movel(safe_up, 0.25, 0.25)

set_value("step_init", false)
set_value("step_home", true)`
              }
            }]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("step_home") == true', expr: 'get_value("step_home") == true', comment: 'STEP 1: HOME 복귀' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '홈 이동 후 PICK 스텝 인계', expr: '',
                val: `movej_pose2(home_3, 0.5, 0.5)
set_value("step_home", false)
set_value("step_pick", true)`
              }
            }]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("step_pick") == true', expr: 'get_value("step_pick") == true', comment: 'STEP 2: PICK 실행' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '격자 Pick 후 PLACE 스텝 인계', expr: '',
                val: `col = get_value("g_col")
row = get_value("g_row")
pick_pose = pose_trans(ST_pose, {col * ${pitch}, row * ${pitch}, 0, 0, 0, 0})
pick_apr  = pose_trans(pick_pose, {0, 0, ${aprZ}, 0, 0, 0})

movel(pick_apr, 0.5, 0.5)
movel(pick_pose, 0.2, 0.2)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_apr, 0.5, 0.5)

set_value("step_pick", false)
set_value("step_place", true)`
              }
            }]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("step_place") == true', expr: 'get_value("step_place") == true', comment: 'STEP 3: PLACE 실행 & 카운트 증가' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '격자 Place 후 인덱스 갱신 및 HOME 인계', expr: '',
                val: `col = get_value("g_col")
row = get_value("g_row")
place_pose = pose_trans(place_ST, {col * ${pitch}, row * ${pitch}, 0, 0, 0, 0})
place_apr  = pose_trans(place_pose, {0, 0, ${aprZ}, 0, 0, 0})

movel(place_apr, 0.5, 0.5)
movel(place_pose, 0.2, 0.2)
set_standard_digital_out(1, false)
sleep(0.25)
movel(place_apr, 0.5, 0.5)

col = col + 1
if col >= ${p.cols} then
    col = 0
    row = row + 1
end
if row >= ${p.rows} then
    row = 0
end
set_value("g_col", col)
set_value("g_row", row)

set_value("step_place", false)
set_value("step_home", true)`
              }
            }]
          }
        ]
      };
    }
  },

  // 04
  {
    id: 'r04_3d_layer_rotate',
    num: '04',
    title: '다단(3D) 적재 + 홀수/짝수 층 90° 교차 회전',
    group: 'motion',
    sim3d: true,
    difficulty: '중급',
    tags: ['pose_trans', 'deg2rad', 'layer', 'box_height'],
    analogy: '벽돌을 쌓을 때 1층은 가로, 2층은 90도 돌려 세로로 엇갈려 쌓아 무너지지 않게 만드는 원리입니다.',
    whenToUse: '박스·트레이를 2단~4단 이상 위로 쌓거나, 파지 방향과 적재 방향이 90° 다를 때.',
    pitfall: '브릴스 회전 각도는 라디안(rad)입니다! 90을 그대로 넣지 말고 반드시 deg2rad(90)을 쓰세요.',
    params: [
      { key: 'layers', label: '적재 층수 (layer)', type: 'number', value: 2, min: 2, max: 5, step: 1 },
      { key: 'boxHeightMm', label: '박스 1층 높이 (mm)', type: 'number', value: 45, min: 15, max: 150, step: 5 },
      { key: 'rotDeg', label: '홀수층 회전 각도 (°)', type: 'number', value: 90, min: 0, max: 180, step: 15 }
    ],
    build(p) {
      const h = mmToM(p.boxHeightMm);
      return {
        fileName: `04_3D_Layer_${p.layers}F_Rot${p.rotDeg}.jspf`,
        repeat: false,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: `${p.layers}단 적재 + ${p.rotDeg}° 교차 회전`, expr: '',
              val: `-- [04] ${p.layers}단 3D 팔레타이징 (층고 ${p.boxHeightMm}mm = ${h}m, 홀수층 ${p.rotDeg}° 회전)
pitch_x = 0.075
pitch_y = 0.075
layer_h = ${h}
apr_z   = -0.08
rot_rad = deg2rad(${p.rotDeg})

movej_pose2(home_3, 0.5, 0.5)
pick_apr = pose_trans(ST_pose, {0, 0, apr_z, 0, 0, 0})

for layer = 0, ${p.layers - 1} do
    -- 홀수 층(1, 3...)만 Z축 회전 적용
    rz_offset = 0
    if (layer % 2) == 1 then
        rz_offset = rot_rad
    end

    for row = 0, 1 do
        for col = 0, 1 do
            -- Tool Z가 아래 방향이므로 위층(+높이)은 -Z 방향으로 누적
            target = pose_trans(place_ST, {col * pitch_x, row * pitch_y, -(layer * layer_h), 0, 0, rz_offset})
            target_apr = pose_trans(target, {0, 0, apr_z, 0, 0, 0})

            movej_pose2(pick_apr, 0.6, 0.6)
            movel(ST_pose, 0.25, 0.25)
            set_standard_digital_out(1, true)
            sleep(0.25)
            movel(pick_apr, 0.5, 0.5)

            movej_pose2(target_apr, 0.6, 0.6)
            movel(target, 0.25, 0.25)
            set_standard_digital_out(1, false)
            sleep(0.25)
            movel(target_apr, 0.5, 0.5)
        end
    end
end

movej_pose2(home_3, 0.5, 0.5)
message("${p.layers}단 교차 적재 완료")`
            }
          }
        ]
      };
    }
  },

  // 05
  {
    id: 'r05_conveyor_timeout',
    num: '05',
    title: '컨베이어 포토센서 감지 + 타이머 타임아웃 알람',
    group: 'io',
    sim3d: true,
    difficulty: '실전',
    tags: ['get_standard_digital_in', 'set_standard_digital_out', 'timer_start', 'timer_end'],
    analogy: '벨트를 돌리고 물건이 센서 앞에 설 때까지 기다리되, 제한 시간이 지나도 안 오면 벨트를 끄고 경광등을 켜는 안전 회로입니다.',
    whenToUse: '자동 투입 컨베이어에서 제품이 걸리거나 공급이 끊겼을 때 무한 대기하지 않고 안전하게 알람을 띄울 때.',
    pitfall: 'DUCO DIO 채널은 1-based입니다! (3D 시뮬레이터의 DI_4 포토센서는 실장비 DIO IN 5, DO_3 컨베이어는 DIO OUT 4에 매핑됩니다.)',
    params: [
      { key: 'sensorDi', label: '포토센서 DI 핀 (1~16)', type: 'number', value: 5, min: 1, max: 16, step: 1 },
      { key: 'convDo', label: '컨베이어 모터 DO 핀 (1~16)', type: 'number', value: 4, min: 1, max: 16, step: 1 },
      { key: 'alarmDo', label: '알람 출력 DO 핀 (1~16)', type: 'number', value: 3, min: 1, max: 16, step: 1 },
      { key: 'timeoutSec', label: '미도착 타임아웃 (초)', type: 'number', value: 8, min: 2, max: 30, step: 1 }
    ],
    build(p) {
      return {
        fileName: '05_Conveyor_Timeout_Alarm.jspf',
        repeat: false,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'P_CONV', type: 4, valueInit: '{0.17,0.4,0.108,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.38,-0.2,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '컨베이어 구동 -> 센서 감지(타임아웃 감시) -> 픽업', expr: '',
              val: `-- [05] 컨베이어 포토센서(DIO IN ${p.sensorDi}) + 타임아웃(${p.timeoutSec}초) 알람
movej_pose2(home_3, 0.5, 0.5)
conv_apr  = pose_trans(P_CONV, {0, 0, -0.09, 0, 0, 0})
place_apr = pose_trans(place_ST, {0, 0, -0.09, 0, 0, 0})

-- 1. 컨베이어 모터 ON & 타이머 시작
set_standard_digital_out(${p.alarmDo}, false)
set_standard_digital_out(${p.convDo}, true)
t = timer_start()
arrived = false

while timer_end(t) < ${p.timeoutSec} do
    if get_standard_digital_in(${p.sensorDi}) == true then
        arrived = true
        break
    end
    sleep(0.05)
end

-- 2. 감지 즉시 컨베이어 정지
set_standard_digital_out(${p.convDo}, false)

if arrived == false then
    set_standard_digital_out(${p.alarmDo}, true)
    message("[ALARM] 컨베이어 제품 미도착 (${p.timeoutSec}초 초과)")
    abort()
end

-- 3. 픽업 및 적재
movej_pose2(conv_apr, 0.6, 0.6)
movel(P_CONV, 0.25, 0.25)
set_standard_digital_out(1, true)
sleep(0.3)
movel(conv_apr, 0.5, 0.5)

movej_pose2(place_apr, 0.6, 0.6)
movel(place_ST, 0.25, 0.25)
set_standard_digital_out(1, false)
sleep(0.25)
movel(place_apr, 0.5, 0.5)
movej_pose2(home_3, 0.5, 0.5)`
            }
          }
        ]
      };
    }
  },

  // 06
  {
    id: 'r06_plc_2way_handshake',
    num: '06',
    title: 'PLC ↔ 로봇 2-Way I/O 핸드셰이크 & 품종 분기',
    group: 'io',
    sim3d: true,
    difficulty: '핵심',
    tags: ['DIO', 'Start/Busy/Done/Ack', 'MELSEC', '핸드셰이크'],
    analogy: '무전기 교신처럼 "시작해(Start) → 지금 작업중(Busy) → 다 끝났어(Done) → 확인했어(Ack)" 4박자를 맞춰 이중 투입을 원천 차단합니다.',
    whenToUse: '미쓰비시 MELSEC / LS / 지멘스 PLC와 디지털 접점(DIO)으로 연동하는 거의 모든 스마트팩토리 설비.',
    pitfall: 'Done 신호를 켠 뒤 PLC의 Ack를 받지 않고 바로 다음 사이클로 넘어가면 PLC가 완료를 놓쳐 라인이 꼬입니다.',
    params: [
      { key: 'diStart', label: 'Start 입력 DI (1~16)', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'diRecipe', label: '품종B 입력 DI (1~16)', type: 'number', value: 3, min: 1, max: 16, step: 1 },
      { key: 'diAck', label: 'Done Ack 입력 DI (1~16)', type: 'number', value: 4, min: 1, max: 16, step: 1 },
      { key: 'doBusy', label: 'Busy 출력 DO (1~16)', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'doDone', label: 'Done 출력 DO (1~16)', type: 'number', value: 2, min: 1, max: 16, step: 1 }
    ],
    build(p) {
      return {
        fileName: '06_PLC_2Way_Handshake.jspf',
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.38,-0.2,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: 'PLC 2-Way 핸드셰이크 (Start -> Busy -> Done -> Ack)', expr: '',
              val: `-- [06] PLC <-> BRILS 2-Way 핸드셰이크 (1-based DIO)
set_standard_digital_out(${p.doBusy}, false)
set_standard_digital_out(${p.doDone}, false)

-- 1. PLC Start 신호 대기
::WAIT_START::
if get_standard_digital_in(${p.diStart}) == false then
    sleep(0.05)
    goto WAIT_START
end

-- 2. 작업 시작 보고 (Busy ON) & 품종 확인
set_standard_digital_out(${p.doBusy}, true)
drop_pose = place_ST
if get_standard_digital_in(${p.diRecipe}) == true then
    log("RECIPE", "B 라인(Y -65mm) 분기")
    drop_pose = pose_trans(place_ST, {0, -0.065, 0, 0, 0, 0})
else
    log("RECIPE", "A 기본 라인")
end

-- 3. Pick & Place 실행
pick_apr = pose_trans(ST_pose, {0, 0, -0.08, 0, 0, 0})
drop_apr = pose_trans(drop_pose, {0, 0, -0.08, 0, 0, 0})

movej_pose2(pick_apr, 0.6, 0.6)
movel(ST_pose, 0.3, 0.3)
sleep(0.25)
movel(pick_apr, 0.5, 0.5)

movej_pose2(drop_apr, 0.6, 0.6)
movel(drop_pose, 0.3, 0.3)
sleep(0.25)
movel(drop_apr, 0.5, 0.5)
movej_pose2(home_3, 0.6, 0.6)

-- 4. 완료 보고(Done ON) -> PLC Ack(DI ${p.diAck}) 4초 대기
set_standard_digital_out(${p.doBusy}, false)
set_standard_digital_out(${p.doDone}, true)

t = timer_start()
acked = false
while timer_end(t) < 4.0 do
    if get_standard_digital_in(${p.diAck}) == true then
        acked = true
        break
    end
    sleep(0.05)
end

if acked then
    set_standard_digital_out(${p.doDone}, false)
    message("PLC Ack 수신 완료 -> IDLE 복귀")
else
    set_standard_digital_out(3, true) -- Alarm DO
    message("[ALARM] PLC Ack 4초 타임아웃!")
end`
            }
          }
        ]
      };
    }
  },

  // 07
  {
    id: 'r07_profinet_register',
    num: '07',
    title: 'PROFINET / EtherNet-IP 레지스터 다품종 분기',
    group: 'io',
    sim3d: true,
    difficulty: '중급',
    tags: ['read_reg', 'write_reg', 'PROFINET', 'WORD', 'If/Elsif'],
    analogy: '전선 1가닥으로 ON/OFF만 주고받는 대신, 사물함 번호(WORD 7번)에 품종 숫자(1~99)와 수량을 통째로 넣고 빼는 통신입니다.',
    whenToUse: '품종이 4개 이상이거나, 생산 수량·에러 코드·좌표 오프셋 숫자를 PLC와 PROFINET/EtherNet-IP로 주고받을 때.',
    pitfall: 'read_reg(num, type, in_out)에서 type=2가 WORD(정수), in_out=0이 입력(PLC→로봇)입니다. Interface 탭 매핑표와 반드시 일치시키세요.',
    params: [
      { key: 'inReg', label: '품종 입력 WORD 번호 (1~64)', type: 'number', value: 7, min: 1, max: 64, step: 1 },
      { key: 'outReg', label: '상태 출력 WORD 번호 (1~64)', type: 'number', value: 7, min: 1, max: 64, step: 1 }
    ],
    build(p) {
      return {
        fileName: '07_PROFINET_MultiRecipe.jspf',
        repeat: true,
        localVars: [
          { name: 'recipe_id', type: 1, valueInit: '0' }
        ],
        globalVars: [
          { name: 'g_done_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: '누적 생산 수량' }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: 'PROFINET WORD 레지스터에서 품종 번호 읽기', expr: '',
              val: `-- [07] PROFINET WORD IN ${p.inReg}번 읽기 (type=2: WORD, in_out=0: INPUT)
recipe_id = read_reg(${p.inReg}, 2, 0)
log("PLC Recipe ID", recipe_id)`
            }
          },
          {
            tag: 'If', disabled: false,
            params: { type: 'expr', var: '', val: 'recipe_id == 1', expr: 'recipe_id == 1', comment: '품종 1번 서브프로그램 실행' },
            tasks: [
              { tag: 'Subprogram', disabled: false, params: { type: 'file', name: 'Sub_Recipe_A.jspf', inline: false, comment: '품종 A 작업 호출' } },
              { tag: 'Script', disabled: false, params: { type: 'block', comment: '완료 코드 100 보고', expr: '', val: `write_reg(${p.outReg}, 2, 100)\nset_value("g_done_cnt", get_value("g_done_cnt") + 1)` } }
            ]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'recipe_id == 2', expr: 'recipe_id == 2', comment: '품종 2번 서브프로그램 실행' },
            tasks: [
              { tag: 'Subprogram', disabled: false, params: { type: 'file', name: 'Sub_Recipe_B.jspf', inline: false, comment: '품종 B 작업 호출' } },
              { tag: 'Script', disabled: false, params: { type: 'block', comment: '완료 코드 200 보고', expr: '', val: `write_reg(${p.outReg}, 2, 200)\nset_value("g_done_cnt", get_value("g_done_cnt") + 1)` } }
            ]
          },
          {
            tag: 'Else', disabled: false,
            params: { type: 'expr', var: '', val: '', expr: '', comment: '미정의 품종 대기' },
            tasks: [
              { tag: 'Script', disabled: false, params: { type: 'block', comment: '유휴 상태 대기', expr: '', val: `write_reg(${p.outReg}, 2, 0)\nsleep(0.1)` } }
            ]
          }
        ]
      };
    }
  },

  // 08
  {
    id: 'r08_obstacle_blend_singularity',
    num: '08',
    title: '장애물 우회 + 블렌드(rad) 연속 궤적 & 특이점 보호',
    group: 'motion',
    sim3d: true,
    difficulty: '중급',
    tags: ['movej_pose2', 'rad', 'enable_singularity_control', 'set_blend_ahead'],
    analogy: '기둥을 피해갈 때 코너마다 완전히 멈추지 않고 자동차가 부드럽게 곡선으로 돌듯(블렌드) 넘어가며 손목 꼬임(특이점)을 방지합니다.',
    whenToUse: '셀 중앙에 지그/기둥이 있거나, MoveL 직선 이동 중 J5≈0° 특이점 알람이 뜨거나, 사이클타임을 줄이고 싶을 때.',
    pitfall: '블렌드 반경(rad)을 너무 크게 주면(예: 0.2m) 궤적이 안쪽으로 깎여 장애물에 부딪힐 수 있습니다. 0.01~0.03m(10~30mm)부터 시작하세요.',
    params: [
      { key: 'blendMm', label: '블렌드 반경 rad (mm)', type: 'number', value: 25, min: 0, max: 80, step: 5 },
      { key: 'speedMs', label: '우회 이동 속도 (m/s)', type: 'number', value: 0.6, min: 0.2, max: 1.0, step: 0.1 }
    ],
    build(p) {
      const radM = mmToM(p.blendMm);
      return {
        fileName: '08_Obstacle_Blend_Singularity.jspf',
        repeat: false,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'P_MID', type: 4, valueInit: '{0.38,0,0.34,3.1416,0,3.1416}' },
          { name: 'place_ST', type: 4, valueInit: '{0.38,-0.2,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '특이점 보호 + 경유점(P_MID) 블렌드 우회', expr: '',
              val: `-- [08] 장애물 우회 + 특이점 제어 + 블렌드(${p.blendMm}mm = ${radM}m)
enable_singularity_control()
set_blend_ahead(50)

pick_apr  = pose_trans(ST_pose, {0, 0, -0.085, 0, 0, 0})
place_apr = pose_trans(place_ST, {0, 0, -0.085, 0, 0, 0})

movej_pose2(home_3, ${p.speedMs}, ${p.speedMs})

-- 1. 픽업
movej_pose2(pick_apr, ${p.speedMs}, ${p.speedMs})
movel(ST_pose, 0.25, 0.25)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_apr, 0.5, 0.5)

-- 2. ★ 핵심: 직선(movel) 대신 상단 경유점(P_MID)을 블렌드(${radM}m) + movej_pose2로 통과
movej_pose2(P_MID, ${p.speedMs}, ${p.speedMs}, ${radM})
movej_pose2(place_apr, ${p.speedMs}, ${p.speedMs})

-- 3. 적재 후 복귀
movel(place_ST, 0.25, 0.25)
set_standard_digital_out(1, false)
sleep(0.25)
movel(place_apr, 0.5, 0.5)
movej_pose2(home_3, ${p.speedMs}, ${p.speedMs})`
            }
          }
        ]
      };
    }
  },

  // 09
  {
    id: 'r09_vision_socket_tcp',
    num: '09',
    title: '비전 카메라 TCP 소켓 통신 & 보정 좌표 파싱',
    group: 'advanced',
    sim3d: true,
    difficulty: '고급',
    tags: ['socket_open', 'socket_write', 'socket_read_string', 'str_split', 'str2num'],
    analogy: '카메라에게 "사진 찍어(TRIG)" 문자를 보내고, 답장("(0.012,-0.008,5.5)")을 콤마로 쪼개 로봇 손끝 오차만 보정하는 눈-손 연동입니다.',
    whenToUse: '제품 위치가 매번 조금씩 틀어져 들어오는 2D/3D 머신비전(Cognex/Keyence/CMES 등) 연동 픽업 공정.',
    pitfall: '소켓 timeout은 초가 아니라 밀리초(ms, 예: 3000)이며, 비전이 mm/deg로 주는지 m/rad로 주는지 단위 변환을 반드시 확인하세요.',
    params: [
      { key: 'ip', label: '비전 서버 IP', type: 'text', value: '192.168.1.100' },
      { key: 'port', label: 'TCP 포트', type: 'number', value: 5000, min: 1000, max: 65535, step: 1 },
      { key: 'timeoutMs', label: '소켓 타임아웃 (ms)', type: 'number', value: 3000, min: 500, max: 10000, step: 500 }
    ],
    build(p) {
      return {
        fileName: '09_Vision_TCP_Socket.jspf',
        repeat: false,
        localVars: [
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: 'TCP 비전 트리거 -> 문자열 파싱 -> pose_trans 보정 픽업', expr: '',
              val: `-- [09] 2D 비전 카메라 TCP 소켓 통신 (${p.ip}:${p.port})
ok = socket_open("${p.ip}", ${p.port}, "vision_sock", ${p.timeoutMs})
if ok == false then
    message("[ALARM] 비전 소켓 연결 실패!")
    abort()
end

-- 1. 촬영 트리거 전송 & "(dx_mm,dy_mm,drz_deg)" 수신
socket_write("TRIG", "vision_sock", ${p.timeoutMs})
raw = socket_read_string(128, "(", ")", "vision_sock", ${p.timeoutMs})
socket_close("vision_sock")

-- 2. 콤마 분리 및 단위 변환 (mm -> m, deg -> rad)
parts = str_split(raw, ",")
if list_len(parts) < 3 then
    message("[ALARM] 비전 좌표 파싱 오류: " .. raw)
    abort()
end

dx  = str2num(parts[1]) / 1000.0
dy  = str2num(parts[2]) / 1000.0
drz = deg2rad(str2num(parts[3]))

-- 3. 안전 범위 클램프(비전 튀는 값 충돌 방지!)
if abs(dx) > 0.05 or abs(dy) > 0.05 then
    message("[ALARM] 비전 오프셋 허용 범위(±50mm) 초과!")
    abort()
end

-- 4. 보정 포즈 계산 및 픽업
vision_pick = pose_trans(ST_pose, {dx, dy, 0, 0, 0, drz})
vision_apr  = pose_trans(vision_pick, {0, 0, -0.06, 0, 0, 0})

movel(vision_apr, 0.4, 0.4)
movel(vision_pick, 0.15, 0.15)
set_standard_digital_out(1, true)
sleep(0.25)
movel(vision_apr, 0.4, 0.4)`
            }
          }
        ]
      };
    }
  },

  // 10
  {
    id: 'r10_force_control_assembly',
    num: '10',
    title: '힘 제어(Force Control) 접촉 감지 & 정압 누름 조립',
    group: 'advanced',
    sim3d: true,
    difficulty: '고급',
    tags: ['fc_config', 'fc_start', 'fc_wait_ft', 'fc_stop', 'fc_guard_act'],
    analogy: '눈을 감고 부품을 끼울 때 딱 1kg(10N)의 힘만 부드럽게 유지하며 바닥에 닿으면 즉시 멈추는 사람의 손 감각입니다.',
    whenToUse: '커넥터 삽입·부품 압입·표면 연마(폴리싱)·높이가 불규칙한 적재물 접촉 탐색 공정.',
    pitfall: 'fc_start() 이후에는 어떤 분기(에러/중단 포함)로 빠져나가더라도 반드시 fc_stop()을 호출해 힘 제어 모드를 해제해야 합니다.',
    params: [
      { key: 'targetN', label: '목표 Z축 힘 (N, 10N≈1kgf)', type: 'number', value: 15, min: 5, max: 60, step: 5 },
      { key: 'maxVelMs', label: '최대 탐색 속도 (m/s)', type: 'number', value: 0.05, min: 0.01, max: 0.15, step: 0.01 },
      { key: 'timeoutSec', label: '접촉 대기 타임아웃 (초)', type: 'number', value: 4.0, min: 1.0, max: 15.0, step: 0.5 }
    ],
    build(p) {
      return {
        fileName: '10_Force_Control_Insert.jspf',
        repeat: false,
        localVars: [
          { name: 'insert_start', type: 4, valueInit: '{0.38,0.0,0.15,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: `Z축 ${p.targetN}N 힘 제어 접촉 & 정압 유지`, expr: '',
              val: `-- [10] Force Control: Z축 ${p.targetN}N 정압 조립/접촉 감지
movel(insert_start, 0.3, 0.3)

-- 1. Z축만 힘 제어 활성화 (direction: {X,Y,Z,Rx,Ry,Rz})
fc_config(
    {false, false, true, false, false, false},
    {0, 0, ${p.targetN}, 0, 0, 0},
    {1000, 1000, 1000, 57.29, 57.29, 57.29},
    {${p.maxVelMs}, ${p.maxVelMs}, ${p.maxVelMs}, 0.5, 0.5, 0.5},
    "", "", 0,
    {0, 0, 0, 0, 0, 0}
)

-- 2. 힘 제어 시작 및 목표 힘(${p.targetN}N ± 2N) 도달 대기
fc_start()
reached = fc_wait_ft({0, 0, ${p.targetN}, 0, 0, 0}, {0, 0, 2, 0, 0, 0}, true, 0.15, ${p.timeoutSec})

-- 3. ★ 필수: 힘 제어 즉시 종료
fc_stop()

if reached then
    log("FORCE_OK", fc_get_ft())
    message("접촉/압입 완료 (${p.targetN}N 확인)")
else
    message("[ALARM] ${p.timeoutSec}초 내 접촉 힘 미도달")
end

-- 4. 안전 후퇴
tcp_move({0, 0, -0.05, 0, 0, 0}, 0.2, 0.2, 0, "default", true)`
            }
          }
        ]
      };
    }
  },

  // 11
  {
    id: 'r11_modbus_rs485_gripper',
    num: '11',
    title: 'Modbus TCP / 손목 RS-485 전동 그리퍼 제어',
    group: 'advanced',
    sim3d: true,
    difficulty: '중급',
    tags: ['modbus_read', 'modbus_write', 'tool_write_raw_data_485', 'int16_to_byte_list'],
    analogy: '단순 열기/닫기 스위치가 아니라 "폭 32mm, 힘 40%로 잡아라"처럼 숫자로 명령을 내려 정밀하게 쥐는 스마트 그리퍼 제어입니다.',
    whenToUse: '로보티크(Robotiq)·DH-Robotics 등 RS-485 손목 전동 그리퍼나 Modbus TCP 지원 PLC/인버터를 제어할 때.',
    pitfall: 'Modbus 신호 이름("grip_cmd")은 컨트롤러 설정에 먼저 등록되어 있어야 하며, RS-485 바이트 리스트는 제조사 CRC/헤더 규격을 확인하세요.',
    params: [
      { key: 'sigCmd', label: 'Modbus 쓰기 신호명', type: 'text', value: 'grip_pos_cmd' },
      { key: 'sigFb', label: 'Modbus 피드백 신호명', type: 'text', value: 'grip_status' },
      { key: 'targetPos', label: '목표 그리퍼 폭 값 (0~1000)', type: 'number', value: 450, min: 0, max: 1000, step: 50 }
    ],
    build(p) {
      return {
        fileName: '11_Modbus_RS485_Gripper.jspf',
        repeat: false,
        localVars: [],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '사용자 함수로 Modbus 전동 그리퍼 래핑 제어', expr: '',
              val: `-- [11] Modbus 전동 그리퍼 제어 (사용자 함수 정의 -> BR_Studio 'Custom' API 자동 등록!)
function grip_move(pos_val, timeout_sec)
    modbus_write("${p.sigCmd}", pos_val)
    t = timer_start()
    while timer_end(t) < timeout_sec do
        st = modbus_read("${p.sigFb}")
        -- 예: status == 2 (물체 파지 감지) 또는 3 (목표 위치 도달)
        if st == 2 or st == 3 then
            return true
        end
        sleep(0.05)
    end
    return false
end

-- [실행 예시] 목표 폭 ${p.targetPos}으로 파지 시도 (최대 3초 대기)
ok = grip_move(${p.targetPos}, 3.0)
if ok then
    log("GRIP_OK", modbus_read("${p.sigFb}"))
else
    message("[ALARM] 전동 그리퍼 파지 실패/타임아웃!")
end

-- (참고) 손목 RS-485 Raw 패킷 전송 예시:
-- bytes = int16_to_byte_list(${p.targetPos})
-- tool_write_raw_data_485(bytes)`
            }
          }
        ]
      };
    }
  },

  // 12
  {
    id: 'r12_arc_spiral_safety',
    num: '12',
    title: '원호(movec)·나선(move_spiral) 실링 & 충돌·페이로드 안전 래퍼',
    group: 'advanced',
    sim3d: true,
    difficulty: '중급',
    tags: ['movec', 'move_spiral', 'collision_detect', 'set_load_data', 'set_global_speed'],
    analogy: '실리콘 총을 쏘며 둥근 모서리를 일정 속도로 매끄럽게 긋고, 중간에 부딪히면 민감하게 멈춰 안전을 지키는 공정입니다.',
    whenToUse: '디스펜싱·실링·도포·용접의 곡선 궤적이나, 무거운 작업물을 들었다 놓을 때 충돌 오감지를 막고 싶을 때.',
    pitfall: '디스펜싱 중 movel/movec 끝에서 멈칫하면 실리콘이 뭉칩니다. 블렌드(rad)와 노즐 ON/OFF 타이밍을 반드시 함께 튜닝하세요.',
    params: [
      { key: 'dispDo', label: '디스펜서 밸브 DO 핀 (1~16)', type: 'number', value: 2, min: 1, max: 16, step: 1 },
      { key: 'collLevel', label: '충돌 민감도 레벨 (1~5)', type: 'number', value: 3, min: 1, max: 5, step: 1 },
      { key: 'speedMs', label: '도포 속도 (m/s)', type: 'number', value: 0.15, min: 0.05, max: 0.5, step: 0.05 }
    ],
    build(p) {
      return {
        fileName: '12_Dispensing_Arc_Safety.jspf',
        repeat: false,
        localVars: [
          { name: 'p_start', type: 4, valueInit: '{0.35,0.1,0.12,3.1416,0,3.1416}' },
          { name: 'p_via', type: 4, valueInit: '{0.42,0.0,0.12,3.1416,0,3.1416}' },
          { name: 'p_end', type: 4, valueInit: '{0.35,-0.1,0.12,3.1416,0,3.1416}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '안전 설정 + 원호(movec) 디스펜싱 + 충돌 점검', expr: '',
              val: `-- [12] 원호(movec) 실링/디스펜싱 & 안전 래퍼
collision_detect(${p.collLevel})
set_global_speed(50) -- 시운전 시 20~50%로 제한

-- 1. 시작점 상단 어프로치 후 수직 하강
start_apr = pose_trans(p_start, {0, 0, -0.05, 0, 0, 0})
end_apr   = pose_trans(p_end,   {0, 0, -0.05, 0, 0, 0})

movel(start_apr, 0.3, 0.3)
movel(p_start, 0.15, 0.15)

-- 2. 디스펜서 밸브 ON -> 일정 속도(${p.speedMs}m/s)로 원호 도포
set_standard_digital_out(${p.dispDo}, true)
sleep(0.1)
movec(p_via, p_end, ${p.speedMs}, 0.2, 0, 0, nil, "default", "default", true)

-- 3. 밸브 OFF 후 수직 상승
set_standard_digital_out(${p.dispDo}, false)
sleep(0.1)
movel(end_apr, 0.3, 0.3)

if get_collision_state() then
    message("[ALARM] 도포 중 충돌 감지됨!")
else
    message("원호 실링 완료")
end`
            }
          }
        ]
      };
    }
  },

  // 13 — 머신텐딩 기본 1:1 (단일 가공기 + 컨베이어)
  {
    id: 'r13_mt_basic_1to1',
    num: '13',
    title: '머신텐딩 기본 1:1 — 단일 가공기 + 투입/배출 컨베이어',
    group: 'tending',
    sim3d: true,
    difficulty: '실전',
    tags: ['머신텐딩', 'DI1~9', 'Door/Chuck', '인터락'],
    analogy: '세탁기 문이 열리고(Door Open) 통이 비었는지(Unchuck) 눈으로 확인한 뒤 빨래를 넣고, 문을 닫아 돌린 뒤 빈 바구니(배출 컨베이어 미감지)에 꺼내놓는 절차입니다.',
    whenToUse: 'CNC·MCT·선반 등 단일 가공기 1대에 로봇 1대가 투입·가공 대기·배출을 자동 반복하는 표준 머신텐딩 셀.',
    pitfall: 'Door Open(DI5)과 Unchuck(DI8) 확인 없이 진입하면 문·척과 정면 충돌합니다. 배출 전에도 반드시 배출 컨베이어 미감지(DI9)를 확인하세요.',
    params: [
      { key: 'doGrip', label: '핸드 클램프 DO (1~16)', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'doDoor', label: '가공기 Door 제어 DO', type: 'number', value: 5, min: 1, max: 16, step: 1 },
      { key: 'doChuck', label: '가공기 Chuck 제어 DO', type: 'number', value: 6, min: 1, max: 16, step: 1 },
      { key: 'doStart', label: '가공기 Cycle Start DO', type: 'number', value: 7, min: 1, max: 16, step: 1 },
      { key: 'timeoutSec', label: '인터락 타임아웃 (초)', type: 'number', value: 15, min: 3, max: 120, step: 1 }
    ],
    build(p) {
      return {
        fileName: '13_MT_Basic_1to1.jspf',
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.35,3.1416,0,3.1416}' },
          { name: 'p_in_conv', type: 4, valueInit: '{0.35,0.28,0.10,3.1416,0,3.1416}' },
          { name: 'p_mc_enter', type: 4, valueInit: '{0.45,0.0,0.25,3.1416,0,3.1416}' },
          { name: 'p_mc_chuck', type: 4, valueInit: '{0.58,0.0,0.14,3.1416,0,3.1416}' },
          { name: 'p_out_conv', type: 4, valueInit: '{0.35,-0.28,0.10,3.1416,0,3.1416}' }
        ],
        globalVars: [
          { name: 'mt_run', type: 0, persistent: false, value: true, valueInit: true, desc: '머신텐딩 자동운전 플래그' }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '표준 DI 대기 헬퍼 + 1:1 머신텐딩 전 사이클', expr: '',
              val: `-- [13] 머신텐딩 기본 1:1 (표준 DI: DI1 클램프, DI2 언클램프, DI3 투입감지, DI5 DoorOpen, DI6 DoorClose, DI7 Chuck, DI8 Unchuck, DI9 배출미감지)
function wait_di_timeout(pin, target, sec, err_msg)
    t = timer_start()
    while timer_end(t) < sec do
        if get_standard_digital_in(pin) == target then
            return true
        end
        sleep(0.05)
    end
    message("[ALARM] " .. err_msg .. " (DI" .. num2str(pin, 0) .. ")")
    abort()
end

if get_value("mt_run") == false then
    sleep(0.1)
    return
end

apr_z = -0.06
in_apr  = pose_trans(p_in_conv, {0, 0, apr_z, 0, 0, 0})
out_apr = pose_trans(p_out_conv, {0, 0, apr_z, 0, 0, 0})

movej_pose2(home_3, 0.5, 0.5)

-- 1. 투입 컨베이어 위치완료(DI3) 대기 및 신품 픽업
wait_di_timeout(3, true, ${p.timeoutSec}, "투입 컨베이어 미감지")
movej_pose2(in_apr, 0.5, 0.5)
movel(p_in_conv, 0.25, 0.25)
set_standard_digital_out(${p.doGrip}, true)
wait_di_timeout(1, true, 3.0, "핸드 클램프(DI1) 확인 실패")
movel(in_apr, 0.5, 0.5)

-- 2. 가공기 Door Open(DI5) & Unchuck(DI8) 확인 후 투입
set_standard_digital_out(${p.doDoor}, true)
wait_di_timeout(5, true, ${p.timeoutSec}, "가공기 Door Open 미확인")
wait_di_timeout(8, true, ${p.timeoutSec}, "가공기 Unchuck 미확인")

movej_pose2(p_mc_enter, 0.5, 0.5)
movel(p_mc_chuck, 0.2, 0.2)

-- 3. Chuck 클램프(DI7) -> 핸드 언클램프(DI2) -> 안전 후퇴
set_standard_digital_out(${p.doChuck}, true)
wait_di_timeout(7, true, 5.0, "가공기 Chuck 체결 실패")
set_standard_digital_out(${p.doGrip}, false)
wait_di_timeout(2, true, 3.0, "핸드 언클램프(DI2) 실패")

movel(p_mc_enter, 0.4, 0.4)
movej_pose2(home_3, 0.5, 0.5)

-- 4. Door Close(DI6) 확인 & 가공 시작 -> 완료 후 Door Open(DI5) 대기
set_standard_digital_out(${p.doDoor}, false)
wait_di_timeout(6, true, ${p.timeoutSec}, "가공기 Door Close 실패")
set_standard_digital_out(${p.doStart}, true)
sleep(0.3)
set_standard_digital_out(${p.doStart}, false)

wait_di_timeout(5, true, 60.0, "가공 완료 Door Open 대기 타임아웃")

-- 5. 완제품 취출 (핸드 클램프 DI1 -> Unchuck DI8 -> 후퇴)
movej_pose2(p_mc_enter, 0.5, 0.5)
movel(p_mc_chuck, 0.2, 0.2)
set_standard_digital_out(${p.doGrip}, true)
wait_di_timeout(1, true, 3.0, "완제품 핸드 클램프 실패")
set_standard_digital_out(${p.doChuck}, false)
wait_di_timeout(8, true, 5.0, "가공기 Unchuck 해제 실패")
movel(p_mc_enter, 0.4, 0.4)

-- 6. 배출 컨베이어 미감지(DI9) 확인 후 배출
wait_di_timeout(9, true, ${p.timeoutSec}, "배출 컨베이어 적체(DI9)")
movej_pose2(out_apr, 0.5, 0.5)
movel(p_out_conv, 0.25, 0.25)
set_standard_digital_out(${p.doGrip}, false)
wait_di_timeout(2, true, 3.0, "배출 언클램프 실패")
movel(out_apr, 0.5, 0.5)
movej_pose2(home_3, 0.5, 0.5)
message("1:1 머신텐딩 1사이클 완료")`
            }
          }
        ]
      };
    }
  },

  // 14 — 듀얼 가공기 머신텐딩 (OP10 · OP20 순차 이송)
  {
    id: 'r14_mt_dual_op10_op20',
    num: '14',
    title: '듀얼 가공기 머신텐딩 — OP10 · OP20 순차 이송 공정',
    group: 'tending',
    sim3d: true,
    difficulty: '고급',
    tags: ['OP10/OP20', 'DI1~12', '블록릴레이', '순차가공'],
    analogy: '1차 세척기(OP10)에서 끝난 부품을 바로 옆 2차 건조기(OP20)로 옮겨 넣고, 완료된 제품만 배출 컨베이어로 내보내는 2단 릴레이 라인입니다.',
    whenToUse: '황삭(OP10)과 정삭(OP20) 두 대의 가공기를 로봇 1대가 순차 이송하며 DI1~DI12 인터락을 관리하는 듀얼 셀.',
    pitfall: 'OP10(DI5~8)과 OP20(DI9~12)의 Door/Chuck 신호 번호를 뒤바꾸면 닫힌 문으로 진입하는 대형 충돌이 납니다. 반드시 스텝별 If/Elsif 블록으로 분리하세요.',
    params: [
      { key: 'doGrip', label: '핸드 클램프 DO', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'doOp10Start', label: 'OP10 가공시작 DO', type: 'number', value: 5, min: 1, max: 16, step: 1 },
      { key: 'doOp20Start', label: 'OP20 가공시작 DO', type: 'number', value: 9, min: 1, max: 16, step: 1 }
    ],
    build(p) {
      return {
        fileName: '14_MT_Dual_OP10_OP20.jspf',
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.35,3.1416,0,3.1416}' },
          { name: 'p_in_conv', type: 4, valueInit: '{0.30,0.32,0.10,3.1416,0,3.1416}' },
          { name: 'p_op10_ent', type: 4, valueInit: '{0.42,0.18,0.24,3.1416,0,3.1416}' },
          { name: 'p_op10_chk', type: 4, valueInit: '{0.55,0.18,0.14,3.1416,0,3.1416}' },
          { name: 'p_op20_ent', type: 4, valueInit: '{0.42,-0.18,0.24,3.1416,0,3.1416}' },
          { name: 'p_op20_chk', type: 4, valueInit: '{0.55,-0.18,0.14,3.1416,0,3.1416}' },
          { name: 'p_out_conv', type: 4, valueInit: '{0.30,-0.32,0.10,3.1416,0,3.1416}' }
        ],
        globalVars: [
          { name: 'mt_step', type: 1, persistent: true, value: 10, valueInit: 10, desc: '듀얼 공정 스텝 (10:OP10투입, 20:OP10->20이송, 30:배출)' }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'If', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("mt_step") == 10', expr: 'get_value("mt_step") == 10', comment: 'STEP 10: 투입 컨베이어(DI3) -> OP10(DI5~8) 투입' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: '투입 감지 -> OP10 도어/척 인터락 -> 가공 시작', expr: '',
                val: `-- DI1:클램프, DI2:언클램프, DI3:투입감지, DI5:OP10 DoorOpen, DI6:Close, DI7:Chuck, DI8:Unchuck
::W_IN::
if get_standard_digital_in(3) == false then sleep(0.05); goto W_IN end

in_apr = pose_trans(p_in_conv, {0, 0, -0.06, 0, 0, 0})
movej_pose2(in_apr, 0.5, 0.5)
movel(p_in_conv, 0.25, 0.25)
set_standard_digital_out(${p.doGrip}, true)
::W_G1::
if get_standard_digital_in(1) == false then sleep(0.05); goto W_G1 end
movel(in_apr, 0.5, 0.5)

-- OP10 Door Open(DI5) & Unchuck(DI8) 인터락 대기
::W_OP10_RDY::
if get_standard_digital_in(5) == false or get_standard_digital_in(8) == false then
    sleep(0.05)
    goto W_OP10_RDY
end

movej_pose2(p_op10_ent, 0.5, 0.5)
movel(p_op10_chk, 0.2, 0.2)
set_standard_digital_out(6, true) -- OP10 Chuck ON
::W_OP10_CHK::
if get_standard_digital_in(7) == false then sleep(0.05); goto W_OP10_CHK end
set_standard_digital_out(${p.doGrip}, false)
::W_G2::
if get_standard_digital_in(2) == false then sleep(0.05); goto W_G2 end

movel(p_op10_ent, 0.4, 0.4)
movej_pose2(home_3, 0.5, 0.5)
set_standard_digital_out(${p.doOp10Start}, true)
sleep(0.3)
set_standard_digital_out(${p.doOp10Start}, false)
set_value("mt_step", 20)`
              }
            }]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("mt_step") == 20', expr: 'get_value("mt_step") == 20', comment: 'STEP 20: OP10 완료 -> OP20(DI9~12) 순차 이송' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: 'OP10 취출 -> OP20 Door/Chuck 확인 후 투입', expr: '',
                val: `-- OP10 Door Open(DI5) & OP20 Door Open(DI9) / Unchuck(DI12) 확인
::W_XFER::
if get_standard_digital_in(5) == false or get_standard_digital_in(9) == false or get_standard_digital_in(12) == false then
    sleep(0.05)
    goto W_XFER
end

-- OP10 취출
movej_pose2(p_op10_ent, 0.5, 0.5)
movel(p_op10_chk, 0.2, 0.2)
set_standard_digital_out(${p.doGrip}, true)
::W_G1B::
if get_standard_digital_in(1) == false then sleep(0.05); goto W_G1B end
set_standard_digital_out(6, false) -- OP10 Unchuck
::W_OP10_UNC::
if get_standard_digital_in(8) == false then sleep(0.05); goto W_OP10_UNC end
movel(p_op10_ent, 0.4, 0.4)

-- OP20 투입
movej_pose2(p_op20_ent, 0.5, 0.5)
movel(p_op20_chk, 0.2, 0.2)
set_standard_digital_out(10, true) -- OP20 Chuck ON
::W_OP20_CHK::
if get_standard_digital_in(11) == false then sleep(0.05); goto W_OP20_CHK end
set_standard_digital_out(${p.doGrip}, false)
::W_G2B::
if get_standard_digital_in(2) == false then sleep(0.05); goto W_G2B end

movel(p_op20_ent, 0.4, 0.4)
movej_pose2(home_3, 0.5, 0.5)
set_standard_digital_out(${p.doOp20Start}, true)
sleep(0.3)
set_standard_digital_out(${p.doOp20Start}, false)
set_value("mt_step", 30)`
              }
            }]
          },
          {
            tag: 'Elsif', disabled: false,
            params: { type: 'expr', var: '', val: 'get_value("mt_step") == 30', expr: 'get_value("mt_step") == 30', comment: 'STEP 30: OP20 완료 -> 배출 컨베이어(DI4 미감지) 배출' },
            tasks: [{
              tag: 'Script', disabled: false,
              params: {
                type: 'block', comment: 'OP20 취출 후 DI4 배출 미감지 확인 배출', expr: '',
                val: `::W_OP20_DONE::
if get_standard_digital_in(9) == false then sleep(0.05); goto W_OP20_DONE end

movej_pose2(p_op20_ent, 0.5, 0.5)
movel(p_op20_chk, 0.2, 0.2)
set_standard_digital_out(${p.doGrip}, true)
::W_G1C::
if get_standard_digital_in(1) == false then sleep(0.05); goto W_G1C end
set_standard_digital_out(10, false) -- OP20 Unchuck
::W_OP20_UNC::
if get_standard_digital_in(12) == false then sleep(0.05); goto W_OP20_UNC end
movel(p_op20_ent, 0.4, 0.4)

-- 배출 컨베이어 미감지(DI4) 확인 후 적재
::W_OUT_EMPTY::
if get_standard_digital_in(4) == false then sleep(0.05); goto W_OUT_EMPTY end

out_apr = pose_trans(p_out_conv, {0, 0, -0.06, 0, 0, 0})
movej_pose2(out_apr, 0.5, 0.5)
movel(p_out_conv, 0.25, 0.25)
set_standard_digital_out(${p.doGrip}, false)
::W_G2C::
if get_standard_digital_in(2) == false then sleep(0.05); goto W_G2C end
movel(out_apr, 0.5, 0.5)
movej_pose2(home_3, 0.5, 0.5)
message("OP10 -> OP20 듀얼 머신텐딩 완료")
set_value("mt_step", 10)`
              }
            }]
          }
        ]
      };
    }
  },

  // 15 — 더블 그리퍼 머신텐딩 (1번·2번 교대 텐딩)
  {
    id: 'r15_mt_double_gripper',
    num: '15',
    title: '더블 그리퍼 머신텐딩 — 1번(신품) · 2번(완제품) 교대 교체',
    group: 'tending',
    sim3d: true,
    difficulty: '고급',
    tags: ['더블그리퍼', 'DI1~2/11~12', '사이클단축', '교대텐딩'],
    analogy: '왼손(1번 그리퍼)에 새 접시를 미리 들고 기다리다가, 오븐이 열리면 오른손(2번)으로 다 구운 접시를 꺼내자마자 왼손의 새 접시를 바로 밀어 넣는 초고속 교체 기술입니다.',
    whenToUse: '가공기 문이 열려 있는 비가동 시간(Idle Time)을 절반 이하로 줄여야 하는 양산형 CNC/선반 머신텐딩.',
    pitfall: '1번 그리퍼(TCP_G1, DI1~2)와 2번 그리퍼(TCP_G2, DI11~12)는 손목 회전 각도(보통 180°)가 다르므로 회전 전 반드시 가공기 내부 간섭 안전 위치(p_mc_swap)로 후퇴 후 회전하세요.',
    params: [
      { key: 'doGrip1', label: '1번 그리퍼(신품) DO', type: 'number', value: 1, min: 1, max: 16, step: 1 },
      { key: 'doGrip2', label: '2번 그리퍼(완제품) DO', type: 'number', value: 2, min: 1, max: 16, step: 1 },
      { key: 'doChuck', label: '가공기 Chuck DO', type: 'number', value: 6, min: 1, max: 16, step: 1 },
      { key: 'doStart', label: '가공기 Cycle Start DO', type: 'number', value: 7, min: 1, max: 16, step: 1 }
    ],
    build(p) {
      return {
        fileName: '15_MT_Double_Gripper.jspf',
        repeat: true,
        localVars: [
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.35,3.1416,0,3.1416}' },
          { name: 'p_in_g1', type: 4, valueInit: '{0.35,0.28,0.10,3.1416,0,3.1416}' },
          { name: 'p_mc_swap', type: 4, valueInit: '{0.44,0.0,0.24,3.1416,0,3.1416}' },
          { name: 'p_mc_g2_pick', type: 4, valueInit: '{0.58,0.0,0.14,3.1416,0,0}' },
          { name: 'p_mc_g1_load', type: 4, valueInit: '{0.58,0.0,0.14,3.1416,0,3.1416}' },
          { name: 'p_out_g2', type: 4, valueInit: '{0.35,-0.28,0.10,3.1416,0,0}' }
        ],
        globalVars: [],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '1번 선픽업 -> 가공완료 시 2번 취출 & 1번 즉시 투입 -> 2번 배출', expr: '',
              val: `-- [15] 더블 그리퍼 머신텐딩 (DI1~2: 1번, DI11~12: 2번, DI3: 투입, DI5~8: 가공기, DI9: 배출미감지)
function wait_dio(pin, val, msg)
    t = timer_start()
    while timer_end(t) < 20.0 do
        if get_standard_digital_in(pin) == val then return true end
        sleep(0.05)
    end
    message("[ALARM] " .. msg .. " (DI" .. num2str(pin, 0) .. ")")
    abort()
end

-- 1. 가공 중 미리 1번 그리퍼(DI1~2)로 신품 픽업 후 문 앞 대기
wait_dio(3, true, "투입 컨베이어 미감지")
in_apr = pose_trans(p_in_g1, {0, 0, -0.06, 0, 0, 0})
movej_pose2(in_apr, 0.6, 0.6)
movel(p_in_g1, 0.25, 0.25)
set_standard_digital_out(${p.doGrip1}, true)
wait_dio(1, true, "1번 그리퍼 클램프 실패")
movel(in_apr, 0.6, 0.6)
movej_pose2(p_mc_swap, 0.6, 0.6)

-- 2. 가공 완료(Door Open DI5) 감지 -> 2번 그리퍼(DI11~12)로 완제품 취출
wait_dio(5, true, "가공기 Door Open 대기 타임아웃")
movel(p_mc_g2_pick, 0.25, 0.25)
set_standard_digital_out(${p.doGrip2}, true)
wait_dio(11, true, "2번 그리퍼 완제품 클램프 실패")
set_standard_digital_out(${p.doChuck}, false)
wait_dio(8, true, "가공기 Unchuck 해제 실패")

-- 3. 안전 위치(p_mc_swap)에서 180도 회전 후 1번 그리퍼 신품 즉시 투입!
movel(p_mc_swap, 0.45, 0.45)
movel(p_mc_g1_load, 0.25, 0.25)
set_standard_digital_out(${p.doChuck}, true)
wait_dio(7, true, "신품 Chuck 체결 실패")
set_standard_digital_out(${p.doGrip1}, false)
wait_dio(2, true, "1번 그리퍼 언클램프 실패")
movel(p_mc_swap, 0.5, 0.5)

-- 4. 즉시 가공기 Door Close(DI6) & 다음 사이클 가동!
set_standard_digital_out(5, false) -- Door Close
wait_dio(6, true, "Door Close 실패")
set_standard_digital_out(${p.doStart}, true)
sleep(0.25)
set_standard_digital_out(${p.doStart}, false)

-- 5. 가공기가 도는 동안 2번 그리퍼의 완제품을 배출 컨베이어(DI9 미감지)에 배출
wait_dio(9, true, "배출 컨베이어 적체")
out_apr = pose_trans(p_out_g2, {0, 0, -0.06, 0, 0, 0})
movej_pose2(out_apr, 0.6, 0.6)
movel(p_out_g2, 0.25, 0.25)
set_standard_digital_out(${p.doGrip2}, false)
wait_dio(12, true, "2번 그리퍼 언클램프 실패")
movel(out_apr, 0.6, 0.6)
movej_pose2(home_3, 0.6, 0.6)
message("더블 그리퍼 고속 교대 사이클 완료")`
            }
          }
        ]
      };
    }
  },

  // 16 — User Frame uf1 기반 N×M 다단 배열 팔레타이징 (wk_cnt 몫/나머지 + 전곱)
  {
    id: 'r16_pallet_uf1_modulo',
    num: '16',
    title: 'User Frame(uf1) 기반 N×M 다단 팔레타이징 — wk_cnt 몫/나머지 & 전곱',
    group: 'motion',
    sim3d: true,
    difficulty: '핵심',
    tags: ['uf1', 'wk_cnt', 'pose_trans전곱', 'math.floor', '다단적재'],
    analogy: '이중/삼중 for문 대신 사물함 일련번호(wk_cnt 0~39번) 하나만으로 "몇 번째 칸(%), 몇 번째 줄(/), 몇 층(/)"을 즉시 계산해 User Frame(지그 좌표계) 위로 쌓아 올리는 현업 수학 패턴입니다.',
    whenToUse: '기울어진 지그·트레이에 User Frame("uf1")을 설정하고, 정전·중단 후에도 wk_cnt 숫자 하나만 저장해 정확히 중단된 칸부터 재개하고 싶을 때.',
    pitfall: 'Tool 후곱과 반대입니다! User Frame("uf1") 전곱은 pose_trans({x_offs, y_offs, apr + z_offs, 0, 0, 0}, p1000) 순서이며 위로 띄우는 값이 +Z(+0.05)입니다. q_near는 6축 기준 {0,0,0,0,0,0}을 사용하세요.',
    params: [
      { key: 'cols', label: '가로 열 수 (cols)', type: 'number', value: 5, min: 2, max: 10, step: 1 },
      { key: 'rows', label: '세로 행 수 (rows)', type: 'number', value: 4, min: 2, max: 10, step: 1 },
      { key: 'layers', label: '적재 층수 (layers)', type: 'number', value: 2, min: 1, max: 6, step: 1 },
      { key: 'pitchXmm', label: 'X 피치 (mm)', type: 'number', value: 11.5, min: 5, max: 300, step: 0.5 },
      { key: 'pitchYmm', label: 'Y 피치 (mm)', type: 'number', value: 11.5, min: 5, max: 300, step: 0.5 },
      { key: 'layerZmm', label: '층고 Z (mm)', type: 'number', value: 100, min: 10, max: 300, step: 5 },
      { key: 'aprMm', label: '어프로치 +Z (mm)', type: 'number', value: 50, min: 10, max: 200, step: 5 },
      { key: 'ufName', label: 'User Frame 이름', type: 'text', value: 'uf1' }
    ],
    build(p) {
      const total = Number(p.cols) * Number(p.rows) * Number(p.layers);
      const aprM = mmToM(p.aprMm);
      const uf = String(p.ufName || 'uf1').trim() || 'uf1';
      return {
        fileName: `16_Pallet_${uf}_${p.cols}x${p.rows}x${p.layers}.jspf`,
        repeat: true,
        localVars: [
          { name: 'p1000', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' },
          { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
          { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' }
        ],
        globalVars: [
          { name: 'wk_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: `단일 팔레트 카운터 (0 ~ ${total - 1}, 정전 유지)` }
        ],
        tasks: [
          { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } },
          {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: `${uf} 전곱 + wk_cnt 몫/나머지 (${p.cols}x${p.rows}x${p.layers} = ${total}개)`, expr: '',
              val: `-- [16] User Frame("${uf}") 전곱 + wk_cnt 단일 카운터 다단 팔레타이징 (${p.cols}x${p.rows}x${p.layers} = 총 ${total}개)
cols   = ${p.cols}
rows   = ${p.rows}
layers = ${p.layers}
total  = cols * rows * layers

pitch_x = ${p.pitchXmm} / 1000
pitch_y = ${p.pitchYmm} / 1000
layer_z = ${p.layerZmm} / 1000
apr_m   = ${aprM}

wk_cnt = get_value("wk_cnt")
if wk_cnt >= total then
    message("팔레트 " .. num2str(total, 0) .. "개 적재 완료! 카운터를 초기화합니다.")
    set_value("wk_cnt", 0)
    return
end

-- 1. 단일 카운터 wk_cnt -> (x, y, z) 몫/나머지 즉시 분해
x = math.floor(wk_cnt % cols)
y = math.floor((wk_cnt / cols) % rows)
z = math.floor(wk_cnt / (cols * rows))

x_offs = x * pitch_x
y_offs = y * pitch_y
z_offs = z * layer_z

-- 2. ★ User Frame("${uf}") 전곱: 오프셋이 앞, 기준점(p1000)이 뒤! (+Z = 위로 상승)
temp = pose_trans({x_offs, y_offs, z_offs, 0, 0, 0}, p1000)
apr  = pose_trans({x_offs, y_offs, apr_m + z_offs, 0, 0, 0}, p1000)

-- 3. 신품 픽업 (Tool 기준 후곱)
pick_apr = pose_trans(ST_pose, {0, 0, -apr_m, 0, 0, 0})
movej_pose2(pick_apr, 0.5, 0.5)
movel(ST_pose, 0.25, 0.25)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_apr, 0.5, 0.5)

-- 4. User Frame("${uf}") 기준 3단계 적재 (q_near 6축: {0,0,0,0,0,0})
movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "${uf}", true, "", false)
movel(temp, 0.2, 0.2, 0, {0,0,0,0,0,0}, "default", "${uf}", true, "", false)
set_standard_digital_out(1, false)
sleep(0.25)
movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "${uf}", true, "", false)

-- 5. 카운터 증가 (persistent 글로벌 변수라 정전 후에도 이어서 적재)
set_value("wk_cnt", wk_cnt + 1)
log("UF1_DONE", wk_cnt + 1)`
            }
          }
        ]
      };
    }
  }
];

export const RECIPE_FLOW_MAP = {
  r01_safe_pick_place: ['현재 위치 안전 상승', '어프로치 이동', '수직 하강 · 파지', '상단 이동 · 적재', '홈 복귀'],
  r02_pallet_state_machine: ['안전 상승 · 홈', 'home_s 대기', 'Pick/Place 상태 분기', '그리퍼 센서 대기', 'col/row 자동 증가'],
  r03_plc_block_relay: ['STEP 0 초기화', 'STEP 1 HOME', 'STEP 2 PICK', 'STEP 3 PLACE', '신호 릴레이 순환'],
  r04_3d_layer_rotate: ['층(layer) 루프', '홀수층 90° 회전 계산', '2×2 격자 픽업', '누적 높이(-Z) 적재', '홈 복귀'],
  r05_conveyor_timeout: ['컨베이어 DO ON', '타이머 시작', '포토센서 대기 / 타임아웃', '컨베이어 정지', '픽업 · 적재'],
  r06_plc_2way_handshake: ['Start DI 대기', 'Busy DO ON', '품종 분기 실행', 'Done DO ON', 'Ack DI 확인 후 복귀'],
  r07_profinet_register: ['WORD IN 품종 읽기', 'IF 품종1 → Sub A', 'ELIF 품종2 → Sub B', 'WORD OUT 완료코드', '수량 누적 저장'],
  r08_obstacle_blend_singularity: ['특이점 제어 ON', '픽업 완료', '경유점 P_MID 블렌드 우회', '수직 적재', '홈 복귀'],
  r09_vision_socket_tcp: ['TCP 소켓 연결', 'TRIG 전송 · 문자열 수신', 'str_split · 단위 변환', '오차 범위 클램프', '보정 픽업'],
  r10_force_control_assembly: ['시작점 이동', 'fc_config 축·힘 설정', 'fc_start 접촉 대기', 'fc_stop 즉시 해제', '안전 후퇴'],
  r11_modbus_rs485_gripper: ['사용자 함수 정의', 'Modbus 목표폭 쓰기', '상태 피드백 폴링', '파지 확인 / 알람', 'RS-485 패킷 확장'],
  r12_arc_spiral_safety: ['충돌 레벨·속도 설정', '시작점 진입', '노즐 ON · movec 원호 도포', '노즐 OFF · 상승', '충돌 상태 검증'],
  r13_mt_basic_1to1: ['투입 감지(DI3) · 픽업(DI1)', 'Door Open(DI5) · Unchuck(DI8)', '가공기 투입 · Chuck(DI7)', '후퇴 · Door Close(DI6) 가공', '배출 미감지(DI9) · 배출'],
  r14_mt_dual_op10_op20: ['STEP10 투입→OP10(DI5~8)', 'OP10 완료→OP20(DI9~12) 이송', 'STEP30 OP20 취출', '배출 미감지(DI4) 확인', '배출 완료 · STEP10 순환'],
  r15_mt_double_gripper: ['1번 그리퍼 신품 선픽업(DI1)', 'Door Open(DI5) 대기', '2번 완제품 취출(DI11)', '180° 회전 · 1번 신품 투입', '가공 재개 + 2번 배출(DI9)'],
  r16_pallet_uf1_modulo: ['wk_cnt 단일 카운터 읽기', '몫/나머지 (x,y,z) 분해', 'uf1 전곱(+Z) 좌표 계산', '신품 픽업 → uf1 3단계 적재', 'persistent wk_cnt + 1']
};
