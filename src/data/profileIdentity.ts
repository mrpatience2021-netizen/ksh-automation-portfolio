/**
 * Single Source of Truth (SSOT) — 김성현 (Ricky Kim) 포트폴리오 핵심 정체성·포지셔닝·KPI·교육 기간
 * - 홈(/), 프로필(/profile), 메타데이터(layout.tsx), 인쇄 요약본(ResumePdfModal)이 모두 이 데이터를 공통 참조합니다.
 */

export interface CoreKpiItem {
  id: string;
  kicker: string;
  value: string;
  label: string;
  sublabel: string;
  href: string;
  icon: 'cpu' | 'layers' | 'public';
}

export const PROFILE_IDENTITY = {
  nameKr: '김성현',
  nameEn: 'Ricky Kim',
  year: '2026',
  roleBadge: '협동로봇·ROS 2 자동화 셋업 PM',
  portfolioBadge: 'PORTFOLIO — 2026 · ROBOTICS & AUTOMATION PM',
  seoTitle: '김성현 | Ricky Kim — 협동로봇(BRILS)·ROS 2 자동화 엔지니어 / 셋업 PM (2026)',
  positioning:
    '협동로봇(BRILS) 실물 제어 · ROS 2 로보틱스 · 자동화 연동(PLC)에 해외 EPC 현장 관리와 제조 AX·DX 웹 툴 제작 역량을 결합한 자동화 엔지니어 / 셋업 PM',
  heroHeadline: '로봇·PLC 글로벌 자동화 전문가로의 여정.',
  livePortfolioUrl: 'https://ksh-automation-portfolio.vercel.app',
  footerSubtext: '협동로봇(BRILS) · ROS 2 · 글로벌 자동화 셋업 PM 포트폴리오',
  location: '충남 천안 쌍용동 · 국내/해외 셋업 출장 가능',
  languages: '비즈니스 영어 · 베트남어 회화',
  phone: '010-6467-8463',
  email: 'mr_patience@naver.com',
  experienceTotal: '해외 4개국 12년+ 현장 PM + 협동로봇·PLC 자동화 300H 수료',
  training: {
    courseTitle: '브릴스(BRILS) 협동로봇 제어 자동화 테크니션 과정',
    periodShort: '2026.10.27 ~ 2026.12.31 (3개월 · 300H)',
    periodWithStatus: '2026.10.27 ~ 2026.12.31 (3개월 · 300H 공식 수료)',
    org: '대한상공회의소 충남인력개발원',
  },
  /** 상단 KPI 3칸 ('기술 2 + 현장 1' 구조) — 프로필·홈·PDF 요약본 공통 사용 */
  kpiMetrics: [
    {
      id: 'tech-stack',
      kicker: 'CORE TECH · 300H 수료',
      value: 'BRILS · ROS 2 · PLC',
      label: 'R04ENCPU 3-POU · TCP 5010 · BRILS v5.0 실기 완성',
      sublabel: '2026.10.27 ~ 2026.12.31 (300H 공식 수료 · 제 T2026023-002 호)',
      href: '/projects',
      icon: 'cpu',
    },
    {
      id: 'web-tools',
      kicker: 'AX·DX WEB TOOLS',
      value: '자체 구축 웹 툴 4종',
      label: 'AutoOps Tower · 3D 로보틱스 랩 · BRILS 워크벤치 · PLC 시뮬레이터',
      sublabel: '디지털 트윈 관제탑 · 22종 레시피 · 204 API · 22종 PLC 래더',
      href: '/ai#auto-ops-tower',
      icon: 'layers',
    },
    {
      id: 'global-pm',
      kicker: 'GLOBAL FIELD PM',
      value: '해외 4개국 12년+',
      label: '글로벌 EPC(60→180명) · 연 80억 ERP · 비즈니스 영어',
      sublabel: '베트남·필리핀·홍콩·말레이시아 · 영어/베트남어',
      href: '/profile#timeline',
      icon: 'public',
    },
  ] as CoreKpiItem[],
} as const;
