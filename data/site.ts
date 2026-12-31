import { PROFILE_IDENTITY } from '@/data/profileIdentity';

export interface NavItem {
  label: string;
  href: string;
  key: 'profile' | 'projects' | 'plc' | 'robotics' | 'ai';
}

export interface HeroMetric {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  href: string;
  icon: 'cpu' | 'layers' | 'public';
}

export interface CapabilityCard {
  id: 'plc' | 'robotics' | 'ai';
  indexLabel: string;
  title: string;
  description: string;
  techSpec: string;
  href: string;
  theme: 'dark' | 'blue' | 'lavender';
  pills: { label: string; href: string; highlight?: boolean; externalArrow?: boolean }[];
}

export const SITE_META = {
  brandName: PROFILE_IDENTITY.nameKr,
  englishName: PROFILE_IDENTITY.nameEn,
  roleBadge: PROFILE_IDENTITY.roleBadge,
  year: PROFILE_IDENTITY.year,
  portfolioBadge: PROFILE_IDENTITY.portfolioBadge,
  heroIdentityKr: PROFILE_IDENTITY.nameKr,
  heroIdentityEn: PROFILE_IDENTITY.nameEn,
  heroHeadline: PROFILE_IDENTITY.heroHeadline,
  heroSubtitle: PROFILE_IDENTITY.positioning,
  footerSubtext: PROFILE_IDENTITY.footerSubtext,
  location: PROFILE_IDENTITY.location,
  languages: PROFILE_IDENTITY.languages,
  experienceSummary: PROFILE_IDENTITY.experienceTotal,
  email: PROFILE_IDENTITY.email,
  phone: PROFILE_IDENTITY.phone,
  // 추후 본인 프로필 사진이나 로봇 현장 사진으로 경로만 교체할 수 있습니다.
  heroImageLocal: '/images/hero-robot.jpg',
  heroImageFallback:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA9jm0vjcUgMpiMreEuomcY7sR59gbmvXjv5jrpLHjXmcstn4ehLfxxz-5ItS1qX8Yb504XWeqHkS6J78S1zfuBNEmARJo2J42m1zDDvkMMqsamQK7sGWVuCOtCBfG5n9PrZDadZ34-q2Nwrv6zUQPL71zj7YAqf4aHukFCasbJB03x6K2qMYZg53m5dSRQpRvTTqNVZPvGBhbG4CiypvbwRcqmivF9Wf0-HOIG8ZKy',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: '프로필', href: '/profile', key: 'profile' },
  { label: '자동화 프로젝트', href: '/projects', key: 'projects' },
  { label: '로보틱스', href: '/robotics', key: 'robotics' },
  { label: 'PLC 랩', href: '/plc', key: 'plc' },
  { label: 'AX·DX 빌드', href: '/ai', key: 'ai' },
];

export const HERO_METRICS: HeroMetric[] = PROFILE_IDENTITY.kpiMetrics.map((m) => ({
  id: m.id,
  kicker: m.kicker,
  title: m.value,
  subtitle: m.label,
  href: m.href,
  icon: m.icon,
}));

export const CORE_CAPABILITIES: CapabilityCard[] = [
  {
    id: 'robotics',
    indexLabel: '01. 협동로봇 · ROS 2',
    title: 'BRILS & ROS 2',
    description: 'BRILS v5.0 실물 제어 · 300H 물류 자동화 수료작 · 22종 레시피 워크벤치 · 3D 랩',
    techSpec: 'BRILS LUA v5.0 · 6-DOF 3D LAB · ROS 2 JAZZY · RG2',
    href: '/robotics',
    theme: 'dark',
    pills: [
      { label: 'BRILS 수료작', href: '/projects', highlight: true },
      { label: '3D 로보틱스 랩', href: '/robotics#lab-3d' },
      { label: 'BRILS 워크벤치', href: '/robotics#workbench' },
    ],
  },
  {
    id: 'plc',
    indexLabel: '02. PLC · 서보 · 소켓 연동',
    title: 'MELSEC PLC BRIDGE',
    description: 'MELSEC R04ENCPU 3-POU(95 Rung) · TCP 5010 소켓 핸드셰이크 · Q03UDE 22종 실전 래더',
    techSpec: 'GX WORKS2/3 · R04ENCPU · TCP 5010 · RD77MS2',
    href: '/plc',
    theme: 'blue',
    pills: [
      { label: '22종 시뮬레이터', href: '/plc#simulator', highlight: true },
      { label: '전기·판넬 v2', href: '/plc#electrical-academy' },
      { label: '3-POU 실기작', href: '/projects' },
    ],
  },
  {
    id: 'ai',
    indexLabel: '03. AX·DX & AI 관제',
    title: 'AX·DX & AI BUILD',
    description: 'AutoOps Tower 디지털 트윈 관제탑 · 자체 웹 툴 4종 · AIN GOLF DX SaaS · GCP AI',
    techSpec: 'AUTOOPS TOWER · SSOT · AI COPILOT · NEXT.JS',
    href: '/ai',
    theme: 'lavender',
    pills: [
      { label: 'AutoOps Tower', href: '/ai#auto-ops-tower', highlight: true },
      { label: '자체 웹 툴 4종', href: '/ai#tools' },
      { label: 'AIN GOLF DX', href: '/ai#ain-golf', externalArrow: true },
    ],
  },
];
