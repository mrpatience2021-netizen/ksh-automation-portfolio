'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Bot,
  Box,
  Compass,
  Cpu,
  Database,
  ExternalLink,
  FileCode2,
  FileText,
  Film,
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
import {
  BRILS_3D_LAB,
  BRILS_WORKBENCH_LAB,
  PORTABLE_LABS,
  type PortableLabConfig,
} from '@/data/portableLabs';

type LabSubTab = 'mission-lab' | 'handshake' | 'lua';
type RefSubTab = 'concepts' | 'cli';
type FieldSubTab = 'teaching' | 'rosbag';

const ROBOTICS_PILLARS: [PillarCardMeta, PillarCardMeta, PillarCardMeta] = [
  {
    id: 'lab',
    badge: 'PILLAR 01 · LAB',
    countLabel: '2 Fullscreen + 3 Labs',
    title: 'Lab · 3D 랩 · 워크벤치 · 2D 미션',
    description:
      '전체화면 3D 시뮬레이터 & BRILS 실전 워크벤치(1클릭 연동) + 2D 미션 랩, 7신호 핸드셰이크 & Lua',
    tags: ['3D 랩 ↔ 워크벤치', '2D 미션 랩', 'I/O · Lua'],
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
  const [iframeHash, setIframeHash] = useState('');

  const handleOpenPortableLab = useCallback((lab: PortableLabConfig, hash = '') => {
    setActivePortableLab(lab);
    setIframeHash(hash);
  }, []);

  const handleCloseLabModal = useCallback(() => {
    setActivePortableLab(null);
    setIframeHash('');
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace(/^#/, '').toLowerCase();
      if (h === 'lab-3d' || h === '3d-lab' || h === 'workbench' || h === 'brils-workbench') {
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
      setIframeHash('');
      targetId = 'lab-3d';
    } else if (hash === 'workbench' || hash === 'brils-workbench') {
      setActivePillar('lab');
      setLabTab('mission-lab');
      setActivePortableLab(BRILS_WORKBENCH_LAB);
      setIframeHash('');
      targetId = 'workbench';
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
          sectionCode="01. ROBOTICS & ROS 2 · CORE WORKSPACE"
          sectionTitle="BRILS 협동로봇 실물 제어 · Lua 워크벤치 · ROS 2 랩"
          subtitle="BRILS 16종 공식 레시피·8종 워크셀 3D 시뮬레이터와 .jspf 워크벤치(Lab), 기구학·MoveIt 2·ROS 2 CLI 교본(Reference), 브릴스 티칭·Rosbag2 오류 재현 로그(Field Log)를 통합한 핵심 로보틱스 워크스페이스입니다."
          rightBadge="BRILS 6-Axis · Lua · ROS 2 Jazzy · MoveIt 2"
        />

        <ThreePillarSwitcher
          ariaLabel="로보틱스 3-Pillar 대분류 선택"
          pillars={ROBOTICS_PILLARS}
          activePillar={activePillar}
          onSelect={setActivePillar}
        />

        {/* Twin Fullscreen Sandbox Launchers (3D Simulator <-> BRILS Workbench 1-Click Bridge) */}
        {activePillar === 'lab' && (
          <section
            aria-label="전체화면 로보틱스 워크벤치 런처"
            className="mb-5 grid grid-cols-1 xl:grid-cols-2 gap-4"
          >
            {/* Card 1: BRILS 3D Robotics & AMR Lua Lab (Deep Charcoal) */}
            <article
              id="lab-3d"
              className="scroll-mt-24 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/45 p-5 shadow-glass-dark flex flex-col justify-between gap-4"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 w-48 h-48 rounded-full bg-[#2563EB]/25 blur-3xl" />
              <div className="relative z-10 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-mono text-[10px] font-bold">
                    <Box className="w-3 h-3" />
                    {BRILS_3D_LAB.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[10px] font-semibold text-sky-200">
                    {BRILS_3D_LAB.status}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                  {BRILS_3D_LAB.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {BRILS_3D_LAB.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {BRILS_3D_LAB.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10.5px] font-medium text-sky-100"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleOpenPortableLab(BRILS_3D_LAB)}
                  className="inline-flex items-center justify-center gap-2 flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>전체화면 3D 랩 실행</span>
                  <Maximize2 className="w-3.5 h-3.5 opacity-85" />
                </button>
                <a
                  href={BRILS_3D_LAB.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-semibold transition"
                >
                  <span>새 탭</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>

            {/* Card 2: BRILS 실전 워크벤치 (Cool Blue Signature Surface) */}
            <article
              id="workbench"
              className="scroll-mt-24 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#dce9ff] via-[#e9f1ff] to-[#f8fbff] text-on-surface border border-[#2563EB]/35 p-5 shadow-glass flex flex-col justify-between gap-4"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 w-48 h-48 rounded-full bg-[#2563EB]/15 blur-3xl" />
              <div className="relative z-10 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#141923] text-sky-300 font-mono text-[10px] font-bold">
                    <FileCode2 className="w-3 h-3" />
                    {BRILS_WORKBENCH_LAB.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-outline-variant/40 font-mono text-[10px] font-bold text-primary">
                    {BRILS_WORKBENCH_LAB.status}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-on-surface tracking-tight">
                  {BRILS_WORKBENCH_LAB.title}
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {BRILS_WORKBENCH_LAB.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {BRILS_WORKBENCH_LAB.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-0.5 rounded-full bg-white/90 border border-outline-variant/35 text-[10.5px] font-semibold text-on-surface"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2 pt-3 border-t border-outline-variant/40">
                <button
                  type="button"
                  onClick={() => handleOpenPortableLab(BRILS_WORKBENCH_LAB)}
                  className="inline-flex items-center justify-center gap-2 flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#141923] hover:bg-[#2563EB] text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>전체화면 워크벤치 실행</span>
                  <Maximize2 className="w-3.5 h-3.5 opacity-85" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenPortableLab(BRILS_WORKBENCH_LAB, '#group=field_verified')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>현장 실증 6종</span>
                </button>
                <a
                  href={BRILS_WORKBENCH_LAB.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#dce9ff] border border-outline-variant/45 text-on-surface text-xs font-semibold transition"
                >
                  <span>새 탭</span>
                  <ExternalLink className="w-3.5 h-3.5 text-primary" />
                </a>
              </div>
            </article>
          </section>
        )}

        {/* BRILS 300H Official Graduation Project Banner */}
        <section
          aria-label="브릴스 300H 최종 수료 프로젝트 바로가기"
          className="mb-4 rounded-2xl bg-gradient-to-r from-[#dce9ff]/85 via-[#edf4ff] to-[#e9ddff]/70 border border-[#2563EB]/30 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
              <span className="px-2.5 py-0.5 rounded-full bg-[#141923] text-white font-bold">
                2026.12.31 공식 수료 · 300H
              </span>
              <span className="text-[#004ac6] font-bold">
                R04ENCPU 3-POU 95 Rung · BRILS v5.0 Lua · TCP 5010
              </span>
            </div>
            <p className="text-xs sm:text-sm font-display font-bold text-[#141923] truncate">
              중소 프랜차이즈 물류센터 컨베이어 출고 자동화 시스템 — 최종 발표 덱 · 구조도 · 래더 · 수료증
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#004ac6] text-white text-xs font-display font-bold shadow-sm transition shrink-0"
          >
            <span>자동화 프로젝트 보기</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </section>

        {/* Dedicated BRILS Songdo HQ Field Visit Visual Teaser Card (Zero-People Robot Trio) */}
        <section
          aria-label="브릴스 송도 본사 현장 견학 아카이브 티저"
          className="mb-5 rounded-3xl bg-gradient-to-r from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/40 p-4 sm:p-5 shadow-glass-dark"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-bold">
                  NEW · 2026.12.09
                </span>
                <span className="text-sky-300 font-bold">BRILS SONGDO HQ FIELD ARCHIVE</span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-emerald-300 font-semibold">
                  6대 실증 영상 · Lua #17~#22
                </span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                브릴스 송도 본사 현장 견학 — 실물 협동로봇 · AMR · 용접 셀 · 휴머노이드 아카이브
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                현장에서 직접 촬영한 박스 팔레타이징·AMR 도킹·리니어 PLC·정밀 경로·TCP 피벗·아크 용접 6대 공정을 BRILS Lua 워크벤치와 1:1 매핑한 전용 리포트입니다.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <Link
                  href="/robotics/brils-visit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#141923] hover:bg-[#dce9ff] text-xs font-display font-bold transition shadow-sm"
                >
                  <Film className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>현장 아카이브 페이지 열기</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleOpenPortableLab(BRILS_WORKBENCH_LAB, '#group=field_verified')}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sky-100 text-xs font-semibold transition cursor-pointer"
                >
                  <span>워크벤치 실증 6종 바로 실행</span>
                </button>
              </div>
            </div>

            {/* Right: 3 Zero-People Robot Visual Preview Cards (Click -> /robotics/brils-visit) */}
            <Link
              href="/robotics/brils-visit"
              aria-label="브릴스 현장 실증 영상 및 사진 미리보기 — 클릭하여 아카이브 이동"
              className="group grid grid-cols-3 gap-2.5 shrink-0 w-full lg:w-[360px]"
            >
              {/* Preview 1: Live Muted Looping AMR Pallet Lift Clip (Zero People) */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0b0f18] border border-white/20 group-hover:border-[#60a5fa] transition aspect-[3/4]">
                <video
                  src="/media/brils/amr_handshake.mp4"
                  poster="/media/brils/amr_handshake.jpg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center block"
                />
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2563EB]/90 text-[9.5px] font-mono font-bold text-white">
                  LIVE
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0f18]/95 via-[#0b0f18]/60 to-transparent px-2 py-1.5 text-[10px] font-bold text-white truncate">
                  AMR · 팔레트
                </span>
              </div>

              {/* Preview 2: Cobot Welding Cell Photo (Zero People) */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0b0f18] border border-white/20 group-hover:border-[#60a5fa] transition aspect-[3/4]">
                <img
                  src="/media/brils/cobot_welding.jpg"
                  alt="브릴스 협동로봇 아크 용접 셀"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0f18]/95 via-[#0b0f18]/60 to-transparent px-2 py-1.5 text-[10px] font-bold text-white truncate">
                  아크 용접 셀
                </span>
              </div>

              {/* Preview 3: Wheeled Humanoid Photo + "+7 더보기" Cue (Zero People) */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0b0f18] border border-white/20 group-hover:border-[#60a5fa] transition aspect-[3/4]">
                <img
                  src="/media/brils/wheeled_humanoid.jpg"
                  alt="브릴스 휠 기반 양팔 휴머노이드"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#141923]/85 border border-white/20 text-[9.5px] font-mono font-bold text-sky-200">
                  +7
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0f18]/95 via-[#0b0f18]/60 to-transparent px-2 py-1.5 text-[10px] font-bold text-white truncate">
                  휴머노이드
                </span>
              </div>
            </Link>
          </div>
        </section>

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
        labs={PORTABLE_LABS}
        iframeHash={iframeHash}
        onSwitchLab={handleOpenPortableLab}
      />
    </div>
  );
}
