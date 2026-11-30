/**
 * Industrial Process Presets (BRILS 6-Axis Cobot & 3D AMR)
 * Includes field setup checklists, I/O wiring notes, and ready-to-run / copyable Lua scripts.
 */

export const DEFAULT_HOME_JOINTS = [0, 18, 76, 0, 86, 0];

/**
 * Default Taught Pose Variables (Robot Z-Up mm & deg)
 * Gripper pointing straight down (-Z): rx = 180, ry = 0, rz = 0 (or J1-aligned)
 */
export const DEFAULT_POSES = {
  P_HOME:     { x: 450, y: 0,    z: 299, rx: 180, ry: 0, rz: 180, desc: '안전 대기 위치 (Home)' },
  P_PICK:     { x: 380, y: 200,  z: 70,  rx: 180, ry: 0, rz: 180, desc: 'PICK 스테이션 파지점' },
  P_PLACE:    { x: 380, y: -200, z: 70,  rx: 180, ry: 0, rz: 180, desc: 'PLACE 스테이션 적재점' },
  P_CONV:     { x: 170, y: 400,  z: 108, rx: 180, ry: 0, rz: 180, desc: '컨베이어 센서 정지 파지점' },
  P_PALLET_0: { x: 345, y: -165, z: 70,  rx: 180, ry: 0, rz: 180, desc: '2x2 팔레트 기준점 (0,0)' },
  P_MID:      { x: 380, y: 0,    z: 340, rx: 180, ry: 0, rz: 180, desc: '중앙 장애물 상단 경유점' }
};

export const ARM_PRESETS = [
  {
    id: 'pick-and-place',
    title: '01. 기본 Pick & Place (어프로치 80mm)',
    category: '기본 공정',
    summary: '가장 표준적인 픽앤플레이스 패턴. pose_trans로 Z+80mm 안전 접근 후 MoveL 직선 하강.',
    workcellMode: 'standard',
    setupGuide: [
      '1. 티칭 순서: P_HOME(안전 대기) → P_PICK(파지 바닥점) → P_PLACE(적재 바닥점) 3점만 티칭합니다.',
      '2. 어프로치 포인트는 따로 티칭하지 않고 pose_trans(P_PICK, {z=80})으로 계산해야 오차와 티칭 공수가 줄어듭니다.',
      '3. 장거리 이동은 MoveJ(관절 보간 · Cyan 궤적), 파지/적재 직전 수직 승하강은 MoveL(직선 보간 · Emerald 궤적)을 쓰는 것이 현장 표준입니다.'
    ],
    code: `-- [공정 01] 표준 Pick & Place (어프로치 오프셋 + MoveJ / MoveL 조합)
print("=== Pick & Place 사이클 시작 ===")
set_gripper(false)

-- 1. 안전 대기 자세로 이동 (MoveJ: 관절 공간 빠른 이동)
MoveJ(P_HOME, 70)

-- 2. PICK 상단 80mm 어프로치 계산 (pose_trans)
local pick_app = pose_trans(P_PICK, {z = 80})
local place_app = pose_trans(P_PLACE, {z = 80})

-- 3. 픽업 공정: 어프로치(MoveJ) -> 수직 하강(MoveL) -> 파지 -> 수직 상승(MoveL)
MoveJ(pick_app, 70)
MoveL(P_PICK, 40)
set_gripper(true)
sleep(0.35)
MoveL(pick_app, 50)

-- 4. 플레이스 공정: 이동(MoveJ) -> 수직 하강(MoveL) -> 릴리즈 -> 복귀
MoveJ(place_app, 70)
MoveL(P_PLACE, 40)
set_gripper(false)
sleep(0.35)
MoveL(place_app, 55)

MoveJ(P_HOME, 70)
print("=== Pick & Place 완료! (Cyan=MoveJ, Green=MoveL 궤적 비교) ===")`
  },
  {
    id: 'conveyor-sensor',
    title: '02. 컨베이어 결합 자동 투입 (포토센서 DI)',
    category: '컨베이어 연동',
    summary: '3D 컨베이어가 워크피스를 이송 → 포토센서(DI_4) 감지 시 정지 → 로봇이 픽업 후 컨베이어 재가동.',
    workcellMode: 'conveyor',
    setupGuide: [
      '1. 배선 구성: 컨베이어 끝단 포토센서 출력 → 로봇 DI_4(Y24), 로봇 DO_3(X03) → 컨베이어 인버터 RUN 접점.',
      '2. 핵심 안전 로직: 컨베이어를 구동(set_do(3, true))한 뒤 wait_di(4, true, 8)로 제품 도착을 대기하고, 감지 즉시 컨베이어를 정지(set_do(3, false))합니다.',
      '3. 로봇이 제품을 완전히 들어 올려 안전 높이(Z+90mm)에 도달한 뒤에 다음 제품 공급을 위해 컨베이어를 재가동합니다.'
    ],
    code: `-- [공정 02] 컨베이어 + 포토센서(DI_4) 연동 자동 투입
print("=== 컨베이어 자동 투입 공정 시작 ===")
set_gripper(false)
MoveJ(P_HOME, 75)

local conv_app = pose_trans(P_CONV, {z = 90})
local place_app = pose_trans(P_PLACE, {z = 90})

-- 2개 워크피스 연속 투입 루프
for i = 1, 2 do
  print("[" .. i .. "차] 컨베이어 구동 (DO_3 = ON) -> 포토센서 대기...")
  set_do(3, true)

  -- 포토센서(DI_4) 감지될 때까지 최대 8초 대기
  local arrived = wait_di(4, true, 8)
  set_do(3, false) -- 감지 즉시 컨베이어 정지

  if not arrived then
    print("[ALARM] 컨베이어 제품 미도착 타임아웃!")
    set_do(2, true)
    break
  end

  print("[" .. i .. "차] 포토센서(DI_4) 감지! 컨베이어 정지 후 픽업")
  MoveJ(conv_app, 75)
  MoveL(P_CONV, 45)
  set_gripper(true)
  sleep(0.3)
  MoveL(conv_app, 55)

  -- PLACE 위치에 적재 (2번째 제품은 살짝 옆으로 오프셋)
  local drop = pose_trans(P_PLACE, {x = (i - 1) * 70})
  local drop_app = pose_trans(drop, {z = 90})
  MoveJ(drop_app, 75)
  MoveL(drop, 45)
  set_gripper(false)
  sleep(0.25)
  MoveL(drop_app, 60)
end

MoveJ(P_HOME, 75)
print("=== 컨베이어 연동 2사이클 완료 ===")`
  },
  {
    id: 'palletizing-2x2',
    title: '03. 2×2 팔레타이징 적재 (이중 for + 오프셋)',
    category: '팔레타이징',
    summary: '기준점(P_PALLET_0) 단 1개만 티칭하고 이중 for 루프와 피치(75mm) 계산으로 4개 격자 자동 적재.',
    workcellMode: 'pallet',
    setupGuide: [
      '1. 현장 팔레타이징 핵심: 4개/16개 좌표를 일일이 티칭하지 않고 원점 1개(P_PALLET_0) + X/Y 피치(Pitch)만 수식으로 계산합니다.',
      '2. 워크셀의 공급대(PICK)에 워크피스가 연속 공급되며, 로봇이 row(0~1) × col(0~1) 위치로 자동 적재합니다.',
      '3. 피치 값(pitch_x, pitch_y)을 65~85mm로 직접 바꿔 실행하며 간격 변화를 테스트해 보세요.'
    ],
    code: `-- [공정 03] 2x2 팔레타이징 (기준점 1개 + 이중 for 오프셋)
print("=== 2x2 팔레타이징 공정 시작 ===")
set_gripper(false)
MoveJ(P_HOME, 80)

local pitch_x = 75
local pitch_y = -75
local pick_app = pose_trans(P_PICK, {z = 85})
local count = 0

for row = 0, 1 do
  for col = 0, 1 do
    count = count + 1
    local target = pose_trans(P_PALLET_0, {
      x = row * pitch_x,
      y = col * pitch_y
    })
    local target_app = pose_trans(target, {z = 85})

    print("슬롯 #" .. count .. " (row=" .. row .. ", col=" .. col .. ") 적재 중...")
    MoveJ(pick_app, 80)
    MoveL(P_PICK, 50)
    set_gripper(true)
    sleep(0.2)
    MoveL(pick_app, 65)

    MoveJ(target_app, 80)
    MoveL(target, 50)
    set_gripper(false)
    sleep(0.2)
    MoveL(target_app, 65)
  end
end

MoveJ(P_HOME, 80)
print("=== 2x2 팔레타이징 4개 적재 완료! ===")`
  },
  {
    id: 'plc-handshake',
    title: '04. PLC I/O 핸드셰이크 & 품종 분기 (MELSEC)',
    category: 'PLC 연동',
    summary: 'DI_0 Start 대기 → DI_2 품종(A/B) 분기 → DO_0 Busy / DO_1 Done → DI_3 Ack 2-Way 핸드셰이크.',
    workcellMode: 'standard',
    setupGuide: [
      '1. 왼쪽 [가상 PLC I/O] 탭에서 DI_0 (Start Y20)을 눌러 공정을 시작하세요! (5초 미입력 시 타임아웃 알람 테스트 가능)',
      '2. DI_2 (Recipe B)가 OFF면 기본 PLACE(품종 A), ON이면 Y-65mm 오프셋(품종 B)으로 분기 적재됩니다.',
      '3. 자동 응답(Auto-Ack)을 끄면 작업 완료 후 DO_1(Done)이 켜진 상태에서 사용자가 직접 DI_3(Ack)을 눌러야 사이클이 종료되는 실무 2-Way 핸드셰이크를 체험할 수 있습니다.'
    ],
    code: `-- [공정 04] MELSEC PLC <-> BRILS 2-Way I/O 핸드셰이크 & 품종 분기
print("=== PLC Start 신호(DI_0 / Y20) 대기 중 (최대 6초) ===")
set_do(0, false) -- Busy OFF
set_do(1, false) -- Done OFF
set_do(2, false) -- Alarm OFF

local started = wait_di(0, true, 6)
if not started then
  print("[ALARM] DI_0 Start 대기 타임아웃! 왼쪽 PLC 탭에서 Start(Y20)를 켜고 다시 실행하세요.")
  set_do(2, true)
  return
end

-- 사이클 시작: Busy ON
set_do(0, true)
local is_recipe_b = get_di(2)
local drop_pose = P_PLACE

if is_recipe_b then
  print("[RECIPE B] DI_2 ON -> 품종 B 라인(Y-65mm)으로 분기")
  drop_pose = pose_trans(P_PLACE, {y = -65})
else
  print("[RECIPE A] DI_2 OFF -> 기본 품종 A 라인으로 진행")
end

local pick_app = pose_trans(P_PICK, {z = 80})
local drop_app = pose_trans(drop_pose, {z = 80})

MoveJ(pick_app, 75)
MoveL(P_PICK, 45)
set_gripper(true)
sleep(0.25)
MoveL(pick_app, 60)

MoveJ(drop_app, 75)
MoveL(drop_pose, 45)
set_gripper(false)
sleep(0.25)
MoveL(drop_app, 60)
MoveJ(P_HOME, 75)

-- 완료 보고 (Done ON) 후 PLC Ack(DI_3) 대기
set_do(0, false)
set_do(1, true)
print("작업 완료(DO_1 ON) -> PLC Ack(DI_3 / Y23) 대기...")

local acked = wait_di(3, true, 4)
if acked then
  set_do(1, false)
  print("=== PLC Ack 수신 완료! 안전하게 IDLE 복귀 ===")
else
  set_do(2, true)
  print("[ALARM] PLC Ack(DI_3) 4초 타임아웃! 통신/시퀀스를 점검하세요.")
end`
  },
  {
    id: 'singularity-avoid',
    title: '05. 중앙 장애물 우회 & MoveL vs MoveJ 비교',
    category: '트러블슈팅',
    summary: '중앙 장애물 기둥이 있는 셀에서 경유점(P_MID) + MoveJ로 충돌과 손목 특이점을 안전하게 회피.',
    workcellMode: 'obstacle',
    setupGuide: [
      '1. 중앙 장애물 기둥이 켜진 상태에서는 PICK ↔ PLACE 직선(MoveL) 이동 시 충돌 및 5축 손목 특이점 위험이 커집니다.',
      '2. 상단 경유 포즈(P_MID, Z=340mm)를 반드시 거쳐 MoveJ로 넘어가면 특이점과 기둥을 동시에 회피합니다.',
      '3. 실험: 코드의 MoveJ(P_MID) 줄을 주석(--) 처리하고 직선 이동으로 바꿨을 때 3D 궤적이 어떻게 바뀌는지 비교해 보세요.'
    ],
    code: `-- [공정 05] 중앙 장애물 우회 & 특이점 회피 공정
print("=== 장애물 우회 Pick & Place 시작 ===")
set_gripper(false)
MoveJ(P_HOME, 75)

local pick_app = pose_trans(P_PICK, {z = 85})
local place_app = pose_trans(P_PLACE, {z = 85})

-- 1. 픽업
MoveJ(pick_app, 70)
MoveL(P_PICK, 40)
set_gripper(true)
sleep(0.25)
MoveL(pick_app, 55)

-- 2. ★ 핵심: 직선(MoveL) 대신 상단 경유점(P_MID) + MoveJ로 안전 우회
print("중앙 장애물 상단 경유점(P_MID) 통과 (MoveJ)")
MoveJ(P_MID, 75)
MoveJ(place_app, 70)

-- 3. 적재
MoveL(P_PLACE, 40)
set_gripper(false)
sleep(0.25)
MoveL(place_app, 55)

MoveJ(P_HOME, 75)
print("=== 안전 우회 완료! ===")`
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
