// BRILS / DUCO Studio (br-studio.pages.dev) — Verified 204 Built-in Lua APIs + DUCO I/O & CIO Codes
// Every function name, signature, and category matches the live br-studio.pages.dev catalog.

export const API_CATEGORIES = [
  { id: 'ALL', label: '전체 API', ko: '전체' },
  { id: 'Move', label: 'Move', ko: '모션 이동 (31)' },
  { id: 'Math', label: 'Math', ko: '좌표·수학 (20)' },
  { id: 'System', label: 'System', ko: '시스템·I/O·레지스터 (73)' },
  { id: 'Force functions', label: 'Force functions', ko: '힘 제어 (13)' },
  { id: 'Combine move functions', label: 'Combine move functions', ko: '복합 위빙 (3)' },
  { id: 'Move optimization functions', label: 'Move optimization functions', ko: '모션 최적화 (11)' },
  { id: 'Communication', label: 'Communication', ko: 'TCP 소켓 통신 (9)' },
  { id: 'Modbus', label: 'Modbus', ko: 'Modbus 통신 (5)' },
  { id: 'CAN/485', label: 'CAN/485', ko: 'CAN / RS485 (12)' },
  { id: 'Assist functions', label: 'Assist functions', ko: '바이트·보조 변환 (16)' },
  { id: 'String', label: 'String', ko: '문자열 파싱 (9)' },
  { id: 'Debug', label: 'Debug', ko: '디버그·로그 (2)' }
];

// Quick Korean intent chips for natural-language reverse lookup
export const INTENT_CHIPS = [
  { label: '핵심 12 API', query: '', filter: 'core12' },
  { label: '위로 5cm / 오프셋 이동', query: '오프셋 좌표 합성' },
  { label: '직선 · 관절 이동', query: '직선 관절 이동' },
  { label: '그리퍼 · 디지털 I/O', query: '디지털 출력 입력 그리퍼' },
  { label: 'PLC · PROFINET 레지스터', query: 'PLC 레지스터 프로피넷' },
  { label: '비전 카메라 소켓', query: '소켓 문자열 분리' },
  { label: '대기 · 타임아웃 · 타이머', query: '대기 타이머 시간' },
  { label: '힘 제어 · 접촉 감지', query: '힘 제어 접촉' },
  { label: '충돌 감지 · 안전 · 특이점', query: '충돌 특이점 안전' },
  { label: '전역 변수 읽기 · 쓰기', query: '변수 값 읽기 쓰기' }
];

// Detailed metadata overrides for high-frequency & field-critical APIs
const API_META = {
  // === CORE 12 + HIGH FREQUENCY ===
  movel: {
    core12: true, sim3d: 'full',
    ko: '지정한 TCP 포즈까지 직선(Linear) 보간 이동합니다. 픽업/적재의 수직 하강·상승에 필수입니다.',
    intent: '직선 이동 수직 하강 상승 픽업 적재 movel MoveL',
    unit: 'v: m/s (예: 0.2~0.5), a: m/s² (예: 0.3~0.5), rad: m (블렌드 반경)',
    example: 'movel(pick_pose, 0.2, 0.3)',
    pitfall: '속도 50%를 뜻할 때 50을 넣으면 위험! m/s 단위라 0.2~0.5 사이로 입력하세요.'
  },
  movej_pose2: {
    core12: true, sim3d: 'full',
    ko: '지정한 TCP 포즈로 관절(Joint) 보간 이동합니다. 홈 복귀·스테이션 간 빠른 이동·특이점 회피에 씁니다.',
    intent: '관절 이동 빠른 이동 홈 복귀 장애물 우회 특이점 회피 movej MoveJ',
    unit: 'v: rad/s 또는 비율 (예: 0.5~1.0), a: rad/s²',
    example: 'movej_pose2(home_3, 0.5, 0.5)',
    pitfall: '브릴스 현업은 movej가 아니라 관절각은 movej2, 포즈는 movej_pose2를 사용합니다.'
  },
  movej2: {
    core12: true, sim3d: 'partial',
    ko: '6축 관절 각도 배열(Joint 변수, rad)로 직접 관절 이동합니다. 초기 자세 정렬·특이점 완전 탈출에 가장 안전합니다.',
    intent: '관절 각도 이동 조인트 홈 자세 특이점 탈출 movej2',
    unit: 'q: 6개 관절 각도(rad), v: rad/s, a: rad/s²',
    example: 'movej2(home_joint, 0.5, 0.5, 0, true)',
    pitfall: 'Pose 변수({x,y,z,rx,ry,rz})가 아니라 Joint 변수({j1..j6})를 넣어야 합니다.'
  },
  get_tcp_pose: {
    core12: true, sim3d: 'partial',
    ko: '현재 로봇 끝단(TCP)의 좌표 {x, y, z, rx, ry, rz}를 미터/라디안으로 읽어옵니다. 시작 직후 안전 상승(safe_up)에 필수!',
    intent: '현재 위치 좌표 읽기 안전 상승 시작 위치 TCP get_tcp_pose',
    unit: '반환: {x(m), y(m), z(m), rx(rad), ry(rad), rz(rad)}',
    example: 'current = get_tcp_pose()\nsafe_up = pose_trans(current, {0, 0, -0.05, 0, 0, 0})',
    pitfall: '이동 직후 현재 위치에서 바로 대각선 홈 복귀하지 말고, get_tcp_pose()로 안전 상승 먼저 하세요.'
  },
  pose_trans: {
    core12: true, sim3d: 'full',
    ko: '기준 포즈(p1)에서 상대 오프셋(p2)만큼 변환한 새 포즈를 계산합니다. 어프로치(-5cm)·팔레트 격자 계산의 핵심!',
    intent: '오프셋 좌표 합성 위로 5cm 어프로치 팔레트 칸 계산 상대 좌표 이동 pose_trans',
    unit: 'p2 오프셋: {dx(m), dy(m), dz(m), drx(rad), dry(rad), drz(rad)}',
    example: 'pick_apr = pose_trans(pick_pose, {0, 0, -0.05, 0, 0, 0})',
    pitfall: 'Tool 좌표계 기준이라 그리퍼가 바닥을 향하면 위로 5cm가 -0.05(-Z)입니다! 전역속도 20%에서 1회 확인 필수.'
  },
  get_value: {
    core12: true, sim3d: 'partial',
    ko: '변수 목록에 등록된 시스템/글로벌 변수의 현재 값을 이름으로 읽어옵니다. 센서 플래그·상태 릴레이 분기에 씁니다.',
    intent: '변수 값 읽기 글로벌 변수 상태 신호 플래그 센서 확인 get_value',
    unit: 'name: 문자열 (예: "home_s")',
    example: 'if get_value("home_s") == true then\n  -- 동작\nend',
    pitfall: '변수 이름을 반드시 큰따옴표("...") 문자열로 넣어야 하며, 변수 탭에 사전 등록되어 있어야 합니다.'
  },
  set_value: {
    core12: true, sim3d: 'partial',
    ko: '시스템/글로벌 변수에 새 값을 기록합니다. PLC 스텝 릴레이처럼 현재 스텝을 끄고 다음 스텝을 켤 때 핵심입니다.',
    intent: '변수 값 쓰기 저장 글로벌 변수 스텝 전환 릴레이 플래그 set_value',
    unit: 'name: 문자열, value: Boolean/Number/Pose/Joint',
    example: 'set_value("pick_s", false)\nset_value("place_s", true)',
    pitfall: '자기 스텝을 false로 끄지 않으면 무한 반복됩니다. 스텝 릴레이는 항상 [내 스텝 OFF → 다음 스텝 ON].'
  },
  get_standard_digital_in: {
    core12: true, sim3d: 'full',
    ko: '컨트롤러 표준 디지털 입력(DIO IN 1~16) 상태를 읽습니다. 포토센서·PLC 시작신호·그리퍼 파지센서 확인에 씁니다.',
    intent: '디지털 입력 센서 읽기 포토센서 PLC 신호 시작신호 DIO get_di wait_di',
    unit: 'portnum: 1~16 (1부터 시작!)',
    example: 'if get_standard_digital_in(1) == true then\n  -- PLC Start 감지\nend',
    pitfall: 'DUCO 채널은 0번이 아니라 1번부터 시작(1-based)합니다! (3D 랩 DI_0 = 실장비 DIO IN 1)'
  },
  set_standard_digital_out: {
    core12: true, sim3d: 'full',
    ko: '컨트롤러 표준 디지털 출력(DIO OUT 1~16)을 ON/OFF합니다. 그리퍼 제어·컨베이어 구동·PLC Busy/Done 출력에 씁니다.',
    intent: '디지털 출력 그리퍼 열기 닫기 컨베이어 켜기 끄기 PLC 완료 보고 DIO set_do set_gripper',
    unit: 'portnum: 1~16 (1-based), val: true / false',
    example: 'set_standard_digital_out(1, true) -- 그리퍼 닫기 또는 Busy ON',
    pitfall: '포트 번호는 1~16입니다. 공압/전동 그리퍼 동작 후에는 반드시 sleep(0.2~0.4) 안정화 시간을 주세요.'
  },
  sleep: {
    core12: true, sim3d: 'full',
    ko: '지정한 시간 동안 프로그램 실행을 일시 대기합니다. 실물 BRILS 제어기(grip.jspf 검증)에서 sleep(2000) = 정확히 2초(ms 단위)입니다.',
    intent: '대기 기다리기 딜레이 시간 지연 안정화 밀리초 sleep',
    unit: 'time: 밀리초(ms) — 실물 BRILS 제어기 검증 기준 (100 = 0.1초, 1000 = 1초, 2000 = 2초)',
    example: 'sleep(2000) -- 실물 BRILS 제어기 기준 2초 대기',
    pitfall: '⚠️ 실물 BRILS 제어기는 밀리초(ms: 2000 = 2초)로 동작하며, 일부 시뮬레이터/구문서의 초(s: 0.3) 표기와 단위가 다릅니다. 장비 투입 시 1회 단위를 반드시 검증하세요.'
  },
  read_reg: {
    core12: true, sim3d: 'real_only',
    ko: 'PROFINET / EtherNet-IP 필드버스 레지스터(BOOL/WORD/FLOAT 1~64) 값을 PLC에서 읽어옵니다.',
    intent: 'PLC 레지스터 프로피넷 이더넷IP 품종 번호 읽기 BOOL WORD FLOAT read_reg',
    unit: 'num: 1~64, type: 레지스터 타입(예: 2=WORD), in_out: 0=IN / 1=OUT',
    example: 'recipe_no = read_reg(7, 2, 0) -- WORD IN 7번 읽기',
    pitfall: '채널 번호는 1-based이며, Interface 탭의 BOOL/WORD/FLOAT 주소표와 PLC 매핑을 반드시 맞춰야 합니다.'
  },
  write_reg: {
    core12: true, sim3d: 'real_only',
    ko: 'PROFINET / EtherNet-IP 필드버스 출력 레지스터(BOOL/WORD/FLOAT 1~64)에 상태 코드나 수량을 PLC로 보냅니다.',
    intent: 'PLC 레지스터 프로피넷 이더넷IP 상태 보고 수량 쓰기 BOOL WORD FLOAT write_reg',
    unit: 'num: 1~64, type: 레지스터 타입(예: 2=WORD), val: 기록할 값',
    example: 'write_reg(7, 2, 100) -- WORD OUT 7번에 100 기록',
    pitfall: 'PLC와 데이터 타입(BOOL/WORD/FLOAT) 불일치 시 엉뚱한 값이 들어갑니다.'
  },

  // === OTHER HIGH-VALUE APIs ===
  abort: { sim3d: 'partial', ko: '현재 실행 중인 로봇 프로그램 또는 동작을 즉시 중단합니다.', intent: '정지 중단 비상 멈춤 abort', example: 'abort()' },
  movec: { sim3d: 'real_only', ko: '경유점(p1)과 목표점(p2) 두 포즈로 원호(Arc) 이동합니다. 실링·용접 코너에 사용합니다.', intent: '원호 이동 곡선 실링 용접 movec', unit: 'v: m/s, a: m/s²', example: 'movec(via_pose, target_pose, 0.2, 0.3, 0, 0, q_near, tool, wobj, true)' },
  move_circle: { sim3d: 'real_only', ko: '두 기준 포즈로 완전한 원형 궤적 이동을 수행합니다.', intent: '원형 이동 동그라미 실링 연마 move_circle', example: 'move_circle(p1, p2, 0.2, 0.3, 0, 0, q_near, tool, wobj, true)' },
  move_spiral: { sim3d: 'real_only', ko: '나선형(Spiral) 궤적 이동을 수행합니다. 홀 탐색(Peg-in-Hole)이나 도포에 씁니다.', intent: '나선 이동 스파이럴 구멍 찾기 조립 도포 move_spiral', example: 'move_spiral(center_pose, {}, 3, 0.05, 0.05, 0, 0.1, 1, nil, "default", "default", true)' },
  spline: { sim3d: 'real_only', ko: '여러 포즈 리스트를 멈춤 없이 부드러운 곡선으로 연결 이동합니다.', intent: '스플라인 다중 경유점 부드러운 곡선 경로 spline', example: 'spline(pose_list, 0.2, 0.3, tool, wobj, true, Op, 0, false)' },
  tcp_move: { sim3d: 'partial', ko: '현재 TCP 기준 상대 오프셋만큼 바로 이동합니다(get_tcp_pose + pose_trans + movel 단축형).', intent: '현재 위치 기준 상대 이동 툴 방향 이동 tcp_move', unit: 'pose_offset: {m, m, m, rad, rad, rad}', example: 'tcp_move({0, 0, -0.05, 0, 0, 0}, 0.2, 0.3, 0, "default", true)' },
  wobj_move: { sim3d: 'partial', ko: '작업 좌표계(Workobject) 기준으로 상대 오프셋만큼 이동합니다.', intent: '작업 좌표계 기준 상대 이동 지그 기준 이동 wobj_move', example: 'wobj_move({0.05, 0, 0, 0, 0, 0}, 0.2, 0.3, 0, "default", true)' },
  speedl: { sim3d: 'real_only', ko: 'TCP 선속도/각속도를 직접 제어합니다(서보 트래킹·컨베이어 동기화).', intent: '속도 제어 선속도 비전 서보 컨베이어 추적 speedl', example: 'speedl({0.02, 0, 0, 0, 0, 0}, 0.2, 1.0)' },
  speedj: { sim3d: 'real_only', ko: '각 관절의 회전 속도를 직접 지정해 속도 제어를 수행합니다.', intent: '관절 속도 제어 조인트 속도 speedj', example: 'speedj({0.1, 0, 0, 0, 0, 0}, 0.5, 1.0)' },
  speed_stop: { sim3d: 'real_only', ko: '현재 실행 중인 speedl/speedj 속도 제어를 정지합니다.', intent: '속도 제어 정지 멈춤 speed_stop', example: 'speed_stop()' },
  reach_check: { sim3d: 'real_only', ko: '목표 포즈들이 로봇 작업 반경 안에 도달 가능한지 이동 전에 사전 검사합니다.', intent: '도달 가능 범위 검사 리치 체크 작업 반경 에러 예방 reach_check', example: 'ok = reach_check(base, tool, wobj, ref_pos, check_points)' },
  replay: { sim3d: 'real_only', ko: 'start_record_track으로 녹화한 궤적을 지정 속도(%)로 재생합니다.', intent: '궤적 재생 티칭 녹화 실행 replay', unit: 'v: 전역 속도 대비 %(예: 80)', example: 'replay("track1", 80, 0)' },
  hand_teach: { sim3d: 'real_only', ko: '직접 교시(핸드티칭) 모드를 활성화합니다.', intent: '직접 교시 핸드티칭 수동 이동 hand_teach', example: 'hand_teach()' },
  deg2rad: { sim3d: 'full', ko: '도(°) 각도를 라디안(rad)으로 변환합니다. 포즈 회전(rx, ry, rz) 오프셋에 필수!', intent: '각도 변환 도 라디안 회전 90도 deg2rad', example: 'rz = deg2rad(90) -- 1.5708 rad' },
  rad2deg: { sim3d: 'full', ko: '라디안(rad) 각도를 읽기 쉬운 도(°)로 변환합니다.', intent: '각도 변환 라디안 도 rad2deg', example: 'deg = rad2deg(1.5708)' },
  pose_distance: { sim3d: 'partial', ko: '두 포즈 사이의 직선 거리(m)를 계산합니다. 위치 오차 검증에 씁니다.', intent: '두 점 거리 계산 위치 오차 확인 pose_distance', example: 'dist = pose_distance(p1, p2)' },
  pose_inv: { sim3d: 'real_only', ko: '포즈의 역변환(Inverse Transform)을 계산합니다.', intent: '포즈 역변환 역행렬 좌표 되돌리기 pose_inv', example: 'inv_p = pose_inv(base_pose)' },
  pose_offset: { sim3d: 'partial', ko: '두 포즈 사이의 상대 오프셋(차이)을 계산합니다.', intent: '두 포즈 차이 오프셋 계산 pose_offset', example: 'diff = pose_offset(p1, p2)' },
  get_tool_digital_in: { sim3d: 'real_only', ko: '로봇 손목(Tool) 커넥터의 디지털 입력(그리퍼 센서 등)을 읽습니다.', intent: '툴 디지털 입력 손목 그리퍼 파지 센서 확인 get_tool_digital_in', unit: 'portnum: 1-based', example: 'gripped = get_tool_digital_in(1)' },
  set_tool_digital_out: { sim3d: 'partial', ko: '로봇 손목(Tool) 커넥터의 디지털 출력을 제어합니다(손목 직결 그리퍼).', intent: '툴 디지털 출력 손목 그리퍼 열기 닫기 set_tool_digital_out', unit: 'portnum: 1-based, val: true/false', example: 'set_tool_digital_out(1, true)' },
  get_function_digital_in: { sim3d: 'real_only', ko: 'CIO 기능 입력 포트(실행/정지/홈/콜리전리셋 등) 상태를 읽습니다.', intent: 'CIO 기능 입력 제어 신호 상태 확인 get_function_digital_in', example: 'val = get_function_digital_in(1)' },
  get_function_digital_out: { sim3d: 'real_only', ko: 'CIO 기능 출력 포트(로봇파워/유휴/실행중/충돌 등) 상태를 읽습니다.', intent: 'CIO 기능 출력 로봇 상태 신호 확인 get_function_digital_out', example: 'val = get_function_digital_out(1)' },
  set_global_speed: { sim3d: 'partial', ko: '로봇 전체 전역 속도 비율(1~100%)을 설정합니다. 시운전 시 20% 제한에 유용합니다.', intent: '전역 속도 제한 안전 시운전 속도 변경 퍼센트 set_global_speed', unit: 'speed: 1~100 (%)', example: 'set_global_speed(20) -- 첫 시운전 20% 안전 제한' },
  collision_detect: { sim3d: 'real_only', ko: '충돌 감지 기능을 켜고 민감도 레벨(0=OFF, 1~5 등)을 설정합니다.', intent: '충돌 감지 민감도 안전 설정 collision_detect', example: 'collision_detect(3)' },
  get_collision_state: { sim3d: 'real_only', ko: '현재 로봇의 충돌 발생 여부를 반환합니다.', intent: '충돌 상태 확인 알람 복구 get_collision_state', example: 'if get_collision_state() then message("충돌 감지!") end' },
  timer_start: { sim3d: 'partial', ko: '경과 시간 측정을 위한 타이머를 시작합니다. 타임아웃 감시·사이클타임 측정에 필수!', intent: '타이머 시작 타임아웃 대기 시간 사이클타임 측정 timer_start', example: 't = timer_start()' },
  timer_end: { sim3d: 'partial', ko: 'timer_start()로부터 경과한 시간(초)을 반환합니다.', intent: '타이머 종료 경과 시간 타임아웃 확인 timer_end', example: 'if timer_end(t) > 5.0 then message("센서 타임아웃!") end' },
  sub_program: { sim3d: 'real_only', ko: '다른 .jspf 서브프로그램 파일을 호출해 실행합니다.', intent: '서브프로그램 호출 모듈화 파일 실행 sub_program', example: 'sub_program("vision_pose.jspf", "")' },
  set_load_data: { sim3d: 'real_only', ko: '그리퍼 + 작업물 무게(페이로드)를 변경합니다. 물건을 집은 직후/놓은 직후 충돌 오감지 방지에 씁니다.', intent: '페이로드 무게 하중 설정 물건 무게 충돌 오감지 방지 set_load_data', example: 'set_load_data({1.5, 0, 0, 0.05})' },
  get_tcp_force: { sim3d: 'real_only', ko: '현재 TCP에 걸리는 6축 힘/토크 {Fx,Fy,Fz,Tx,Ty,Tz}를 읽습니다.', intent: '힘 센서 토크 읽기 접촉 힘 확인 get_tcp_force', example: 'ft = get_tcp_force()' },
  fc_config: { sim3d: 'real_only', ko: '힘 제어(Force Control)의 제어 축, 목표 힘(N), 감쇠, 최대 속도(m/s)를 설정합니다.', intent: '힘 제어 설정 포스 컨트롤 연마 폴리싱 조립 누르기 fc_config', unit: 'ref_ft: N/Nm, max_vel: m/s & rad/s', example: 'fc_config({false,false,true,false,false,false}, {0,0,10,0,0,0}, {1000,1000,1000,57.29,57.29,57.29}, {0.15,0.15,0.15,1.04,1.04,1.04}, "", "", 0, {0,0,0,0,0,0})' },
  fc_start: { sim3d: 'real_only', ko: '설정된 힘 제어(Force Control)를 시작합니다.', intent: '힘 제어 시작 포스 컨트롤 켜기 fc_start', example: 'fc_start()' },
  fc_stop: { sim3d: 'real_only', ko: '실행 중인 힘 제어를 종료합니다.', intent: '힘 제어 종료 포스 컨트롤 끄기 fc_stop', example: 'fc_stop()' },
  fc_wait_ft: { sim3d: 'real_only', ko: '힘/토크가 지정 범위 안에 들어올 때까지 대기합니다(접촉 감지·조립 완료).', intent: '힘 도달 대기 접촉 감지 조립 완료 fc_wait_ft', example: 'fc_wait_ft({0,0,10,0,0,0}, {0,0,2,0,0,0}, true, 0.1, 3.0)' },
  fc_guard_act: { sim3d: 'real_only', ko: '이동 중 지정한 힘 이상이 감지되면 즉시 멈추는 힘 감시(Force Guard)를 켭니다.', intent: '힘 감시 접촉 정지 파손 방지 가드 fc_guard_act', example: 'fc_guard_act({false,false,true,false,false,false}, {0,0,15,0,0,0}, "", "", 0, 0)' },
  fc_guard_deact: { sim3d: 'real_only', ko: '힘 감시(Force Guard)를 끕니다.', intent: '힘 감시 해제 fc_guard_deact', example: 'fc_guard_deact()' },
  enable_singularity_control: { sim3d: 'partial', ko: '특이점(Singularity, J5≈0°) 회피/속도 제어 보호 기능을 켭니다.', intent: '특이점 회피 5축 특이점 보호 제어 enable_singularity_control', example: 'enable_singularity_control()' },
  set_blend_ahead: { sim3d: 'real_only', ko: '연속 이동 시 선행 블렌드 비율을 설정해 사이클타임을 줄입니다.', intent: '블렌드 부드러운 연속 이동 사이클타임 단축 set_blend_ahead', example: 'set_blend_ahead(50)' },
  socket_open: { sim3d: 'real_only', ko: '비전 카메라·PC 서버와 TCP/IP 소켓 연결을 엽니다.', intent: '소켓 열기 TCP 연결 비전 카메라 PC 통신 socket_open', unit: 'timeout: ms (예: 3000)', example: 'ok = socket_open("192.168.1.100", 5000, "sock1", 3000)' },
  socket_write: { sim3d: 'real_only', ko: '열린 소켓으로 트리거 명령 문자열이나 숫자 리스트를 전송합니다.', intent: '소켓 전송 비전 트리거 명령 보내기 socket_write', example: 'socket_write("TRIG", "sock1", 3000)' },
  socket_read_string: { sim3d: 'real_only', ko: '소켓에서 문자열(예: 비전 좌표 "0.12,-0.05,15.0")을 수신합니다.', intent: '소켓 문자열 받기 비전 좌표 수신 socket_read_string', example: 'cmd = socket_read_string(200, "(", ")", "sock1", 3000)' },
  socket_close: { sim3d: 'real_only', ko: '사용이 끝난 TCP 소켓 연결을 닫습니다.', intent: '소켓 닫기 연결 종료 socket_close', example: 'socket_close("sock1")' },
  modbus_read: {
    sim3d: 'real_only',
    ko: 'BRILS 인터페이스 > Modbus/TCP에 등록된 홀딩 레지스터(4x) 신호값을 읽어옵니다 (예: OnRobot RG2 현재폭/상태).',
    intent: '모드버스 읽기 PLC 그리퍼 센서 RG2 MG10 Slave 65 modbus_read',
    unit: 'signal_name: Modbus/TCP 등록 이름 (예: "RG2_CUR_WIDTH", "RG2_STATUS")',
    example: 'cur_w = modbus_read("RG2_CUR_WIDTH")\nst = modbus_read("RG2_STATUS")',
    pitfall: 'OnRobot Compute Box(192.168.1.1, Slave ID 65) 기준 집게(RG2) 피드백은 주소 267/268, 마그네틱(MG10 참고)은 주소 256으로 다릅니다.'
  },
  modbus_write: {
    sim3d: 'real_only',
    ko: 'BRILS 인터페이스 > Modbus/TCP에 등록된 홀딩 레지스터(4x) 신호에 명령값을 씁니다 (Force·Width 먼저 기록 후 CMD=1 실행).',
    intent: '모드버스 쓰기 그리퍼 제어 PLC RG2 MG10 Slave 65 modbus_write',
    unit: 'signal_name: 등록 이름, val: 정수(0~65535)',
    example: 'modbus_write("RG2_FORCE", 100)\nmodbus_write("RG2_WIDTH", 800)\nmodbus_write("RG2_CMD", 1)',
    pitfall: '로봇 LAN2(192.168.1.15)와 Compute Box(192.168.1.1)의 끝자리가 겹치면 IP 충돌로 먹통이 됩니다. RG2는 주소 2=CMD, MG10(참고)은 주소 0=CMD입니다.'
  },
  str_split: { sim3d: 'real_only', ko: '구분자(예: ",")로 문자열을 쪼개 리스트로 만듭니다. 비전 좌표 파싱에 필수!', intent: '문자열 분리 쪼개기 CSV 콤마 비전 좌표 파싱 str_split', example: 'parts = str_split(cmd, ",")' },
  str2num: { sim3d: 'partial', ko: '문자열 숫자를 계산 가능한 Number로 변환합니다.', intent: '문자열 숫자 변환 파싱 str2num', example: 'dx = str2num(parts[1])' },
  log: { sim3d: 'full', ko: '설명 문자열과 변수 값을 컨트롤러 로그 창에 출력합니다(디버깅용).', intent: '로그 출력 디버그 값 확인 프린트 print log', example: 'log("current_pose", current)' },
  message: { sim3d: 'full', ko: '티치펜던트 화면에 작업자용 안내/알람 메시지를 표시합니다.', intent: '화면 메시지 팝업 알림 알람 작업자 안내 print message', example: 'message("3x3 팔레타이징 완료!")' }
};

// Raw verbatim 204 APIs extracted directly from https://br-studio.pages.dev/
// Format: [name, signature, category]
const RAW_204_APIS = [
  ['abort', 'abort()', 'Move'],
  ['abs', 'abs(number: num)', 'Math'],
  ['acos', 'acos(number: num)', 'Math'],
  ['asin', 'asin(number: num)', 'Math'],
  ['atan', 'atan(number: num)', 'Math'],
  ['atan2', 'atan2(number: number1, number: number2)', 'Math'],
  ['byte_list_to_double', 'byte_list_to_double(number_list: value)', 'Assist functions'],
  ['byte_list_to_float', 'byte_list_to_float(number_list: value)', 'Assist functions'],
  ['byte_list_to_int16', 'byte_list_to_int16(number_list: value)', 'Assist functions'],
  ['byte_list_to_int32', 'byte_list_to_int32(number_list: value)', 'Assist functions'],
  ['byte_list_to_uint16', 'byte_list_to_uint16(number_list: value)', 'Assist functions'],
  ['byte_list_to_uint32', 'byte_list_to_uint32(number_list: value)', 'Assist functions'],
  ['cal_fkine', 'cal_fkine(axis, tcp, wobj)', 'System'],
  ['cal_ikine', 'cal_ikine(p, q_near, tcp, wobj)', 'System'],
  ['collision_detect', 'collision_detect(level)', 'System'],
  ['combine_motion_config', 'combine_motion_config(type, ref_plane, fq, amp, el_offset, az_offset, up_height, time, path_dwell)', 'Combine move functions'],
  ['cos', 'cos(number: num)', 'Math'],
  ['deg2rad', 'deg2rad(number: num)', 'Math'],
  ['disable_acc_optimization', 'disable_acc_optimization()', 'Move optimization functions'],
  ['disable_combined_motion', 'disable_combined_motion()', 'Combine move functions'],
  ['disable_posture_control', 'disable_posture_control()', 'Move optimization functions'],
  ['disable_singularity_control', 'disable_singularity_control()', 'Move optimization functions'],
  ['disable_speed_optimization', 'disable_speed_optimization()', 'Move optimization functions'],
  ['disable_vibration_control', 'disable_vibration_control()', 'Move optimization functions'],
  ['double_to_byte_list', 'double_to_byte_list(number: value)', 'Assist functions'],
  ['enable_acc_optimization', 'enable_acc_optimization()', 'Move optimization functions'],
  ['enable_combined_motion', 'enable_combined_motion()', 'Combine move functions'],
  ['enable_posture_control', 'enable_posture_control()', 'Move optimization functions'],
  ['enable_singularity_control', 'enable_singularity_control()', 'Move optimization functions'],
  ['enable_speed_optimization', 'enable_speed_optimization()', 'Move optimization functions'],
  ['enable_vibration_control', 'enable_vibration_control()', 'Move optimization functions'],
  ['fc_config', 'fc_config(direction, ref_ft, damp, max_vel, tool, wobj, type, ft_deadzone)', 'Force functions'],
  ['fc_force_set_value', 'fc_force_set_value(direction, ref_ft)', 'Force functions'],
  ['fc_get_ft', 'fc_get_ft()', 'Force functions'],
  ['fc_guard_act', 'fc_guard_act(direction, ref_ft, tool, wobj, type, force_property)', 'Force functions'],
  ['fc_guard_deact', 'fc_guard_deact()', 'Force functions'],
  ['fc_mode_is_active', 'fc_mode_is_active()', 'Force functions'],
  ['fc_move', 'fc_move()', 'Force functions'],
  ['fc_start', 'fc_start()', 'Force functions'],
  ['fc_stop', 'fc_stop()', 'Force functions'],
  ['fc_wait_ft', 'fc_wait_ft(middle_value, range, absolute, duration, timeout)', 'Force functions'],
  ['fc_wait_logic', 'fc_wait_logic(pos, vel, force)', 'Force functions'],
  ['fc_wait_pos', 'fc_wait_pos(middle_value, range, absolute, duration, timeout)', 'Force functions'],
  ['fc_wait_vel', 'fc_wait_vel(middle_value, range, absolute, duration, timeout)', 'Force functions'],
  ['float_to_byte_list', 'float_to_byte_list(number: value)', 'Assist functions'],
  ['float2word', 'float2word(number: value)', 'Assist functions'],
  ['get_actual_joints_acceleration', 'get_actual_joints_acceleration()', 'System'],
  ['get_actual_joints_position', 'get_actual_joints_position()', 'System'],
  ['get_actual_joints_speed', 'get_actual_joints_speed()', 'System'],
  ['get_actual_joints_torque', 'get_actual_joints_torque()', 'System'],
  ['get_base', 'get_base()', 'System'],
  ['get_collision_state', 'get_collision_state()', 'System'],
  ['get_eaxis_pos', 'get_eaxis_pos(name)', 'Move'],
  ['get_flange_acceleration', 'get_flange_acceleration()', 'System'],
  ['get_flange_pose', 'get_flange_pose()', 'System'],
  ['get_flange_speed', 'get_flange_speed()', 'System'],
  ['get_function_digital_in', 'get_function_digital_in(portnum)', 'System'],
  ['get_function_digital_out', 'get_function_digital_out(portnum)', 'System'],
  ['get_function_reg_in', 'get_function_reg_in(portnum)', 'System'],
  ['get_function_reg_out', 'get_function_reg_out(number)', 'System'],
  ['get_hardware_clock', 'get_hardware_clock()', 'System'],
  ['get_home_position', 'get_home_position()', 'System'],
  ['get_operation_mode', 'get_operation_mode()', 'System'],
  ['get_program_state', 'get_program_state()', 'System'],
  ['get_robot_at_home_position_state', 'get_robot_at_home_position_state()', 'System'],
  ['get_robot_automode_protective_stop_state', 'get_robot_automode_protective_stop_state()', 'System'],
  ['get_robot_blend_move_status', 'get_robot_blend_move_status()', 'Move'],
  ['get_robot_in_reduce_mode_state', 'get_robot_in_reduce_mode_state()', 'System'],
  ['get_robot_protective_stop_state', 'get_robot_protective_stop_state()', 'System'],
  ['get_robot_safety_in', 'get_robot_safety_in(portnum)', 'System'],
  ['get_robot_safety_out', 'get_robot_safety_out(portnum)', 'System'],
  ['get_robot_state', 'get_robot_state()', 'System'],
  ['get_safety_state', 'get_safety_state()', 'System'],
  ['get_standard_analog_current_in', 'get_standard_analog_current_in(portnum)', 'System'],
  ['get_standard_analog_current_out', 'get_standard_analog_current_out(portnum)', 'System'],
  ['get_standard_analog_voltage_in', 'get_standard_analog_voltage_in(portnum)', 'System'],
  ['get_standard_analog_voltage_out', 'get_standard_analog_voltage_out(portnum)', 'System'],
  ['get_standard_digital_in', 'get_standard_digital_in(portnum)', 'System'],
  ['get_standard_digital_out', 'get_standard_digital_out(portnum)', 'System'],
  ['get_target_joints_acceleration', 'get_target_joints_acceleration()', 'System'],
  ['get_target_joints_position', 'get_target_joints_position()', 'System'],
  ['get_target_joints_speed', 'get_target_joints_speed()', 'System'],
  ['get_target_joints_torque', 'get_target_joints_torque()', 'System'],
  ['get_tcp_acceleration', 'get_tcp_acceleration()', 'System'],
  ['get_tcp_force', 'get_tcp_force()', 'System'],
  ['get_tcp_force_tool', 'get_tcp_force_tool(tool)', 'System'],
  ['get_tcp_offset', 'get_tcp_offset()', 'System'],
  ['get_tcp_pose', 'get_tcp_pose()', 'System'],
  ['get_tcp_pose_coord', 'get_tcp_pose_coord(tool, wobj)', 'System'],
  ['get_tcp_speed', 'get_tcp_speed()', 'System'],
  ['get_tool_analog_voltage_in', 'get_tool_analog_voltage_in(portnum)', 'System'],
  ['get_tool_button_status', 'get_tool_button_status()', 'Move'],
  ['get_tool_data', 'get_tool_data(name)', 'System'],
  ['get_tool_digital_in', 'get_tool_digital_in(portnum)', 'System'],
  ['get_tool_digital_out', 'get_tool_digital_out(portnum)', 'System'],
  ['get_tool_load', 'get_tool_load(name)', 'System'],
  ['get_value', 'get_value(string: name)', 'System'],
  ['get_wobj', 'get_wobj(name)', 'System'],
  ['hand_teach', 'hand_teach()', 'Move'],
  ['int16_to_byte_list', 'int16_to_byte_list(number: value)', 'Assist functions'],
  ['int32_to_byte_list', 'int32_to_byte_list(number: value)', 'Assist functions'],
  ['is_moving', 'is_moving()', 'System'],
  ['is_valid', 'is_valid(value)', 'Assist functions'],
  ['list_len', 'list_len(value)', 'Assist functions'],
  ['list2str', 'list2str(number_list: a)', 'Math'],
  ['log', 'log(describe, val)', 'Debug'],
  ['message', 'message(describe)', 'Debug'],
  ['modbus_read', 'modbus_read(signal_name)', 'Modbus'],
  ['modbus_set_frequency', 'modbus_set_frequency(signal_name, frequency)', 'Modbus'],
  ['modbus_write', 'modbus_write(signal_name, val)', 'Modbus'],
  ['modbus_write_multiple_coils', 'modbus_write_multiple_coils(slave_num, name, len, byte_list)', 'Modbus'],
  ['modbus_write_multiple_regs', 'modbus_write_multiple_regs(slave_num, name, len, word_list)', 'Modbus'],
  ['move_circle', 'move_circle(p1, p2, v, a, rad, mode, q_near, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['move_circle_eaxis', 'move_circle_eaxis(p1, p2, v, a, rad=0, mode, q_near, tool, wobj, eaxis_scheme_name, epos, eaxis_v, block=true, Op, def_acc=false)', 'Move'],
  ['move_eaxis', 'move_eaxis(eaxis_scheme_name, pos, v, block=true, Op, def_acc=false)', 'Move'],
  ['move_fixed', 'move_fixed(tcp, wobj, axis, timer, eaxis_scheme_name, eaxis_pos, eaxis_max_vel, block=true, Op)', 'Move'],
  ['move_spiral', 'move_spiral(p1, p2, rev, len, radius, mode, v, a, q_near, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['movec', 'movec(p1, p2, v, a, rad, mode, q_near, tool, wobj, block=true, Op, def_acc=false, arc_radi)', 'Move'],
  ['movec_eaxis', 'movec_eaxis(p1, p2, v, a, rad=0, mode, q_near, tool, wobj, eaxis_scheme_name, epos, eaxis_v, block=true, Op, def_acc=false)', 'Move'],
  ['movej_pose2', 'movej_pose2(p, v, a, rad=0, q_near, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['movej_pose2_eaxis', 'movej_pose2_eaxis(p, v, a, rad=0, q_near, tool, wobj, eaxis_scheme_name, epos, eaxis_v, block=true, Op, def_acc=false)', 'Move'],
  ['movej2', 'movej2(q, v, a, rad, block=true, Op, def_acc=false)', 'Move'],
  ['movej2_eaxis', 'movej2_eaxis(axis, v, a, rad=0, eaxis_scheme_name, epos, eaxis_v, block=true, Op, def_acc=false)', 'Move'],
  ['movel', 'movel(p, v, a, rad, q_near, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['movel_eaxis', 'movel_eaxis(p, v, a, rad=0, q_near, tool, wobj, eaxis_scheme_name, epos, eaxis_v, block=true, Op, def_acc=false)', 'Move'],
  ['num2str', 'num2str(num, precision)', 'Math'],
  ['path_offset_cal', 'path_offset_cal(path_type, path_point, wobj, tool, path_offset)', 'Move'],
  ['path_retract', 'path_retract(tool_rotation, path_rotation, weld_rotation, tool_z_offset, path_type_list, plane_normals, average_height)', 'Move'],
  ['pose_distance', 'pose_distance(pose: p1, pose: p2)', 'Math'],
  ['pose_inv', 'pose_inv(pose: p1)', 'Math'],
  ['pose_offset', 'pose_offset(pose: p1, pose: p2)', 'Math'],
  ['pose_trans', 'pose_trans(pose: p1, pose: p2)', 'Math'],
  ['pow', 'pow(number: base, number: exponent)', 'Math'],
  ['rad2deg', 'rad2deg(number: num)', 'Math'],
  ['reach_check', 'reach_check(base, tool, wobj, ref_pos, check_points)', 'Move'],
  ['read_data_485', 'read_data_485()', 'CAN/485'],
  ['read_data_can', 'read_data_can()', 'CAN/485'],
  ['read_encoder_count', 'read_encoder_count()', 'System'],
  ['read_raw_data_485', 'read_raw_data_485(len, timeout)', 'CAN/485'],
  ['read_raw_data_can', 'read_raw_data_can()', 'CAN/485'],
  ['read_reg', 'read_reg(num, type, in_out)', 'System'],
  ['replay', 'replay(name, v, mode)', 'Move'],
  ['set_blend_ahead', 'set_blend_ahead(per)', 'Move optimization functions'],
  ['set_data_frequence', 'set_data_frequence(freq)', 'Communication'],
  ['set_digital_output_mode', 'set_digital_output_mode(portnum, type, freq, duty_cycle)', 'System'],
  ['set_global_speed', 'set_global_speed(speed)', 'System'],
  ['set_load_data', 'set_load_data(load)', 'System'],
  ['set_rsm_path_len', 'set_rsm_path_len(len)', 'Move'],
  ['set_standard_analog_current_out', 'set_standard_analog_current_out(portnum, val, block)', 'System'],
  ['set_standard_analog_voltage_out', 'set_standard_analog_voltage_out(portnum, val)', 'System'],
  ['set_standard_digital_out', 'set_standard_digital_out(portnum, val)', 'System'],
  ['set_tool_data', 'set_tool_data(name, tool_offset, load, inertia_tensor)', 'System'],
  ['set_tool_digital_out', 'set_tool_digital_out(portnum, val)', 'System'],
  ['set_value', 'set_value(string: name, value)', 'System'],
  ['set_wobj_offset', 'set_wobj_offset(val, wobj_offset)', 'System'],
  ['sin', 'sin(number: num)', 'Math'],
  ['single_brake_control', 'single_brake_control(num, mode)', 'System'],
  ['sleep', 'sleep(time)', 'System'],
  ['socket_close', 'socket_close(name="socket1")', 'Communication'],
  ['socket_open', 'socket_open(ip, port, name="socket1", timeout=3000)', 'Communication'],
  ['socket_read_byte_list', 'socket_read_byte_list(head, len, tail, name="socket1", timeout=3000)', 'Communication'],
  ['socket_read_num', 'socket_read_num(count, name="socket1", timeout=3000)', 'Communication'],
  ['socket_read_str_num', 'socket_read_str_num(name="socket1", timeout=3000)', 'Communication'],
  ['socket_read_string', 'socket_read_string(length, prefix="", subfix="", name="socket1", timeout=3000)', 'Communication'],
  ['socket_write', 'socket_write(msg_send, name="socket1", timeout=3000)', 'Communication'],
  ['socket_write_byte_list', 'socket_write_byte_list(list, head, tail, name="socket1", timeout=3000)', 'Communication'],
  ['speed_stop', 'speed_stop()', 'Move'],
  ['speedj', 'speedj(axis_speed, a, t=-1)', 'Move'],
  ['speedl', 'speedl(position_speed, a, t=-1)', 'Move'],
  ['spline', 'spline(p_list, v, a, tool, wobj, block=true, Op, rad, def_acc=false)', 'Move'],
  ['sqrt', 'sqrt(number: num)', 'Math'],
  ['start_record_track', 'start_record_track(name, mode, tool, wobj)', 'System'],
  ['stop_record_track', 'stop_record_track()', 'System'],
  ['str_at', 'str_at(string: str1, number: index)', 'String'],
  ['str_cat', 'str_cat(string: str1, string: str2)', 'String'],
  ['str_cmp', 'str_cmp(string: str1, string: str2)', 'String'],
  ['str_del', 'str_del(string: str, number: index, number: num)', 'String'],
  ['str_find', 'str_find(string: str1, string: str2)', 'String'],
  ['str_insert', 'str_insert(string: str1, number: index, number: num, string: str2)', 'String'],
  ['str_len', 'str_len(string: str)', 'String'],
  ['str_split', 'str_split(string: str1, string: separator)', 'String'],
  ['str_substr', 'str_substr(string: str, number: index, number: num)', 'String'],
  ['str2list', 'str2list(string: s)', 'Math'],
  ['str2num', 'str2num(string: s)', 'Math'],
  ['sub_program', 'sub_program(program_name, tree_name)', 'System'],
  ['tan', 'tan(number: num)', 'Math'],
  ['tcp_move', 'tcp_move(pose_offset, v, a, rad, tool, block=true, Op, def_acc=false)', 'Move'],
  ['tcp_move_2p', 'tcp_move_2p(p1, p2, v, a, rad, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['timer_end', 'timer_end(timer_list)', 'System'],
  ['timer_start', 'timer_start()', 'System'],
  ['tool_read_data_485', 'tool_read_data_485()', 'CAN/485'],
  ['tool_read_raw_data_485', 'tool_read_raw_data_485(len, timeout)', 'CAN/485'],
  ['tool_write_data_485', 'tool_write_data_485(value)', 'CAN/485'],
  ['tool_write_raw_data_485', 'tool_write_raw_data_485(value)', 'CAN/485'],
  ['uint16_to_byte_list', 'uint16_to_byte_list(number: value)', 'Assist functions'],
  ['uint32_to_byte_list', 'uint32_to_byte_list(number: value)', 'Assist functions'],
  ['wobj_move', 'wobj_move(pose_offset, v, a, rad, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['wobj_move_2p', 'wobj_move_2p(p1, p2, v, a, rad, tool, wobj, block=true, Op, def_acc=false)', 'Move'],
  ['word2float', 'word2float(number: word_H, number: word_L)', 'Assist functions'],
  ['write_data_485', 'write_data_485(value)', 'CAN/485'],
  ['write_data_can', 'write_data_can(id, value)', 'CAN/485'],
  ['write_raw_data_485', 'write_raw_data_485(value)', 'CAN/485'],
  ['write_raw_data_can', 'write_raw_data_can(id, value)', 'CAN/485'],
  ['write_reg', 'write_reg(num, type, val)', 'System']
];

function inferAutoDesc(name, cat) {
  if (name.startsWith('byte_list_to_')) return `바이트 리스트를 ${name.replace('byte_list_to_', '').toUpperCase()} 숫자로 변환합니다 (통신 패킷 디코딩).`;
  if (name.endsWith('_to_byte_list')) return `${name.replace('_to_byte_list', '').toUpperCase()} 숫자를 바이트 리스트로 변환합니다 (통신 패킷 인코딩).`;
  if (name.startsWith('enable_')) return `${name.replace('enable_', '').replace(/_/g, ' ')} 모션 최적화 보호 기능을 켭니다.`;
  if (name.startsWith('disable_')) return `${name.replace('disable_', '').replace(/_/g, ' ')} 모션 최적화 기능을 끕니다.`;
  if (name.startsWith('get_actual_joints_')) return `현재 6축 관절의 실제 ${name.replace('get_actual_joints_', '')} 값을 반환합니다.`;
  if (name.startsWith('get_target_joints_')) return `목표 6축 관절의 지령 ${name.replace('get_target_joints_', '')} 값을 반환합니다.`;
  if (name.startsWith('get_flange_')) return `로봇 플랜지(6축 끝단)의 현재 ${name.replace('get_flange_', '')} 정보를 반환합니다.`;
  if (name.startsWith('get_tcp_')) return `현재 TCP(툴 끝점)의 ${name.replace('get_tcp_', '')} 정보를 반환합니다.`;
  if (name.includes('analog_current')) return '컨트롤러 표준 아날로그 전류(mA) I/O를 읽거나 출력합니다 (1-based 포트).';
  if (name.includes('analog_voltage')) return '컨트롤러 또는 툴 아날로그 전압(V) I/O를 읽거나 출력합니다 (1-based 포트).';
  if (name.includes('_eaxis')) return '외부축(7축 리니어 레일/포지셔너)과 로봇 암을 동기화해 이동합니다.';
  if (name.startsWith('socket_')) return 'TCP/IP 소켓 통신으로 외부 PC·비전 카메라와 데이터를 송수신합니다 (timeout: ms).';
  if (name.startsWith('modbus_')) return 'Modbus TCP/RTU 마스터 통신으로 주변 설비·그리퍼 레지스터를 제어합니다.';
  if (name.includes('485')) return 'RS-485 시리얼(컨트롤러 또는 손목 툴 포트)로 전동 그리퍼·센서와 통신합니다.';
  if (name.includes('can')) return 'CAN 버스로 외부 액추에이터·모듈과 프레임을 송수신합니다.';
  if (name.startsWith('str_')) return '문자열 파싱·검색·비교·조합을 수행합니다 (인덱스 1-based).';
  if (name.startsWith('fc_')) return '힘/토크 센서 기반 Force Control(힘 제어) 파라미터를 설정하거나 상태를 확인합니다.';
  if (cat === 'Math') return `수학/삼각/형변환 연산 함수 (${name})입니다.`;
  return `${cat} 카테고리의 BRILS/DUCO 공식 Lua Script API (${name})입니다.`;
}

function inferAutoIntent(name, cat) {
  const map = {
    'Move': '이동 모션 경로 궤적 외부축',
    'Math': '수학 각도 좌표 계산 변환',
    'System': '시스템 상태 조회 I/O 안전 레지스터 좌표계',
    'Force functions': '힘 제어 포스 토크 연마 조립 접촉',
    'Combine move functions': '위빙 복합 운동 용접 패턴',
    'Move optimization functions': '최적화 진동 특이점 가감속 블렌드',
    'Communication': '소켓 TCP 통신 비전 카메라 PC',
    'Modbus': '모드버스 PLC 그리퍼 통신',
    'CAN/485': 'RS485 CAN 시리얼 손목 툴 그리퍼 통신',
    'Assist functions': '바이트 워드 변환 통신 패킷 리스트 길이',
    'String': '문자열 파싱 비전 데이터 자르기 비교',
    'Debug': '디버그 로그 출력 메시지'
  };
  return `${name.replace(/_/g, ' ')} ${map[cat] || ''}`;
}

export const APIS = RAW_204_APIS.map(([name, sig, cat]) => {
  const m = API_META[name] || {};
  return {
    name,
    sig,
    cat,
    core12: Boolean(m.core12),
    sim3d: m.sim3d || 'real_only',
    ko: m.ko || inferAutoDesc(name, cat),
    intent: (m.intent || inferAutoIntent(name, cat)) + ' ' + name + ' ' + cat,
    unit: m.unit || (cat === 'Move' ? 'm, m/s, m/s², rad' : cat === 'Communication' ? 'timeout: ms' : ''),
    example: m.example || sig.replace(/number: |string: |pose: |number_list: /g, ''),
    pitfall: m.pitfall || ''
  };
});

// Complete DUCO 1-based Interface & CIO Function Code Reference (Verbatim from br-studio.pages.dev)
export const IO_REFERENCE = {
  channels: [
    { tab: 'DIO', inRange: '1 ~ 16', outRange: '1 ~ 16', storage: 'project_setting.json', apis: ['get_standard_digital_in(1..16)', 'set_standard_digital_out(1..16, bool)', 'get_standard_digital_out(1..16)'], note: '3D 랩 DI_0..4 = 실장비 DIO IN 1..5 (1-based 주의!)' },
    { tab: 'CIO', inRange: '1 ~ 8', outRange: '1 ~ 8', storage: 'DUCO Project (기능코드)', apis: ['get_function_digital_in(1..8)', 'get_function_digital_out(1..8)', 'get_function_reg_in(1..8)', 'get_function_reg_out(1..8)'], note: '제어기 전용 시스템 신호(실행/정지/홈/충돌/자동모드)' },
    { tab: 'BOOL', inRange: '1 ~ 64', outRange: '1 ~ 64', storage: 'project_setting.json', apis: ['read_reg(num, type, in_out)', 'write_reg(num, type, val)'], note: 'PROFINET / EtherNet-IP 비트 레지스터' },
    { tab: 'WORD', inRange: '1 ~ 64', outRange: '1 ~ 64', storage: 'project_setting.json', apis: ['read_reg(7, 2, 0)', 'write_reg(7, 2, 100)'], note: 'PROFINET / EtherNet-IP 정수(16-bit) 레지스터 (type=2)' },
    { tab: 'FLOAT', inRange: '1 ~ 64', outRange: '1 ~ 64', storage: 'project_setting.json', apis: ['read_reg(num, type, in_out)', 'write_reg(num, type, val)'], note: 'PROFINET / EtherNet-IP 실수(좌표·토크 전송)' }
  ],
  cioIn: [
    { code: 2, label: '실행 (Run)' },
    { code: 3, label: '일시 중지 (Pause)' },
    { code: 4, label: '중지 (Stop)' },
    { code: 5, label: '가르치기 (Teach)' },
    { code: 6, label: '콜리전 리셋 (Collision Reset)' },
    { code: 7, label: '전원 켜기 (Power On)' },
    { code: 8, label: '사용 (Enable)' },
    { code: 9, label: '전원 끄기 (Power Off)' },
    { code: 10, label: '비활성화 (Disable)' },
    { code: 11, label: '셧다운 (Shutdown)' },
    { code: 12, label: '포즈 기록 (Record Pose)' },
    { code: 13, label: '홈 (Home)' },
    { code: 14, label: '이동 중단 (Move Stop)' },
    { code: 15, label: '저속 모드 (Reduced Speed)' }
  ],
  cioOut: [
    { code: 1, label: '로봇 파워 (Power)' },
    { code: 2, label: '유휴 (Idle)' },
    { code: 3, label: '실행 중 (Running)' },
    { code: 4, label: '일시 중지 (Paused)' },
    { code: 5, label: '마침 (Done)' },
    { code: 6, label: '프로피넷 연결 끊기 (PROFINET Disconnected)' },
    { code: 7, label: '홈 (At Home)' },
    { code: 8, label: '충돌 (Collision)' },
    { code: 9, label: '자동 모드 (Auto Mode)' },
    { code: 10, label: '전원 끄기 (Power Off)' },
    { code: 11, label: '비활성화 (Disabled)' },
    { code: 12, label: '로봇 이동 (Moving)' },
    { code: 13, label: '이더넷 연결 끊기 (Ethernet Disconnected)' },
    { code: 14, label: '이동 중단됨 (Move Stopped)' },
    { code: 15, label: '저속 모드 (Reduced Mode)' },
    { code: 16, label: '처리 (Processing)' }
  ],
  modbusStandards: [
    { item: 'IP 주소', analogy: '동·호수 (기기 고유번호)', standard: '서브넷 대역 동일 + 끝자리 호수 중복 금지', example: '로봇 LAN1 .3.20 / LAN2 .1.15 / 그리퍼 .1.1 / PLC .1.20' },
    { item: '서브넷 마스크', analogy: '통신 허용 구역', standard: '망 분리 없는 동일 LAN은 255.255.255.0 고정', example: '255.255.255.0 (C클래스 254대)' },
    { item: '포트 (Port)', analogy: '프로토콜별 출입문', standard: 'Modbus TCP 전용 표준 포트 502 개방', example: 'BRILS 서버 192.168.3.20 : 502 (활성화)' },
    { item: '역할 · Slave ID', analogy: '지시(Client) vs 수신(Server)', standard: '양측 Client/Server 대칭 + 장치 Slave ID 일치', example: 'OnRobot Compute Box = Slave ID 65 (Holding 4x)' }
  ],
  brilsLanSplit: [
    { port: 'LAN1', mode: '고정 IP', ip: '192.168.3.20', mask: '255.255.255.0', role: '엔지니어링 PC 접속 · 중앙관리(:7200) · 티칭UI(:7000) · Modbus 서버(502)' },
    { port: 'LAN2', mode: '고정 IP', ip: '192.168.1.15', mask: '255.255.255.0', role: 'OnRobot Compute Box(192.168.1.1) 직결 전용 (끝자리 .1 충돌 방지!)' }
  ],
  onrobotRegs: [
    { name: 'RG2_FORCE', addr: '0', dir: 'Write', rg2: 'Force (파지력, 예: 100)', mg10: 'CMD (동작 명령 · 툴 교체 혼동 주의!)' },
    { name: 'RG2_WIDTH', addr: '1', dir: 'Write', rg2: '목표 폭 (예: 800 열기 / 20 닫기)', mg10: 'Force (자력 세기, 예: 200 / 0)' },
    { name: 'RG2_CMD', addr: '2', dir: 'Write', rg2: 'CMD 실행 (1 쓰면 동작 시작)', mg10: '(미사용)' },
    { name: '(MG10 참고)', addr: '256', dir: 'Read', rg2: '(미사용)', mg10: 'Status (자석 흡착/해제 피드백)' },
    { name: 'RG2_CUR_WIDTH', addr: '267', dir: 'Read', rg2: '현재 폭 (예: 98 — 파지 여부 확인)', mg10: '(미사용)' },
    { name: 'RG2_STATUS', addr: '268', dir: 'Read', rg2: '동작 상태 (예: 2 — 완료/에러 확인)', mg10: '(미사용)' }
  ]
};
