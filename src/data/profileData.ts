import { PROFILE_IDENTITY } from './profileIdentity';

export interface ProofItem {
  title: string;
  subtitle?: string;
  /** 추후 public/images/proof/ 에 캡처 이미지를 넣고 경로(예: '/images/proof/sample.jpg')만 추가하면 72x48 썸네일과 라이트박스가 자동 활성화됩니다. */
  thumbnail?: string;
  href?: string;
  external?: boolean;
}

export interface SectorLink {
  label: string;
  href: string;
}

export interface HrProfileInfo {
  nameKr: string;
  nameEn: string;
  photoSrc: string;
  positioning: string;
  location: string;
  phone: string;
  email: string;
  experienceTotal: string;
  metrics: {
    id: string;
    value: string;
    label: string;
    sublabel: string;
  }[];
}

export interface CoreSkillCardItem {
  id: string;
  tier: 'Core' | 'Bridge' | 'Asset';
  title: string;
  accent: 'blue' | 'indigo' | 'lavender' | 'dark';
  /** ① 상단 기술 알약 태그 */
  techTags: string[];
  /** ② 현장에서 활용 가능한 일 (불릿 2~3개) */
  fieldApplications: string[];
  /** ③ 내부 페이지 이동 링크 버튼 */
  links: SectorLink[];
}

export type SpecIconKey =
  | 'graduation'
  | 'cpu'
  | 'terminal'
  | 'languages'
  | 'globe'
  | 'badgeCheck'
  | 'bookOpen'
  | 'trophy';

export interface SpecDetailLine {
  title: string;
  meta?: string;
  desc?: string;
}

export interface SpecTileItem {
  id: string;
  icon: SpecIconKey;
  title: string;
  keyword: string;
  /** 메인(/)의 3대 시그니처 표면 톤 계승: dark(#213145) | blue(#dce9ff) | lavender(#e9ddff) | silver(#eff4ff) */
  surface: 'dark' | 'blue' | 'lavender' | 'silver';
  modalSubtitle: string;
  details: SpecDetailLine[];
  tags: string[];
  proofs?: ProofItem[];
  sectorLinks?: SectorLink[];
}

export type CareerFilterKey = 'core' | 'robotics' | 'global' | 'side' | 'all';

export interface CareerTimelineItem {
  id: string;
  period: string;
  title: string;
  org: string;
  track: 'robotics' | 'global' | 'side';
  trackLabel: string;
  summary: string;
  highlights: string[];
  tags: string[];
  /** 증빙 항목이 비어 있거나 생략되면 증빙 영역 자체를 렌더링하지 않습니다. */
  proofs?: ProofItem[];
}

export interface SkillProofCategory {
  id: string;
  title: string;
  subtitle: string;
  accent: 'blue' | 'emerald' | 'amber' | 'purple' | 'slate';
  items: string[];
}

// ============================================================================
// Zone 1. 상단 인사 카드 (Single Source of Truth 연동)
// ============================================================================
export const HR_PROFILE: HrProfileInfo = {
  nameKr: PROFILE_IDENTITY.nameKr,
  nameEn: PROFILE_IDENTITY.nameEn,
  photoSrc: '/images/profile-main.jpg',
  positioning: PROFILE_IDENTITY.positioning,
  location: PROFILE_IDENTITY.location,
  phone: PROFILE_IDENTITY.phone,
  email: PROFILE_IDENTITY.email,
  experienceTotal: PROFILE_IDENTITY.experienceTotal,
  metrics: PROFILE_IDENTITY.kpiMetrics.map((m) => ({
    id: m.id,
    value: m.value,
    label: m.label,
    sublabel: m.sublabel,
  })),
};

// ============================================================================
// Zone 2. 활용 중심 핵심 역량 4카드 (2×2 그리드 — 상단 기술 알약 + 현장 활용 + 링크)
// ============================================================================
export const CORE_SKILL_CARDS: CoreSkillCardItem[] = [
  {
    id: 'cobot-control',
    tier: 'Core',
    title: '협동로봇 실물 제어',
    accent: 'dark',
    techTags: [
      'BRILS 협동로봇 (BR_Studio v5.0 / Lua)',
      'OnRobot RG2 (Modbus TCP ID 65)',
      '4점 TCP 보정 (±0.2mm)',
      'Tool 좌표계 pose_trans()',
    ],
    fieldApplications: [
      '독립 If 3분기 · Label/Goto 루프 기반 TCP 5010 소켓 핸드셰이크 및 2×2 단층 Tool 좌표계(Y-62 / Z+70 / X+100mm) 팔레타이징 실물 완성',
      'OnRobot RG2 열림폭 60mm 간섭 방지 제어, 4점 TCP 보정(±3.5mm → ±0.2mm) 및 5축 특이점 회피(100사이클 알람 0건 · C/T 18% 단축)',
      '현장 티칭 수정, 안전 상승(Approach) 경로 설계 및 초기셋업~실기 22대 트러블슈팅 돌파',
    ],
    links: [
      { label: '최종 수료작 (300H)', href: '/projects' },
      { label: 'BRILS 워크벤치', href: '/robotics#workbench' },
      { label: '3D 로보틱스 랩', href: '/robotics#lab-3d' },
    ],
  },
  {
    id: 'ros2-sensors',
    tier: 'Core',
    title: 'ROS 2 · 로보틱스 & 센서',
    accent: 'blue',
    techTags: [
      '정·역기구학 (DH/PoE/IK)',
      'ROS 2 (Jazzy)',
      'RViz2',
      'MoveIt 2',
      'OpenCV',
      'LiDAR/IMU · EKF',
    ],
    fieldApplications: [
      'URDF/SRDF(ACM) 모델링 및 MoveIt 2 충돌 회피·5단계 Pick & Place 검증',
      'OpenCV(HSV·윤곽선·캘리브레이션) 비전 인식 및 휠+IMU EKF 센서 융합 이해',
      'REP-105 TF2 트리 분석 및 CLI·Rosbag2 핵심 4토픽 기반 오류 재현·1차 진단',
    ],
    links: [
      { label: '3D 로보틱스 랩', href: '/robotics#lab-3d' },
      { label: '프로젝트 아카이브', href: '/robotics#concepts' },
    ],
  },
  {
    id: 'plc-ai-tools',
    tier: 'Bridge',
    title: 'PLC · 서보 연동 & 제조 AX·DX 웹 도구',
    accent: 'lavender',
    techTags: [
      'MELSEC R04ENCPU · Q03UDE (GX Works2/3)',
      'TCP 5010 Unpassive · RD77MS2 서보',
      'ISA-101 · SSOT · Next.js · AI',
    ],
    fieldApplications: [
      'R04ENCPU 3-POU(95 Rung · Scan Max 1.025ms) · RD77MS2 서보 · TCP 5010 양방향 6-코드 핸드셰이크(충돌 0%) 실물 통합 구축',
      '벤더 독립형 디지털 트윈 AI 관제탑(AutoOps Tower: LOTO·인터락·SSOT·ICD 인계서) 및 BRILS 워크벤치·PLC 22종 시뮬레이터 직접 제작·배포',
    ],
    links: [
      { label: '자동화 프로젝트 (3-POU)', href: '/projects' },
      { label: 'AutoOps Tower 관제탑', href: '/ai#auto-ops-tower' },
      { label: 'MELSEC PLC 랩', href: '/plc' },
    ],
  },
  {
    id: 'global-setup-pm',
    tier: 'Asset',
    title: '글로벌 현장 셋업 PM & 커뮤니케이션',
    accent: 'indigo',
    techTags: [
      '해외 4개국 12년+',
      '글로벌 오일메이저 EPC (KITCO)',
      'ERP (연 80억)',
      '비즈니스 영어 · 베트남어',
    ],
    fieldApplications: [
      '영문 설비 매뉴얼·도면 해석 및 해외 법인·현지 엔지니어·발주처 기술 조율',
      '다국적 현장 인력·일정·VOC 동시 통제 및 셋업 공정 표준화',
    ],
    links: [
      { label: '글로벌 현장 경력 보기', href: '/profile#timeline' },
      { label: '어학·해외 증빙 확인', href: '/profile#specs' },
    ],
  },
];

// ============================================================================
// Zone 4 (하단 확인 베리피케이션): 정밀 스펙 8개 컬러 타일 (기본 접힘 토글 → 클릭 시 글라스 모달)
// ============================================================================
export const SPEC_TILES: SpecTileItem[] = [
  {
    id: 'education-training',
    icon: 'graduation',
    title: '학습 · 수료',
    keyword: '300H 공식 수료',
    surface: 'dark',
    modalSubtitle: '대한상공회의소 × BRILS 300H 공식 수료(제 T2026023-002 호) 및 클라우드 AI 심화 이수',
    details: [
      {
        title: PROFILE_IDENTITY.training.courseTitle,
        meta: `${PROFILE_IDENTITY.training.periodWithStatus} · 제 T2026023-002 호 · ${PROFILE_IDENTITY.training.org}`,
        desc: '중소 프랜차이즈 물류센터 컨베이어 출고 자동화(R04ENCPU 3-POU 95 Rung · RD77MS2 서보 · BRILS v5.0 Lua · TCP 5010) 실기 완성 및 기업초청 발표 수료',
      },
      {
        title: 'Google Cloud (GCP) AI 심화 과정 수료',
        meta: '36시간 집중 실습',
        desc: 'GCP 웹 빌드, BigQuery 데이터 파이프라인, Vertex AI 생성형 모델 환경 학습 및 실습',
      },
      {
        title: 'Google Skills AI Leader 수료',
        meta: 'AI 실행 전략 & 워크플로우',
        desc: '프롬프트 엔지니어링 기반 업무 자동화 및 현장 진단 워크플로우 설계 역량 검증',
      },
    ],
    tags: ['BRILS 300H 공식 수료 (제 T2026023-002 호)', 'GCP AI 심화 36h', 'Google Skills AI Leader'],
    proofs: [
      {
        title: 'BRILS 300H 최종 수료 프로젝트 & 공식 수료증',
        subtitle: '전체 구조도 · 9장 3D 발표 덱 · 3-POU 95 Rung 래더 · 22대 트러블슈팅 · 수료증',
        href: '/projects',
      },
      {
        title: 'BRILS 3D 6축·AMR Lua 랩 (16종 공식 레시피 · 8종 워크셀)',
        subtitle: 'Three.js 6-DOF IK · 양방향 Lua IDE · 3D 컨베이어·비전·CNC 머신텐딩',
        href: '/robotics#lab-3d',
      },
      {
        title: 'MELSEC Q03UDE 22종 래더 시뮬레이터 & 시운전 랩',
        subtitle: '직접 구현한 PLC 인터랙티브 검증 도구',
        href: '/plc',
      },
    ],
    sectorLinks: [
      { label: '자동화 프로젝트 보기', href: '/projects' },
      { label: '로보틱스 랩 보기', href: '/robotics' },
      { label: 'PLC 랩 보기', href: '/plc' },
    ],
  },
  {
    id: 'job-skills',
    icon: 'cpu',
    title: '직무 스킬',
    keyword: 'BRILS · ROS 2 · PLC',
    surface: 'blue',
    modalSubtitle: '협동로봇 실물 제어·ROS 2 시뮬레이션·MELSEC R04ENCPU/서보·TCP 소켓 통합 스택',
    details: [
      {
        title: 'BRILS 6축 협동로봇 (BR_Studio v5.0 / Lua) & OnRobot RG2',
        meta: '4점 TCP(±0.2mm) · Tool 좌표계 2×2 · Modbus TCP(ID 65)',
        desc: '독립 If 3분기 소켓 루프, Tool 좌표계 오프셋 적재, RG2 60mm 간섭방지, 5축 특이점 회피(100사이클 알람 0건 · C/T 18% 단축)',
      },
      {
        title: 'ROS 2 (Jazzy) · RViz2 · MoveIt 2 · OpenCV',
        meta: 'URDF/SRDF(ACM) · TF2 · EKF · Rosbag2 95% 경량화',
        desc: '6축 IK 5단계 Pick & Place, MoveIt 2 충돌 회피, OpenCV 비전 인식, 휠+IMU EKF 융합 및 핵심 4토픽 오류 재현',
      },
      {
        title: 'Mitsubishi MELSEC R04ENCPU · Q03UDE (GX Works2/3)',
        meta: '3-POU 95 Rung · RD77MS2 서보 · TCP 5010 Unpassive',
        desc: 'ProgPou(18)·실습기(60)·Servo(17) 3-POU 모듈화(Scan Max 1.025ms), SP.SOCOPEN/RCV/SND 6-코드 핸드셰이크, LS HMI(SLMP) 연동',
      },
    ],
    tags: ['BRILS v5.0 Lua', 'R04ENCPU 3-POU', 'TCP 5010 · RD77MS2', 'OnRobot RG2', 'ROS 2 Jazzy', 'MoveIt 2'],
    sectorLinks: [
      { label: '자동화 프로젝트 보기', href: '/projects' },
      { label: '로보틱스 랩 보기', href: '/robotics' },
      { label: 'PLC 랩 보기', href: '/plc' },
    ],
  },
  {
    id: 'os-tools-build',
    icon: 'terminal',
    title: 'OS · 툴 · AX·DX',
    keyword: '웹 툴 4종 · Linux · ERP',
    surface: 'lavender',
    modalSubtitle: '자체 구축 디지털 트윈 관제탑·로보틱스·PLC 웹 도구 4종, Ubuntu/WSL2, 기업 ERP 및 AI 도구',
    details: [
      {
        title: '제조 AX·DX 관제탑 & 로보틱스·PLC 웹 도구 4종 자체 제작·배포',
        meta: 'Next.js · Three.js · ISA-101 · SSOT · Vercel',
        desc: 'AutoOps Tower 디지털 트윈 AI 관제탑, 3D 6축/AMR 시뮬레이터(16종 레시피), BRILS .jspf 워크벤치(22종 레시피·204 API), MELSEC 22종 래더 시뮬레이터 직접 구축',
      },
      {
        title: 'Ubuntu (WSL2) & 풀스택 DX 프로토타이핑',
        meta: 'ROS 2 WSL2 · Next.js · Supabase · GCP',
        desc: '리눅스 ROS 2 실습 환경 구축 및 AIN GOLF B2B DX SaaS 기획~실배포 완수',
      },
      {
        title: '기업 ERP & 글로벌 항공 GDS',
        meta: '하나허브 ERP · TOPAS · Sabre · MS Office',
        desc: '연 80억 규모 정산·예약·I/O 맵/원가표 작성 및 IR 제안서 시각화',
      },
    ],
    tags: ['AutoOps Tower', '3D 로보틱스 랩', 'BRILS 워크벤치', 'PLC 22종 시뮬레이터', 'Ubuntu WSL2', 'Next.js · GCP'],
    proofs: [
      {
        title: 'AutoOps Tower — 범용 공장 자동화 디지털 트윈 & AI 관제 플랫폼',
        subtitle: 'ISA-101 HMI · LOTO/인터락 · 멀티벤더 SSOT · AI 코파일럿 · ICD 자동 생성',
        href: '/ai#auto-ops-tower',
      },
      {
        title: 'BRILS 실전 워크벤치 (.jspf · 22 레시피 · 204 API)',
        subtitle: '기초 2D 랩 5종 · TCP/IP 소켓 모드 · 하드웨어 린터 · 3D 1클릭 연동',
        href: '/robotics#workbench',
      },
    ],
    sectorLinks: [{ label: 'AX·DX 빌드 허브 보기', href: '/ai#tools' }],
  },
  {
    id: 'languages',
    icon: 'languages',
    title: '어학 역량',
    keyword: '영어 · 베트남어',
    surface: 'silver',
    modalSubtitle: '외국 선주사 PM 전담·컨벤션 통역·해외 4개국 실무로 검증된 글로벌 커뮤니케이션',
    details: [
      {
        title: '비즈니스 영어 (실무·통역·영문 매뉴얼 해석)',
        meta: '외국 선주사 전담 · 컨벤션 통역 · 미 2사단 파견',
        desc: 'Chevron·Total·BP 등 글로벌 오일 메이저 PM팀 커뮤니케이션, 영문 설비 매뉴얼·도면 해석, 미 2사단 통역 파견(5개월)',
      },
      {
        title: '베트남어 일상 / 업무 회화',
        meta: '현지 6년+ 거주 및 현장 총괄',
        desc: '다낭·나트랑·달랏 현지 파트너사·매장 POS 셋업·돌발 현장 이슈를 직접 소통하며 통제',
      },
    ],
    tags: ['비즈니스 영어', '영문 매뉴얼 해석', '외국 선주사 PM 소통', '미 2사단 통역 5개월', '베트남어 회화'],
  },
  {
    id: 'overseas-experience',
    icon: 'globe',
    title: '해외 경험',
    keyword: '해외 4개국 12년+',
    surface: 'blue',
    modalSubtitle: '베트남·필리핀·홍콩·말레이시아 4개국 글로벌 체류·수학 및 현지 현장 운영 총괄',
    details: [
      {
        title: '베트남 (다낭 · 나트랑 · 달랏 — 6년+ 체류)',
        meta: '현지가이드 실장 · 갤러리아 POS 셋업 · 현지 사업 운영',
        desc: '하나투어 베트남 VIP·기업 단체 영어 통역 및 일정 총괄, 다낭 갤러리아 매장 POS 시스템 셋업 및 현지 운영',
      },
      {
        title: '필리핀 세부 (2년 체류) · 홍콩 (1년 체류)',
        meta: 'VIP/골프 팀장 · MHtour Hong Kong 컨벤션 통역',
        desc: '현지 팀 리딩, 글로벌 박람회·컨벤션 참가 한국 기업 바이어/셀러 영어 통역 및 VIP 비즈니스 운영',
      },
      {
        title: "말레이시아 (Taylor's Univ. 2년 수학) + 글로벌 EPC 현장",
        meta: '다국적 오일메이저 선주사 PM 전담 (KITCO)',
        desc: '영문 경영학 수학 및 현대·삼성·대우 조선소 내 해외 선주사 PM팀 전담 관리로 해외 출장·셋업 즉시 대응',
      },
    ],
    tags: ['베트남 6년+', '필리핀 2년', '홍콩 1년', '말레이시아 2년', '해외 셋업 출장 즉시 대응'],
  },
  {
    id: 'certifications',
    icon: 'badgeCheck',
    title: '자격증',
    keyword: '공인 자격 5종',
    surface: 'lavender',
    modalSubtitle: '항공·관광 실무 공인 자격 및 고강도 현장 체력을 뒷받침하는 전문 자격',
    details: [
      { title: 'TOPAS 항공 예약 골드 자격', meta: '글로벌 항공 GDS 예약·발권 실무' },
      { title: '관광종사원 공인 자격 2종', meta: '국내여행안내원 · 국내숙박종사원' },
      { title: '무에타이 1단 (대한무에타이협회)', meta: '고강도 현장 근무·장기 해외 출장을 버티는 기초 체력' },
      { title: 'PADI 오픈워터 다이버', meta: '수중 환경 침착 대응 및 안전 수칙 준수' },
    ],
    tags: ['TOPAS 예약 골드', '국내여행안내원', '국내숙박종사원', '무에타이 1단', 'PADI 오픈워터'],
  },
  {
    id: 'education-military',
    icon: 'bookOpen',
    title: '학력 · 병역',
    keyword: "Taylor's · 육군 병장",
    surface: 'silver',
    modalSubtitle: '글로벌 경영학 수학, 관광 특성화 학력 및 미 2사단 통역 파견 병역 이력',
    details: [
      {
        title: "Taylor's University — ADP 경영학",
        meta: '2003 – 2005 · 말레이시아 글로벌 비즈니스 영어 환경 수학',
        desc: '말레이시아 Taylor’s University 미국대학편입과정(ADP) 경영학 수학으로 실전 영문 커뮤니케이션 기반 확립',
      },
      {
        title: '한국관광고등학교 졸업',
        meta: '2003년 졸업',
        desc: '외국어·서비스·관광 실무 및 공인 자격 취득',
      },
      {
        title: '대한민국 육군 병장 만기 제대',
        meta: '2006 – 2008 · 미 2사단 통역 파견 근무(5개월)',
        desc: '군 복무 중 미군 부대 통역 파견으로 실전 영어 통역과 조직 적응력 입증',
      },
    ],
    tags: ["Taylor's Univ. ADP 경영학", '한국관광고 졸업', '육군 병장 만기 제대', '미 2사단 통역 5개월'],
  },
  {
    id: 'awards-strengths',
    icon: 'trophy',
    title: '수상 · 강점',
    keyword: '리더십 · 스피치',
    surface: 'dark',
    modalSubtitle: '현장 셋업 팀워크, 고객사 브리핑 전달력, 흔들리지 않는 멘탈의 원천',
    details: [
      {
        title: '배구선수 6년 · 주장 (우승 1회 · 준우승 2회)',
        meta: '팀 리더십 & 목표 집념',
        desc: '팀이 흔들릴 때 중심을 잡는 주장 경험을 통해 현장 셋업 팀플레이와 위기 돌파력 체화',
      },
      {
        title: '경상남도 영어말하기 대회 은상',
        meta: '교내 · 거제도 최우수 수상',
        desc: '조기부터 다져온 영어 스피치 감각이 외국 선주사 PM 핸들링과 글로벌 커뮤니케이션 역량으로 확장',
      },
      {
        title: '평택시 청소년 가요제 금상',
        meta: '무대 장악력 & PT 전달력',
        desc: '다수의 청중과 VIP 앞에서도 긴장하지 않고 기술·비즈니스 핵심을 설득력 있게 전달하는 스피치 강점',
      },
    ],
    tags: ['배구 주장 6년', '우승 1 · 준우승 2', '경남 영어말하기 은상', '평택시 가요제 금상'],
  },
];

// ============================================================================
// Zone 3. 전체 경력 & 핵심 프로젝트 타임라인 (기본 필터: '로봇·자동화 + 글로벌 현장 핵심')
// ============================================================================
export const CAREER_TIMELINE: CareerTimelineItem[] = [
  {
    id: 'brills-2026',
    period: PROFILE_IDENTITY.training.periodWithStatus,
    title: `${PROFILE_IDENTITY.training.courseTitle} (제 T2026023-002 호)`,
    org: `${PROFILE_IDENTITY.training.org} × BRILS`,
    track: 'robotics',
    trackLabel: '300H 공식 수료 · 실기 완성',
    summary:
      '중소 프랜차이즈 물류센터 컨베이어 출고 자동화 시스템(R04ENCPU 3-POU 95 Rung · RD77MS2 서보 · BRILS 6축 협동로봇 · OnRobot RG2 · TCP 5010) 1팀 최종 실기 완성 및 기업초청 발표 수료',
    highlights: [
      '[기업초청 최종 실기 프로젝트] MELSEC R04ENCPU(192.168.3.37:5010, Scan Max 1.025ms) 3-POU 95 Rung(ProgPou 18 · 실습기 60 · Servo 17 · 코멘트 158건)과 BRILS v5.0 Lua 양방향 6-코드 TCP 소켓 핸드셰이크 실물 통합 (통신 충돌 0%)',
      '[협동로봇 · RG2 실물 제어] OnRobot RG2(Modbus TCP ID 65, 열림 60mm 간섭방지) · Tool 좌표계 2×2 단층 오프셋(Y-62 / Z+70 / X+100mm) · 4점 TCP 보정(±3.5mm → ±0.2mm) · 5축 특이점 회피(100사이클 알람 0건 / C/T 18% 단축)',
      '[ROS 2 · 비전 · 오류 분석] URDF/MoveIt 2 충돌 회피, OpenCV 비전·휠+IMU EKF 센서 융합, Rosbag2 핵심 토픽 선별 95% 경량화 및 Day 1~실기 완성 22대 트러블슈팅 마스터 DB 문서화',
    ],
    tags: ['300H 공식 수료', 'R04ENCPU 3-POU 95 Rung', 'BRILS v5.0 · RG2', 'TCP 5010 충돌 0%'],
    proofs: [
      {
        title: '자동화 프로젝트 — BRILS 300H 최종 수료작 & 공식 수료증',
        subtitle: '시스템 구조도 · 9장 3D 발표 덱 · 3-POU 시각 래더 · 22대 트러블슈팅 · 수료증',
        href: '/projects',
      },
      {
        title: '3D 로보틱스 랩 & BRILS 워크벤치',
        subtitle: '6축 FK/IK 조그 · 22종 실전 레시피 · TCP/IP 소켓 모드 · 204 API',
        href: '/robotics#workbench',
      },
      {
        title: 'MELSEC PLC 22종 실전 시뮬레이터',
        subtitle: 'Q03UDE 22종 마스터 래더 · K1Y20 바이너리 · 6단계 시운전 체크리스트',
        href: '/plc',
      },
    ],
  },
  {
    id: 'automation-tools-2026',
    period: '2026.10 ~ 2026.12 (상시 고도화)',
    title: '제조 AX·DX 관제탑(AutoOps Tower) & 로보틱스·PLC 웹 툴 4종 자체 구축',
    org: '현장 시운전·관제·학습용 인터랙티브 웹앱 4종 직접 설계·배포',
    track: 'robotics',
    trackLabel: 'AX·DX 웹 툴 · 빌드',
    summary:
      '벤더 독립형 공장 디지털 트윈 AI 관제탑(AutoOps Tower)과 3D 6축/AMR Lua 시뮬레이터, BRILS .jspf 워크벤치, MELSEC 22종 래더 시뮬레이터를 직접 설계·배포',
    highlights: [
      '[AutoOps Tower — 디지털 트윈 & AI 관제탑] 단일 진실 공급원(machine_ssot.json) 기반 ISA-101 HMI·프로시저럴 3D 트윈(No False Green), AUTO/MANUAL/LOTO 3단 제어권·IL-01~03 인터락, BRILS·MELSEC·ROS 2 어댑터, 3계층 Historian 및 멀티모달 AI 코파일럿·ICD 인계서 자동 생성 구현',
      '[3D 6축/AMR Lua 시뮬레이터] Three.js WebGL 6축 FK/IK 조그(최대 오차 0.5mm 이하), 16종 BRILS 공식 레시피, 8종 모듈형 3D 공장 워크셀(팔레타이징·비전·실링·CNC 머신텐딩) 및 360° LiDAR A* 주행 구현',
      '[BRILS 실전 워크벤치] 3단계 난이도 전역 전환, TCP/IP 소켓 팔레타이징 연동 모드, .jspf/values.json 린터, 22종 현장 레시피(송도 실증 6종 포함), 204 공식 API 역검색 및 3D 시뮬레이터 1클릭 연동',
      '[MELSEC PLC 학습 허브] GX Works2/3 22종 실전 래더 시뮬레이터(50ms 스캔 · 좌 래더/우 제어반), K1Y20 바이너리 계산기, Q vs A 교본 및 6단계 시운전 트러블슈팅 DB 체계화',
    ],
    tags: ['AutoOps Tower (SSOT·LOTO)', '3D 6축/AMR 시뮬레이터', 'BRILS 워크벤치 · 204 API', 'MELSEC 22종 래더'],
    proofs: [
      {
        title: 'AutoOps Tower — 디지털 트윈 AI 관제탑 (Live)',
        subtitle: 'auto-ops-tower.vercel.app · ISA-101 HMI · LOTO · SSOT · ICD',
        href: 'https://auto-ops-tower.vercel.app/',
        external: true,
      },
      {
        title: 'AX·DX 빌드 — AutoOps Tower 상세 아키텍처',
        subtitle: '핵심 설계 4축 & GitHub 저장소 바로가기',
        href: '/ai#auto-ops-tower',
      },
      {
        title: '3D 로보틱스 랩 & BRILS 워크벤치',
        subtitle: '22종 BRILS 레시피 · 8종 워크셀 · .jspf 린터',
        href: '/robotics#lab-3d',
      },
      {
        title: 'MELSEC PLC 22종 래더 시뮬레이터',
        subtitle: 'GX Works2/3 인터랙티브 시뮬레이터 & 트러블슈팅 DB',
        href: '/plc#simulator',
      },
    ],
  },
  {
    id: 'ain-golf-2025',
    period: '2025.12 – 2026.03',
    title: 'AIN GOLF MVP 독학 개발·배포 & GCP AI 심화',
    org: '풀스택 웹 빌드 사이드 프로젝트 / Google Cloud Platform',
    track: 'side',
    trackLabel: 'AI · 웹 · 사이드',
    summary:
      'Next.js·Supabase·Vercel 기반 하이엔드 골프 플랫폼 MVP 기획~실배포 독학 완수 및 GCP AI 심화(36h)·Google Skills AI Leader 수료',
    highlights: [
      '고객용 B2C 실시간 견적기, 총무용 Top 3 비교 발표 모드, 골프장 파트너 SaaS 드래그 요금 캔버스, 어드민 ERP까지 4계층 구현',
      'Google Cloud(GCP) 심화 36시간 과정(BigQuery·Vertex AI·웹 빌드) 및 Google Skills AI Leader 이수로 OT/SCADA 클라우드 연동 기반 확보',
    ],
    tags: ['Next.js', 'Supabase', 'Vercel Live', 'GCP BigQuery/Vertex AI', 'AI Leader'],
    proofs: [
      {
        title: 'AX·DX 빌드 — AIN GOLF B2B DX 아키텍처 상세 분석',
        subtitle: 'B2C · Top 3 발표 · SaaS · Admin ERP 구조',
        href: '/ai#ain-golf',
      },
      {
        title: 'AIN GOLF MVP 라이브 서비스 바로가기',
        subtitle: 'ain-golf-mvp-azu2.vercel.app',
        href: 'https://ain-golf-mvp-azu2.vercel.app/',
        external: true,
      },
    ],
  },
  {
    id: 'osmu-2026',
    period: '2026',
    title: 'AI OSMU 쇼츠 채널 (썰푸는 상점 @ssulshop) 4개월 매일 실행',
    org: 'AI 콘텐츠 자동화 파이프라인 사이드 프로젝트',
    track: 'side',
    trackLabel: 'AI · 웹 · 사이드',
    summary:
      'TTS·Vrew·CapCut 등 AI 파운데이션 툴 파이프라인을 구축해 5대 숏폼 채널에 4개월 이상 하루도 빠짐없이 매일 1건 발행한 실행력',
    highlights: [
      '기획·대본 프롬프팅 → AI 보이스(TTS) → Vrew 자동 자막·컷 편집 → CapCut 마스터링으로 제작 리드타임 70% 단축',
      '유튜브 쇼츠·인스타 릴스·틱톡·네이버 클립·스레드 5대 채널 원소스 멀티유즈(OSMU) 무중단 일일 루틴 검증',
    ],
    tags: ['썰푸는 상점 @ssulshop', 'OSMU 5대 채널', '4개월 매일 1건', 'AI 파이프라인'],
    proofs: [
      {
        title: 'AX·DX 빌드 — OSMU 4단계 자동화 파이프라인 요약',
        subtitle: '120일+ 연속 발행 워크플로우 보기',
        href: '/ai#shorts',
      },
    ],
  },
  {
    id: 'hanagolf-2024',
    period: '2024.07 – 2026.03',
    title: '(주)하나골프 과장 — 베트남·라오스 총괄',
    org: '(주)하나골프 (하나투어 해외골프)',
    track: 'global',
    trackLabel: '글로벌 현장 · ERP',
    summary:
      '베트남·라오스 전지역 연 80억 매출 물량 핸들링, 하나허브 ERP 정산, GDS(TOPAS·Sabre) 항공 하드블럭 및 DMC 총괄',
    highlights: [
      '베트남·라오스 주력 골프 상품 연 80억 규모 운영 및 현지 DMC 계약·확정 매칭 총괄',
      '하나허브 ERP 코드·예약·보험 관리와 GDS(TOPAS·Sabre) PNR/항공 하드블럭 좌석 수익 최적화',
      'MD 협업 신규 상품 기획 및 기업 인센티브 단체 원가·수익 총괄 견적 산출',
    ],
    tags: ['연 80억 매출 핸들링', '하나허브 ERP', 'GDS TOPAS·Sabre', 'DMC 총괄'],
  },
  {
    id: 'danang-commerce-2020',
    period: '2020.03 – 2024.02',
    title: '해외 현지 사업(다낭 갤러리아 POS 셋업·모스트커피) & 디지털 커머스·유튜브 메타박스',
    org: '베트남 다낭 현지 사업 / 스마트스토어 · 유튜브 메타박스',
    track: 'global',
    trackLabel: '글로벌 현장 · 셋업',
    summary:
      '베트남 다낭 갤러리아 POS 시스템 셋업·매장 총괄, 모스트커피 판매사 운영, 스마트스토어 및 유튜브 채널 메타박스 기획·운영',
    highlights: [
      '베트남 다낭 갤러리아 현지 매장 POS 시스템 셋업 및 현장 운영 총괄',
      '모스트커피 판매사 운영 및 온라인 스마트스토어 상품 소싱·상세페이지 마케팅 직접 실행',
      '유튜브 채널 메타박스 기획·편집·운영을 통해 디지털 미디어 및 AI 콘텐츠 제작 역량 내재화',
    ],
    tags: ['다낭 갤러리아 POS 셋업', '모스트커피', '스마트스토어', '유튜브 메타박스'],
    proofs: [
      {
        title: 'AX·DX 빌드 — 콘텐츠·미디어 제작 파이프라인',
        subtitle: '유튜브 메타박스 & OSMU 쇼츠 실행 아카이브',
        href: '/ai#youtube',
      },
    ],
  },
  {
    id: 'hanatour-vn-2017',
    period: '2017.03 – 2020.03',
    title: '하나투어 베트남 랜드사 현지가이드 실장',
    org: '하나투어 베트남 (다낭 · 나트랑 · 달랏)',
    track: 'global',
    trackLabel: '글로벌 현장 · 통역',
    summary:
      '기업 VIP·비즈니스 팀 영어 통역 전담, 대규모 단체 일정 통제 및 연 억대 실적 달성',
    highlights: [
      'VIP·기업 인센티브·컨벤션 바이어/셀러 영어·베트남어 현장 통역 및 행사 총괄',
      '현지 돌발 상황(항공 지연·긴급 병원 수행 등) 즉각 위기 대응으로 높은 고객 신뢰와 연 억대 실적 기록',
    ],
    tags: ['VIP 영어 통역', '연 억대 실적', '대규모 현장 통제', '베트남 3개 거점'],
  },
  {
    id: 'fatman-2016',
    period: '2016.06 – 2017.03',
    title: '팻맨 해외영업 매니저 (수출입·유통 총괄)',
    org: '팻맨 (글로벌 무역상사)',
    track: 'global',
    trackLabel: '글로벌 무역 · 소싱',
    summary:
      '8개국 글로벌 브랜드 소싱·독점계약, 신용장(L/C)·통관·OEM 및 이마트·GS·쿠팡 온/오프라인 입점 총괄',
    highlights: [
      '미국·네덜란드·아일랜드·일본(이나바) 등 8개국 글로벌 파트너사 직접 소싱 및 독점 수입 계약 체결',
      'L/C 개설, 포워딩, 통관, 바코딩, OEM 패키지 조율부터 이마트·GS·쿠팡 온/오프라인 입점 및 마케팅까지 A to Z 수행',
    ],
    tags: ['8개국 소싱·독점계약', 'L/C · 통관 · OEM', '이마트·GS·쿠팡 입점'],
  },
  {
    id: 'brain202-2016',
    period: '2016.01 – 2016.05',
    title: 'Brain202 IT 채용 컨설턴트 (대기업 헤드헌팅)',
    org: 'Brain202 (삼성동)',
    track: 'global',
    trackLabel: 'IT HR · 커뮤니케이션',
    summary:
      '삼성SDS·현대카드 등 대기업 IT 핵심 인재 영문 서칭·직무 분석 및 H사 임원면접·최종합격 성사',
    highlights: [
      '삼성SDS·현대카드·금호타이어 등 대기업 IT/기술 직무 분석 및 링크드인 기반 핵심 후보자 발굴',
      '후보자 인터뷰 코칭, 임원면접 에스코트 및 최종 합격·처우 조율 성사',
    ],
    tags: ['삼성SDS·현대카드', 'IT 헤드헌팅', 'H사 최종합격 성사'],
  },
  {
    id: 'bs-2015',
    period: '2015.02 – 2015.10',
    title: '(주)BS 울산 중공업 인력 아웃소싱 창업',
    org: '(주)BS 법인 설립',
    track: 'global',
    trackLabel: '글로벌 EPC · 창업',
    summary:
      '울산 중공업 외국인 PM팀 작업 인력 아웃소싱 법인 설립 총괄 및 1,500명 영문 이력서 DB 구축',
    highlights: [
      '외국인 PM팀 현장 작업 인력 공급을 위한 법인 설립, 행정·자산 관리 및 운영 체계 구축',
      '중공업 전 분야 작업자 1,500여 명 이력서 DB 영문 번역·표준화 리빌딩 완료',
    ],
    tags: ['법인 설립 창업', '울산 중공업', '1,500명 영문 이력서 DB'],
  },
  {
    id: 'mhtour-hk-2014',
    period: '2014.01 – 2014.11',
    title: 'MHtour Hong Kong 현지가이드 · 컨벤션 통역',
    org: 'MHtour Hong Kong',
    track: 'global',
    trackLabel: '글로벌 현장 · 통역',
    summary:
      '홍콩 글로벌 박람회·컨벤션 참가 한국 기업 영어 통역 및 VIP 비즈니스 단체 운영',
    highlights: [
      '홍콩 국제 컨벤션 참가 바이어/셀러 비즈니스 영어 통역 및 미팅 지원',
      'VIP 단체 맞춤형 일정 기획 및 현지 세일즈 운영',
    ],
    tags: ['홍콩 현지 운영', '컨벤션 영어 통역', 'VIP 비즈니스'],
  },
  {
    id: 'kitco-2012',
    period: '2012.07 – 2013.12',
    title: 'KITCO (현 AirswiftKitco) 맨파워팀 팀장 · 거제지사 팀장',
    org: 'KITCO (현대·삼성·대우 조선소 EPC)',
    track: 'global',
    trackLabel: '글로벌 EPC PM',
    summary:
      'Chevron·Total·BP·Inpex 등 외국 선주사 9+ 대형 EPC 프로젝트 전담 및 파견 페이롤 60명 → 180명 3배 확장',
    highlights: [
      '현대중공업·삼성중공업·대우조선해양 내 글로벌 오일 메이저(Chevron·Total E&P·BP·Inpex·RasGas·NOV) 선주사 PM팀 전담 관리',
      '재직 기간 파견 인력 페이롤 60명 → 180명(3배) 확장 달성 및 거제지사 팀장 발령·조직 리딩',
      '외국인 핵심 엔지니어 채용, 비자·숙소·교육·생활 리로케이션 및 입사 관리 A to Z 총괄',
    ],
    tags: ['페이롤 60→180명', '거제지사 팀장', 'Chevron·Total·BP·Inpex', '9+ EPC 프로젝트'],
  },
  {
    id: 'cebu-daewoo-2009',
    period: '2009.07 – 2012.02',
    title: '필리핀 세부 현지가이드 팀장 / 대우자동차판매',
    org: '세부 랜드사 (2010.03–2012.02) · 대우자동차판매 (2009.07–2010.01)',
    track: 'global',
    trackLabel: '글로벌 현장 · 영업',
    summary:
      '필리핀 세부 VIP·골프 가이드 팀장 2년 리딩 및 대우자동차판매 신차 영업 월 최고 6대 실적 달성',
    highlights: [
      '필리핀 세부 현지 VIP/골프 가이드 팀 리딩(2년)으로 영어 현장 운영 및 리더십 기초 확립',
      '대우자동차판매 신차 영업 직무에서 월 최고 6대 판매 실적으로 대면 세일즈 역량 검증',
    ],
    tags: ['세부 가이드 팀장 2년', '신차 영업 월 최고 6대', '현장 영업력'],
  },
];

// 하단 확인 베리피케이션 상단: 실무 증명 스킬 · 자격증 매트릭스 (5박스 알약 그리드 · 최신 SSOT 동기화)
export const SKILL_PROOF_MATRIX: SkillProofCategory[] = [
  {
    id: 'automation',
    title: 'BRILS · ROS 2 · PLC',
    subtitle: '협동로봇 · 센서 · I/O 연동',
    accent: 'blue',
    items: [
      'BRILS 6축 협동로봇 실물 제어 (BR_Studio v5.0 / Lua)',
      'OnRobot RG2 (Modbus TCP ID 65) · Tool 좌표계 2×2 팔레타이징',
      'MELSEC R04ENCPU 3-POU(95 Rung) · TCP 5010 Unpassive 핸드셰이크',
      'RD77MS2 서보 · LS HMI(SLMP) · 22대 트러블슈팅 돌파',
      'ROS 2 (Jazzy) · RViz2 · MoveIt 2 · Rosbag2 95% 경량화',
      '4점 TCP 보정(±0.2mm) · 5축 특이점 회피(C/T 18% 단축)',
    ],
  },
  {
    id: 'global',
    title: 'Global & Language',
    subtitle: '외국 선주사 · 해외 4개국',
    accent: 'emerald',
    items: [
      '비즈니스 영어 (외국 선주사 PM · 영문 매뉴얼)',
      '미 2사단 통역 파견 근무 (5개월)',
      '경상남도 영어말하기 대회 은상',
      '베트남어 일상·업무 회화',
      '베트남(6년+)·필리핀(2년)·홍콩(1년)·말레이시아(2년)',
      '글로벌 바이어/셀러 컨벤션 통역',
    ],
  },
  {
    id: 'operations',
    title: 'EPC · Trade · ERP',
    subtitle: '현장 PM · 매출 · 수출입',
    accent: 'amber',
    items: [
      'KITCO EPC 페이롤 60→180명 확장 (거제지사 팀장)',
      '하나골프 연 80억 매출 핸들링 · 하나허브 ERP',
      'GDS (TOPAS / Sabre) 항공 하드블럭 정산',
      '수출입 L/C · 포워딩 · 통관 · OEM',
      '이마트·GS·쿠팡 온/오프라인 입점',
      '중공업 인력 1,500명 영문 DB 구축',
    ],
  },
  {
    id: 'ai-it',
    title: 'AX·DX · Cloud · Web Tools',
    subtitle: '자체 웹 툴 4종 · 클라우드',
    accent: 'purple',
    items: [
      'AutoOps Tower 디지털 트윈 AI 관제탑 (ISA-101 · SSOT)',
      'BRILS 3D 6축/AMR Lua 랩 (16종 레시피·8워크셀)',
      'BRILS 실전 워크벤치 (.jspf 린터 · 204 API)',
      'MELSEC 22종 래더 시뮬레이터 · 6단계 시운전 DB',
      'Google Cloud 심화 36h · Google Skills AI Leader',
      'AIN GOLF B2B DX SaaS 배포 · OSMU 쇼츠 4개월',
    ],
  },
  {
    id: 'certs',
    title: 'Certifications & Awards',
    subtitle: '공인 자격 · 수상 · 체력',
    accent: 'slate',
    items: [
      'TOPAS 항공 예약 골드 자격',
      '국내여행안내원 · 국내숙박종사원',
      '대한무에타이협회 1단 · PADI 스쿠버 오픈워터',
      '배구선수 6년 주장 (우승 1·준우승 2)',
      '평택시 청소년 가요제 금상 (가수 자격)',
      '1종 보통 운전면허 · 한국관광고 졸업',
    ],
  },
];
