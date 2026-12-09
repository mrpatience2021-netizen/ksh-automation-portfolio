export interface BrilsFieldProcessItem {
  id: string;
  code: string;
  recipeId: string;
  recipeNum: string;
  category: '물류 · AMR' | 'PLC · 체결' | '정밀 · 용접';
  title: string;
  subtitle: string;
  mediaType: 'video' | 'image';
  mediaSrc: string;
  posterSrc?: string;
  speedTag: string;
  observation: string;
  luaMapping: string;
  setupSummary: {
    globals: string;
    ioPins: string;
    poses: string;
  };
  apiTags: string[];
}

export interface BrilsPhysicalAiItem {
  id: string;
  badge: string;
  title: string;
  mediaType: 'video' | 'image';
  mediaSrc: string;
  posterSrc?: string;
  insight: string;
  tags: string[];
}

export const BRILS_VISIT_META = {
  date: '2026.12.09',
  location: '인천 송도 BRILS(브릴스) 본사 쇼룸',
  reelSrc: '/media/brils/brils_highlight_reel.mp4',
  reelPoster: '/media/brils/brils_highlight_reel.jpg',
  architecturePhoto: '/media/brils/modular_platform.jpg',
  showroomPhoto: '/media/brils/showroom_palletizing.jpg',
  keyTakeaways: [
    '브릴스 3-Layer 모듈화 플랫폼: 자체·파트너 로봇(두산·UR·FANUC·ABB 등)을 Plug & Play 어댑터와 온디바이스·피지컬 AI 모듈로 표준화',
    '현장 핵심은 단일 모션이 아니라 인터페이스(진공 DO/DI · AMR 출차 인터록 · 리니어/PLC 동기화 · 아크 이상 복귀)의 무결성',
    '쇼룸 시연 6대 공정을 BRILS Lua Workbench(#17~#22) 스크립트와 3단계 셋업 지시서로 1:1 재구현 및 린터 0-에러 검증 완료',
  ],
};

export const BRILS_FIELD_PROCESSES: BrilsFieldProcessItem[] = [
  {
    id: 'box-palletizing',
    code: 'PROCESS A · RECIPE #17',
    recipeId: 'r17_field_box_palletizing',
    recipeNum: '17',
    category: '물류 · AMR',
    title: '협동로봇 박스 팔레타이징 (비전 보정 · 진공 그리퍼)',
    subtitle: '오버헤드 비전 정렬 → 진공 흡착(DO1)/확인(DI1) → 2×2×2 다단 적재',
    mediaType: 'video',
    mediaSrc: '/media/brils/box_palletizing.mp4',
    posterSrc: '/media/brils/box_palletizing.jpg',
    speedTag: '2.2x 편집 · 10s',
    observation:
      '작업자가 박스를 일부러 비틀어 놓아도 상부 비전 카메라가 각도를 보정해 진공 그리퍼로 정확히 파지하고, 안전 높이로 수직 이송해 2단 팔레트에 적재하는 표준 물류 셀입니다.',
    luaMapping:
      '::MAIN_LOOP:: 기반 box_cnt 행/열/단 오프셋 자동 계산 + ::WAIT_VAC:: 2초 타임아웃 감시 + 진공 해제 시 에어 블로우(DO2) 0.15초 펄스.',
    setupSummary: {
      globals: 'pallet_run · box_cnt(유지) · pallet_done',
      ioPins: 'DI1 진공압 OK · DO1 흡착 · DO2 블로우',
      poses: 'home_box · p_box_pick · p_pallet_origin',
    },
    apiTags: ['::MAIN_LOOP::', 'pose_trans', 'movel', 'timer_start', 'DO1/DI1'],
  },
  {
    id: 'amr-handshake',
    code: 'PROCESS B · RECIPE #18',
    recipeId: 'r18_field_amr_handshake',
    recipeNum: '18',
    category: '물류 · AMR',
    title: '협동로봇-AMR 팔레트 도킹 · 리프팅 · 출차 연동',
    subtitle: 'AMR 하부 자율 도킹 → 적재 완료 핸드셰이크 → 리프팅·90° 회전 출차',
    mediaType: 'video',
    mediaSrc: '/media/brils/amr_handshake.mp4',
    posterSrc: '/media/brils/amr_handshake.jpg',
    speedTag: '2-Cut 2.3x · 11.8s',
    observation:
      '팔레타이징이 완료되어 로봇이 안전 홈 자세로 물러나면, 저상형 AMR이 팔레트 하부로 정밀 도킹해 통째로 리프팅한 뒤 90° 회전해 물류 구역으로 자율 출차합니다.',
    luaMapping:
      'get_value("pallet_done") 감지 → home_amr_safe 완전 후퇴 → DI2(도킹) 확인 → DO2(출차 허가) 송신 → DI3(안전 이탈) 확인 후 box_cnt 초기화.',
    setupSummary: {
      globals: 'pallet_done · amr_call_req · amr_ready · box_cnt',
      ioPins: 'DI2 AMR 도킹 · DI3 출차 완료 · DO2 출차 허가',
      poses: 'home_amr_safe (AMR 간섭 회피 안전 홈)',
    },
    apiTags: ['get_value', 'set_value', 'goto', 'DI2/DI3', 'DO2'],
  },
  {
    id: 'linear-plc-cell',
    code: 'PROCESS C · RECIPE #19',
    recipeId: 'r19_field_linear_plc_cell',
    recipeNum: '19',
    category: 'PLC · 체결',
    title: '리니어 스테이지 + PLC · HMI 통합 체결 워크셀',
    subtitle: '외부 리니어 축 위치완료(DI3) → 다점 체결 · 토크 OK(DI4) → HMI 보고',
    mediaType: 'video',
    mediaSrc: '/media/brils/linear_plc_cell.mp4',
    posterSrc: '/media/brils/linear_plc_cell.jpg',
    speedTag: '2.2x 편집 · 10.2s',
    observation:
      '단일 테이블 안에 PLC, 전면 HMI, 티치펜던트, 리니어 스테이지, 협동로봇이 모두 통합되어 제조 현장의 최소 단위 자동화 통신·인터록 구조를 한눈에 보여주는 실증 셀입니다.',
    luaMapping:
      '::WAIT_LINEAR_POS::(DI3 정위치) 대기 후 다점 체결 루프 실행, 각 포인트마다 DO3(드라이버 기동) + ::WAIT_TORQUE_OK::(DI4 3초 감시) 통과 시 DO4 완료 펄스 출력.',
    setupSummary: {
      globals: 'cell_auto_run · screw_ok_cnt(유지) · torque_ng_flag',
      ioPins: 'DI3 리니어 완료 · DI4 토크 OK · DO3 체결 · DO4 완료',
      poses: 'home_cell · p_linear_work',
    },
    apiTags: ['DI3/DI4', 'DO3/DO4', 'pose_trans', 'timer_end', 'PLC/HMI'],
  },
  {
    id: 'contour-dispensing',
    code: 'PROCESS D · RECIPE #20',
    recipeId: 'r20_field_contour_dispensing',
    recipeNum: '20',
    category: '정밀 · 용접',
    title: '정밀 사각 외곽 경로 추종 (디스펜싱 · 실링)',
    subtitle: '지그 위 시편 4코너 연속 movel 보간 · 블렌드 반경 속도 제어',
    mediaType: 'video',
    mediaSrc: '/media/brils/contour_dispensing.mp4',
    posterSrc: '/media/brils/contour_dispensing.jpg',
    speedTag: '1.0x 정속 · 7.6s',
    observation:
      '블랙 가공 지그 위 사각 시편의 테두리를 로봇 TCP가 4개 코너에서 멈칫거림 없이 일정 선속도로 연속 추종하는 고정밀 경로 제어 시연입니다.',
    luaMapping:
      'enable_singularity_control() + set_blend_ahead() 선행 블렌딩 활성화 후 DO1 토출 ON 상태에서 p_corner_1~4 연속 movel(rad) 보간 루프 수행.',
    setupSummary: {
      globals: 'dispense_start · dispense_cnt(유지)',
      ioPins: 'DO1 디스펜서/실링 토출 밸브',
      poses: 'home_disp · p_corner_1 ~ p_corner_4 (5점)',
    },
    apiTags: ['movel(rad)', 'set_blend_ahead', 'enable_singularity_control', 'DO1'],
  },
  {
    id: 'tcp-pivot-check',
    code: 'PROCESS E · RECIPE #21',
    recipeId: 'r21_field_tcp_pivot_check',
    recipeNum: '21',
    category: '정밀 · 용접',
    title: 'TCP ±0.03mm 반복정밀도 피벗 검증',
    subtitle: '고정 핀 끝점 TCP 좌표 유지 상태에서 Rx · Ry · Rz 자세 회전 제어',
    mediaType: 'video',
    mediaSrc: '/media/brils/tcp_pivot_check.mp4',
    posterSrc: '/media/brils/tcp_pivot_check.jpg',
    speedTag: '1.2x · 9.3s',
    observation:
      '작업대 기준 핀 꼭짓점과 로봇 툴팁을 ±0.03mm 수준으로 맞댄 채, 끝점 위치(XYZ)는 고정하고 손목 자세(Rx/Ry/Rz)만 회전시켜 TCP 캘리브레이션 정밀도를 검증하는 시연입니다.',
    luaMapping:
      'deg2rad()로 기울기/회전 각도를 라디안 변환하고 pose_trans(p_tcp_pin, {0,0,0,drx,dry,drz}) 순수 회전 피벗 실행 후 pose_distance()로 오차 로깅.',
    setupSummary: {
      globals: 'tcp_test_run · tcp_pass_cnt(유지)',
      ioPins: '순수 기구학·TCP 검증 (별도 I/O 불필요)',
      poses: 'home_tcp · p_tcp_pin (핀 끝점 접촉점)',
    },
    apiTags: ['deg2rad', 'pose_trans', 'movel', 'pose_distance', '±0.03mm'],
  },
  {
    id: 'cobot-welding',
    code: 'PROCESS F · RECIPE #22',
    recipeId: 'r22_field_cobot_welding',
    recipeNum: '22',
    category: '정밀 · 용접',
    title: '협동로봇 아크 용접 셀 (토치 · 마그네틱 지그 · 위빙)',
    subtitle: '지그 클램프(DI5) → 프리가스(DO5)/아크(DO6) → 위빙 용접 · 이상 복귀',
    mediaType: 'image',
    mediaSrc: '/media/brils/cobot_welding.jpg',
    speedTag: '현장 실물 사진',
    observation:
      '협동로봇 손목에 직접교시 버튼 모듈과 용접 토치가 결합되어 있고, 다공 용접 정반 위에 황색 마그네틱 지그 3점으로 모재를 고정하는 실전 아크 용접 워크셀입니다.',
    luaMapping:
      'DI5(지그 준비) → DO5(보호가스) → DO6(아크 점화) → ::WAIT_ARC_ON::(DI6 2초 감시) → combine_motion_config() 위빙 용접, 이상 시 ::WELD_ABORT:: 즉시 차단·안전 후퇴.',
    setupSummary: {
      globals: 'weld_auto_run · weave_enable(유지) · weld_alarm',
      ioPins: 'DI5 지그 · DI6 아크 OK · DO5 가스 · DO6 아크',
      poses: 'home_weld · p_weld_start · p_weld_end',
    },
    apiTags: ['combine_motion_config', 'enable_combined_motion', 'DI5/DI6', 'DO5/DO6'],
  },
];

export const BRILS_PHYSICAL_AI_GALLERY: BrilsPhysicalAiItem[] = [
  {
    id: 'swarm-cobots',
    badge: 'PHYSICAL AI · 01',
    title: 'BRILS 6축 협동로봇 군집 동기화 데모',
    mediaType: 'video',
    mediaSrc: '/media/brils/swarm_cobots.mp4',
    posterSrc: '/media/brils/swarm_cobots.jpg',
    insight:
      '브릴스 자체 조립·생산 협동로봇 라인업 7대 이상이 일제히 동기화 동작하는 시연. 단일 로봇 티칭을 넘어 다축 동기 제어와 하드웨어 표준화 역량을 체감한 장면입니다.',
    tags: ['자체 협동로봇 라인업', '다축 동기화', 'Plug & Play'],
  },
  {
    id: 'quadruped-stairs',
    badge: 'PHYSICAL AI · 02',
    title: '4족 보행 로봇 비정형 계단 자율 등반 · 하강',
    mediaType: 'video',
    mediaSrc: '/media/brils/quadruped_stairs.mp4',
    posterSrc: '/media/brils/quadruped_stairs.jpg',
    insight:
      '평지 바퀴형 AMR이 진입하기 어려운 계단·단차 지형을 4족 보행 로봇이 실시간 밸런스 제어로 오르내리는 시연. 향후 설비 무인 순찰·위험구역 점검 확장성을 확인했습니다.',
    tags: ['4족 보행 제어', '비정형 지형 극복', '무인 순찰'],
  },
  {
    id: 'wheeled-humanoid',
    badge: 'PHYSICAL AI · 03',
    title: '휠 기반 양팔 휴머노이드 (Embodied Intelligent Robot)',
    mediaType: 'image',
    mediaSrc: '/media/brils/wheeled_humanoid.jpg',
    insight:
      'AMR 모바일 베이스 위에 5지 다관절 로봇 핸드와 양팔 매니퓰레이터를 결합한 차세대 Embodied AI 플랫폼. 고정식 워크셀에서 모바일 양팔 자동화로의 전환 흐름을 직접 확인했습니다.',
    tags: ['Embodied AI', '양팔 매니퓰레이터', '모바일 베이스'],
  },
  {
    id: 'showroom-twin',
    badge: 'SHOWROOM · 04',
    title: '송도 쇼룸 디지털트윈 · 물류 자동화 전경',
    mediaType: 'image',
    mediaSrc: '/media/brils/showroom_palletizing.jpg',
    insight:
      '실물 협동로봇 팔레타이징 바로 옆에 디지털트윈 모니터링 화면과 AMR·무인지게차 라인이 나란히 배치되어, 현장 제어(PLC/로봇)와 관제(AI/트윈)의 통합 구조를 확인했습니다.',
    tags: ['디지털 트윈', '물류 AMR 연계', '통합 관제'],
  },
];
