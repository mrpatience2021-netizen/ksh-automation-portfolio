'use client';

import React, { useCallback, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  Film,
  Layers,
  Network,
  Presentation,
  ShieldCheck,
  Wrench,
  ZoomIn,
} from 'lucide-react';
import SubpageBreadcrumb from '@/components/SubpageBreadcrumb';
import FullscreenLabModal from '@/components/workspace/FullscreenLabModal';
import {
  MediaLightboxModal,
  type LightboxPayload,
} from '@/components/workspace/WorkspaceMedia';
import ControlSourceModal from '@/components/projects/ControlSourceModal';
import type { PortableLabConfig } from '@/data/portableLabs';
import {
  AUTOMATION_PROJECTS,
  BRILS_FINAL_GALLERY,
  BRILS_FINAL_HTML_LABS,
  BRILS_FINAL_META,
  BRILS_FINAL_VIDEOS,
} from '@/data/brilsFinalData';

const ARTIFACT_STYLES = [
  {
    index: '01 · ARCHITECTURE',
    icon: Network,
    surfaceClass:
      'bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border-[#2563EB]/45',
    badgeClass: 'bg-[#2563EB] text-white',
    statusClass: 'bg-white/10 border-white/15 text-sky-200',
    titleClass: 'text-white',
    descClass: 'text-slate-300',
    pillClass: 'bg-white/10 border-white/10 text-sky-100',
    btnClass: 'bg-[#2563EB] hover:bg-blue-600 text-white',
  },
  {
    index: '02 · KEYNOTE & 3D TWIN',
    icon: Presentation,
    surfaceClass:
      'bg-gradient-to-br from-[#dce9ff]/85 via-[#edf4ff] to-white text-[#141923] border-[#2563EB]/30',
    badgeClass: 'bg-[#141923] text-white',
    statusClass: 'bg-white/85 border-[#2563EB]/25 text-[#004ac6]',
    titleClass: 'text-[#141923]',
    descClass: 'text-slate-600',
    pillClass: 'bg-white/90 border-slate-200 text-slate-700',
    btnClass: 'bg-[#141923] hover:bg-[#2563EB] text-white',
  },
  {
    index: '03 · PLC 3-POU LADDER',
    icon: Cpu,
    surfaceClass:
      'bg-white text-[#141923] border-slate-200/90 hover:border-[#2563EB]/50',
    badgeClass: 'bg-[#dce9ff] text-[#004ac6]',
    statusClass: 'bg-slate-100 border-slate-200 text-slate-600',
    titleClass: 'text-[#141923]',
    descClass: 'text-slate-600',
    pillClass: 'bg-[#f8f9ff] border-slate-200 text-slate-700',
    btnClass: 'bg-[#2563EB] hover:bg-[#004ac6] text-white',
  },
  {
    index: '04 · TROUBLESHOOTING DB',
    icon: Wrench,
    surfaceClass:
      'bg-gradient-to-br from-[#e9ddff]/75 via-[#f5efff] to-white text-[#141923] border-violet-300/60',
    badgeClass: 'bg-[#141923] text-white',
    statusClass: 'bg-white/85 border-violet-300/60 text-violet-800',
    titleClass: 'text-[#141923]',
    descClass: 'text-slate-600',
    pillClass: 'bg-white/90 border-violet-200/80 text-slate-700',
    btnClass: 'bg-[#141923] hover:bg-violet-700 text-white',
  },
] as const;

export default function ProjectsArchiveView() {
  const [activeDocModal, setActiveDocModal] = useState<PortableLabConfig | null>(null);
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxPayload | null>(null);

  const handleOpenDoc = useCallback((doc: PortableLabConfig) => {
    setActiveDocModal(doc);
  }, []);

  const handleCloseDoc = useCallback(() => {
    setActiveDocModal(null);
  }, []);

  const certItem = BRILS_FINAL_GALLERY.find((g) => g.isCertificate);
  const fieldPhotos = BRILS_FINAL_GALLERY.filter((g) => !g.isCertificate);

  return (
    <div className="relative min-h-screen bg-surface overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-[0.045] bg-[radial-gradient(#004ac6_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 max-w-[1340px] mx-auto px-5 sm:px-6 lg:px-8 py-5 lg:py-6 space-y-6">
        <SubpageBreadcrumb
          sectionCode="AUTOMATION PROJECTS · ROBOT × PLC ARCHIVE"
          sectionTitle="자동화 프로젝트 아카이브 — 협동로봇 · PLC 실기 구축"
          subtitle="협동로봇(BRILS), MELSEC PLC, 서보(RD77MS2), 산업용 통신(TCP 5010 · Modbus TCP)을 실물로 통합 구축한 프로젝트 결과물과 공식 수료 증빙을 통일된 열람 전용 뷰어로 제공합니다."
          rightBadge="View-Only Archive · 2026.12.31"
        />

        {/* Compact Project Archive Bar (Ready to expand as new Robot+PLC projects are built) */}
        <section
          aria-label="자동화 프로젝트 아카이브 목록"
          className="rounded-2xl bg-white/90 border border-slate-200/90 px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            {AUTOMATION_PROJECTS.map((proj) => (
              <span
                key={proj.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141923] text-white text-xs font-display font-bold shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono text-[10.5px] text-sky-300">{proj.code}</span>
                <span className="truncate max-w-[260px] sm:max-w-none">{proj.title}</span>
              </span>
            ))}
          </div>
          <span className="font-mono text-[10.5px] text-slate-500">
            로봇 × PLC 실기·산업 자동화 프로젝트 누적 아카이브
          </span>
        </section>

        {/* ZONE 1: Project #01 Official Graduation Hero (Dark Charcoal Surface) */}
        <section
          id="brils-final"
          className="scroll-mt-24 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/40 p-5 sm:p-7 shadow-glass-dark"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#2563EB]/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 -bottom-24 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 font-mono text-[11px] font-bold text-emerald-300">
                  <Award className="w-3.5 h-3.5" />
                  공식 수료 · {BRILS_FINAL_META.certNumber}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] font-semibold text-sky-200">
                  {BRILS_FINAL_META.period}
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-sky-300">
                  {BRILS_FINAL_META.organization} · {BRILS_FINAL_META.courseName}
                </p>
                <h1 className="font-display text-xl sm:text-2xl lg:text-[28px] font-bold leading-tight tracking-tight text-white">
                  {BRILS_FINAL_META.projectTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {BRILS_FINAL_META.teamInfo}
                </p>
              </div>

              {/* 4 Verified KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BRILS_FINAL_META.verifiedKpis.map((kpi) => (
                  <div
                    key={kpi.kicker}
                    className="rounded-2xl bg-white/5 border border-white/10 px-3.5 py-3 space-y-1"
                  >
                    <div className="font-mono text-[9.5px] font-bold tracking-wider text-sky-300">
                      {kpi.kicker}
                    </div>
                    <div className="font-display text-lg font-bold text-white leading-none">
                      {kpi.value}
                    </div>
                    <div className="text-[10.5px] text-slate-300 leading-snug">{kpi.detail}</div>
                  </div>
                ))}
              </div>

              {/* Quick Launch Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenDoc(BRILS_FINAL_HTML_LABS[0])}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
                >
                  <Network className="w-4 h-4" />
                  전체 시스템 구조도 보기
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenDoc(BRILS_FINAL_HTML_LABS[1])}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-display font-bold transition cursor-pointer"
                >
                  <Presentation className="w-4 h-4" />
                  최종 발표 덱 (9장 · 3D)
                </button>
                {BRILS_FINAL_VIDEOS.length > 0 && (
                  <a
                    href="#live-videos"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#2563EB]/80 border border-white/15 text-slate-100 text-xs font-display font-bold transition"
                  >
                    <Film className="w-4 h-4 text-sky-300" />
                    실물 시연 영상
                  </a>
                )}
                {certItem && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxItem({
                        src: certItem.image,
                        title: certItem.title,
                        subtitle: certItem.caption,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-emerald-600/80 border border-white/15 text-slate-100 text-xs font-display font-bold transition cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    공식 수료증 보기
                  </button>
                )}
              </div>
            </div>

            {/* Right Visual + Live Network Strip */}
            <div className="lg:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    src: BRILS_FINAL_META.heroImage,
                    title: '기업초청 최종 발표회 메인 브리핑',
                    subtitle: BRILS_FINAL_META.heroCaption,
                  })
                }
                className="group relative block w-full overflow-hidden rounded-2xl border border-white/15 bg-black/30 cursor-zoom-in text-left"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={BRILS_FINAL_META.heroImage}
                    alt={BRILS_FINAL_META.heroCaption}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1120]/90 via-[#0b1120]/45 to-transparent p-3.5 flex items-end justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-100 leading-snug">
                    {BRILS_FINAL_META.heroCaption}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#141923] text-[10.5px] font-bold shrink-0">
                    <ZoomIn className="w-3 h-3" />
                    확대
                  </span>
                </div>
              </button>

              {/* 4-Node Real Hardware Strip */}
              <div className="grid grid-cols-2 gap-2">
                {BRILS_FINAL_META.networkNodes.map((node) => (
                  <div
                    key={node.name}
                    className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-white truncate">{node.name}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    </div>
                    <div className="font-mono text-[10px] text-sky-300 truncate">{node.addr}</div>
                    <div className="text-[10px] text-slate-400 truncate">{node.role}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ZONE 2: Unified Interactive View-Only Document & Blueprint Blocks */}
        <section id="artifacts" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#004ac6] tracking-wider uppercase">
                <Eye className="w-3.5 h-3.5" />
                UNIFIED VIEW-ONLY MODAL LAUNCHER
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#141923] mt-0.5">
                프로젝트 핵심 산출물 (클릭하여 열람 전용 전체화면 모달 실행)
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              모든 산출물은 인쇄·저장 버튼 없이 순수 열람 전용 모달로 통일되어 있으며, 모달 상단 탭에서 4종 문서를 즉시 전환할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {BRILS_FINAL_HTML_LABS.map((doc, idx) => {
              const style = ARTIFACT_STYLES[idx];
              const Icon = style.icon;
              return (
                <article
                  key={doc.id}
                  className={`rounded-3xl border p-5 sm:p-6 shadow-sm transition flex flex-col justify-between gap-4 ${style.surfaceClass}`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${style.badgeClass}`}
                      >
                        <Icon className="w-3 h-3" />
                        {style.index}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-semibold ${style.statusClass}`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    <div>
                      <h3 className={`font-display text-base sm:text-lg font-bold tracking-tight ${style.titleClass}`}>
                        {doc.title}
                      </h3>
                      <p className={`text-xs leading-relaxed mt-1.5 ${style.descClass}`}>
                        {doc.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {doc.highlights.map((h) => (
                        <span
                          key={h}
                          className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-medium ${style.pillClass}`}
                        >
                          ✓ {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-current/10">
                    <div className="flex flex-wrap gap-1.5">
                      {doc.techTags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[10px] opacity-75"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenDoc(doc)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-display font-bold shadow-sm transition cursor-pointer ${style.btnClass}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      열람 모달 열기
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* 5th Unified Block: Final Control Source Archive (Lua + .gx3 3-POU Specs) */}
          <article className="rounded-3xl bg-white border border-slate-200/90 hover:border-[#2563EB]/50 p-5 sm:p-6 shadow-sm transition flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#141923] text-white font-mono text-[10px] font-bold">
                  <Code2 className="w-3 h-3" />
                  05 · CONTROL SOURCE ARCHIVE
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#004ac6] font-mono text-[10px] font-bold">
                  06_BRILS_로봇_2x2단층_v5_0.lua · 로봇-PLC_1팀 최종.gx3
                </span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#141923]">
                최종 제어 소스 아카이브 — BRILS v5.0 Lua 스크립트 &amp; 3-POU 95 Rung · 핸드셰이크 규격표
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                실물 장비에 최종 탑재되어 100사이클 알람 0건으로 검증된 BRILS 6축 로봇 v5.0 Lua 코드 전문(2×2 단층 Tool 좌표계 · OnRobot RG2 60mm 간섭 방지 · 독립 If 3분기)과 R04ENCPU 3-POU(ProgPou 18 · 실습기 60 · Servo 17) 핸드셰이크 규격을 열람 전용 모달로 확인합니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSourceModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#141923] hover:bg-[#2563EB] text-white text-xs font-display font-bold shadow-sm transition cursor-pointer shrink-0"
            >
              <Layers className="w-4 h-4" />
              제어 소스 · 규격 열람
            </button>
          </article>
        </section>

        {/* Live Demo Highlight Videos Section (720p H.264 View-Only) */}
        {BRILS_FINAL_VIDEOS.length > 0 && (
          <section id="live-videos" className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#004ac6] tracking-wider uppercase">
                  <Film className="w-3.5 h-3.5" />
                  LIVE HARDWARE DEMONSTRATION · 720P HIGHLIGHTS
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#141923] mt-0.5">
                  실물 라이브 시연 하이라이트 영상 (단계별 공정 자막 편집본)
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                실물 MELSEC R04ENCPU · RD77MS2 서보 · BRILS 6축 협동로봇 · OnRobot RG2 연속 구동 기록입니다.
              </p>
            </div>
            <div
              className={
                BRILS_FINAL_VIDEOS.length === 1
                  ? 'grid grid-cols-1 gap-4'
                  : 'grid grid-cols-1 lg:grid-cols-2 gap-4'
              }
            >
              {BRILS_FINAL_VIDEOS.map((vid) => (
                <article
                  key={vid.id}
                  className={`rounded-3xl bg-white border border-slate-200/90 hover:border-[#2563EB]/45 overflow-hidden shadow-sm transition ${
                    BRILS_FINAL_VIDEOS.length === 1
                      ? 'grid grid-cols-1 lg:grid-cols-12'
                      : 'flex flex-col'
                  }`}
                >
                  <div
                    className={`relative bg-[#0b1120] aspect-video ${
                      BRILS_FINAL_VIDEOS.length === 1 ? 'lg:col-span-7' : ''
                    }`}
                  >
                    <video
                      src={vid.src}
                      poster={vid.poster}
                      controls
                      controlsList="nodownload"
                      disablePictureInPicture
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                      BRILS_FINAL_VIDEOS.length === 1 ? 'lg:col-span-5' : 'flex-1'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#004ac6] font-mono text-[10.5px] font-bold">
                          {vid.duration}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          VIEW-ONLY · H.264 MUTED
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#141923] leading-snug">
                          {vid.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                          {vid.subtitle}
                        </p>
                      </div>
                    </div>

                    {BRILS_FINAL_VIDEOS.length === 1 && (
                      <div className="rounded-2xl bg-[#f8f9ff] border border-slate-200/80 p-3.5 space-y-2 text-xs">
                        <div className="font-mono text-[10px] font-bold text-[#004ac6]">
                          HIGHLIGHT TIMELINE (2.5×)
                        </div>
                        <ul className="space-y-1.5 text-slate-700">
                          <li className="flex items-start gap-2">
                            <span className="font-mono text-[10.5px] font-bold text-[#2563EB] shrink-0">00–07s</span>
                            <span>SLOT 3/4 · Tool Z+70mm 3번 칸 적재 → &quot;2&quot; 완료 회신</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-mono text-[10.5px] font-bold text-[#0284C7] shrink-0">07–14s</span>
                            <span>CYCLE 4 · &quot;(1)&quot; 공급구 자동 투입 · 타워 램프 정상 운전</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-mono text-[10.5px] font-bold text-violet-700 shrink-0">14–21s</span>
                            <span>R04ENCPU 3-POU 시퀀스 · RD77MS2 1단 창고 정밀 정지</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-mono text-[10.5px] font-bold text-emerald-700 shrink-0">21–30s</span>
                            <span>SLOT 4/4 · Tool Y-62/Z+70mm 마지막 칸 안착 · 만재 &quot;5&quot;(H35)</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ZONE 3: Official Certificate (DOB Masked) + Field Showcase Gallery */}
        <section id="gallery" className="scroll-mt-24 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#004ac6] tracking-wider uppercase">
                <Camera className="w-3.5 h-3.5" />
                OFFICIAL CERTIFICATION &amp; FIELD EVIDENCE
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#141923] mt-0.5">
                공식 수료증 (300H) &amp; 기업초청 발표·실물 시연 갤러리
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              사진을 클릭하면 고해상도 열람 전용 라이트박스로 확대됩니다.
            </p>
          </div>

          {/* Official Certificate Featured Card */}
          {certItem && (
            <div className="rounded-3xl bg-gradient-to-br from-[#dce9ff]/45 via-white to-[#e9ddff]/35 border border-slate-200/90 p-5 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 lg:col-span-3">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      src: certItem.image,
                      title: certItem.title,
                      subtitle: certItem.caption,
                    })
                  }
                  className="group relative block w-full overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-sm cursor-zoom-in"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden">
                    <img
                      src={certItem.image}
                      alt={certItem.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="absolute inset-0 bg-[#141923]/0 group-hover:bg-[#141923]/30 transition flex items-end justify-end p-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#141923] text-white text-[10.5px] font-bold opacity-0 group-hover:opacity-100 transition">
                      <ZoomIn className="w-3 h-3" />
                      수료증 확대
                    </span>
                  </div>
                </button>
              </div>

              <div className="md:col-span-8 lg:col-span-9 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141923] text-white font-mono text-[10.5px] font-bold">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    {BRILS_FINAL_META.certNumber}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-mono text-[10.5px] font-semibold text-slate-600">
                    개인정보 보호 · 생년월일 ****.**.** 마스킹 적용
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#141923]">
                    협동로봇 제어 자동화 테크니션 과정 공식 수료증
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {BRILS_FINAL_META.organization} · 발급일 {BRILS_FINAL_META.issueDate}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/90 border border-slate-200/80 px-3.5 py-2.5">
                    <div className="font-mono text-[10px] text-slate-500">훈련 직종</div>
                    <div className="font-bold text-[#141923] mt-0.5">{BRILS_FINAL_META.jobField}</div>
                  </div>
                  <div className="rounded-xl bg-white/90 border border-slate-200/80 px-3.5 py-2.5">
                    <div className="font-mono text-[10px] text-slate-500">훈련 기간 · 이수 시간</div>
                    <div className="font-bold text-[#141923] mt-0.5">{BRILS_FINAL_META.period}</div>
                  </div>
                  <div className="rounded-xl bg-white/90 border border-slate-200/80 px-3.5 py-2.5 sm:col-span-2 lg:col-span-1">
                    <div className="font-mono text-[10px] text-slate-500">핵심 검증 성과</div>
                    <div className="font-bold text-[#004ac6] mt-0.5">TCP 5010 충돌 0% · Rosbag2 95% 경량화</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5 Field Showcase Photos Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fieldPhotos.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setLightboxItem({
                    src: item.image,
                    title: item.title,
                    subtitle: item.caption,
                  })
                }
                className="group rounded-3xl bg-white border border-slate-200/90 hover:border-[#2563EB]/50 overflow-hidden shadow-sm transition text-left cursor-zoom-in flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full bg-[#141923]/85 text-white font-mono text-[9.5px] font-bold backdrop-blur-sm">
                      {item.tag}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#141923] text-[10.5px] font-bold shadow-sm">
                      <ZoomIn className="w-3 h-3" />
                      크게 보기
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-1.5">
                  <h3 className="font-display text-sm font-bold text-[#141923] group-hover:text-[#004ac6] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Unified View-Only Fullscreen Modal for the 4 HTML Artifacts (No print/save/external link) */}
      <FullscreenLabModal
        open={Boolean(activeDocModal)}
        onClose={handleCloseDoc}
        lab={activeDocModal}
        labs={BRILS_FINAL_HTML_LABS}
        onSwitchLab={(nextDoc) => setActiveDocModal(nextDoc)}
        viewOnly
      />

      {/* Unified View-Only Control Source Modal */}
      <ControlSourceModal
        open={sourceModalOpen}
        onClose={() => setSourceModalOpen(false)}
      />

      {/* View-Only High-Res Photo & Certificate Lightbox */}
      <MediaLightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
      />
    </div>
  );
}
