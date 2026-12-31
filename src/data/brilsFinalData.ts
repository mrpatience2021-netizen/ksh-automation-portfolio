import type { PortableLabConfig } from '@/data/portableLabs';

export interface AutomationProjectItem {
  id: string;
  code: string;
  status: string;
  period: string;
  title: string;
  subtitle: string;
  href?: string;
  active?: boolean;
  tags: string[];
}

export interface BrilsFinalGalleryItem {
  id: string;
  tag: string;
  title: string;
  caption: string;
  image: string;
  isCertificate?: boolean;
}

export interface BrilsFinalVideoItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  duration: string;
  src: string;
  poster?: string;
  hasAudio?: boolean;
  timeline?: { time: string; text: string; tone: string }[];
}

export interface BrilsFinalPouItem {
  name: string;
  rungs: string;
  role: string;
  details: string;
}

export const AUTOMATION_PROJECTS: AutomationProjectItem[] = [
  {
    id: 'brils-final-2026',
    code: 'PROJECT 01 · GRADUATION',
    status: '300H 공식 수료 · 실기 완성',
    period: '2026.10.27 ~ 2026.12.31',
    title: '중소 프랜차이즈 물류센터 컨베이어 출고 자동화 시스템',
    subtitle: 'MELSEC R04ENCPU(3-POU 95 Rung) · RD77MS2 서보 · BRILS 6축 협동로봇 · OnRobot RG2 · TCP 5010',
    active: true,
    tags: ['R04ENCPU', 'BRILS v5.0 Lua', 'TCP 5010', '2×2 팔레타이징'],
  },
];

export const BRILS_FINAL_META = {
  certNumber: '제 T2026023-002 호',
  issueDate: '2026. 12. 31.',
  organization: '대한상공회의소 충남인력개발원 (천안기술교육센터) × BRILS',
  courseName: '협동로봇 제어 자동화 테크니션',
  jobField: '로봇소프트웨어개발',
  period: '2026.10.27 ~ 2026.12.31 (3개월 · 300H)',
  projectTitle: '중소 프랜차이즈 물류센터 컨베이어 출고 자동화 시스템',
  teamInfo: '1팀 최종 실기완성본 (김성현 · 조은경 · 박영민 / 실습기 협업: 3팀 반장 송비문)',
  heroImage: '/images/brils-final/showcase-keynote.jpg',
  heroCaption: '기업초청 최종 발표회 — 듀얼 스크린(발표 덱 + 3D 디지털 트윈) 실물 브리핑',
  verifiedKpis: [
    {
      kicker: 'TCP 5010 SOCKET',
      value: '충돌 0%',
      detail: 'R04ENCPU Unpassive 양방향 핸드셰이크',
    },
    {
      kicker: '4-POINT TCP',
      value: '±0.2 mm',
      detail: '보정 전 ±3.5mm → 실물 정밀도 확보',
    },
    {
      kicker: 'SINGULARITY / CT',
      value: 'C/T -18%',
      detail: '5축 특이점 회피 · 100사이클 알람 0건',
    },
    {
      kicker: 'PLC 3-POU',
      value: '95 Rung',
      detail: 'Scan Max 1.025ms · 코멘트 158건 실물 검증',
    },
  ],
  networkNodes: [
    {
      name: 'MELSEC R04ENCPU',
      addr: '192.168.3.37 : 5010',
      role: 'TCP Unpassive 서버 · 3-POU 95 Rung',
      accent: 'blue',
    },
    {
      name: 'RD77MS2 (U0A)',
      addr: '2축 심플모션 · D20 실위치',
      role: '컨베이어 출고·1단 창고 위치결정 서보',
      accent: 'blue',
    },
    {
      name: 'BRILS 6축 협동로봇',
      addr: '192.168.3.20 (Client)',
      role: 'BR_Studio v5.0 · Tool 좌표계 2×2 단층',
      accent: 'emerald',
    },
    {
      name: 'OnRobot RG2',
      addr: '192.168.1.1 · Slave ID 65',
      role: 'Modbus TCP · 열림 60mm(간섭방지) / 닫힘 20mm',
      accent: 'violet',
    },
  ],
} as const;

export const BRILS_FINAL_HTML_LABS: PortableLabConfig[] = [
  {
    id: 'system-architecture',
    shortLabel: '전체 시스템 구조도',
    badge: 'VIEW-ONLY · ARCHITECTURE',
    status: 'v5.0 실물 규격 동기화 · 사이클 시연',
    title: '전체 시스템 아키텍처 구조도 (MELSEC R04ENCPU ↔ BRILS 2×2 셀)',
    subtitle: '제어망(3.x)·그리퍼망(1.x) 격리 · 4대 모듈 21개 노드 포커스 뷰 · 1사이클 핸드셰이크 시뮬레이션',
    description:
      'PLC(192.168.3.37:5010), 협동로봇(192.168.3.20), OnRobot RG2(ID 65), LS HMI(SLMP)를 한눈에 조망하는 인터랙티브 아키텍처 포스터입니다. 각 모듈·노드를 클릭하면 세부 사양과 트러블슈팅 포커스 뷰가 열립니다.',
    url: '/labs/brils-final/system-architecture.html',
    highlights: [
      '제어망 3.x / 그리퍼망 1.x 서브넷 분리',
      'v5.0 6-코드 핸드셰이크 사이클 시연',
      '4대 모듈 21개 노드 클릭 포커스 뷰',
    ],
    techTags: ['R04ENCPU .3.37:5010', 'TCP Unpassive', '2×2 Tool Offset', 'Interactive'],
  },
  {
    id: 'team1-presentation',
    shortLabel: '최종 발표 덱 (9장·3D)',
    badge: 'VIEW-ONLY · KEYNOTE DECK',
    status: '기업초청 발표 최종본 · 9 Slides + 3D Twin',
    title: '최종 기업초청 발표 덱 — 물류센터 컨베이어 출고 자동화 (9장 · 3D)',
    subtitle: '문제 정의 · 시스템 아키텍처 · 3D 디지털 트윈 시뮬레이션 · 트러블슈팅 · 시연 결론',
    description:
      '대한상공회의소 충남인력개발원 기업초청 발표회에서 실제로 시연한 1팀 최종 발표 덱입니다. Three.js 3D 디지털 트윈 뷰어와 통신 패킷 흐름 애니메이션을 포함한 9개 슬라이드를 모달 내에서 바로 탐색할 수 있습니다.',
    url: '/labs/brils-final/team1-presentation.html',
    highlights: [
      '표지~시연·결론 9장 풀 스토리보드',
      'Three.js 3D 디지털 트윈 슬라이드 내장',
      '키보드(←/→) 및 상단 칩 즉시 이동',
    ],
    techTags: ['9 Slides', 'Three.js 3D Twin', 'Team 1 Keynote', 'View-Only'],
  },
  {
    id: 'plc-3pou-manual',
    shortLabel: 'PLC 3-POU 래더 (95 Rung)',
    badge: 'VIEW-ONLY · LADDER MANUAL',
    status: '.gx3 실물 역컴파일 · 코멘트 158건',
    title: '최종 PLC 3-POU 시각 래더 매뉴얼 (로봇-PLC_1팀 최종.gx3)',
    subtitle: 'ProgPou(18) · 실습기(60) · Servo(17) 총 95 Rung · Scan Max 1.025ms 실물 검증본',
    description:
      '최종 실기 완성본 .gx3 바이너리에서 직접 추출한 3-POU 95 Rung 시각 래더 매뉴얼입니다. TCP 5010 소켓 개방/송수신, 컨베이어 공정 시퀀스, RD77MS2 서보 제어 로직을 검색·탭 필터로 낱낱이 확인할 수 있습니다.',
    url: '/labs/brils-final/plc-3pou-manual.html',
    highlights: [
      'ProgPou 18 + 실습기 60 + Servo 17 Rung',
      '디바이스 코멘트 158건 100% 직추출',
      'POU별 탭 필터 & 키워드 즉시 검색',
    ],
    techTags: ['GX Works3', '95 Rungs', 'RD77MS2 Servo', 'Scan 1.025ms'],
  },
  {
    id: 'troubleshooting-master',
    shortLabel: '22대 트러블슈팅 DB',
    badge: 'VIEW-ONLY · FIELD DB',
    status: 'Day 1 → v6.1 실기 돌파 아카이브',
    title: 'PLC × BRILS 22대 실패·에러 트러블슈팅 마스터 DB',
    subtitle: '초기 셋업~양방향 소켓·서보·RG2·특이점까지 실전 22건 원인·해결 기록',
    description:
      '교육 첫날부터 최종 기업초청 실기 완성까지 현장에서 부딪힌 22가지 장애(SocketTest 1:1 점유, sock1 핸들 잔류, 수신 버퍼 미클리어, Elsif 컴파일 오류, RG2 62mm 간섭 등)의 Before/After 해결 DB입니다.',
    url: '/labs/brils-final/troubleshooting-master.html',
    highlights: [
      'PLC 파라미터 · 래더 · BRILS Lua 3분야 분류',
      'Before / After 실측 해결 코드 대조',
      '폴링 vs 이벤트 통신 비교 시뮬레이터 내장',
    ],
    techTags: ['22 Field Cases', 'Before / After', 'Root Cause', 'Searchable'],
  },
];

export const BRILS_FINAL_POU_SPECS: BrilsFinalPouItem[] = [
  {
    name: 'ProgPou',
    rungs: '18 Rung',
    role: 'TCP 5010 소켓 서버 (Unpassive) & 핸드셰이크',
    details: 'SP.SOCOPEN / SP.SOCRCV / SP.SOCSND / 수신 버퍼 클리어 / 로봇 응답 "2"(M560)·"3"(M562)·"5"(M561/H35) 판별',
  },
  {
    name: '실습기',
    rungs: '60 Rung · 292 Step',
    role: '컨베이어 출고 공정 시퀀스 & 인터록',
    details: '공급구 자재 투입("(1)") → 센서 검출·분류 → 서보 창고 이송 → 반출 요청("(2)") → 4개 만재 알람 & 리셋("(0)")',
  },
  {
    name: 'Servo',
    rungs: '17 Rung',
    role: 'RD77MS2 (U0A) 2축 서보 위치결정',
    details: 'Servo Ready(M900/XA0) · 원점복귀 · D20 실위치 체인 · 1단 창고 정밀 정지 및 로봇 픽업 인터록',
  },
];

export const BRILS_FINAL_HANDSHAKE_TABLE = [
  {
    dir: '로봇 → PLC',
    code: '"2"',
    plcTag: 'M560 ON · D2310=K50',
    meaning: '초기 연결 준비 완료 / 1~3번째 팔레트 적재 완료 / 리셋 완료',
  },
  {
    dir: 'PLC → 로봇',
    code: '"(1)"',
    plcTag: 'M502 송신 트리거',
    meaning: '원자재 픽업 → 실습기 공급구(매거진) 투입 지시',
  },
  {
    dir: '로봇 → PLC',
    code: '"3"',
    plcTag: 'M562 ON · D2310=K51',
    meaning: '공급구 투입 완료 & 안전 홈(home_3) 복귀 완료',
  },
  {
    dir: 'PLC → 로봇',
    code: '"(2)"',
    plcTag: '반출 요청 트리거',
    meaning: '1단 서보 창고 픽업 → 2×2 단층 Tool 좌표계 적재 지시',
  },
  {
    dir: '로봇 → PLC',
    code: '"5"',
    plcTag: 'M561 ON · H35 / K53',
    meaning: '2×2 단층 4개 적재 완료(만재) → 팔레트 교체 대기',
  },
  {
    dir: 'PLC → 로봇',
    code: '"(0)"',
    plcTag: '팔레트 리셋 지시',
    meaning: 'g_place_cnt = 0 초기화 후 로봇이 "2" 회신하여 사이클 재개',
  },
] as const;

export const BRILS_FINAL_GALLERY: BrilsFinalGalleryItem[] = [
  {
    id: 'showcase-keynote',
    tag: 'KEYNOTE · DUAL SCREEN',
    title: '기업초청 최종 발표회 메인 브리핑',
    caption: '발표 덱과 3D 디지털 트윈 듀얼 스크린을 활용한 1팀 시스템 아키텍처 발표',
    image: '/images/brils-final/showcase-keynote.jpg',
  },
  {
    id: 'live-demo-cobot',
    tag: 'LIVE DEMO · COBOT × MPS',
    title: 'BRILS 6축 협동로봇 · MPS 실물 라이브 시연',
    caption: '컨베이어 출고 공정과 BRILS 협동로봇(OnRobot RG2) 실시간 TCP 5010 연동 시연',
    image: '/images/brils-final/live-demo-cobot.jpg',
  },
  {
    id: 'live-demo-controller',
    tag: 'FIELD SETUP · CONTROLLER',
    title: '로봇 제어기 · 티칭 펜던트 현장 조작 시연',
    caption: '실물 제어반 점검 및 BR_Studio v5.0 시퀀스 가동 세팅',
    image: '/images/brils-final/live-demo-controller.jpg',
  },
  {
    id: 'enterprise-qa',
    tag: 'ENTERPRISE Q&A',
    title: '초청 기업 관계자 현장 기술 Q&A 브리핑',
    caption: '통신 충돌 방지, Tool 좌표계 오프셋, 서보 인터록 설계 의도 질의응답',
    image: '/images/brils-final/enterprise-qa.jpg',
  },
  {
    id: 'graduation-group',
    tag: 'GRADUATION · 300H',
    title: '수료식 공식 단체사진 (충남인력개발원 천안센터)',
    caption: '2026.12.31 — 3개월(300H) 협동로봇 제어 자동화 테크니션 과정 공식 수료',
    image: '/images/brils-final/graduation-group.jpg',
  },
  {
    id: 'certificate-masked',
    tag: 'OFFICIAL CERTIFICATE',
    title: '공식 수료증 (제 T2026023-002 호 · 300H)',
    caption: '대한상공회의소 충남인력개발원 발급 · 공개용 생년월일 마스킹(****.**.**) 적용',
    image: '/images/brils-final/certificate-masked.jpg',
    isCertificate: true,
  },
];

/**
 * 실물 라이브 시연 & 발표·Q&A 하이라이트 영상 2편 (역할 분리 · 720p H.264 faststart · 한글 자막 적용)
 * 1) 발표·실물 시연·즉석 Q&A (58s · 음성 + 한글 자막): 화자·기술 검증 증거
 * 2) 2×2 단층 연속 팔레타이징 & 4/4 만재 달성 (30s · 무음 2.5×): 기계 동작 순수 증거
 */
export const BRILS_FINAL_VIDEOS: BrilsFinalVideoItem[] = [
  {
    id: 'keynote-live-qa',
    badge: '사람 · 실력 검증 (음성 + 한글 자막)',
    title: '기업초청 발표 · 불량 선별 연동 · Lua 직접 구현 즉석 Q&A (58초 하이라이트)',
    subtitle:
      '듀얼 스크린(웹 발표+3D 트윈) 역발상 기획 브리핑 → 실물 불량품 자동 취출 & "(1)" 재투입 시연 → "팔레타이징 직접 짰냐?" 현장 즉석 질문에 BRILS Lua Column/Row 로직 답변까지 3막 요약본입니다.',
    duration: '00:58 · 음성+자막 · 720p',
    src: '/media/brils-final/brils-final-keynote-qa.mp4',
    poster: '/media/brils-final/poster-keynote-qa.jpg',
    hasAudio: true,
    timeline: [
      { time: '00–12s', text: 'ACT 1 · 듀얼 스크린(발표+3D 트윈) 중소 물류 역발상 기획', tone: 'text-[#2563EB]' },
      { time: '12–31s', text: 'ACT 2 · 불량품 취출 실린더 자동 반출 & PLC "(1)" 재투입', tone: 'text-[#0284C7]' },
      { time: '31–59s', text: 'ACT 3 · "직접 짰나요?" 즉석 Q&A — BRILS Lua Row/Col 직접 구현', tone: 'text-emerald-700' },
    ],
  },
  {
    id: 'pallet-2x2-full-demo',
    badge: '기계 동작 검증 (무음 · 인물 가림 0%)',
    title: '실물 라이브 시연 — 2×2 단층 연속 팔레타이징 & 4/4 만재 달성 ("5" H35)',
    subtitle:
      '12/31 기업초청 당일 실물 연속 구동 — 3번 칸 적재 → 4번째 공급구 투입("(1)") · R04ENCPU 컨베이어/RD77MS2 서보 정렬 → 4번 칸(Tool Y-62/Z+70mm) 안착 및 만재 "5"(H35) 완료 (2.5× 편집)',
    duration: '00:30 · 2.5× 무음 · 720p',
    src: '/media/brils-final/brils-final-2x2-full.mp4',
    poster: '/media/brils-final/poster-2x2-full.jpg',
    hasAudio: false,
    timeline: [
      { time: '00–07s', text: 'SLOT 3/4 · Tool Z+70mm 3번 칸 적재 → "2" 완료 회신', tone: 'text-[#2563EB]' },
      { time: '07–21s', text: 'CYCLE 4 · "(1)" 투입 → R04ENCPU 3-POU · RD77MS2 1단 정렬', tone: 'text-violet-700' },
      { time: '21–30s', text: 'SLOT 4/4 · Tool Y-62/Z+70mm 마지막 칸 안착 · 만재 "5"(H35)', tone: 'text-emerald-700' },
    ],
  },
];

export const BRILS_FINAL_LUA_SOURCE = `-- ============================================================================
-- 1팀(기존 3조) 중소 프랜차이즈 물류 출고 자동화 — BRILS BR_Studio v5.0 FINAL
-- ★ 2×2 단층 팔레타이징 · Tool 좌표계 선형 적재 · PLC 192.168.3.37 · 만재 "5"
-- ----------------------------------------------------------------------------
-- [★ 변경 사항 요약 (v4.4 -> v5.0)]
--   1) PLC IP 변경        : 192.168.3.34  ->  192.168.3.37 (Port 5010 유지)
--   2) RG2 그리퍼 열림 폭 : 800 (80.0mm)  ->  600 (60.0mm) — 62mm 피치 간섭 방지!
--   3) 팔레트 규격        : 2×2×2 (8개)   ->  2×2 단층 (4개, PALLET_MAX = 4)
--   4) 만재 회신 코드     : "9" (H39)     ->  "5" (H35 / K53, PLC 28번 줄 H35 일치!)
--   5) 좌표계 & 적재 방향 : Base 오프셋   ->  Tool 좌표계 선형 오프셋!
--        * X + : 선형 상승 (높은 어프로치 +100mm)  /  X - : 선형 하강
--        * Y - : 오른쪽 선형이동 (좌우 간격 62mm)  /  Y + : 왼쪽 선형이동
--        * Z - : 직진 선형이동                     /  Z + : 후진 선형이동 (전후 간격 70mm)
--   6) 적재 순서 (로봇 그리퍼 기준, p_place_origin = 직진 왼쪽 상단 모서리 1번):
--        * g_place_cnt = 0 (1번): 직진 왼쪽 상단   {dx=0, dy= 0.000, dz=0.000} -> "2"
--        * g_place_cnt = 1 (2번): 직진 오른쪽 상단 {dx=0, dy=-0.062, dz=0.000} -> "2"
--        * g_place_cnt = 2 (3번): 1번 바로 아래    {dx=0, dy= 0.000, dz=+0.070} -> "2"
--        * g_place_cnt = 3 (4번): 2번 바로 아래    {dx=0, dy=-0.062, dz=+0.070} -> "5"(만재!)
--   7) 오브젝트 실측 규격 : 가로 39mm × 높이 25mm (파지 닫힘값 200=20mm / 힘 100)
--   8) 블록 트리 컴파일   : Elsif 대신 독립 If 3개 (BR_Studio '<eof> near elseif' 방지!)
-- ============================================================================

-- ===================== [Script 1] OnRobot RG2 집게 함수 선언 ================
RG2_FORCE_VAL   = 100    -- 파지 힘 (10.0N)
RG2_OPEN_WIDTH  = 600    -- ★열림 폭 (60.0mm — 62mm 피치 간섭 방지)
RG2_CLOSE_WIDTH = 200    -- 닫힘 목표 폭 (20.0mm — 39mm 공작물 파지)
RG2_CMD_MOVE    = 1      -- 이동 실행 명령
RG2_WAIT_MS     = 1500   -- 개폐 완료 대기시간 (ms)

function grip_open()
    modbus_write("RG2_FORCE", RG2_FORCE_VAL)
    modbus_write("RG2_WIDTH", RG2_OPEN_WIDTH)
    modbus_write("RG2_CMD",   RG2_CMD_MOVE)
    sleep(RG2_WAIT_MS)
end

function grip_close()
    modbus_write("RG2_FORCE", RG2_FORCE_VAL)
    modbus_write("RG2_WIDTH", RG2_CLOSE_WIDTH)
    modbus_write("RG2_CMD",   RG2_CMD_MOVE)
    sleep(RG2_WAIT_MS)
end

grip_open()

-- ===================== [Script 2] PLC TCP 소켓 연결 & 초기 보고 =============
PLC_IP        = "192.168.3.37"
PLC_PORT      = 5010
SOCK_NAME     = "sock1"
SOCK_TIMEOUT  = 3000
RETRY_WAIT_MS = 300

CMD_IDLE      = -1
PALLET_MAX    = 4        -- 2×2 단층 만재 수량 = 4개
MSG_READY     = "2"      -- 로봇->PLC: 준비 완료 (PLC M560=ON / D2310=K50)
MSG_FULL      = "5"      -- 로봇->PLC: 4개 만재 (PLC M561=ON / D2310=K53 / H35)

-- 재실행 시 기존 "sock1" 잔류 핸들 충돌 방지 선청소
socket_close(SOCK_NAME)
sleep(1000)

::first::
comm_result = socket_open(PLC_IP, PLC_PORT, SOCK_NAME, SOCK_TIMEOUT)
if comm_result == false then
    socket_close(SOCK_NAME)
    sleep(RETRY_WAIT_MS)
    goto first
end

log("SOCK_OPEN_OK:" .. PLC_IP)
set_value("g_seq_cmd", CMD_IDLE)

if get_value("g_place_cnt") >= PALLET_MAX then
    socket_write(MSG_FULL, SOCK_NAME, SOCK_TIMEOUT)
    log("TX_INIT_FULL:" .. MSG_FULL)
else
    socket_write(MSG_READY, SOCK_NAME, SOCK_TIMEOUT)
    log("TX_INIT_READY:" .. MSG_READY)
end

-- ===================== [Script 3] Label AA 아래: PLC 무전 수신 ==============
RECV_MAX_LEN  = 200
RECV_PREFIX   = "("
RECV_SUFFIX   = ")"
SEP_CHAR      = ","
POLL_WAIT_MS  = 100

::second::
cmd = socket_read_string(RECV_MAX_LEN, RECV_PREFIX, RECV_SUFFIX, SOCK_NAME, SOCK_TIMEOUT)
if cmd == nil or cmd == "" then
    log("{Missing data}")
    sleep(POLL_WAIT_MS)
    goto second
end

data = str_split(cmd, SEP_CHAR)
seq = tonumber(data[1])
if seq == nil then
    sleep(POLL_WAIT_MS)
    goto second
end

set_value("g_seq_cmd", seq)

-- ===================== [Script 4] 투입 완료 후 보고 ("3") ===================
MSG_LOAD_DONE = "3"      -- 로봇->PLC: 투입 완료 & 홈 복귀 끝 (PLC M562=ON)
set_value("g_seq_cmd", CMD_IDLE)
socket_write(MSG_LOAD_DONE, SOCK_NAME, SOCK_TIMEOUT)

-- ===================== [Script 5_FULL] 반출 시 4개 만재 안전 가드 ===========
set_value("g_seq_cmd", CMD_IDLE)
socket_write(MSG_FULL, SOCK_NAME, SOCK_TIMEOUT)

-- ===================== [Script 5A] ★Tool 좌표계 2×2 단층 좌표 계산 =========
PALLET_COLS    = 2        -- 가로 2칸 (좌 -> 우)
PITCH_RIGHT_Y  = 0.062    -- 좌우 중심 간격 62mm (Tool Y-)
PITCH_BACK_Z   = 0.070    -- 전후 중심 간격 70mm (Tool Z+)
APPROACH_UP_X  = 0.100    -- 높은 어프로치 +100mm (Tool X+ 상승)

pl_idx = get_value("g_place_cnt")
pl_row = math.floor(pl_idx / PALLET_COLS)
pl_col = pl_idx % PALLET_COLS

tool_dx = 0.0
tool_dy = -pl_col * PITCH_RIGHT_Y
tool_dz =  pl_row * PITCH_BACK_Z

pl_pos = pose_trans(p_place_origin, {tool_dx, tool_dy, tool_dz, 0, 0, 0})
pl_apr = pose_trans(pl_pos,         {APPROACH_UP_X, 0, 0, 0, 0, 0})

set_value("cur_place_pos", pl_pos)
set_value("cur_place_apr", pl_apr)

-- ===================== [Script 5B] 반출 적재 완료 후 카운트 & 보고 ==========
set_value("g_seq_cmd", CMD_IDLE)
next_cnt = get_value("g_place_cnt") + 1
set_value("g_place_cnt", next_cnt)

if next_cnt >= PALLET_MAX then
    socket_write(MSG_FULL, SOCK_NAME, SOCK_TIMEOUT)
else
    socket_write(MSG_READY, SOCK_NAME, SOCK_TIMEOUT)
end

-- ===================== [Script 6] 팔레트 교체 리셋 보고 ("2") ===============
set_value("g_place_cnt", 0)
set_value("g_seq_cmd", CMD_IDLE)
socket_write(MSG_READY, SOCK_NAME, SOCK_TIMEOUT)
`;
