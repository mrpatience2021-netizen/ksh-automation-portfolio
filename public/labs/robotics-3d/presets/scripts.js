/**
 * BRILS Official 16 Major Industrial Process Recipes + 2 AMR Presets
 * Every recipe (#01 ~ #16) pairs authentic BR_Studio Lua syntax with its matching
 * modular 3D factory workcell layout (8 distinct industrial cell configurations).
 */

export const DEFAULT_HOME_JOINTS = [0, 18, 76, 0, 86, 0];

/**
 * Default Taught Pose Variables (Robot Z-Up mm & deg)
 * Gripper pointing straight down (-Z): rx = 180, ry = 0, rz = 180
 * Note: P_PALLET_0 is placed at (345, -240) so POSITIVE uf1 offsets (+X, +Y, +Z)
 * always land dead-center inside the 2x2 green pallet mat (X: 345..420, Y: -240..-165).
 */
export const DEFAULT_POSES = {
  P_HOME:        { x: 450, y: 0,    z: 299, rx: 180, ry: 0, rz: 180, desc: '안전 대기 위치 (Home)' },
  P_PICK:        { x: 380, y: 200,  z: 70,  rx: 180, ry: 0, rz: 180, desc: 'PICK 공급 스테이션 파지점' },
  P_PLACE:       { x: 380, y: -200, z: 70,  rx: 180, ry: 0, rz: 180, desc: 'PLACE 적재 스테이션' },
  P_PALLET_0:    { x: 345, y: -240, z: 70,  rx: 180, ry: 0, rz: 180, desc: '2x2 팔레트 uf1 원점 (0,0)' },
  P_CONV:        { x: 170, y: 400,  z: 108, rx: 180, ry: 0, rz: 180, desc: '컨베이어 포토센서(DI_4) 파지점' },
  P_MID:         { x: 380, y: 0,    z: 340, rx: 180, ry: 0, rz: 180, desc: '중앙 장애물 상단 안전 경유점' },
  P_BIN_A:       { x: 420, y: -100, z: 82,  rx: 180, ry: 0, rz: 180, desc: 'PROFINET 분기 BIN A (SKU 1)' },
  P_BIN_B:       { x: 420, y: -230, z: 82,  rx: 180, ry: 0, rz: 180, desc: 'PROFINET 분기 BIN B (SKU 2)' },
  P_BIN_C:       { x: 280, y: -280, z: 82,  rx: 180, ry: 0, rz: 180, desc: 'PROFINET 분기 BIN C (SKU 3)' },
  P_VISION_BASE: { x: 380, y: 200,  z: 70,  rx: 180, ry: 0, rz: 180, desc: '2D 비전 스테이지 기준 좌표' },
  P_SEAL_CENTER: { x: 380, y: 0,    z: 88,  rx: 180, ry: 0, rz: 180, desc: '정밀 실링/조립 지그 중심점' },
  P_FORCE_TOP:   { x: 380, y: 0,    z: 132, rx: 180, ry: 0, rz: 180, desc: '힘 제어(F/T) 탐색 시작 상공' },
  P_IN_RAW:      { x: 180, y: 310,  z: 70,  rx: 180, ry: 0, rz: 180, desc: '머신텐딩 소재 투입 버퍼 (RAW)' },
  P_OUT_FIN:     { x: 180, y: -310, z: 70,  rx: 180, ry: 0, rz: 180, desc: '머신텐딩 완제품 배출 버퍼 (FIN)' },
  P_CNC1_APR:    { x: 245, y: 160,  z: 155, rx: 180, ry: 0, rz: 180, desc: 'CNC OP10 도어 전면 진입점' },
  P_CNC1:        { x: 390, y: 160,  z: 118, rx: 180, ry: 0, rz: 180, desc: 'CNC OP10 내부 척(Chuck) 안착점' },
  P_CNC2_APR:    { x: 245, y: -160, z: 155, rx: 180, ry: 0, rz: 180, desc: 'CNC OP20 도어 전면 진입점' },
  P_CNC2:        { x: 390, y: -160, z: 118, rx: 180, ry: 0, rz: 180, desc: 'CNC OP20 내부 척(Chuck) 안착점' }
};

export const ARM_PRESETS = [
  // =========================================================================
  // #01 — 안전 상승(safe_up) & 표준 3단계 Pick & Place
  // =========================================================================
  {
    id: 'r01_safe_pick_place',
    title: '01. 안전 상승(safe_up) & 표준 3단계 Pick & Place',
    category: '기본 공정',
    summary: '시작 직후 현재 TCP에서 수직 안전 상승(Tool 후곱 -Z) → 어프로치 → 수직 하강 → 파지/적재하는 BRILS 최표준 공정.',
    workcellMode: 'standard',
    setupGuide: [
      '1. 워크셀 구성 [CELL 01]: 공급대(PICK), 적재대(PLACE), PLC 시그널 타워 램프가 배치된 가장 기본적인 협동로봇 셀입니다.',
      '2. Tool 좌표계 후곱: pose_trans(기준점, {0,0,-0.08,0,0,0})처럼 그리퍼가 아래(-Z)를 향할 때 위로 띄우려면 음수(-0.08m)를 입력합니다.',
      '3. 시작 직후 get_tcp_pose()로 현재 좌표를 읽어 수직으로 50mm 먼저 들어 올려(safe_up) 재기동 시 지그 충돌을 원천 차단합니다.'
    ],
    code: `-- [BRILS #01] 안전 상승(safe_up) & 표준 3단계 Pick & Place
local apr_m = 0.08  -- 어프로치 80mm = 0.08m

message("=== #01 표준 Pick & Place 시작 ===")
set_standard_digital_out(1, false) -- DO1: 그리퍼 개방

-- 1. 재기동 안전 상승 (Tool 후곱: -Z가 위!)
local cur = get_tcp_pose()
local safe_up = pose_trans(cur, {0, 0, -0.05, 0, 0, 0})
movel(safe_up, 0.25, 0.3)
movej_pose2(P_HOME, 0.5, 0.5)

-- 2. PICK / PLACE 어프로치 계산 (Tool 후곱 -apr_m)
local pick_apr  = pose_trans(P_PICK,  {0, 0, -apr_m, 0, 0, 0})
local place_apr = pose_trans(P_PLACE, {0, 0, -apr_m, 0, 0, 0})

-- 3. 픽업 3박자: 상공(movej_pose2) -> 하강(movel) -> 파지(DO1) -> 상승(movel)
movej_pose2(pick_apr, 0.55, 0.5)
movel(P_PICK, 0.25, 0.3)
set_standard_digital_out(1, true)
sleep(0.3)
movel(pick_apr, 0.35, 0.3)

-- 4. 적재 3박자: 상공 -> 하강 -> 개방 -> 상승 -> 홈
movej_pose2(place_apr, 0.55, 0.5)
movel(P_PLACE, 0.25, 0.3)
set_standard_digital_out(1, false)
sleep(0.3)
movel(place_apr, 0.35, 0.3)

movej_pose2(P_HOME, 0.55, 0.5)
message("=== #01 표준 Pick & Place 완료! ===")`
  },

  // =========================================================================
  // #02 — N×M 팔레타이징 (단일 스크립트 상태분기 + goto 라벨)
  // =========================================================================
  {
    id: 'r02_pallet_state_machine',
    title: '02. N×M 팔레타이징 (상태분기 + ::LABEL:: / goto)',
    category: '팔레타이징',
    summary: '::PICK_PHASE:: / ::PLACE_PHASE:: / ::FINISH:: 라벨과 goto 상태 전이로 2×2 팔레트 4칸을 정확히 적재합니다.',
    workcellMode: 'pallet',
    setupGuide: [
      '1. 워크셀 구성 [CELL 02]: 공급 피더(PICK) + 2×2 초록색 팔레트 매트 + uf1(0,0) 축 표시가 활성화됩니다.',
      '2. P_PALLET_0(345, -240) 기준으로 +X(0..75mm), +Y(0..75mm) 오프셋을 적용해 4개 슬롯 정중앙에 정확히 안착합니다.',
      '3. BR_Studio 현장 스크립트에서 자주 쓰이는 ::LABEL:: + goto 상태 머신 구조를 3D에서 직접 검증합니다.'
    ],
    code: `-- [BRILS #02] N×M 팔레타이징 (단일 스크립트 상태분기 + goto)
local cols, rows = 2, 2
local pitch = 0.075 -- 75mm
local apr   = 0.080 -- 80mm
local step  = 0

message("=== #02 상태분기(goto) 2x2 팔레타이징 시작 ===")
set_value("wk_cnt", 0)
movej_pose2(P_HOME, 0.6, 0.5)

::CHECK_NEXT::
local cnt = get_value("wk_cnt")
if cnt >= cols * rows then
  goto ALL_DONE
end

local c = cnt % cols
local r = cnt // cols
log("상태분기", "슬롯 #" .. (cnt + 1) .. " -> (col=" .. c .. ", row=" .. r .. ")")

::PICK_PHASE::
local p_pick_up = pose_trans({0, 0, apr, 0, 0, 0}, P_PICK)
movej_pose2(p_pick_up, 0.65, 0.5)
movel(P_PICK, 0.3, 0.3)
set_standard_digital_out(1, true)
sleep(0.22)
movel(p_pick_up, 0.45, 0.3)

::PLACE_PHASE::
local p_drop    = pose_trans({c * pitch, r * pitch, 0,   0, 0, 0}, P_PALLET_0)
local p_drop_up = pose_trans({c * pitch, r * pitch, apr, 0, 0, 0}, P_PALLET_0)
movej_pose2(p_drop_up, 0.65, 0.5)
movel(p_drop, 0.3, 0.3)
set_standard_digital_out(1, false)
sleep(0.22)
movel(p_drop_up, 0.45, 0.3)

set_value("wk_cnt", cnt + 1)
goto CHECK_NEXT

::ALL_DONE::
movej_pose2(P_HOME, 0.6, 0.5)
message("=== #02 상태분기 팔레타이징 4개 완료! ===")`
  },

  // =========================================================================
  // #03 — ⭐ 강사님 현업 블록 릴레이 구조 (PLC 스텝 제어)
  // =========================================================================
  {
    id: 'r03_plc_block_relay',
    title: '03. ⭐ 강사님 현업 블록 릴레이 구조 (PLC 스텝 제어)',
    category: '팔레타이징',
    summary: 'step_home → step_pick → step_place 서브함수 + 글로벌 플래그(home_s, step_next)로 PLC가 한 스텝씩 릴레이 제어하는 현업 구조.',
    workcellMode: 'pallet',
    setupGuide: [
      '1. 현업 BR_Studio 실무에서는 거대한 메인 파일 1개 대신 HOME / PICK / PLACE 블록을 함수(.jspf 서브프로그램)로 쪼개 관리합니다.',
      '2. 각 블록이 끝날 때 set_value("home_s", true) / set_value("step_next", true)로 완료 플래그를 남겨야 정전·비상정지 후 중간 복구가 가능합니다.',
      '3. 콘솔의 [GLOBAL] 로그에서 home_s, step_next, wk_cnt 변수가 스텝마다 갱신되는 흐름을 확인하세요.'
    ],
    code: `-- [BRILS #03] 강사님 현업 블록 릴레이 구조 (PLC 스텝 제어)
local pitch = 0.075
local apr   = 0.080

local function block_home()
  local safe = pose_trans(get_tcp_pose(), {0, 0, -0.05, 0, 0, 0})
  movel(safe, 0.3, 0.3)
  movej_pose2(P_HOME, 0.6, 0.5)
  set_value("home_s", true)
end

local function block_pick()
  local up = pose_trans({0, 0, apr, 0, 0, 0}, P_PICK)
  movej_pose2(up, 0.65, 0.5)
  movel(P_PICK, 0.3, 0.3)
  set_standard_digital_out(1, true)
  sleep(0.22)
  movel(up, 0.45, 0.3)
  set_value("step_next", true)
end

local function block_place(idx)
  local c = idx % 2
  local r = idx // 2
  local p_drop = pose_trans({c * pitch, r * pitch, 0, 0, 0, 0}, P_PALLET_0)
  local p_up   = pose_trans({c * pitch, r * pitch, apr, 0, 0, 0}, P_PALLET_0)
  movej_pose2(p_up, 0.65, 0.5)
  movel(p_drop, 0.3, 0.3)
  set_standard_digital_out(1, false)
  sleep(0.22)
  movel(p_up, 0.45, 0.3)
  set_value("wk_cnt", idx + 1)
  set_value("step_next", false)
end

message("=== #03 현업 블록 릴레이 시퀀스 시작 ===")
set_value("wk_cnt", 0)
set_value("home_s", false)
block_home()

for i = 0, 3 do
  log("PLC 스텝 릴레이", "Step " .. (i + 1) .. " / 4 실행")
  block_pick()
  if get_value("step_next") then
    block_place(i)
  end
end

block_home()
message("=== #03 블록 릴레이 4스텝 완료! ===")`
  },

  // =========================================================================
  // #04 — 다단(3D) 적재 + 홀수/짝수 층 90° 교차 회전
  // =========================================================================
  {
    id: 'r04_3d_layer_rotate',
    title: '04. 다단(3D) 적재 + 홀/짝 층 90° 교차 회전',
    category: '팔레타이징',
    summary: '2×2 × 2단(총 8개) 3D 적재! 1층은 0°, 2층은 Rz +90° 교차 회전(박스 상단 흰 띠 방향 변화 확인)으로 적재 하중을 분산합니다.',
    workcellMode: 'pallet',
    setupGuide: [
      '1. 워크셀 구성 [CELL 02]: 피더에 총 8개 블록이 장전되어 1층(4개) 위에 2층(4개)이 실제로 3D 누적 적재됩니다.',
      '2. 짝수 층(layer % 2 == 1)에 deg2rad(90) Rz 회전을 적용해 박스 상단 흰색 기준 띠가 1층과 90° 교차되는지 관찰하세요!',
      '3. z_offs = layer * 0.048 (블록 높이 48mm)로 층별 높이를 자동 계산합니다.'
    ],
    code: `-- [BRILS #04] 2x2x2 다단(3D) 적재 + 홀/짝 층 90° 교차 회전
local cols, rows, layers = 2, 2, 2
local pitch_xy = 0.075  -- 75mm
local box_h    = 0.048  -- 48mm (3D 블록 실측 높이)
local apr_z    = 0.085  -- 85mm

message("=== #04 다단 3D 교차 회전 팔레타이징 (2x2x2 = 8개) ===")
movej_pose2(P_HOME, 0.65, 0.5)

for layer = 0, layers - 1 do
  local rot_rz = 0
  if (layer % 2) == 1 then
    rot_rz = deg2rad(90) -- 2층은 90도 교차 적재!
  end
  log("층(Layer) 전환", "Layer " .. (layer + 1) .. " / 회전 Rz=" .. rad2deg(rot_rz) .. "°")

  for r = 0, rows - 1 do
    for c = 0, cols - 1 do
      -- 1. 픽업
      local p_pick_up = pose_trans({0, 0, apr_z, 0, 0, 0}, P_PICK)
      movej_pose2(p_pick_up, 0.75, 0.5)
      movel(P_PICK, 0.35, 0.3)
      set_standard_digital_out(1, true)
      sleep(0.18)
      movel(p_pick_up, 0.5, 0.3)

      -- 2. 3D 층 높이(z_offs) + 90도 교차 회전(rot_rz) 동시 계산
      local x_o = c * pitch_xy
      local y_o = r * pitch_xy
      local z_o = layer * box_h
      local p_drop    = pose_trans({x_o, y_o, z_o,         0, 0, rot_rz}, P_PALLET_0)
      local p_drop_up = pose_trans({x_o, y_o, z_o + apr_z, 0, 0, rot_rz}, P_PALLET_0)

      movej_pose2(p_drop_up, 0.75, 0.5)
      movel(p_drop, 0.35, 0.3)
      set_standard_digital_out(1, false)
      sleep(0.18)
      movel(p_drop_up, 0.5, 0.3)
    end
  end
end

movej_pose2(P_HOME, 0.65, 0.5)
message("=== #04 2단(8개) 90° 교차 적재 완료! 상단 흰 띠 방향을 확인하세요 ===")`
  },

  // =========================================================================
  // #05 — 컨베이어 포토센서 감지 + 타이머 타임아웃 알람
  // =========================================================================
  {
    id: 'r05_conveyor_timeout',
    title: '05. 컨베이어 포토센서 감지 + 타이머 타임아웃 알람',
    category: '컨베이어 · PLC',
    summary: '3D 컨베이어 구동(DO_3) → 포토센서(DI_4) 감지 시 정지 + timer_start/timer_end로 도착 시간 계측 및 타임아웃 보호.',
    workcellMode: 'conveyor',
    setupGuide: [
      '1. 워크셀 구성 [CELL 03]: 3D 컨베이어 벨트 + 적외선 포토센서(DI_4) + 배출 트레이(PLACE) 구조로 자동 전환됩니다.',
      '2. DO_3(컨베이어 RUN)을 켜면 2개 제품이 차례로 이송되며 포토센서 빔이 빨강 → 초록으로 바뀌는 순간 즉시 정지합니다.',
      '3. BRILS 공식 timer_start() / timer_end()로 센서 대기 경과 시간을 계측하고 8초 초과 시 알람(DO_2)을 띄웁니다.'
    ],
    code: `-- [BRILS #05] 컨베이어 포토센서 감지 + 타이머 타임아웃 알람
local timeout_sec = 8.0
local apr_m = 0.085

message("=== #05 컨베이어 포토센서 자동 투입 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.65, 0.5)

local conv_apr = pose_trans(P_CONV, {0, 0, -apr_m, 0, 0, 0})

for i = 1, 2 do
  log("컨베이어", i .. "차 제품 이송 시작 (DO_3 = ON)")
  set_do(3, true)
  timer_start()

  -- 포토센서(DI5 = 가상 PLC DI_4) 감지 대기
  local detected = wait_di(4, true, timeout_sec)
  local elapsed = timer_end()
  set_do(3, false)

  if not detected then
    message("[ALARM] " .. timeout_sec .. "초 타임아웃! 제품 공급 라인을 점검하세요.")
    set_do(2, true)
    abort()
  end

  log("센서 감지", i .. "차 제품 도착! (경과시간 " .. elapsed .. "초)")
  movej_pose2(conv_apr, 0.7, 0.5)
  movel(P_CONV, 0.3, 0.3)
  set_standard_digital_out(1, true)
  sleep(0.25)
  movel(conv_apr, 0.45, 0.3)

  local p_drop = pose_trans({(i - 1) * 0.075, 0, 0, 0, 0, 0}, P_PALLET_0)
  local p_up   = pose_trans(p_drop, {0, 0, -apr_m, 0, 0, 0})
  movej_pose2(p_up, 0.7, 0.5)
  movel(p_drop, 0.3, 0.3)
  set_standard_digital_out(1, false)
  sleep(0.25)
  movel(p_up, 0.45, 0.3)
end

movej_pose2(P_HOME, 0.65, 0.5)
message("=== #05 컨베이어 포토센서 2사이클 완료! ===")`
  },

  // =========================================================================
  // #06 — PLC ↔ 로봇 2-Way I/O 핸드셰이크 & 품종 분기
  // =========================================================================
  {
    id: 'r06_plc_2way_handshake',
    title: '06. PLC ↔ 로봇 2-Way I/O 핸드셰이크 & 품종 분기',
    category: '컨베이어 · PLC',
    summary: 'Start(DI_0) → Busy(DO_0) → Recipe A/B(DI_2) 분기 적재 → Done(DO_1) → Ack(DI_3) 2-Way 핸드셰이크.',
    workcellMode: 'standard',
    setupGuide: [
      '1. 왼쪽 [가상 PLC I/O] 탭에서 DI_2(품종 Recipe B)를 ON/OFF 하며 실행해 적재 위치 분기를 확인해 보세요.',
      '2. Auto-Ack 체크를 끄면 로봇이 DO_1(Done)을 켠 채 PLC Ack(DI_3)를 기다리는 현업 2-Way 핸드셰이크를 직접 체험할 수 있습니다.',
      '3. Start(DI_0)가 OFF여도 1.2초 후 데모 자동 시작을 지원하므로 바로 ▶ 실행을 눌러 전체 시퀀스를 볼 수 있습니다.'
    ],
    code: `-- [BRILS #06] PLC <-> 로봇 2-Way I/O 핸드셰이크 & 품종 분기
message("=== #06 PLC 2-Way 핸드셰이크 시작 ===")
set_do(0, false) -- Busy OFF
set_do(1, false) -- Done OFF
set_do(2, false) -- Alarm OFF

if not get_standard_digital_in(2) then
  message("[ALARM] 비상정지(DI_1) 차단됨!")
  abort()
end

-- Start(DI_0) 확인 (미입력 시 1.2초 후 자동 데모 진입)
if not get_di(0) then
  log("PLC 대기", "DI_0(Start) 대기 중... (1.2초 내 미입력 시 자동 데모 시작)")
  wait_di(0, true, 1.2)
end

set_do(0, true) -- DO_0 Busy ON
local is_type_b = get_di(2)
local drop_pose = P_PLACE
if is_type_b then
  log("품종 분기", "DI_2=ON -> 품종 B 라인 (Y +60mm 오프셋)")
  drop_pose = pose_trans({0, 0.06, 0, 0, 0, 0}, P_PLACE)
else
  log("품종 분기", "DI_2=OFF -> 기본 품종 A 라인")
end

local pick_up = pose_trans(P_PICK,    {0, 0, -0.08, 0, 0, 0})
local drop_up = pose_trans(drop_pose, {0, 0, -0.08, 0, 0, 0})

movej_pose2(pick_up, 0.65, 0.5)
movel(P_PICK, 0.3, 0.3)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_up, 0.45, 0.3)

movej_pose2(drop_up, 0.65, 0.5)
movel(drop_pose, 0.3, 0.3)
set_standard_digital_out(1, false)
sleep(0.25)
movel(drop_up, 0.45, 0.3)
movej_pose2(P_HOME, 0.65, 0.5)

-- 2-Way Handshake: Done ON -> Ack(DI_3) 대기 -> Done OFF
set_do(0, false)
set_do(1, true)
log("핸드셰이크", "DO_1(Done)=ON 송신 -> PLC DI_3(Ack) 대기...")

if wait_di(3, true, 4) then
  set_do(1, false)
  message("=== #06 PLC 2-Way 핸드셰이크 정상 완료! ===")
else
  set_do(2, true)
  message("[ALARM] PLC Ack(DI_3) 타임아웃!")
end`
  },

  // =========================================================================
  // #07 — PROFINET / EtherNet-IP 레지스터 다품종 분기
  // =========================================================================
  {
    id: 'r07_profinet_register',
    title: '07. PROFINET / EtherNet-IP 레지스터 다품종 3-Bin 분기',
    category: '통신 · 필드버스',
    summary: 'read_reg(100)으로 상위 PLC 레지스터 품종 코드(1·2·3)를 읽어 BIN A(파랑)·BIN B(초록)·BIN C(주황)으로 자동 분류합니다.',
    workcellMode: 'sorting',
    setupGuide: [
      '1. 워크셀 구성 [CELL 04]: 공급 피더에 3색(파랑·초록·주황) 워크피스가 장전되고 우측에 BIN A / BIN B / BIN C 3개 분기함이 배치됩니다.',
      '2. DI 접점 대신 PROFINET 워드 레지스터(read_reg / write_reg)로 다품종 번호(1~99)와 완료 카운터를 주고받는 실무 패턴입니다.',
      '3. 콘솔에서 [PROFINET READ] Reg[100] = 1, 2, 3과 [PROFINET WRITE] Reg[200] 완료 보고를 확인하세요.'
    ],
    code: `-- [BRILS #07] PROFINET / EtherNet-IP 레지스터 다품종 3-Bin 분기
local apr = 0.085
message("=== #07 PROFINET 다품종 3-Bin 자동 분류 시작 ===")
movej_pose2(P_HOME, 0.65, 0.5)

for cycle = 1, 3 do
  -- 상위 PLC가 레지스터 100번에 품종 번호(1=A, 2=B, 3=C)를 기록했다고 가정
  write_reg(100, cycle)
  local sku = read_reg(100)

  local target_bin = P_BIN_A
  local bin_name = "BIN A (SKU 1)"
  if sku == 2 then
    target_bin = P_BIN_B
    bin_name = "BIN B (SKU 2)"
  elseif sku == 3 then
    target_bin = P_BIN_C
    bin_name = "BIN C (SKU 3)"
  end
  log("PROFINET 분기", "Reg[100]=" .. sku .. " -> " .. bin_name)

  -- 픽업
  local pick_up = pose_trans({0, 0, apr, 0, 0, 0}, P_PICK)
  movej_pose2(pick_up, 0.7, 0.5)
  movel(P_PICK, 0.35, 0.3)
  set_standard_digital_out(1, true)
  sleep(0.2)
  movel(pick_up, 0.5, 0.3)

  -- 해당 SKU Bin으로 투하
  local bin_up = pose_trans({0, 0, apr, 0, 0, 0}, target_bin)
  movej_pose2(bin_up, 0.7, 0.5)
  movel(target_bin, 0.35, 0.3)
  set_standard_digital_out(1, false)
  sleep(0.2)
  movel(bin_up, 0.5, 0.3)

  -- 완료 카운터를 PROFINET 레지스터 200번에 보고
  write_reg(200, cycle)
end

movej_pose2(P_HOME, 0.65, 0.5)
message("=== #07 PROFINET 3-Bin 분류 완료! (Reg[200]=" .. read_reg(200) .. ") ===")`
  },

  // =========================================================================
  // #08 — 장애물 우회 + 블렌드(rad) 연속 궤적 & 특이점 보호
  // =========================================================================
  {
    id: 'r08_obstacle_blend_singularity',
    title: '08. 장애물 우회 + 블렌드(rad) 연속 궤적 & 특이점 보호',
    category: '모션 · 안전',
    summary: '중앙 높이 220mm 장애물 기둥이 있는 셀에서 enable_singularity_control + set_blend_ahead + 상단 경유점(P_MID)으로 안전 우회.',
    workcellMode: 'obstacle',
    setupGuide: [
      '1. 워크셀 구성 [CELL 05]: PICK과 PLACE 정중앙에 붉은 장애물 기둥(H=220mm)과 상단 P_MID(Z=340mm) 통과 링이 배치됩니다.',
      '2. enable_singularity_control(true)로 손목 특이점 보호를 켜고, set_blend_ahead(0.03)으로 30mm 블렌드 연속 궤적을 선언합니다.',
      '3. MoveJ(Cyan)로 기둥 위 하늘색 링(P_MID)을 부드럽게 넘어가며 충돌을 회피하는 3D 궤적을 확인하세요.'
    ],
    code: `-- [BRILS #08] 장애물 우회 + 블렌드(rad) 연속 궤적 & 특이점 보호
message("=== #08 중앙 장애물 우회 & 특이점 보호 시작 ===")
enable_singularity_control(true)
set_blend_ahead(0.03) -- 30mm 연속 블렌드 반경

set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.65, 0.5)

local pick_up  = pose_trans(P_PICK,  {0, 0, -0.09, 0, 0, 0})
local place_up = pose_trans(P_PLACE, {0, 0, -0.09, 0, 0, 0})

-- 1. 픽업
movej_pose2(pick_up, 0.65, 0.5)
movel(P_PICK, 0.3, 0.3)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_up, 0.45, 0.3)

-- 2. ★ 중앙 장애물 기둥(H=220mm) 상공 P_MID(Z=340mm) 우회 통과
log("경로 우회", "중앙 장애물 기둥 회피 -> 상단 경유점 P_MID 통과!")
movej_pose2(P_MID, 0.7, 0.5)
movej_pose2(place_up, 0.65, 0.5)

-- 3. 적재 & 복귀
movel(P_PLACE, 0.3, 0.3)
set_standard_digital_out(1, false)
sleep(0.25)
movel(place_up, 0.45, 0.3)
movej_pose2(P_MID, 0.7, 0.5)
movej_pose2(P_HOME, 0.65, 0.5)

set_blend_ahead(0)
message("=== #08 장애물 안전 우회 완료! ===")`
  },

  // =========================================================================
  // #09 — 비전 카메라 TCP 소켓 통신 & 보정 좌표 파싱
  // =========================================================================
  {
    id: 'r09_vision_socket_tcp',
    title: '09. 비전 카메라 TCP 소켓 통신 & 보정 좌표 파싱',
    category: '비전 · 센서',
    summary: '오버헤드 2D 비전 카메라에 TCP "TRIG" 송신 → 초록 스캔 플래시 → "OK,12.0,14.0,15.0" 파싱 후 틀어진 워크피스를 보정 파지!',
    workcellMode: 'vision',
    setupGuide: [
      '1. 워크셀 구성 [CELL 06]: PICK 스테이지 위에 오버헤드 2D 비전 카메라 갠트리가 설치되고, 워크피스가 (dX=+12mm, dY=+14mm, Rz=+15°) 틀어져 놓입니다.',
      '2. socket_write("cam", "TRIG") 호출 시 3D 카메라에서 초록색 스캔 레이저가 번쩍이며 보정 좌표 문자열을 수신합니다.',
      '3. str_split + str2num + deg2rad로 보정 포즈를 계산해 틀어진 부품을 정확히 잡은 뒤, PLACE 지그에 0° 정방향 정렬합니다!'
    ],
    code: `-- [BRILS #09] 비전 카메라 TCP 소켓 통신 & 보정 좌표 파싱
message("=== #09 2D 비전 카메라 TCP 보정 피킹 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.65, 0.5)

-- 1. 비전 카메라 TCP 소켓 연결 & 촬영 트리거 송신
socket_open("192.168.1.50", 5000, "cam")
socket_write("cam", "TRIG\n")
local raw = socket_read_string("cam")
socket_close("cam")

-- 2. 응답 문자열("OK,12.0,14.0,15.0") 파싱
local tok = str_split(raw, ",")
if list_len(tok) < 4 or tok[1] ~= "OK" then
  message("[ALARM] 비전 인식 실패: " .. tostring(raw))
  abort()
end

local dx_m   = str2num(tok[2]) / 1000
local dy_m   = str2num(tok[3]) / 1000
local drz    = deg2rad(str2num(tok[4]))
log("비전 보정값", "dX=" .. tok[2] .. "mm, dY=" .. tok[3] .. "mm, dRz=" .. tok[4] .. "°")

-- 3. 보정 좌표로 틀어진 부품 정확 파지
local p_vis_pick = pose_trans({dx_m, dy_m, 0,    0, 0, drz}, P_VISION_BASE)
local p_vis_up   = pose_trans({dx_m, dy_m, 0.09, 0, 0, drz}, P_VISION_BASE)

movej_pose2(p_vis_up, 0.65, 0.5)
movel(p_vis_pick, 0.25, 0.3)
set_standard_digital_out(1, true)
sleep(0.3)
movel(p_vis_up, 0.4, 0.3)

-- 4. PLACE 지그에 0도 정방향 정렬 안착
local p_place_up = pose_trans(P_PLACE, {0, 0, -0.09, 0, 0, 0})
movej_pose2(p_place_up, 0.65, 0.5)
movel(P_PLACE, 0.25, 0.3)
set_standard_digital_out(1, false)
sleep(0.25)
movel(p_place_up, 0.45, 0.3)

movej_pose2(P_HOME, 0.65, 0.5)
message("=== #09 비전 보정 피킹 & 정방향 정렬 완료! ===")`
  },

  // =========================================================================
  // #10 — 힘 제어(Force Control) 접촉 감지 & 정압 누름 조립
  // =========================================================================
  {
    id: 'r10_force_control_assembly',
    title: '10. 힘 제어(Force Control) 접촉 감지 & 정압 누름 조립',
    category: '비전 · 센서',
    summary: '압입 핀 파지 → 정밀 하우징 상공 이동 → fc_start()로 6축 F/T 센서 링 점등 → 15N 반력 접촉 감지 후 정압 압입 조립!',
    workcellMode: 'sealing',
    setupGuide: [
      '1. 워크셀 구성 [CELL 07]: 중앙 정밀 정반 위에 알루미늄 원형 하우징(압입 홀)과 피더에 원통형 압입 핀이 배치됩니다.',
      '2. fc_start()가 실행되면 로봇 손목 플랜지의 주황색 F/T 센서 링이 점멸하며 힘 제어 모드로 전환됩니다.',
      '3. fc_wait_ft(3, 15.0, 5)가 하강 중 15N 반력 접촉을 감지하면 0.6초 정압 유지 후 fc_stop()으로 안전 복귀합니다.'
    ],
    code: `-- [BRILS #10] 힘 제어(Force Control) 접촉 감지 & 정압 누름 조립
message("=== #10 6축 F/T 힘 제어 압입 조립 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.6, 0.5)

-- 1. 피더에서 압입용 원통 핀 파지
local pick_up = pose_trans(P_PICK, {0, 0, -0.09, 0, 0, 0})
movej_pose2(pick_up, 0.65, 0.5)
movel(P_PICK, 0.25, 0.3)
set_standard_digital_out(1, true)
sleep(0.25)
movel(pick_up, 0.4, 0.3)

-- 2. 정밀 하우징 압입 홀 상공(P_FORCE_TOP) 이동
movej_pose2(P_FORCE_TOP, 0.55, 0.5)

-- 3. 힘 제어 설정 & 활성화 (Z축 목표 반력 15.0N)
fc_config(0, {0, 0, 1, 0, 0, 0}, {0, 0, 15.0, 0, 0, 0})
fc_start()

-- 4. Z축 접촉 탐색 하강 & 반력 확인
local hit = fc_wait_ft(3, 15.0, 5.0)
if hit then
  local ft = fc_get_ft()
  log("정압 조립", "측정 반력 Fz=" .. ft[3] .. "N -> 0.6초 정압 유지!")
  sleep(0.6)
  set_standard_digital_out(1, false) -- 핀 안착 완료 후 그리퍼 개방
  sleep(0.25)
end

-- 5. 힘 제어 종료 & 안전 후퇴
fc_stop()
tcp_move({0, 0, -0.07, 0, 0, 0}, 0.25, 0.3)
movej_pose2(P_HOME, 0.6, 0.5)
message("=== #10 힘 제어 압입 조립 완료! ===")`
  },

  // =========================================================================
  // #11 — Modbus TCP / 손목 RS-485 전동 그리퍼 제어
  // =========================================================================
  {
    id: 'r11_modbus_rs485_gripper',
    title: '11. Modbus TCP / 손목 RS-485 전동 그리퍼 제어',
    category: '통신 · 필드버스',
    summary: '공압 DO 대신 modbus_write & tool_write_raw_data_485 HEX 프레임으로 전동 그리퍼 개도(폭·파지력)를 정밀 제어합니다.',
    workcellMode: 'sealing',
    setupGuide: [
      '1. 워크셀 구성 [CELL 07]: 정밀 조립 지그에서 전동 그리퍼(Modbus TCP 레지스터 + 손목 RS-485 HEX 패킷)로 핀을 이송합니다.',
      '2. int16_to_byte_list(width)로 16비트 목표 개도를 2바이트 빅엔디안으로 분해해 [01 06 01 02 ...] HEX 패킷을 송신합니다.',
      '3. 콘솔의 [MODBUS TX] 및 [RS-485 HEX TX] 로그와 3D 그리퍼 핑거 개폐 동작을 함께 확인하세요.'
    ],
    code: `-- [BRILS #11] Modbus TCP / 손목 RS-485 전동 그리퍼 제어
local function grip_move(width_mm_x10, force_pct)
  local b = int16_to_byte_list(width_mm_x10)
  -- 손목 RS-485 원시 HEX 프레임 전송 (예: 슬레이브 0x01, Function 0x06)
  tool_write_raw_data_485({1, 6, 1, 2, b[1], b[2], force_pct, 0})
  modbus_write(1, 258, width_mm_x10)
  sleep(0.3)
end

message("=== #11 Modbus / RS-485 전동 그리퍼 시퀀스 시작 ===")
modbus_write(1, 256, 1) -- 그리퍼 서보 활성화(Init)
local st = modbus_read(1, 512)
log("그리퍼 상태", "Servo Ready = " .. st)

movej_pose2(P_HOME, 0.6, 0.5)
grip_move(800, 50) -- 80.0mm 완전 개방

-- 1. 피더에서 정밀 핀 소프트 파지 (폭 22.0mm, 파지력 40%)
local pick_up = pose_trans(P_PICK, {0, 0, -0.09, 0, 0, 0})
movej_pose2(pick_up, 0.65, 0.5)
movel(P_PICK, 0.3, 0.3)
grip_move(220, 40)
movel(pick_up, 0.45, 0.3)

-- 2. 정밀 하우징 중심으로 이송 & 개방
local jig_up = pose_trans(P_SEAL_CENTER, {0, 0, -0.09, 0, 0, 0})
movej_pose2(jig_up, 0.65, 0.5)
movel(P_SEAL_CENTER, 0.25, 0.3)
grip_move(800, 50)
movel(jig_up, 0.45, 0.3)

movej_pose2(P_HOME, 0.6, 0.5)
message("=== #11 RS-485 / Modbus 전동 그리퍼 제어 완료! ===")`
  },

  // =========================================================================
  // #12 — 원호(movec) · 나선(move_spiral) 실링 & 충돌·페이로드 안전 래퍼
  // =========================================================================
  {
    id: 'r12_arc_spiral_safety',
    title: '12. 원호(movec)·나선(move_spiral) 실링 & 안전 래퍼',
    category: '모션 · 안전',
    summary: '3점 원호(movec · 주황 궤적)로 하우징 외곽 360° 실링 후, 나선(move_spiral · 보라 궤적)으로 중심부 정밀 디스펜싱을 수행합니다.',
    workcellMode: 'sealing',
    setupGuide: [
      '1. 워크셀 구성 [CELL 07]: 중앙 원형 하우징 상단의 황금색 실링 홈(반경 55mm)을 따라 로봇 TCP가 정확히 360° 원호 도포를 그립니다.',
      '2. movec(경유점, 목표점) 2회로 완전한 원(주황 궤적)을 완성하고, 이어서 move_spiral(중심점, 42mm, 2.5회전)로 나선 도포(보라 궤적)를 실행합니다.',
      '3. set_load_data(1.8) + collision_detect(true, 3) + set_global_speed(85) 현업 안전 래퍼 구문을 함께 학습합니다.'
    ],
    code: `-- [BRILS #12] 원호(movec) · 나선(move_spiral) 실링 & 안전 래퍼
message("=== #12 원호(movec) + 나선(move_spiral) 정밀 실링 시작 ===")

-- 1. 안전 래퍼: 페이로드·충돌감지·글로벌 속도 선언
set_load_data(1.8, {0, 0, 0.06})
collision_detect(true, 3)
set_global_speed(85)

local r = 0.055 -- 실링 홈 반경 55mm
local p0 = pose_trans({ r,  0, 0, 0, 0, 0}, P_SEAL_CENTER) -- 3시 방향
local p1 = pose_trans({ 0,  r, 0, 0, 0, 0}, P_SEAL_CENTER) -- 12시 방향
local p2 = pose_trans({-r,  0, 0, 0, 0, 0}, P_SEAL_CENTER) -- 9시 방향
local p3 = pose_trans({ 0, -r, 0, 0, 0, 0}, P_SEAL_CENTER) -- 6시 방향

local p0_up = pose_trans(p0, {0, 0, -0.07, 0, 0, 0})

-- 2. 원호(movec) 360도 실링 (주황색 MoveC 궤적!)
movej_pose2(p0_up, 0.6, 0.5)
movel(p0, 0.25, 0.3)
log("실링 밸브", "디스펜서 ON -> 360° 원호(movec) 도포 시작!")
movec(p1, p2, 0.25, 0.3) -- 상반원 180도
movec(p3, p0, 0.25, 0.3) -- 하반원 180도

-- 3. 중심부 이동 후 나선(move_spiral) 도포 (보라색 Spiral 궤적!)
local c_up = pose_trans(P_SEAL_CENTER, {0, 0, -0.07, 0, 0, 0})
movel(p0_up, 0.4, 0.3)
movel(c_up, 0.4, 0.3)
movel(P_SEAL_CENTER, 0.25, 0.3)
log("나선 도포", "move_spiral(반경 42mm, 2.5회전) 시작!")
move_spiral(P_SEAL_CENTER, 42, 2.5, 0.3)

if not get_collision_state() then
  log("안전 점검", "충돌 이상 없음(Collision=FALSE)")
end

movel(c_up, 0.4, 0.3)
set_global_speed(100)
movej_pose2(P_HOME, 0.6, 0.5)
message("=== #12 원호 & 나선 실링 완료! (주황=MoveC, 보라=Spiral 궤적) ===")`
  },

  // =========================================================================
  // #13 — 머신텐딩 기본 1:1 (단일 가공기 OP10 + 투입/배출 버퍼)
  // =========================================================================
  {
    id: 'r13_mt_basic_1to1',
    title: '13. 머신텐딩 기본 1:1 (단일 CNC OP10 + 자동 도어)',
    category: '머신텐딩 (CNC)',
    summary: 'IN 버퍼 신품 파지 → CNC OP10 자동 도어 열림 → 척 투입·클램프 → 도어 닫힘 & 가공(주황→초록 램프) → 완제품 취출!',
    workcellMode: 'tending_single',
    setupGuide: [
      '1. 워크셀 구성 [CELL 08A]: CNC OP10 가공기 부스(슬라이딩 도어·내부 척·지붕 상태등) + 좌측 IN BUFFER(RAW) + 우측 OUT BUFFER(FIN)로 자동 변환됩니다!',
      '2. DO2(도어 열기) / DO3(도어 닫기) / DO4(가공 시작) / DO5(척 클램프) 신호에 맞춰 3D CNC 도어가 실제로 여닫히고 상태등이 주황(가공중) → 초록(완료)으로 바뀝니다.',
      '3. CNC 내부 진입 시 반드시 전면 안전점(P_CNC1_APR)을 경유해 도어 프레임 충돌을 막는 현업 머신텐딩 철칙을 확인하세요.'
    ],
    code: `-- [BRILS #13] 머신텐딩 기본 1:1 (CNC OP10 + 자동 도어 인터락)
local apr = 0.085
message("=== #13 CNC OP10 1:1 머신텐딩 사이클 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.65, 0.5)

-- 1. IN BUFFER에서 원소재(RAW) 파지
local in_up = pose_trans({0, 0, apr, 0, 0, 0}, P_IN_RAW)
movej_pose2(in_up, 0.7, 0.5)
movel(P_IN_RAW, 0.3, 0.3)
set_standard_digital_out(1, true)
sleep(0.25)
movel(in_up, 0.45, 0.3)

-- 2. CNC OP10 도어 개방(DO2) 확인 후 내부 척에 투입
set_standard_digital_out(2, true)  -- OP10 도어 열기
set_standard_digital_out(5, false) -- 척 언클램프
sleep(0.35)

movej_pose2(P_CNC1_APR, 0.65, 0.5)
movel(P_CNC1, 0.25, 0.3)
set_standard_digital_out(5, true)  -- 척 클램프!
sleep(0.2)
set_standard_digital_out(1, false) -- 로봇 그리퍼 개방
sleep(0.2)
movel(P_CNC1_APR, 0.4, 0.3)
movej_pose2(P_HOME, 0.65, 0.5)

-- 3. 도어 닫기(DO3) & 가공 시작(DO4) -> 가공 완료(DI7) 대기
set_standard_digital_out(3, true) -- 도어 닫기
sleep(0.4)
set_standard_digital_out(4, true) -- CNC 가공 사이클 시작!

while not get_standard_digital_in(7) do
  sleep(0.15)
end

-- 4. 가공 완료! 도어 열기 -> 완제품 취출 -> OUT BUFFER 배출
set_standard_digital_out(2, true) -- 도어 열기
sleep(0.35)
movej_pose2(P_CNC1_APR, 0.65, 0.5)
movel(P_CNC1, 0.25, 0.3)
set_standard_digital_out(1, true)  -- 완제품 파지
sleep(0.2)
set_standard_digital_out(5, false) -- 척 언클램프
sleep(0.2)
movel(P_CNC1_APR, 0.4, 0.3)

local out_up = pose_trans({0, 0, apr, 0, 0, 0}, P_OUT_FIN)
movej_pose2(out_up, 0.7, 0.5)
movel(P_OUT_FIN, 0.3, 0.3)
set_standard_digital_out(1, false)
sleep(0.25)
movel(out_up, 0.45, 0.3)

movej_pose2(P_HOME, 0.65, 0.5)
message("=== #13 CNC 1:1 머신텐딩 사이클 완료! ===")`
  },

  // =========================================================================
  // #14 — 듀얼 가공기 머신텐딩 (OP10 · OP20 순차 이송 공정)
  // =========================================================================
  {
    id: 'r14_mt_dual_op10_op20',
    title: '14. 듀얼 가공기 머신텐딩 (CNC OP10 → OP20 순차 이송)',
    category: '머신텐딩 (CNC)',
    summary: '로봇 1대가 가공기 2대(OP10 황삭 → OP20 정삭)를 연동 제어하며 원소재 투입 → 중간 이송 → 완제품 배출까지 완주합니다.',
    workcellMode: 'tending_dual',
    setupGuide: [
      '1. 워크셀 구성 [CELL 08B]: CNC OP10(좌상) + CNC OP20(우하) 듀얼 가공기 2대와 IN/OUT 버퍼가 동시에 배치됩니다!',
      '2. 1차 황삭(OP10: DO2~DO5)이 끝나면 로봇이 즉시 부품을 꺼내 2차 정삭(OP20: DO6~DO9)으로 릴레이 투입합니다.',
      '3. 두 가공기의 슬라이딩 도어와 지붕 상태등이 순차적으로 연동되는 현업 무인 자동화 셀의 정수를 확인하세요.'
    ],
    code: `-- [BRILS #14] 듀얼 가공기 머신텐딩 (OP10 1차 -> OP20 2차 순차 이송)
local apr = 0.085
message("=== #14 듀얼 CNC (OP10 -> OP20) 머신텐딩 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.7, 0.5)

-- [STEP 1] IN BUFFER -> OP10(1차 황삭) 투입
local in_up = pose_trans({0, 0, apr, 0, 0, 0}, P_IN_RAW)
movej_pose2(in_up, 0.75, 0.5)
movel(P_IN_RAW, 0.35, 0.3)
set_standard_digital_out(1, true)
sleep(0.2)
movel(in_up, 0.5, 0.3)

set_standard_digital_out(2, true)  -- OP10 도어 열기
movej_pose2(P_CNC1_APR, 0.7, 0.5)
movel(P_CNC1, 0.3, 0.3)
set_standard_digital_out(5, true)  -- OP10 척 클램프
set_standard_digital_out(1, false)
movel(P_CNC1_APR, 0.45, 0.3)
movej_pose2(P_HOME, 0.7, 0.5)

set_standard_digital_out(3, true)  -- OP10 도어 닫기
sleep(0.35)
set_standard_digital_out(4, true)  -- OP10 1차 가공 시작!
while not get_standard_digital_in(7) do sleep(0.15) end

-- [STEP 2] OP10 취출 -> OP20(2차 정삭) 이송
set_standard_digital_out(2, true)  -- OP10 도어 열기
set_standard_digital_out(6, true)  -- OP20 도어 열기
sleep(0.3)

movej_pose2(P_CNC1_APR, 0.7, 0.5)
movel(P_CNC1, 0.3, 0.3)
set_standard_digital_out(1, true)
set_standard_digital_out(5, false) -- OP10 언클램프
movel(P_CNC1_APR, 0.45, 0.3)

movej_pose2(P_CNC2_APR, 0.7, 0.5)
movel(P_CNC2, 0.3, 0.3)
set_standard_digital_out(9, true)  -- OP20 척 클램프
set_standard_digital_out(1, false)
movel(P_CNC2_APR, 0.45, 0.3)
movej_pose2(P_HOME, 0.7, 0.5)

set_standard_digital_out(7, true)  -- OP20 도어 닫기
sleep(0.35)
set_standard_digital_out(8, true)  -- OP20 2차 가공 시작!
while not get_standard_digital_in(11) do sleep(0.15) end

-- [STEP 3] OP20 완제품 취출 -> OUT BUFFER 배출
set_standard_digital_out(6, true)  -- OP20 도어 열기
sleep(0.3)
movej_pose2(P_CNC2_APR, 0.7, 0.5)
movel(P_CNC2, 0.3, 0.3)
set_standard_digital_out(1, true)
set_standard_digital_out(9, false)
movel(P_CNC2_APR, 0.45, 0.3)

local out_up = pose_trans({0, 0, apr, 0, 0, 0}, P_OUT_FIN)
movej_pose2(out_up, 0.75, 0.5)
movel(P_OUT_FIN, 0.35, 0.3)
set_standard_digital_out(1, false)
movel(out_up, 0.5, 0.3)

movej_pose2(P_HOME, 0.7, 0.5)
message("=== #14 듀얼 CNC OP10 -> OP20 전 공정 완료! ===")`
  },

  // =========================================================================
  // #15 — 더블 그리퍼 머신텐딩 (1번 신품 · 2번 완제품 교대 교체)
  // =========================================================================
  {
    id: 'r15_mt_double_gripper',
    title: '15. 더블 그리퍼 머신텐딩 (신품·완제품 고속 교대 교체)',
    category: '머신텐딩 (CNC)',
    summary: '손목에 트윈 더블 그리퍼 장착! CNC 내부 1회 진입만으로 완제품(초록) 취출 + 180° 손목 회전 + 신품(파랑) 즉시 투입을 완수합니다.',
    workcellMode: 'tending_double',
    setupGuide: [
      '1. 워크셀 구성 [CELL 08C]: 로봇 손목에 보조 그린 그리퍼(#2)가 장착되고, IN BUFFER에는 파란 신품이, CNC OP10 내부에는 초록 완제품이 대기합니다.',
      '2. 싱글 그리퍼 대비 CNC 대기(유휴) 시간을 절반으로 줄이는 고속 사이클 타임 최적화 패턴입니다.',
      '3. 로봇이 OP10 내부에서 완제품을 꺼내고 손목을 회전시켜 신품을 바로 끼워 넣은 뒤 도어를 닫고 가공을 재개하는 장면을 보세요!'
    ],
    code: `-- [BRILS #15] 더블 그리퍼 머신텐딩 (신품·완제품 고속 교대 교체)
local apr = 0.085
message("=== #15 더블 그리퍼 고속 교대 머신텐딩 시작 ===")
set_standard_digital_out(1, false)
movej_pose2(P_HOME, 0.7, 0.5)

-- 1. 신품(파랑)을 미리 챙기기 전: OP10 내부 완제품(초록) 먼저 고속 취출
set_standard_digital_out(2, true)  -- OP10 도어 열기
sleep(0.3)
log("더블 그리퍼 #2", "CNC OP10 완제품(초록) 고속 언로딩")
movej_pose2(P_CNC1_APR, 0.7, 0.5)
movel(P_CNC1, 0.3, 0.3)
set_standard_digital_out(10, true) -- 그리퍼 #2 클램프
set_standard_digital_out(5, false) -- 척 언클램프
movel(P_CNC1_APR, 0.45, 0.3)

-- 완제품을 OUT BUFFER에 신속 배출
local out_up = pose_trans({0, 0, apr, 0, 0, 0}, P_OUT_FIN)
movej_pose2(out_up, 0.75, 0.5)
movel(P_OUT_FIN, 0.35, 0.3)
set_standard_digital_out(10, false)
movel(out_up, 0.5, 0.3)

-- 2. 손목 180° 교대 회전 -> 그리퍼 #1로 신품(파랑) 파지 후 OP10 즉시 로딩
log("더블 그리퍼 #1", "손목 교대 회전(Rz +180°) -> 신품(파랑) 고속 로딩!")
local in_up = pose_trans({0, 0, apr, 0, 0, 0}, P_IN_RAW)
movej_pose2(in_up, 0.75, 0.5)
movel(P_IN_RAW, 0.35, 0.3)
set_standard_digital_out(1, true)
movel(in_up, 0.5, 0.3)

local p_cnc_rot = pose_trans({0, 0, 0, 0, 0, deg2rad(180)}, P_CNC1)
movej_pose2(P_CNC1_APR, 0.7, 0.5)
movel(p_cnc_rot, 0.3, 0.3)
set_standard_digital_out(5, true)  -- 척 클램프
set_standard_digital_out(1, false) -- 그리퍼 #1 개방
movel(P_CNC1_APR, 0.45, 0.3)
movej_pose2(P_HOME, 0.7, 0.5)

-- 3. 도어 닫고 다음 가공 즉시 시작!
set_standard_digital_out(3, true)
sleep(0.35)
set_standard_digital_out(4, true)
while not get_standard_digital_in(7) do sleep(0.15) end
set_standard_digital_out(2, true)
message("=== #15 더블 그리퍼 고속 교대 사이클 완료! ===")`
  },

  // =========================================================================
  // #16 — User Frame(uf1) 기반 N×M 다단 팔레타이징 (wk_cnt 몫/나머지 & 전곱)
  // =========================================================================
  {
    id: 'r16_pallet_uf1_modulo',
    title: '16. ★ User Frame(uf1) N×M 다단 팔레타이징 (wk_cnt 몫/나머지)',
    category: '팔레타이징',
    summary: 'BRILS 실전 최강 공식! wk_cnt 숫자 1개로 col·row·layer(몫/나머지)를 계산하고 uf1 전곱(+X,+Y,+Z)으로 팔레트 정중앙에 2×2×2 적재.',
    workcellMode: 'pallet',
    setupGuide: [
      '1. 워크셀 구성 [CELL 02]: 초록 팔레트 코너의 uf1(0,0) 좌표축을 확인하세요! +X(빨강)·+Y(초록)·+Z(파랑) 전곱(+부호)이 그대로 일치합니다.',
      '2. 핵심 수학: per_layer = cols * rows → layer = cnt // per_layer, rem = cnt % per_layer, r = rem // cols, c = rem % cols.',
      '3. 이중/삼중 for 없이 글로벌 변수 wk_cnt 1개만 저장하므로 설비가 중간에 멈춰도 다음 칸부터 완벽히 이어서 적재할 수 있습니다.'
    ],
    code: `-- [BRILS #16] User Frame(uf1) 전곱(+Z) + wk_cnt 몫/나머지 2x2x2 다단 팔레타이징
local cols, rows, layers = 2, 2, 2
local per_layer = cols * rows
local total     = per_layer * layers
local pitch_xy  = 75 / 1000  -- 0.075m (75mm)
local box_h     = 48 / 1000  -- 0.048m (48mm)
local apr_z     = 85 / 1000  -- 0.085m (uf1 전곱이므로 +Z가 위!)

message("=== #16 uf1 전곱 + wk_cnt 몫/나머지 3D 팔레타이징 시작 ===")
set_value("wk_cnt", 0)
movej_pose2(P_HOME, 0.7, 0.5)

while get_value("wk_cnt") < total do
  local cnt   = get_value("wk_cnt")
  local layer = cnt // per_layer
  local rem   = cnt % per_layer
  local r     = rem // cols
  local c     = rem % cols

  local x_offs = c * pitch_xy
  local y_offs = r * pitch_xy
  local z_offs = layer * box_h
  log("uf1 좌표 계산", "wk_cnt=" .. cnt .. " -> L" .. (layer + 1) .. " (c=" .. c .. ", r=" .. r .. ")")

  -- 1. 픽업 (uf1 전곱 +Z 상승)
  local p_pick_up = pose_trans({0, 0, apr_z, 0, 0, 0}, P_PICK)
  movej_pose2(p_pick_up, 0.75, 0.5)
  movel(P_PICK, 0.35, 0.3)
  set_standard_digital_out(1, true)
  sleep(0.18)
  movel(p_pick_up, 0.5, 0.3)

  -- 2. 팔레트 적재 (uf1 전곱: 오프셋 테이블이 앞, 기준점 P_PALLET_0이 뒤!)
  local p_drop    = pose_trans({x_offs, y_offs, z_offs,         0, 0, 0}, P_PALLET_0)
  local p_drop_up = pose_trans({x_offs, y_offs, z_offs + apr_z, 0, 0, 0}, P_PALLET_0)
  movej_pose2(p_drop_up, 0.75, 0.5)
  movel(p_drop, 0.35, 0.3)
  set_standard_digital_out(1, false)
  sleep(0.18)
  movel(p_drop_up, 0.5, 0.3)

  set_value("wk_cnt", cnt + 1)
end

movej_pose2(P_HOME, 0.7, 0.5)
message("=== #16 uf1 전곱 2x2x2(총 " .. get_value("wk_cnt") .. "개) 적재 완료! ===")`
  }
];

export const AMR_PRESETS = [
  {
    id: 'amr-patrol',
    title: '01. RACK A → STATION B 순찰 & 충전 도킹',
    category: 'AMR 기본',
    summary: 'Nav2 A* 경로 탐색으로 랙 픽업 지점 → 스테이션 하역 지점 → 충전 도크 자동 복귀.',
    setupGuide: [
      '1. 3D 바닥의 아무 위치나 직접 클릭해도 AMR이 A* 경로를 계산해 자율주행합니다.',
      '2. amr_move_to(x, y, yaw)는 3D 공장 맵 좌표(미터 단위)로 목표를 전송하며, 주행 중 360° LiDAR가 실시간 장애물을 스캔합니다.',
      '3. 작업 완료 후 amr_dock()으로 충전 도크에 복귀하면 배터리가 자동 충전됩니다.'
    ],
    code: `-- [AMR 01] 랙 픽업 -> 스테이션 하역 -> 충전 도킹
print("=== AMR 자율주행 미션 시작 (배터리: " .. amr_battery() .. "%) ===")
amr_set_keepout(false)

print("1. RACK A 픽업 위치로 이동")
amr_move_to(-2.2, 0.35, 90)
sleep(0.6)

print("2. STATION B 하역 위치로 이동")
amr_move_to(0.9, -1.7, 0)
sleep(0.6)

print("3. 충전 도크 복귀 (현재 배터리: " .. amr_battery() .. "%)")
amr_dock()
print("=== 도킹 및 충전 대기 완료 ===")`
  },
  {
    id: 'amr-keepout',
    title: '02. 금지구역(Keepout) 마스킹 우회 & RACK B 순회',
    category: 'AMR 경로 우회',
    summary: '중앙 통로에 금지구역(Keepout Zone)을 활성화했을 때 A* 경로가 자동으로 우회하는 실무 시나리오.',
    setupGuide: [
      '1. 실제 현장(ROS 2 Nav2 Keepout Filter / MobilePlanner *.map)에서는 지게차 통로나 작업 구역을 금지구역으로 마스킹합니다.',
      '2. amr_set_keepout(true)가 실행되면 3D 맵 중앙에 붉은 금지구역이 활성화되고, RACK A → RACK B 최단 직선 대신 하단 우회 경로를 자동 계산합니다.',
      '3. 실행 후 금지구역 스위치를 껐다 켜면서 같은 목적지 클릭 시 경로선 차이를 비교해 보세요.'
    ],
    code: `-- [AMR 02] 금지구역(Keepout) 활성화 & 자동 우회 주행
print("=== Keepout 금지구역 우회 테스트 ===")
amr_set_keepout(true)
print("중앙 통로 Keepout Zone 활성화됨 (붉은 영역 진입 금지)")

print("1. RACK A 이동")
amr_move_to(-2.2, 0.35, 90)
sleep(0.4)

print("2. RACK B 이동 (중앙 금지구역 자동 우회 경로 생성)")
amr_move_to(2.0, 0.35, 90)
sleep(0.4)

print("3. 배터리 확인 후 도크 복귀 (" .. amr_battery() .. "%)")
amr_dock()
print("=== Keepout 우회 미션 완료 ===")`
  }
];
