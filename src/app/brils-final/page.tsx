import type { Metadata } from 'next';
import ProjectsArchiveView from '@/components/projects/ProjectsArchiveView';

export const metadata: Metadata = {
  title: 'BRILS 협동로봇 · PLC 300H 최종 수료 프로젝트 | 김성현 (Ricky Kim)',
  description:
    '중소 프랜차이즈 물류센터 컨베이어 출고 자동화 시스템 — 1팀 최종 실기완성본 (R04ENCPU 3-POU 95 Rung · BRILS v5.0 Lua · 공식 수료증).',
};

export default function BrilsFinalPage() {
  return <ProjectsArchiveView />;
}
