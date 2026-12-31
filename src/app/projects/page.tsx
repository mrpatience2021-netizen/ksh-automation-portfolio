import type { Metadata } from 'next';
import ProjectsArchiveView from '@/components/projects/ProjectsArchiveView';

export const metadata: Metadata = {
  title: '자동화 프로젝트 | 김성현 (Ricky Kim) — BRILS 협동로봇 · MELSEC PLC 실기 아카이브',
  description:
    '대한상공회의소 충남인력개발원 × BRILS 300H 공식 수료 최종 실기 프로젝트(R04ENCPU 3-POU 95 Rung · BRILS v5.0 Lua · TCP 5010) 및 현장 실증 아카이브.',
};

export default function ProjectsPage() {
  return <ProjectsArchiveView />;
}
