// ============================================================================
// /plc 3-Pillar Workspace 통합 데이터 (Lab · Reference · Field Log)
// MELSEC-Q (Q03UDECPU · GX Works2 Simple Ladder) 공식 매뉴얼 교차 검증 완료본
// 사용자 Google Docs(PLC 핵심 가이드 · 6단계 셋업 체크리스트 · FAT/SAT 프로세스) 통합 반영
// ============================================================================

export const PLC_VISUAL_GUIDE_PDF = {
  title: 'MELSEC PLC 핵심 원리 & 현장 실무 시각 교본',
  subtitle: 'Q03UDE · GX Works2 · Field Visual Reference',
  url: '/docs/melsec-plc-visual-guide.pdf',
  filename: 'melsec-plc-visual-guide.pdf',
} as const;

export interface ReferenceCardItem {
  id: string;
  badge: string;
  title: string;
  lead: string;
  image?: string;
  imageCaption?: string;
  bullets: { label: string; text: string }[];
  callout?: { title: string; body: string; tone: 'blue' | 'amber' | 'purple' };
  tags: string[];
}

export interface BaseSlotSpec {
  model: string;
  kind: string;
  slots: string;
  power: string;
  fieldNote: string;
}

export interface SwCompatRow {
  sw: string;
  cpus: string;
  projectType: string;
  mustKnow: string;
  tone: 'primary' | 'slate' | 'purple';
}

export interface MacroMicroPitfall {
  id: string;
  scope: 'MACRO · HW/SW' | 'MICRO · 배선/극성' | 'MICRO · 명령어/스캔';
  title: string;
  wrong: string;
  right: string;
}

export interface OpenSourceRef {
  category: string;
  name: string;
  url: string;
  summary: string;
}

export type TopCommandGroupKey =
  | '전체'
  | '1. 비교'
  | '2. 연산·카운트'
  | '3. 데이터 전송'
  | '4. 일괄 리셋·토글'
  | '5. 시프트(Q표준)'
  | '6. 특수모듈';

export interface TopCommandGroupSummary {
  key: Exclude<TopCommandGroupKey, '전체'>;
  commands: string;
  analogy: string;
  fieldUse: string;
}

export interface PlcCommandEntry {
  group: Exclude<TopCommandGroupKey, '전체'>;
  cmd: string;
  full: string;
  syntax: string;
  analogy: string;
  caution: string;
}

export interface BinaryRow {
  k: number;
  bin: string;
  bits: [number, number, number, number];
  formula: string;
  isSingle: boolean;
  isCumulative: boolean;
  isInverter: boolean;
  tags: { text: string; tone: 'slate' | 'blue' | 'emerald' | 'purple' }[];
}

export interface OptimizationGuide {
  num: string;
  title: string;
  standardCmd: string;
  standardReason: string;
  compactCmd: string;
  risk: string;
}

export interface DeviceMapEntry {
  dev: string;
  name: string;
  radix: string;
  range: string;
  tone: 'blue' | 'emerald' | 'purple' | 'amber' | 'rose' | 'sky' | 'slate' | 'orange';
  desc: string;
}

export interface CommissioningPhase {
  id: string;
  phase: string;
  stageTag: string;
  title: string;
  items: string[];
}

export interface LedSpecRow {
  led: string;
  normal: string;
  abnormal: string;
  action: string;
}

export interface TroubleshootingItem {
  id: string;
  cat: 'MELSEC PLC' | '인버터' | '협동로봇' | 'ROS 2';
  equip: string;
  symptom: string;
  cause: string;
  action: string;
}

export interface FieldIssueLogItem {
  id: string;
  no: string;
  date: string;
  statusBadge: string;
  equip: string;
  issue: string;
  cause: string;
  fix: string;
  tags: string[];
  thumbnail?: string;
}

// ============================================================================
// Pillar 2-1. 현장 투입 전 필독 — Q vs A · 베이스/슬롯 · SW 호환성 노트
// ============================================================================
export const BASE_SLOT_SPECS: BaseSlotSpec[] = [
  {
    model: 'Q33B / Q35B / Q38B / Q312B',
    kind: '기본 베이스 (Main)',
    slots: '3 / 5 / 8 / 12 슬롯',
    power: '별도 전원모듈 장착',
    fieldNote: 'CPU 우측 첫 슬롯이 Slot 0 (00~). 장착 모듈 점유 점수(16점 00~0F, 32점 00~1F, 64점 00~3F)만큼 16진 순차 자동 배정.',
  },
  {
    model: 'Q38RB',
    kind: '전원 이중화 베이스',
    slots: '8 슬롯',
    power: '전원 모듈 2중화',
    fieldNote: '발전·화학·연속공정 무정지 설비용. 전원 1기 고장 시 무중단 전환.',
  },
  {
    model: 'Q32SB',
    kind: '슬림 기본 베이스',
    slots: '2 슬롯',
    power: '슬림 전원 전용',
    fieldNote: '협소 제어반 내장용. 증설 베이스 연결 불가(단독 구성 전용).',
  },
  {
    model: 'Q55B',
    kind: '증설 베이스 (전원 無)',
    slots: '5 슬롯',
    power: '메인 베이스 전원 공유',
    fieldNote: '증설 케이블(총 최대 13.2m)로 5V 공급 → 메인+증설 소비전류 합계 및 전압강하 필수 확인.',
  },
  {
    model: 'Q65B / Q68B / Q612B',
    kind: '증설 베이스 (전원 有)',
    slots: '5 / 8 / 12 슬롯',
    power: '자체 전원모듈 장착',
    fieldNote: '최대 7단 증설(기본1 + 증설7 = 총 8베이스, 최대 64모듈).',
  },
  {
    model: 'QA1S65B / QA65B',
    kind: 'A시리즈 호환 증설',
    slots: '5 슬롯',
    power: 'AnS / A 전원 사용',
    fieldNote: '구형 A/AnS I/O·특수모듈을 Q시리즈 시스템으로 점진 이관할 때 사용하는 과도기 전용 베이스.',
  },
];

export const SW_COMPAT_MATRIX: SwCompatRow[] = [
  {
    sw: 'GX Works2 (실습/현장 주력)',
    cpus: 'MELSEC-Q (Q03UDE, Q06UDEH 등) · MELSEC-L · FX3U',
    projectType: 'Simple Project (디바이스 중심) / Structured Project (라벨·FB)',
    mustKnow: '⚠️ Q03UDE는 반드시 GX Works2 사용! (GX Works3로 접속·프로그래밍 불가)',
    tone: 'primary',
  },
  {
    sw: 'GX Works3 (차세대 표준)',
    cpus: 'MELSEC iQ-R · MELSEC iQ-F (FX5U)',
    projectType: '글로벌 라벨 + FB/ST + 그래픽 모듈 구성도 기본',
    mustKnow: '신규 대형 라인 표준. GX Works2와 동일 PC에 공존 설치 가능.',
    tone: 'purple',
  },
  {
    sw: 'GX Developer (구형 레거시)',
    cpus: '구형 A / QnA / 초기 Q / FX 시리즈',
    projectType: '단순 래더 전용 (기존 구설비 백업본 열람용)',
    mustKnow: '오래된 설비 A모드(MODE LED 주황)·구형 백업(.gpj) 유지보수 시 참고.',
    tone: 'slate',
  },
];

export const Q_VS_A_COMPARISON = [
  {
    item: '동작 모드 & CPU LED',
    qSeries: 'Q 모드 (MODE LED 녹색) · Q03UDE / Q06UDEH / QnUDV 등',
    aSeries: 'A 모드 (MODE LED 주황) · 구형 A/AnS 및 이관용 Q02CPU-A 등',
  },
  {
    item: '연산 속도 & 아키텍처',
    qSeries: '나노초(ns) 고속 처리(Q03UDE 20ns, Q06UDEH 9.5ns), 내장 Ethernet·Mini-USB',
    aSeries: '마이크로초(µs) 구형 백플레인, 부피 큼, 단종(신규 부품 수급 불가)',
  },
  {
    item: 'I/O 슬롯 주소 할당',
    qSeries: '실제 모듈 점유 점수 기반 16진 동적 할당 (16/32/64점) + U0\\G0 직접 지정',
    aSeries: '슬롯당 기본 16점 고정 할당 방식 중심, FROM/TO 명령 의존',
  },
  {
    item: '실습실 Y20 시작 이유',
    qSeries: 'CPU 기종 특성이 아니라 앞 슬롯에 입력 32점(X0~X1F)이 꽂혀 다음 슬롯이 Y20부터 자동 배정!',
    aSeries: '슬롯 위치에 따라 고정 점유되어 빈 슬롯 관리가 경직됨',
  },
];

// ============================================================================
// Pillar 2-1. Reference: PLC 전반 이해 & 닥스 핵심 가이드 (카드 3종)
// ============================================================================
export const PLC_REFERENCE_CARDS: ReferenceCardItem[] = [
  {
    id: 'ref-sw-mindset',
    badge: '01 · SW-FIRST PLC MINDSET & SCAN CYCLE',
    title: '비전공자·SW 관점 PLC 4단계 학습법 & 스캔 타임 · WDT',
    lead: '전기 도면 암기가 아니라 소프트웨어 변수(X/Y/M/D)·상태 머신(D100)·디버깅 도구(GX Works2) 관점으로 번역하면 PLC 제어 구조가 한 번에 꿰어집니다.',
    imageCaption: 'PLC 스캔 타임 3단계 순환 구조 (입력 리프레시 X → Step 0~END 순차 연산 → 출력 리프레시 Y)',
    bullets: [
      {
        label: '1. 기호 → SW 변수 번역 (X · Y · M · D)',
        text: 'X(외부 이벤트 리스너, Read-Only) → M(useState 상태 관리) → D(숫자/스텝 레지스터) → Y(최종 렌더링/액추에이터 출력, Write).',
      },
      {
        label: '2. 스캔 타임 & 워치독 타이머(WDT)',
        text: 'Step 0부터 END까지 위→아래 직렬 스캔을 초당 수백~수천 회 반복합니다. 무한 루프나 연산 지연으로 스캔 타임이 한도를 넘으면 WDT가 장비를 안전 정지시킵니다.',
      },
      {
        label: '3. 전기 지식은 실무 생존용 3대장만',
        text: '① SMPS(AC220V→DC24V 변환) ② 릴레이/MC(작은 PLC 신호로 큰 모터 구동) ③ P24(+)/N24(-)/COM(8개 스위치 16가닥을 공통선 COM으로 9가닥 압축) + NPN/PNP 극성.',
      },
      {
        label: '4. GX Works2 = VS Code처럼 시뮬레이션 훈련',
        text: '실물 결선이 없어도 F4(변환) → 시뮬레이터 기동 → Shift+Enter 또는 [Debug → Modify Value]로 접점/레지스터를 강제 조작하며 로직을 100% 검증합니다.',
      },
    ],
    callout: {
      title: '스캔 사이클 3단계 공식 (이중 코일·펄스 이해의 뿌리)',
      body: '① 입력 이미지 리프레시(X 일괄 읽기) → ② Step 0 ~ [ END ] 순차 연산 → ③ 출력 이미지 리프레시(Y 일괄 쓰기) 무한 반복',
      tone: 'blue',
    },
    tags: ['스캔 0→END', 'WDT 워치독', '전기 생존용 3대장', 'Modify Value 디버깅'],
  },
  {
    id: 'ref-online-cs',
    badge: '02 · ONLINE OPERATION, ETHERNET & FAT/SAT',
    title: '온라인 접속(Direct LAN) · 백업/Verify & 장비 셋업 5단계(FAT→SAT)',
    lead: '현장 투입 시 노트북을 설비 Q03UDE에 처음 물리는 순간부터 국내 FAT·해외 현장 SAT·고객사 Sign-off까지 지켜야 할 실전 운영 절차입니다.',
    imageCaption: 'Q03UDE Built-in Ethernet Direct Connection → Read 백업 → Write(Select All) → RESET→RUN',
    bullets: [
      {
        label: 'IP를 모를 때 Q03UDE 최단 접속 2트랙',
        text: '① LAN 직결(허브 경유 금지): Connection Destination → Ethernet Board → [PLC Direct Coupled Setting] (교육장 192.168.3.2 / UDP) ② Mini-USB 직결 폴백 후 Read from PLC로 IP 확인.',
      },
      {
        label: '파라미터 위치 & RESET→RUN 절대 수칙',
        text: '내장 Ethernet IP는 [PLC Parameter → Built-in Ethernet Port Setting]에서 설정(외장 QJ71E71용 Network Parameter 아님!). 파라미터 변경 후에는 RUN/STOP 전환만으로 미반영 — 반드시 CPU [RESET] 또는 전원 재기동!',
      },
      {
        label: 'Read 백업 → Verify 대조 → Write(Select All)',
        text: '기존 설비는 무조건 Read from PLC 백업부터! [Online → Verify with PLC]로 정상본 vs CPU 틀린 그림 찾기. 쓰기 시 [Select All]로 Parameter+Program 일괄 전송해야 Error 2501을 막습니다.',
      },
      {
        label: '장비사 현장 셋업 라이프사이클 (FAT → SAT)',
        text: '① 본사 FAT(기구·래더·I/O 1차 검증) → ② 현장 입고·기구 안착 → ③ 전장 I/O·HMI·로봇 통신 셋업 → ④ SAT(실재 투입·런중 수정 Shift+F3) → ⑤ PPM/수율 Sign-off & 오퍼레이터 교육.',
      },
    ],
    callout: {
      title: '현장 CS 5초 생존 루틴',
      body: '접속 즉시 Read 백업 → PLC Diagnostics 에러 확인 → Verify 대조 → 수정 후 Select All Write → CPU RESET → RUN 점등 확인',
      tone: 'amber',
    },
    tags: ['Direct Coupled LAN', 'Built-in Ethernet', 'Select All + RESET', 'FAT → SAT → Sign-off'],
  },
  {
    id: 'ref-structure-oss',
    badge: '03 · INDUSTRIAL ARCHITECTURE & OPEN-SOURCE',
    title: '양산 설비 구조화 4대 전략 & 산업 표준 오픈소스 생태계',
    lead: '시험용 단발성 래더에서 벗어나, 수천 스텝 규모로 커져도 새벽 3시에 10초 만에 원인을 찾는 양산 설비 아키텍처(PackML · I/O 매핑 · D100 스텝)와 상위 연동 생태계입니다.',
    imageCaption: 'I/O 버퍼 매핑 + 안전/모드 + D100 정수 스텝 + MC Protocol/SLMP 상위 연동 구조',
    bullets: [
      {
        label: '1. 구역 표준화 (Input → Safety → Auto Step → Alarm → Output)',
        text: '최상단 X→M 입력 매핑과 최하단 M→Y 단일 출력 코일 집중화로 이중 코일과 배선 변경 리스크를 원천 제거합니다.',
      },
      {
        label: '2. Global/Local 라벨 · Function Block(FB) · SFC',
        text: '반복되는 실린더·모터·로봇 핸드셰이크를 FB로 캡슐화하고, INIT/AUTO/MANUAL/ALARM 멀티 프로그램과 SFC 순서도로 복잡도를 분할합니다.',
      },
      {
        label: '3. MC Protocol / SLMP 상위 연동 (MES · AI 관제탑)',
        text: 'Q03UDE 내장 Ethernet(UDP/TCP)을 통해 Python(pymcprotocol) 또는 Node.js(mcprotocol)로 D200~D220 실적·택타임·알람을 실시간 수집해 웹 대시보드/MES와 직결합니다.',
      },
      {
        label: '4. 검증된 산업 표준 레퍼런스 활용',
        text: 'GXW 바이너리 한계를 넘어 OMAC PackML(ISA-TR88.00.02), Mitsubishi MELSOFT 공식 라이브러리, Factory I/O 가상 공장으로 검증된 제어 패턴을 내재화합니다.',
      },
    ],
    callout: {
      title: '실무 아키텍처 핵심 공식',
      body: 'X→M 입력 버퍼 + SAFE_OK(NC) + D100 10단위 정수 스텝 + 실린더 3초 타임아웃 + 로봇 4-스텝 REQ/COMP + M→Y 단일 코일',
      tone: 'purple',
    },
    tags: ['PackML / ISA-88', 'D100 스텝 머신', 'Function Block', 'MC Protocol · SLMP'],
  },
];

// ============================================================================
// Macro / Micro 현장 검증 필수 포인트 5선 (꼭 필요한 실전 지식만 압축)
// ============================================================================
export const FIELD_MACRO_MICRO_PITFALLS: MacroMicroPitfall[] = [
  {
    id: 'pit-1',
    scope: 'MACRO · HW/SW',
    title: 'Q03UDE는 GX Works3 접속 불가 — 반드시 GX Works2',
    wrong: '최신 버전이니까 GX Works3로 Q시리즈(Q03UDE/Q06UDEH) 프로젝트 생성 시도',
    right: 'MELSEC-Q / L / FX3U = GX Works2 필수. GX Works3는 iQ-R / iQ-F(FX5U) 전용.',
  },
  {
    id: 'pit-2',
    scope: 'MICRO · 배선/극성',
    title: 'QX40/QX80은 FX의 S/S 양방향 공용 모듈이 아니다',
    wrong: 'QX40/QX80 COM 단자에 +24V와 0V를 바꿔 꽂아 Sink/Source 겸용으로 사용 시도',
    right: 'S/S 공용은 FX3U/FX5U 스펙. Q시리즈는 QX40(+24V COM 전용·NPN), QX80(0V COM 전용·PNP) 단방향 고정.',
  },
  {
    id: 'pit-3',
    scope: 'MICRO · 배선/극성',
    title: 'QY40P의 "P"는 PNP가 아니라 전자 보호(Protection)!',
    wrong: 'QY40P를 PNP(Source) 출력으로 착각해 +24V 공통으로 배선 → 부하 미동작/소손',
    right: 'QY40P = 0V COM Sink(NPN형) 출력(과열·과부하 보호 내장). Source(PNP형)는 QY80(+24V COM)!',
  },
  {
    id: 'pit-4',
    scope: 'MICRO · 명령어/스캔',
    title: 'FX 전용 SFTL/SFTR은 MELSEC-Q에서 컴파일 에러',
    wrong: '교재·AI가 알려준 [SFTLP X0 M0 K10 K1] 또는 [SFLP M0 K16]을 Q03UDE에 입력',
    right: 'QCPU 비트 블록 시프트는 [BSFLP M0 K16] / [SFTP M0], 16비트 워드는 [SFLP D0] · [WSFLP].',
  },
  {
    id: 'pit-5',
    scope: 'MICRO · 명령어/스캔',
    title: '동일 스캔 리셋 · 16비트 `/` D+1 나머지 · 조그 불 대수 함정',
    wrong: '① Rung 끝에서 [C0 → RST C0]로 즉시 리셋(상단 M0 안 꺼짐) ② [/ D0 K2 D2] 후 D3에 다른 값 저장 ③ 한 줄 조그 자기유지',
    right: '① [/M0 → RST C0]로 M0 OFF 확인 후 리셋 ② `/`·`*`·32비트는 D+1 연속 2칸 비워두기 ③ 조그는 M0/Y20 2랭 분리.',
  },
];

// ============================================================================
// 검증된 실전 오픈소스 & 표준 라이브러리 맵
// ============================================================================
export const OPEN_SOURCE_REFS: OpenSourceRef[] = [
  {
    category: '미쓰비시 공식',
    name: 'Mitsubishi MELSOFT Library',
    url: 'https://www.mitsubishielectric.com/fa/sck/library/index.html',
    summary: '미쓰비시 공식 Function Block & Sample Ladder (모션·아날로그·PID·통신)',
  },
  {
    category: 'PackML 표준',
    name: 'simatic-ax/lpmlv2022',
    url: 'https://github.com/simatic-ax/lpmlv2022',
    summary: 'OMAC PackML V2022 (ISA-TR88.00.02) 생산/유지보수/수동 모드 및 상태 머신 공식 구현',
  },
  {
    category: '가상 시운전',
    name: 'unsalsoftwareentwickler/factoryio-example',
    url: 'https://github.com/unsalsoftwareentwickler/factoryio-example',
    summary: 'Factory I/O 3D 가상 공장 + MELSEC GX Works 컨베이어·센서 연동 샘플',
  },
  {
    category: '로봇 셀 연동',
    name: 'CroboticSolutions/openplc',
    url: 'https://github.com/CroboticSolutions/openplc',
    summary: '컨베이어 + 로봇 셀 PLC_READY / ROBOT_BUSY / PART_PRESENT 핸드셰이크 패턴',
  },
  {
    category: 'Python MES 연동',
    name: 'senrust/pymcprotocol',
    url: 'https://github.com/senrust/pymcprotocol',
    summary: 'MELSEC Q/L/iQ-R MC Protocol 3E/4E (Binary/ASCII) 파이썬 사실상 표준 클라이언트',
  },
  {
    category: 'Node 관제 연동',
    name: 'plcpeople/mcprotocol',
    url: 'https://github.com/plcpeople/mcprotocol',
    summary: 'Node.js 기반 MELSEC 통신 라이브러리 (AutoOps Tower 등 웹 관제탑 직결용)',
  },
];

// ============================================================================
// Pillar 2-2. Reference: 현장 빈출 명령어 Top 20 (MELSEC-Q 공식 검증 6대 그룹)
// ============================================================================
export const TOP_COMMAND_GROUPS: TopCommandGroupSummary[] = [
  {
    key: '1. 비교',
    commands: '[=], [>], [>=], [<], [<=], [<>], ZCP',
    analogy: '심판의 저울 (스텝·조건 판정)',
    fieldUse: 'D100 정수 스텝 분기([= D100 K10]), 목표 수량 도달, 온도·압력 상하한(ZCP) 양품 판정',
  },
  {
    key: '2. 연산·카운트',
    commands: '+P, -P, *P, /P, INCP, DECP',
    analogy: '계산기 & 계수기 (1스캔 수치 증감)',
    fieldUse: '컨베이어 생산량 집계(반드시 INCP), 팔레타이징 행/열 좌표 연산(몫 D2·나머지 D3)',
  },
  {
    key: '3. 데이터 전송',
    commands: 'MOV, MOVP, BMOV, FMOV, DMOV',
    analogy: '복사·붙여넣기 (1칸 / 묶음 / 0 도배)',
    fieldUse: '스텝 전이(MOV K10 D100), 인버터 다단속(MOV D0 K1Y20), 레시피 복사(BMOV), 초기화(FMOV)',
  },
  {
    key: '4. 일괄 리셋·토글',
    commands: 'BKRST, SET, RST, FF, ALTP, PLS, ZRST',
    analogy: '래치·일괄 소등·원버튼 반전',
    fieldUse: '알람 래치(SET)·일괄 리셋(BKRST M501 K20), QCPU 네이티브 토글(FF), 카운터 초기화(RST C0)',
  },
  {
    key: '5. 시프트(Q표준)',
    commands: 'BSFL/BSFR, SFL/SFR, WSFL/WSFR, DECO',
    analogy: '에스컬레이터 트래킹 (QCPU 네이티브)',
    fieldUse: '컨베이어 비전 불량품 위치 추적(BSFLP 비트 블록 / WSFLP 워드 배열 — FX용 SFTL 금지!)',
  },
  {
    key: '6. 특수모듈',
    commands: 'MOV U0\\G11 D0, FROM, TO, FLT, INT',
    analogy: '특수카드 버퍼 메모리 직통 읽기/쓰기',
    fieldUse: '아날로그(Q64AD/Q62DA) 온도·압력 스케일링 및 서보 위치결정 모듈 파라미터 제어',
  },
];

export const PLC_TOP_COMMANDS: PlcCommandEntry[] = [
  // 1. 비교
  { group: '1. 비교', cmd: '= <> > >= < <=', full: 'Inline Compare Contact', syntax: '[ = D100 K10 ]', analogy: 'if (D100 === 10)', caution: 'GX Works2 F8 인라인 비교 접점. 32비트 비교는 앞에 D 부착([D>= D0 K100000]).' },
  { group: '1. 비교', cmd: 'ZCP', full: 'Zone Compare', syntax: '[ ZCP K10 K20 D0 M0 ]', analogy: '상·하한 구간 판정', caution: '하한(K10) ≤ 상한(K20) 준수. M0(미만), M1(구간내), M2(초과) 3비트 자동 점유(QnU 지원).' },
  // 2. 연산·카운트
  { group: '2. 연산·카운트', cmd: '+P / -P', full: 'Add / Subtract (Pulse)', syntax: '[ +P D0 D1 D2 ]', analogy: 'D2 = D0 + D1', caution: '펄스형(P) 미사용 시 매 스캔 무한 가산! 16비트 결과 1칸 점유.' },
  { group: '2. 연산·카운트', cmd: '*P / /P', full: 'Multiply / Divide', syntax: '[ /P D0 D1 D2 ]', analogy: '몫=D2, 나머지=D3', caution: '⚠️ 곱셈(32비트)·나눗셈(몫/나머지)은 D2·D3 연속 2워드 자동 점유! 0 나누기 전 [> D1 K0] 필수.' },
  { group: '2. 연산·카운트', cmd: 'INCP / DECP', full: 'Increment / Decrement', syntax: '[ INCP D200 ]', analogy: 'D200++ (1스캔)', caution: '생산량·속도단수 증감 시 99% 펄스형 사용. DECP는 [> D0 K0] 하한 가드 병행.' },
  // 3. 데이터 전송
  { group: '3. 데이터 전송', cmd: 'MOV / MOVP', full: 'Move (16-bit)', syntax: '[ MOV K10 D100 ]', analogy: 'D100 = 10', caution: '스텝 전이·인버터 K1Y20 전송 핵심. 32비트는 DMOV(연속 2워드 점유) 사용.' },
  { group: '3. 데이터 전송', cmd: 'BMOV', full: 'Block Move', syntax: '[ BMOV D0 D100 K10 ]', analogy: '배열 구간 통째 복사', caution: 'D0~D9(10개)를 D100~D109로 복사. 다품종 모델 레시피 전환에 필수.' },
  { group: '3. 데이터 전송', cmd: 'FMOV', full: 'Fill Move', syntax: '[ FMOV K0 D100 K20 ]', analogy: 'Array.fill(0)', caution: 'MELSEC-Q 워드 구간 일괄 0 초기화 표준! SM402 최초 1스캔 초기화에 상용.' },
  // 4. 일괄 리셋·토글
  { group: '4. 일괄 리셋·토글', cmd: 'BKRST / BKRSTP', full: 'Block Reset (Q표준)', syntax: '[ BKRST M501 K20 ]', analogy: '연속 비트 일괄 OFF', caution: 'MELSEC-Q 표준 비트 일괄 리셋. 알람 리셋·사이클 초기화 시 M501부터 20점 일괄 OFF.' },
  { group: '4. 일괄 리셋·토글', cmd: 'SET / RST', full: 'Set / Reset', syntax: '[ SET M501 ] / [ RST C0 ]', analogy: 'true / false 래치', caution: '알람 래치 및 카운터 초기화. 카운터 리셋은 동일 스캔 함정 주의([/M0 → RST C0]).' },
  { group: '4. 일괄 리셋·토글', cmd: 'FF / ALTP', full: 'Flip-Flop / Alternate', syntax: '[ FF Y20 ] / [ ALTP M40 ]', analogy: '원버튼 ON/OFF 토글', caution: 'FF는 MELSEC-Q 공식 상승엣지 반전 명령(SH-080809). 일반 ALT 단독 사용 시 고속 점멸 주의.' },
  { group: '4. 일괄 리셋·토글', cmd: 'ZRST', full: 'Zone Reset (QnU 호환)', syntax: '[ ZRST M0 M100 ]', analogy: '구간 일괄 초기화', caution: 'QnU 후기 펌웨어(시리얼 10042+)에서 지원. 구형 QCPU 호환성 위해 비트는 BKRST, 워드는 FMOV 권장.' },
  // 5. 시프트(Q표준)
  { group: '5. 시프트(Q표준)', cmd: 'BSFL / BSFR', full: 'Bit Block Shift (Q표준)', syntax: '[ BSFLP M0 K16 ]', analogy: '비트 배열 1칸 밀기', caution: '✅ MELSEC-Q 비트 시프트 표준! (FX 전용 SFTL/SFTR은 Q03UDE에서 컴파일 에러 발생).' },
  { group: '5. 시프트(Q표준)', cmd: 'SFL / SFR', full: '16-bit Word Bit Shift', syntax: '[ SFLP D0 ]', analogy: '워드 내부 1비트 이동', caution: 'MELSEC-Q의 SFL은 16비트 워드(D) 대상(최상위 비트는 캐리 SM700 이동). 비트(M)엔 BSFL 사용.' },
  { group: '5. 시프트(Q표준)', cmd: 'WSFL / WSFR', full: 'Word Block Shift', syntax: '[ WSFLP D0 D10 K10 K1 ]', analogy: '제품 ID 배열 트래킹', caution: '컨베이어 각 스테이션의 제품 번호·불량 코드(워드)를 1칸씩 밀며 추적.' },
  { group: '5. 시프트(Q표준)', cmd: 'DECO', full: 'Decode', syntax: '[ DECO D0 M0 K3 ]', analogy: '숫자(0~7) → 비트 분기', caution: '코일 검색(Ctrl+F)에 안 잡혀 보전 추적성이 떨어지므로 스텝 분기엔 [= D100 K10] 권장.' },
  // 6. 특수모듈
  { group: '6. 특수모듈', cmd: 'MOV U0\\G11 D0', full: 'Intelligent Buffer Direct', syntax: '[ MOV U0\\G11 D0 ]', analogy: '특수카드 직통 접근(Q표준)', caution: '✅ MELSEC-Q 현대 표준! 슬롯 선두번지(U0)의 버퍼 메모리(G11)를 FROM/TO 없이 직관적으로 읽기/쓰기.' },
  { group: '6. 특수모듈', cmd: 'FROM / TO', full: 'Read / Write Buffer Mem', syntax: '[ FROM H0 K11 D0 K1 ]', analogy: '특수모듈 읽기/쓰기(호환)', caution: '구형 A/Q 호환 특수모듈 버퍼 접근. 슬롯 선두번지 오류 시 Error 2110 발생.' },
  { group: '6. 특수모듈', cmd: 'FLT / INT', full: 'Float / Integer', syntax: '[ FLT D0 D10 ]', analogy: 'parseFloat / trunc', caution: '실수(Float)는 32비트 연속 2워드(D10+D11) 점유. 아날로그 센서 단위 스케일링용.' },
];

export const GX_SHORTCUT_GROUPS = [
  {
    group: '래더 편집 & 결선 (GX Works2)',
    keys: [
      ['F5 / F6', 'a접점(NO) / b접점(NC) 입력'],
      ['Shift+F5 / F6', '병렬 a접점 / 병렬 b접점 입력 (자기유지 분기)'],
      ['Shift+F7 / F8', '상승 엣지(|↑| LDP) / 하강 엣지(|↓| LDF) 접점'],
      ['F7 / F8', '출력·타이머·카운터 코일( ) / 응용명령·비교접점[ ]'],
      ['Ctrl + 방향키', '래더 가로·세로 연결선 긋기 / 지우기'],
      ['Ctrl + F5', '디바이스 코멘트 표시 ON / OFF 토글'],
    ],
  },
  {
    group: '컴파일 · 모니터 · 시뮬레이터 디버깅',
    keys: [
      ['F4 / Shift+Alt+F4', '현재 프로그램 변환(컴파일) / 프로젝트 전체 변환'],
      ['F2 / F3', '쓰기 모드(편집) / 모니터 모드(파란 전류 실시간 감시)'],
      ['Shift + Enter', '시뮬레이션·모니터 중 커서 위치 접점 강제 ON/OFF'],
      ['Debug → Modify Value', '물리 버튼 없이 X/M/D 값을 직접 바꿔 로직 검증'],
    ],
  },
  {
    group: '현장 CS 필살기 (런중 쓰기 & 대조)',
    keys: [
      ['Shift+F3 → 수정 → Shift+F4', '런중 쓰기(Online Edit): 가동 설비 무정지 실시간 반영'],
      ['Online → Verify with PLC', 'PC 정상 백업본 vs 설비 CPU 로직 스텝 단위 대조'],
      ['Ctrl + F', '이중 코일(Double Coil) 및 디바이스 사용처 전수 검색'],
    ],
  },
];

export const BINARY_TABLE_DATA: BinaryRow[] = Array.from({ length: 16 }, (_, k) => {
  const b3 = (k >> 3) & 1;
  const b2 = (k >> 2) & 1;
  const b1 = (k >> 1) & 1;
  const b0 = k & 1;
  const bin = `${b3}${b2}${b1}${b0}`;
  const weights: string[] = [];
  if (b3) weights.push('8');
  if (b2) weights.push('4');
  if (b1) weights.push('2');
  if (b0) weights.push('1');
  const formula = weights.length ? `${weights.join(' + ')} = ${k}` : '0 (전체 OFF)';

  const isSingle = [1, 2, 4, 8].includes(k);
  const isCumulative = [1, 3, 7, 15].includes(k);
  const isInverter = k >= 1 && k <= 7;

  const tags: BinaryRow['tags'] = [];
  if (k === 0) tags.push({ text: '전체 소등 / 정지', tone: 'slate' });
  if (isSingle) tags.push({ text: '단일 점등 (시프트)', tone: 'blue' });
  if (isCumulative) tags.push({ text: '누적 점등 (게이지)', tone: 'emerald' });
  if (isInverter) tags.push({ text: `인버터 ${k}단`, tone: 'purple' });

  return { k, bin, bits: [b3, b2, b1, b0], formula, isSingle, isCumulative, isInverter, tags };
});

export const OPTIMIZATION_GUIDES: OptimizationGuide[] = [
  {
    num: '1',
    title: '공정 스텝 분기 (D100 정수 상태 머신)',
    standardCmd: '[= D100 K10] ➔ (Y20), [= D100 K20] ➔ (T10 K15) 한 줄씩 비교문 작성',
    standardReason: 'F3 모니터에서 현재 몇 번 공정인지 1초 만에 보이고, 추후 중간 공정(15번) 삽입이 매우 쉽습니다.',
    compactCmd: 'DECO D100 M0 K3 (단 4스텝으로 8개 분기 처리)',
    risk: '래더에서 Ctrl+F로 (M3) 코일을 검색해도 나오지 않습니다! 야간 보전 시 원인 추적이 어렵습니다.',
  },
  {
    num: '2',
    title: '알람 일괄 감지 (16개 알람 중 하나라도 뜨면 중알람 ON)',
    standardCmd: 'M501 ~ M515 알람 접점을 병렬(OR)로 나열 ➔ (M500 중알람)',
    standardReason: '알람 발생 시 모니터 화면만 봐도 정확히 몇 번 알람 접점에 불이 들어왔는지 즉시 파악됩니다.',
    compactCmd: '[ <> K4M501 K0 ] ➔ (M500) (16개 비트를 워드 1개로 묶어 비교)',
    risk: '화면에 숫자(예: 128)만 뜹니다. M501~M516 사이에 일반 릴레이를 실수로 끼워 넣으면 오경보가 터집니다.',
  },
  {
    num: '3',
    title: '구간 초기화 (장비 리셋 시 여러 디바이스 끄기)',
    standardCmd: '소수(3~5개)는 RST 개별 작성, 대량은 Q표준 BKRST(비트) + FMOV(워드)',
    standardReason: '초기화 의도가 명확하고 Q03UDE 구형/신형 펌웨어 모두 100% 호환됩니다.',
    compactCmd: 'BKRST M501 K20 / FMOV K0 D100 K20 / ZRST M0 M100',
    risk: '일괄 리셋 구간을 엑셀 메모리 맵으로 공유하지 않으면 다른 엔지니어가 중간에 할당한 안전 비트가 매번 날아갑니다.',
  },
  {
    num: '4',
    title: '펄스 처리 (버튼 1회 클릭 시 1스캔만 실행)',
    standardCmd: '1줄 실행은 명령어 뒤 P(INCP/MOVP) 또는 [FF], 5줄 이상 묶음은 LDP + PLS M0',
    standardReason: '실행 단위가 직관적으로 읽혀 유지보수와 스텝 효율을 동시에 잡습니다.',
    compactCmd: '모든 줄마다 LDP X0 중복 배치',
    risk: '10줄에 LDP X0를 중복 쓰면 조건 수정 시 일부 줄이 누락되어 스텝이 어긋납니다.',
  },
];

export const DEVICE_MAP: DeviceMapEntry[] = [
  { dev: 'X', name: '입력 릴레이 (Input)', radix: '16진수 (Hex)', range: 'X0 ~ XF, X10 ~ X1F', tone: 'blue', desc: '스위치·센서 신호 수신(Read-Only). 8·9 다음이 A·B·C·D·E·F! (FX 8진수 X000과 혼동 금지).' },
  { dev: 'Y', name: '출력 릴레이 (Output)', radix: '16진수 (Hex)', range: 'Y20 ~ Y2F, Y30 ~', tone: 'emerald', desc: '램프·인버터·솔레노이드 구동(Write). 앞 슬롯 입력 32점(X0~X1F) 점유 시 다음 슬롯이 Y20부터 자동 할당.' },
  { dev: 'M', name: '내부 릴레이 (Internal)', radix: '10진수 (Dec)', range: 'M0 ~ M8191', tone: 'purple', desc: 'PLC 내부 가상 스위치(useState). 입력 매핑(M0~), 모드(M10~), 알람(M500~) 구역 분리 관리.' },
  { dev: 'D', name: '데이터 레지스터 (Data)', radix: '10진수 (16/32bit)', range: 'D0 ~ D12287', tone: 'amber', desc: '스텝(D100)·생산량(D200)·택타임(D210) 저장. * / DMOV / FLT는 연속 2워드(D+1) 점유!' },
  { dev: 'T', name: '타이머 (Timer)', radix: '10진수 (0.1초)', range: 'T0 ~ T2047', tone: 'rose', desc: 'F7 코일 ( T0 K30 ) = 3.0초. 입력 유지 동안 가산, 입력 끊기면 자동 0 리셋. (적산 ST는 기본 0점).' },
  { dev: 'C', name: '카운터 (Counter)', radix: '10진수 (횟수)', range: 'C0 ~ C1023', tone: 'sky', desc: 'F7 코일 ( C0 K4 ). 입력 상승 엣지 누적, 전원 유지 중 값 기억하므로 반드시 [RST C0] 필요.' },
  { dev: 'SM / SD', name: '특수 릴레이/레지스터', radix: '시스템 예약', range: 'SM400·402·411·412', tone: 'slate', desc: 'SM400(상시ON), SM402(RUN 1스캔 초기화), SM411(0.1초 클럭), SM412(1초 클럭), SD0(에러코드).' },
  { dev: 'F', name: '애넌시에이터 (Alarm)', radix: '10진수 (Dec)', range: 'F0 ~ F2047', tone: 'orange', desc: 'HMI(GOT) 고장 메시지 및 CPU 전면 USER LED 점등 연동용 전용 알람 플래그.' },
];

// ============================================================================
// 6단계 실전 현장 시운전 체크리스트 (구글 닥스 6단계 + 워룸 5대 사전진단 완전 통합)
// ============================================================================
export const COMMISSIONING_STEPS: CommissioningPhase[] = [
  {
    id: 'p1',
    phase: 'Phase 1',
    stageTag: 'HW · 기종 · 극성',
    title: '하드웨어 기종·전원·극성 사전 점검',
    items: [
      '메인 차단기 OFF 확인 및 PLC 전원 규격(AC 220V vs DC 24V), P24/N24 단락(쇼트) 테스터기 점검',
      '실물 CPU 형명(Q03UDE vs Q06UDEH), 베이스 슬롯 구성(Q35B/Q38B), 모듈 체결·단자 볼트 조임 확인',
      'Q시리즈 단방향 극성 대조: QX40(+24V COM·NPN), QX80(0V COM·PNP), QY40P(0V COM·Sink 보호!), QY80(+24V COM·Source)',
    ],
  },
  {
    id: 'p2',
    phase: 'Phase 2',
    stageTag: 'SW · 네트워크',
    title: 'SW 호환성 & 네트워크·통신 접속',
    items: [
      'SW 기종 일치 확인: MELSEC-Q(Q03UDE) = 반드시 GX Works2 사용 (GX Works3 프로그래밍 불가!)',
      'LAN 직결 시 [Connection Destination → Ethernet Board → PLC Direct Coupled Setting] 또는 PC IP 대역(예: 192.168.3.x / UDP) 매칭',
      'IP 미상·접속 실패 시 Mini-USB 직결 폴백 후 [Connection Test] → "Successfully connected" 확인',
    ],
  },
  {
    id: 'p3',
    phase: 'Phase 3',
    stageTag: '백업 · 파라미터',
    title: '원본 백업 · 파라미터 & I/O 할당',
    items: [
      '기존 설비는 덮어쓰기 전 무조건 [Read from PLC]로 원본 프로그램·파라미터 PC 백업 완료',
      '[PLC Parameter → I/O Assignment]에서 [Read PLC Data]로 실물 슬롯 배치와 소프트웨어 일치 확인 (Error 2100 방지)',
      '[PLC Parameter → Program] 탭에 실행 파일(MAIN) Insert 등록 확인 (누락 시 Error 2501 발생!)',
    ],
  },
  {
    id: 'p4',
    phase: 'Phase 4',
    stageTag: '컴파일 · 쓰기',
    title: '컴파일(F4) · 일괄 쓰기 & RESET→RUN',
    items: [
      'F4(또는 Shift+Alt+F4) 변환으로 회색 바탕 0건 및 Ctrl+F 이중 코일 미사용 최종 검증',
      '안전 확보 후 CPU STOP 전환 → [Online → Write to PLC] 시 반드시 [Select All](파라미터+프로그램 일괄 쓰기)',
      '파라미터 변경 시 RUN/STOP만으로는 미반영 — 반드시 CPU 스위치 [RESET] → [RUN] 복귀 및 녹색 RUN LED 확인',
    ],
  },
  {
    id: 'p5',
    phase: 'Phase 5',
    stageTag: '설비 드라이테스트',
    title: '설비 HW · 인버터 · I/O 강제 검수 (F3)',
    items: [
      '공압(0.4~0.6MPa)·하드와이어드 E-STOP(NC 차단)·실린더 솔레노이드 수동 오버라이드 및 전/후진 리드센서 정상 확인',
      '물리 스위치 조작 시 PLC 입력 모듈 물리 LED와 GX Works2 F3 모니터(파란 통전) 1:1 일치 대조',
      '인버터 정지 상태에서 Pr.79=2(EXT) 및 Sink(SD)/Source(PC) 점퍼 확인, 저속 JOG로 기구 간섭·회전 방향 검증',
    ],
  },
  {
    id: 'p6',
    phase: 'Phase 6',
    stageTag: '진단 · 마감',
    title: '에러 진단 · 런중 튜닝 & 최종 백업',
    items: [
      'ERR LED 점등/점멸 시 [Diagnostics → PLC Diagnostics] 열어 에러 코드(2501·2100·1600·4100) 및 Error Jump 확인',
      '가동 중 타이머·카운터 미세 튜닝 시 런중 쓰기(Shift+F3 → 수정 → Shift+F4) 적용',
      '최종 검증본 PC 저장(날짜·버전·디바이스 코멘트 포함) 및 변경 이력 인수인계 완료',
    ],
  },
];

export const Q03UDE_LED_SPECS: LedSpecRow[] = [
  { led: 'MODE', normal: '녹색 점등 (Q 모드)', abnormal: '주황(A모드) / 녹색 점멸(강제 I/O 등록 중)', action: '강제 입출력 해제 확인' },
  { led: 'RUN', normal: '녹색 점등 (운전 중)', abnormal: '소등(STOP/중대 에러) / 점멸(리셋·온라인 수정 중)', action: '스위치 RUN 확인 및 에러 진단' },
  { led: 'ERR.', normal: '소등 (정상)', abnormal: '점등(경고·계속운전) / 점멸(CPU 정지 중대 에러)', action: '즉시 PLC Diagnostics 확인' },
  { led: 'USER', normal: '소등 (정상)', abnormal: '점등(애넌시에이터 F ON) / 점멸(래치 클리어)', action: '사용자 설비 알람(F/SD202) 확인' },
  { led: 'BAT.', normal: '소등 (정상)', abnormal: '황/주황 점등 (Error 1600 배터리 전압 저하)', action: '⚠️ 전원 ON 상태에서 Q6BAT 교체!' },
  { led: 'BOOT', normal: '소등 (정상)', abnormal: '점멸(부트 전송 중) / 계속 정지 시 부트 이상', action: '표준 ROM 부트 파라미터 점검' },
];

export const PLC_GOLDEN_RULES: [string, string][] = [
  ['1. 입력(X→M)과 출력(M→Y) 구역 분리', '시퀀스 중간에 Y를 직접 쓰지 않고 하단 Output 구역에 단일 코일로 모아 이중 코일을 원천 봉쇄합니다.'],
  ['2. 비상정지(E-STOP)는 HW NC + 래더 a접점', '전선이 끊어져도 즉시 멈추도록 비상정지는 물리 NC(평상시 ON)로 배선하고 래더에서는 a접점(--| |--)으로 받습니다.'],
  ['3. 순차 공정은 D100 정수 스텝(0→10→20)', 'M 자기유지 스파게티 대신 D100 숫자 하나로 관리하면 동시 점등이 불가능하고 정지 위치가 1초 만에 보입니다.'],
  ['4. 모든 실린더·로봇 호출에 타임아웃 필수', '공압 저하·제품 끼임·로봇 프리징 시 무한 대기하지 않도록 3~20초 타임아웃 타이머와 알람 래치를 겁니다.'],
  ['5. 양방향·조그/연속 인터록 철저 분리', 'STF/STR·전진/후진은 상호 b접점, 조그(JOG)와 연속 자기유지는 반드시 M0/Y20 2개 랭으로 분리합니다.'],
  ['6. 동일 스캔 리셋 & 32비트 D+1 점유 주의', '카운터 리셋은 [/M0 → RST C0]로 안전하게, 16비트 `/`·`*`·DMOV는 연속 2워드(D+1) 충돌을 피합니다.'],
  ['7. 파라미터 수정 후엔 반드시 RESET → RUN', 'IP·I/O 할당·Program 탭 변경 후 RUN/STOP 전환만으로는 미반영되므로 Select All Write 후 CPU RESET 필수입니다.'],
];

export interface ModbusNetworkRow {
  device: string;
  ip: string;
  mask: string;
  role: string;
  note: string;
}

export const MODBUS_TCP_NETWORK_PLAN: ModbusNetworkRow[] = [
  {
    device: '제어용 PC',
    ip: '192.168.1.11',
    mask: '255.255.255.0',
    role: 'Client (모니터링)',
    note: '타 기기 호수와 중복되지 않도록 수동 고정 IP 부여',
  },
  {
    device: '브릴스 협동로봇',
    ip: '192.168.1.10 (또는 LAN1 .3.20 / LAN2 .1.15)',
    mask: '255.255.255.0',
    role: 'Server(PLC 연동) / Client(그리퍼)',
    note: 'Modbus TCP 기본 포트 502 개방 · 그리퍼 직결 시 LAN2 망 분리',
  },
  {
    device: '멜섹 PLC',
    ip: '192.168.1.20',
    mask: '255.255.255.0',
    role: 'Master (Client)',
    note: '라인 구동 시퀀스 및 안전 인터록 총괄 제어',
  },
  {
    device: '전동 그리퍼 (OnRobot)',
    ip: '192.168.1.1 (또는 .30 / 로봇 공유)',
    mask: '255.255.255.0',
    role: 'Slave (Server · ID 65)',
    note: 'Compute Box 직결 시 로봇 LAN2 끝자리(.15)와 .1 충돌 주의',
  },
];

export const MODBUS_DIAG_STEPS: [string, string][] = [
  ['1단계 · 물리 계층 & Ping 응답 확인', 'CMD에서 ping 192.168.1.10 응답(TTL) 확인. 무응답 시 LAN 케이블 체결·허브 전원·고정 IP 대역·방화벽 차단 점검.'],
  ['2단계 · Client(Master) / Server(Slave) 대칭 확인', '양측이 모두 Client이거나 모두 Server면 세션 수립 불가. 지시 주체=Client, 수신 응답=Server + Slave ID(예: 65) 일치 확인.'],
  ['3단계 · 레지스터 주소 0/1-based 오프셋 보정', '연결은 됐는데 엉뚱한 주소에 쓰이면 벤더 매뉴얼의 0-based vs 1-based 표기 확인 후 ±1 오프셋 시프트 적용.'],
];

// ============================================================================
// Pillar 3. Field Log: 트러블슈팅 DB · AI 정밀 진단 프롬프트 · 시운전 Issue Log
// ============================================================================
export const TROUBLESHOOTING_DB: TroubleshootingItem[] = [
  {
    id: 'ts1',
    cat: 'MELSEC PLC',
    equip: 'Q03UDE (ERR 2501)',
    symptom: "CPU ERR LED 점멸 · 코드 2501 (CAN'T EXE. PRG.)",
    cause: 'PLC Parameter → Program 탭에 MAIN 미등록 또는 파라미터-프로그램 불일치',
    action: 'Program 탭에 MAIN [Insert] → Write 시 [Select All] 일괄 전송 → CPU [RESET] → [RUN] 복귀',
  },
  {
    id: 'ts2',
    cat: 'MELSEC PLC',
    equip: 'Q03UDE (ERR 2100 / 2110)',
    symptom: '모듈 배치 이상(2100 SP. UNIT LAY ERR.) 또는 특수모듈 에러(2110)',
    cause: '실물 베이스 I/O·특수모듈 순서와 I/O Assignment 불일치, 또는 FROM/TO 슬롯 주소 오기',
    action: '[PLC Parameter → I/O Assignment]에서 [Read PLC Data] 재동기화, 2110은 PLC Diagnostics [Error Jump]로 주소 확인',
  },
  {
    id: 'ts3',
    cat: 'MELSEC PLC',
    equip: 'Q03UDE (Ethernet)',
    symptom: 'LAN 선을 꽂았는데 PLC IP를 모르거나 통신 연결 실패',
    cause: 'PC IPv4 서브넷 불일치, 외장 Network Parameter 오설정, 또는 IP 변경 후 CPU 미재기동',
    action: '허브 없이 LAN 직결 후 [PLC Direct Coupled Setting] 또는 Mini-USB 직결로 Read → Built-in Ethernet Port Setting 수정 후 전원 재투입',
  },
  {
    id: 'ts4',
    cat: 'MELSEC PLC',
    equip: 'QX40/QX80 · QY40P/QY80',
    symptom: '스위치·센서를 눌러도 입력 LED 미점등 또는 출력 부하 무반응',
    cause: 'QX40(+24V COM)/QX80(0V COM) 단방향 극성 오결선, 또는 QY40P(Sink·0V COM)를 PNP로 착각',
    action: '테스터기로 DC 24V 전위차 확인. QX40=NPN(+COM), QX80=PNP(-COM), QY40P=Sink(-COM, P는 보호기능!), QY80=Source(+COM)',
  },
  {
    id: 'ts5',
    cat: 'MELSEC PLC',
    equip: 'Q03UDE (ERR 1600 / 1610)',
    symptom: 'BAT. LED 황색 점등(1600) 또는 Flash ROM 쓰기 한계 초과(1610)',
    cause: '1600: 백업 배터리 Q6BAT 전압 저하 / 1610: (배터리 아님!) SP.FWRIT 무한 호출로 Flash 10만 회 초과',
    action: '1600은 반드시 **전원 ON 상태에서** Q6BAT 교체(OFF 시 RAM 유실). 1610은 로직 내 FWRIT 엣지 누락 수정 및 CPU 교체',
  },
  {
    id: 'ts6',
    cat: 'MELSEC PLC',
    equip: 'GX Works2 (ERR 4100 / 이중코일)',
    symptom: '연산 에러(4100) 발생 또는 특정 출력(Y)이 간헐적 무시됨',
    cause: '0으로 나누기(/ D0 D1 D2에서 D1=0) 또는 동일 출력(Y) 이중 코일(Double Coil) 덮어쓰기',
    action: '나눗셈 앞 [> D1 K0] 가드 추가. Ctrl+F로 중복 Y 코일 검색 후 M 내부 릴레이로 분기해 최종 Y 코일 1곳만 유지',
  },
  {
    id: 'ts7',
    cat: '인버터',
    equip: 'FR-E700 / FR-D700',
    symptom: 'PLC Y20(F3)은 켜졌으나 모터 무반응 (0.0Hz)',
    cause: '인버터 Pr.79(PU/EXT) 미설정, Sink(SD)/Source(PC) 점퍼 불일치, 또는 MRS(출력차단) 입력 고착',
    action: '정지 상태에서 Pr.79=2(EXT) 설정, PLC 출력 COM과 SD/PC 점퍼 일치 및 STF 단자 도통 확인',
  },
  {
    id: 'ts8',
    cat: '협동로봇',
    equip: 'BRILS 6-Axis Cobot',
    symptom: '직선 이동(moveL) 중 특이점(Singularity) 알람 정지 또는 PLC 호출 유실',
    cause: '장거리 직선 보간 중 손목 축 정렬, 또는 0.1초 펄스 호출로 PLC-로봇 스캔 미스매치',
    action: '경유 구간 moveJ 전환 + 픽업 80mm만 pose_trans+moveL. 호출은 4-스텝 레벨 유지 핸드셰이크(REQ→BUSY/COMP) 적용',
  },
  {
    id: 'ts9',
    cat: 'ROS 2',
    equip: 'Jazzy / Humble',
    symptom: '현장 간헐적 주행 오류 재현 불가 및 디스크 용량 폭주',
    cause: 'ros2 bag record -a 전체 녹화로 대용량 이미지·포인트클라우드 누적',
    action: '필수 4대 토픽(/tf, /tf_static, /odom, /joint_states)만 선별 녹화 후 RViz2 백 파일 재생',
  },
  {
    id: 'ts10',
    cat: 'MELSEC PLC',
    equip: 'Modbus TCP (Port 502)',
    symptom: 'PLC ↔ 로봇 ↔ 그리퍼 Modbus/TCP 세션 미수립 또는 간헐적 패킷 끊김',
    cause: '서브넷 대역 불일치(3.x ↔ 1.x), 동일 호수 IP 충돌(.1 ↔ .1), 또는 양측 Client/Server 역할 비대칭',
    action: 'ping 응답(TTL) 확인 → 서브넷 255.255.255.0 및 기기별 끝자리 분리(로봇 .10/.15 · PLC .20 · PC .11) → Client/Server 대칭 및 포트 502 개방 확인',
  },
  {
    id: 'ts11',
    cat: '협동로봇',
    equip: 'Modbus TCP (Slave ID 65)',
    symptom: 'TCP 연결은 성공했으나 그리퍼 무반응 또는 엉뚱한 레지스터 값 덮어쓰기',
    cause: 'Slave ID 불일치, 벤더별 0-based vs 1-based 주소 오프셋(±1), 또는 RG2(2=CMD) vs 마그네틱 MG10(0=CMD, 참고) 주소 혼동',
    action: 'OnRobot Compute Box Slave ID=65 확인, 0/1-based ±1 보정 및 RG2(0=FORCE, 1=WIDTH, 2=CMD, 267/268 Read) 주소표 재검증',
  },
];

export const AI_DIAGNOSIS_PROMPT = `[현장 트러블슈팅 정밀 진단 요청]
1. 장비 구성: Mitsubishi MELSEC Q03UDE (GX Works2 Simple Project, 내장 Ethernet 192.168.3.2 UDP) + QX40/QY40P + FREQROL-E700 인버터
2. 현재 증상: PLC F3 모니터상 Y20(정회전) 출력 정상 점등되나 모터가 회전하지 않으며 인버터 주파수 0.0Hz 유지.
3. 1차 점검 완료 항목:
   - [완료] CPU 전면 MODE(녹색)·RUN(녹색) 점등, ERR 소등, PLC Diagnostics 에러 0건 확인
   - [완료] GX Works2 F3 모니터 Y20 통전 및 QY40P(Sink·0V COM) 출력 모듈 물리 LED 점등 확인
   - [완료] 인버터 정지 상태에서 Pr.79 = 2 (EXT 전용) 설정 확인
4. 미확인 항목: 인버터 Sink(SD)/Source(PC) 점퍼 상태, 다단속도(Pr.4~6) 주파수, MRS 단자 입력 여부
5. 요청 사항: 위 상태에서 의심할 수 있는 배선/극성 충돌, 파라미터 이슈, 테스터기로 찍어볼 포인트를 우선순위 3가지로 짧고 명확하게 제시해 줘.`;

export const FIELD_ISSUE_LOGS: FieldIssueLogItem[] = [
  {
    id: 'issue-01',
    no: '#01',
    date: '2026.12',
    statusBadge: '2026.12 · 실물 검증',
    equip: 'Q03UDE (GX Works2 · Ethernet Direct)',
    issue: '실습 장비 최초 접속 불가 및 비-MELSEC(FX) 문법 혼입으로 시퀀스·리셋 오동작 발생',
    cause: 'CPU 기종 오인(Q06UDEH vs 실물 Q03UDE), LAN 직결 UDP 설정 미확인, 동일 스캔 카운터 리셋([C0→RST C0]) 및 FX 명령어 혼입',
    fix: 'Q03UDE Ethernet Port Direct Connection(192.168.3.2 UDP) 확립, M릴레이 vs D100 스텝 분리·[/M0→RST C0] 스캔 정합화 및 QCPU 공식 매뉴얼 기준 22종 마스터 래더 재구축.',
    tags: ['Q03UDE', 'Ethernet Direct UDP', 'D100 스텝', 'MELSEC-Q 정석화'],
  },
  {
    id: 'issue-02',
    no: '#02',
    date: '2026.11',
    statusBadge: '2026.11 · 검증 완료',
    equip: 'Q03UDE ↔ BRILS Cobot',
    issue: '로봇 1회 적재 완료 시 PLC 생산 수량(D200)이 15~20개씩 폭주',
    cause: '로봇 DO_0 신호가 300ms 유지되는 동안 일반 a접점 + INC 명령이 매 스캔 실행됨',
    fix: '상승 엣지(↑) 및 펄스형 명령어(INCP D200) + 4-스텝 레벨 유지 핸드셰이크로 수정. 50회 연속 가동 시 오차 0건 검증.',
    tags: ['LDP / INCP', '4-스텝 핸드셰이크', '스캔 폭주 해결'],
  },
  {
    id: 'issue-03',
    no: '#03',
    date: '2026.11',
    statusBadge: '2026.11 · 검증 완료',
    equip: 'FR-E700 + DC24V 근접 센서',
    issue: '인버터 기동 순간 컨베이어 정위치 근접 센서 오감지 발생',
    cause: '인버터 3상 동력선과 DC 24V 센서 신호선을 동일 덕트에 혼촉 배선하여 PWM 노이즈 유입',
    fix: '동력선·신호선 20cm 이상 분리 배선, 실드선 PLC 측 편단(1점) 접지 및 0.2초 디바운스 필터(T30 K2) 적용 후 완전 소멸.',
    tags: ['PWM 노이즈', '20cm 이격', '실드 편단 접지', 'T30 디바운스'],
  },
  {
    id: 'issue-04',
    no: '#04',
    date: '2026.11',
    statusBadge: '2026.11 · 검증 완료',
    equip: 'BRILS 6-Axis Cobot',
    issue: '픽업 구역에서 적재 트레이 이동 중 로봇 특이점 알람 정지',
    cause: '장거리 수평 구간을 moveL(직선 보간)로 지령하여 5축 관절 정렬 특이점 진입',
    fix: '상공 경유 구간을 moveJ로 전환하고 픽업·적재 직전 80mm 구간만 pose_trans + moveL로 분리 안정화.',
    tags: ['MoveJ / MoveL', 'pose_trans', '특이점 회피'],
  },
];
