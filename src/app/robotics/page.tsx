'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Box,
  Compass,
  Cpu,
  Database,
  ExternalLink,
  FileCode2,
  FileText,
  Maximize2,
  Play,
  Wrench,
} from 'lucide-react';
import SubpageBreadcrumb from '@/components/SubpageBreadcrumb';
import {
  SubTabBar,
  ThreePillarSwitcher,
  type PillarCardMeta,
  type PillarId,
} from '@/components/workspace/ThreePillarSwitcher';
import {
  MediaLightboxModal,
  WorkspacePdfModal,
  type LightboxPayload,
} from '@/components/workspace/WorkspaceMedia';
import FullscreenLabModal from '@/components/workspace/FullscreenLabModal';
import {
  RoboticsHandshakeTab,
  RoboticsLuaTab,
  RoboticsMissionLab,
} from '@/components/robotics/RoboticsLabTabs';
import {
  RoboticsCliTab,
  RoboticsConceptsTab,
} from '@/components/robotics/RoboticsReferenceTabs';
import {
  RoboticsRosbagAlarmTab,
  RoboticsTeachingTab,
} from '@/components/robotics/RoboticsFieldLogTabs';
import { ROBOTICS_VISUAL_GUIDE_PDF } from '@/data/roboticsData';
import { BRILS_3D_LAB, type PortableLabConfig } from '@/data/portableLabs';

type LabSubTab = 'mission-lab' | 'handshake' | 'lua';
type RefSubTab = 'concepts' | 'cli';
type FieldSubTab = 'teaching' | 'rosbag';

const ROBOTICS_PILLARS: [PillarCardMeta, PillarCardMeta, PillarCardMeta] = [
  {
    id: 'lab',
    badge: 'PILLAR 01 · LAB',
    countLabel: '3D Modal + 3 Labs',
    title: 'Lab · 3D 자유 랩 · 2D 미션 · 핸드셰이크',
    description:
      '전체화면 3D 6축·AMR 자유 Lua 랩(팝업) + 2D 미션 시뮬레이터, 7신호 I/O 핸드셰이크 & Lua 아카이브',
    tags: ['3D 자유 랩 (NEW)', '2D 미션 랩', 'I/O · Lua'],
    icon: Bot,
  },
  {
    id: 'reference',
    badge: 'PILLAR 02 · REFERENCE',
    countLabel: 'Concepts + CLI',
    title: 'Reference · 로보틱스 핵심 개념 & ROS 2 CLI',
    description:
      'FK/IK 특이점·moveJ/moveL·URDF/TF2·5단계 FSM 비유 노트 & WSL2·ROS 2 실전 CLI 치트시트',
    tags: ['핵심 개념 4종', 'WSL2 · ROS 2 CLI'],
    icon: BookOpen,
  },
  {
    id: 'fieldlog',
    badge: 'PILLAR 03 · FIELD LOG',
    countLabel: 'Cases + Alarm DB',
    title: 'Field Log · 티칭 케이스 & 오류 재현 로그',
    description:
      '브릴스 6축 티칭 문제 해결 케이스 스터디, Rosbag2 4대 토픽 선별 녹화 & 로봇 알람 검색 DB',
    tags: ['티칭 케이스 스터디', 'Rosbag2 · 알람 DB'],
    icon: Wrench,
  },
];

export default function RoboticsWorkspacePage() {
  const [activePillar, setActivePillar] = useState<PillarId>('lab');
  const [labTab, setLabTab] = useState<LabSubTab>('mission-lab');
  const [refTab, setRefTab] = useState<RefSubTab>('concepts');
  const [fieldTab, setFieldTab] = useState<FieldSubTab>('teaching');

  const [lightboxItem, setLightboxItem] = useState<LightboxPayload | null>(null);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [activePortableLab, setActivePortableLab] = useState<PortableLabConfig | null>(null);

  const handleCloseLabModal = useCallback(() => {
    setActivePortableLab(null);
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace(/^#/, '').toLowerCase();
      if (h === 'lab-3d' || h === '3d-lab') {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, []);

  const applyHashRoute = useCallback((rawHash: string) => {
    const hash = rawHash.replace(/^#/, '').toLowerCase();
    if (!hash) return;

    let targetId = '';
    if (hash === 'lab-3d' || hash === '3d-lab') {
      setActivePillar('lab');
      setLabTab('mission-lab');
      setActivePortableLab(BRILS_3D_LAB);
      targetId = 'lab-3d';
    } else if (hash === 'mission-lab' || hash === 'mission') {
      setActivePillar('lab');
      setLabTab('mission-lab');
      targetId = 'mission-lab';
    } else if (hash === 'handshake' || hash === 'io') {
      setActivePillar('lab');
      setLabTab('handshake');
      targetId = 'handshake';
    } else if (hash === 'lua') {
      setActivePillar('lab');
      setLabTab('lua');
      targetId = 'lua';
    } else if (hash === 'concepts' || hash === 'ros2') {
      setActivePillar('reference');
      setRefTab('concepts');
      targetId = 'concepts';
    } else if (hash === 'cli' || hash === 'ros2-cli') {
      setActivePillar('reference');
      setRefTab('cli');
      targetId = 'ros2-cli';
    } else if (hash === 'teaching') {
      setActivePillar('fieldlog');
      setFieldTab('teaching');
      targetId = 'teaching';
    } else if (hash === 'rosbag' || hash === 'alarm') {
      setActivePillar('fieldlog');
      setFieldTab('rosbag');
      targetId = 'rosbag';
    }

    if (targetId) {
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    applyHashRoute(window.location.hash);
    const onHashChange = () => applyHashRoute(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyHashRoute]);

  const hasPdf = Boolean(ROBOTICS_VISUAL_GUIDE_PDF.url);

  return (
    <div className="relative min-h-screen bg-surface overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-[0.045] bg-[radial-gradient(#004ac6_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 max-w-[1340px] mx-auto px-5 sm:px-6 lg:px-8 py-5 lg:py-6">
        <SubpageBreadcrumb
          sectionCode="03. ROBOTICS & ROS 2 · 3-PILLAR WORKSPACE"
          sectionTitle="협동로봇 제어 · Lua 스크립트 · ROS 2 랩"
          subtitle="PLC↔협동로봇 2-Way I/O 핸드셰이크 시뮬레이터(Lab), 기구학·ROS 2 CLI 교본(Reference), 브릴스 티칭·Rosbag2 오류 재현 기록(Field Log)을 통합한 로보틱스 워크스페이스입니다."
          rightBadge="BRILS 6-Axis · Lua · ROS 2 Jazzy/Humble"
        />

        <ThreePillarSwitcher
          ariaLabel="로보틱스 3-Pillar 대분류 선택"
          pillars={ROBOTICS_PILLARS}
          activePillar={activePillar}
          onSelect={setActivePillar}
        />

        {/* Flagship 3D Standalone Sandbox Launcher Banner (Visible inside Pillar 1: Lab) */}
        {activePillar === 'lab' && (
          <section
            id="lab-3d"
            aria-label="BRILS 3D 자유 실습 Lua 랩 전체화면 실행"
            className="scroll-mt-24 mb-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/45 p-5 sm:p-6 shadow-glass-dark"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 w-64 h-64 rounded-full bg-[#2563EB]/25 blur-3xl" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563EB] text-white font-mono text-[10.5px] font-bold shadow-sm">
                    <Box className="w-3.5 h-3.5" />
                    {BRILS_3D_LAB.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[10.5px] font-semibold text-sky-200">
                    {BRILS_3D_LAB.status}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 font-mono text-[10.5px] font-bold text-emerald-300">
                    3-Pane 전체화면 팝업 실행
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                  {BRILS_3D_LAB.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-3xl">
                  {BRILS_3D_LAB.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {BRILS_3D_LAB.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-medium text-sky-100"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0 lg:w-56">
                <button
                  type="button"
                  onClick={() => setActivePortableLab(BRILS_3D_LAB)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs sm:text-sm font-display font-bold shadow-[0_10px_28px_-6px_rgba(37,99,235,0.65)] transition hover:scale-[1.02] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>전체화면 3D 랩 실행</span>
                  <Maximize2 className="w-3.5 h-3.5 opacity-85" />
                </button>
                <a
                  href={BRILS_3D_LAB.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-semibold transition"
                >
                  <span>새 탭에서 단독 열기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Contextual Segmented Sub-Tab Bar */}
        {activePillar === 'lab' && (
          <SubTabBar
            activePillar="lab"
            tabs={[
              { id: 'mission-lab', label: '2D 로봇팔·AMR 미션 랩', icon: Compass },
              { id: 'handshake', label: 'PLC↔로봇 I/O 핸드셰이크', icon: Activity },
              { id: 'lua', label: '브릴스 Lua 스크립트', icon: FileCode2 },
            ]}
            activeTab={labTab}
            onSelect={setLabTab}
          />
        )}

        {activePillar === 'reference' && (
          <SubTabBar
            activePillar="reference"
            tabs={[
              { id: 'concepts', label: '핵심 개념 노트', icon: BookOpen },
              { id: 'cli', label: 'WSL2 · ROS 2 CLI 치트시트', icon: Cpu },
            ]}
            activeTab={refTab}
            onSelect={setRefTab}
            rightSlot={
              hasPdf ? (
                <button
                  type="button"
                  onClick={() => setPdfModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141923] hover:bg-[#2563EB] text-white text-xs font-display font-semibold shadow-sm transition cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-300" />
                  <span>로보틱스 교본 PDF 보기</span>
                </button>
              ) : undefined
            }
          />
        )}

        {activePillar === 'fieldlog' && (
          <SubTabBar
            activePillar="fieldlog"
            tabs={[
              { id: 'teaching', label: '브릴스 티칭 케이스 스터디', icon: Wrench },
              { id: 'rosbag', label: 'Rosbag2 & 로봇 알람 로그', icon: Database },
            ]}
            activeTab={fieldTab}
            onSelect={setFieldTab}
          />
        )}

        {/* Active Content View */}
        <main className="pb-12">
          {activePillar === 'lab' && labTab === 'mission-lab' && <RoboticsMissionLab />}
          {activePillar === 'lab' && labTab === 'handshake' && <RoboticsHandshakeTab />}
          {activePillar === 'lab' && labTab === 'lua' && <RoboticsLuaTab />}

          {activePillar === 'reference' && refTab === 'concepts' && (
            <RoboticsConceptsTab onZoom={setLightboxItem} />
          )}
          {activePillar === 'reference' && refTab === 'cli' && <RoboticsCliTab />}

          {activePillar === 'fieldlog' && fieldTab === 'teaching' && (
            <RoboticsTeachingTab onZoom={setLightboxItem} />
          )}
          {activePillar === 'fieldlog' && fieldTab === 'rosbag' && <RoboticsRosbagAlarmTab />}
        </main>
      </div>

      <MediaLightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
      <WorkspacePdfModal
        open={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        doc={ROBOTICS_VISUAL_GUIDE_PDF}
      />
      <FullscreenLabModal
        open={Boolean(activePortableLab)}
        onClose={handleCloseLabModal}
        lab={activePortableLab}
      />
    </div>
  );
}
