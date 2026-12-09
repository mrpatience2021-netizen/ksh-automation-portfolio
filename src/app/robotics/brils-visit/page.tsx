'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Film,
  Layers,
  Play,
  Sparkles,
  Wrench,
  ZoomIn,
} from 'lucide-react';
import SubpageBreadcrumb from '@/components/SubpageBreadcrumb';
import FullscreenLabModal from '@/components/workspace/FullscreenLabModal';
import {
  MediaLightboxModal,
  type LightboxPayload,
} from '@/components/workspace/WorkspaceMedia';
import { BRILS_WORKBENCH_LAB, PORTABLE_LABS, type PortableLabConfig } from '@/data/portableLabs';
import {
  BRILS_FIELD_PROCESSES,
  BRILS_PHYSICAL_AI_GALLERY,
  BRILS_VISIT_META,
} from '@/data/brilsVisitData';

const PROCESS_FILTERS = ['전체', '물류 · AMR', 'PLC · 체결', '정밀 · 용접'] as const;
type ProcessFilter = (typeof PROCESS_FILTERS)[number];

export default function BrilsVisitArchivePage() {
  const [filter, setFilter] = useState<ProcessFilter>('전체');
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [activeLab, setActiveLab] = useState<PortableLabConfig | null>(null);
  const [labHash, setLabHash] = useState<string>('');

  const filteredProcesses = useMemo(() => {
    if (filter === '전체') return BRILS_FIELD_PROCESSES;
    return BRILS_FIELD_PROCESSES.filter((item) => item.category === filter);
  }, [filter]);

  const openWorkbenchAt = (hash: string) => {
    setLabHash(hash);
    setActiveLab(BRILS_WORKBENCH_LAB);
  };

  return (
    <div className="relative min-h-screen bg-surface overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-[0.045] bg-[radial-gradient(#004ac6_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 max-w-[1340px] mx-auto px-5 sm:px-6 lg:px-8 py-5 lg:py-6 space-y-8">
        <SubpageBreadcrumb
          sectionCode="01-B. BRILS SONGDO HQ · FIELD VERIFICATION ARCHIVE"
          sectionTitle="브릴스(BRILS) 송도 본사 현장 견학 & 6대 실증 공정 아카이브"
          subtitle="2026.12.09 브릴스 송도 본사 쇼룸에서 직접 촬영·분석한 6대 협동로봇 실증 공정을 BRILS Lua 워크벤치(#17~#22)와 1:1 연결하고, 차세대 피지컬 AI 인사이트를 정리한 현장 리포트입니다."
          rightBadge="2026.12.09 · 송도 본사 · 6대 실증 + 피지컬 AI"
        />

        {/* Quick Back & Workbench Launch Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/robotics"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-outline-variant/50 text-xs font-display font-semibold text-on-surface hover:border-primary hover:text-primary transition shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            로보틱스 워크스페이스(/robotics)로 돌아가기
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openWorkbenchAt('#group=field_verified')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              BRILS 워크벤치 · 현장 실증 6종 바로 열기
            </button>
          </div>
        </div>

        {/* HERO: 23s Director Highlight Reel + 3-Layer Modular Architecture Insight */}
        <section className="rounded-3xl bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/40 p-6 sm:p-7 shadow-glass-dark">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Portrait Cinema Highlight Reel */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="w-full max-w-[280px] rounded-2xl overflow-hidden bg-[#0b0f18] border border-white/15 shadow-2xl aspect-[9/16]">
                <video
                  src={BRILS_VISIT_META.reelSrc}
                  poster={BRILS_VISIT_META.reelPoster}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="w-full h-full object-contain block"
                />
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-[11px] font-mono text-sky-200">
                <Film className="w-3.5 h-3.5 text-[#60a5fa]" />
                <span>23초 감독판 하이라이트 릴 (6대 시연 몽타주 · 음소거)</span>
              </div>
            </div>

            {/* Right: Field Study Summary & 3-Layer Architecture Card */}
            <div className="lg:col-span-8 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-bold">
                    FIELD VERIFIED · {BRILS_VISIT_META.date}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-sky-200">
                    {BRILS_VISIT_META.location}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200">
                    워크벤치 6종 린터 PASS (0 오류)
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  현장에서 본 6대 협동로봇 실증 공정을
                  <br className="hidden sm:inline" /> 실행 가능한 BRILS Lua 코드와 셋업 지시서로 1:1 검증
                </h2>
              </div>

              <div className="space-y-2.5">
                {BRILS_VISIT_META.keyTakeaways.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-2xl bg-white/5 border border-white/10 text-xs sm:text-[13px] text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              {/* BRILS 3-Layer Modular Platform Slide Reference */}
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex flex-col sm:flex-row items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      src: BRILS_VISIT_META.architecturePhoto,
                      title: '브릴스 로봇 모듈화 플랫폼 3-Layer 아키텍처 발표 자료',
                      subtitle:
                        'BRILS 송도 본사 발표 자료 — 하드웨어 레이어(자체/파트너 호환) → Plug & Play 어댑터 → 온디바이스·피지컬 AI 모듈 → 산업 적용 레이어',
                    })
                  }
                  className="group relative w-full sm:w-40 h-28 rounded-xl overflow-hidden border border-white/20 shrink-0 cursor-zoom-in bg-[#0f172a]"
                >
                  <img
                    src={BRILS_VISIT_META.architecturePhoto}
                    alt="브릴스 로봇 모듈화 플랫폼 아키텍처"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-[#141923]/0 group-hover:bg-[#141923]/40 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                </button>
                <div className="space-y-1.5 text-xs min-w-0">
                  <div className="font-mono text-[10.5px] font-bold text-sky-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    BRILS 3-LAYER MODULAR PLATFORM INSIGHT
                  </div>
                  <div className="font-bold text-white text-sm">
                    하드웨어 호환(Plug &amp; Play) + 온디바이스/피지컬 AI 모듈화
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    자체 협동로봇·AMR뿐 아니라 두산·UR·FANUC·ABB·YASKAWA 등 이기종 하드웨어를 표준 어댑터로 묶고, 팔레타이징·디스펜싱·용접·검사 모듈을 레고처럼 조합하는 플랫폼 전략을 확인했습니다. *(사진 클릭 시 원본 확대)*
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: 6 Field-Verified Processes Mapped 1:1 to BRILS Workbench (#17 ~ #22) */}
        <section id="field-processes" className="scroll-mt-24 space-y-5">
          <div className="rounded-3xl bg-[#dce9ff] border border-[#2563EB]/25 p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-[11px] font-bold text-[#004ac6] uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                01. FIELD-VERIFIED PROCESSES × BRILS LUA WORKBENCH
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                현장 실증 6대 공정 — 영상 · Lua 매핑 · 3단계 셋업 지시서
              </h2>
              <p className="text-xs sm:text-sm text-slate-700">
                각 공정 카드의 <strong>[워크벤치에서 바로 열기]</strong>를 누르면 해당 레시피(#17~#22)의 실행 코드·실시간 린터·I/O 핀 맵이 즉시 열립니다.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PROCESS_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition cursor-pointer ${
                    filter === cat
                      ? 'bg-[#141923] text-white shadow-sm'
                      : 'bg-white/85 text-slate-700 border border-slate-300/80 hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredProcesses.map((proc) => (
              <article
                key={proc.id}
                className="rounded-3xl bg-white/95 border border-outline-variant/45 p-5 shadow-glass grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch"
              >
                {/* Left Portrait Media Stage (Exact 9:16 — Zero Top/Bottom Crop) */}
                <div className="sm:col-span-5 flex flex-col items-center justify-between gap-2">
                  {proc.mediaType === 'video' ? (
                    <div className="rounded-2xl overflow-hidden bg-[#141923] border border-slate-800 aspect-[9/16] w-full max-w-[238px] mx-auto">
                      <video
                        src={proc.mediaSrc}
                        poster={proc.posterSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-full object-contain block"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          src: proc.mediaSrc,
                          title: proc.title,
                          subtitle: `${proc.code} · ${proc.subtitle}`,
                        })
                      }
                      className="group relative rounded-2xl overflow-hidden bg-[#141923] border border-slate-800 aspect-[9/16] w-full max-w-[238px] mx-auto cursor-zoom-in"
                    >
                      <img
                        src={proc.mediaSrc}
                        alt={proc.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-[#141923]/0 group-hover:bg-[#141923]/35 transition-colors flex items-center justify-center">
                        <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </button>
                  )}
                  <div className="text-center font-mono text-[10.5px] font-semibold text-on-surface-variant">
                    {proc.speedTag}
                  </div>
                </div>

                {/* Right Engineering Breakdown */}
                <div className="sm:col-span-7 flex flex-col justify-between gap-3.5 min-w-0">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#141923] text-white font-mono text-[10.5px] font-bold">
                        {proc.code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#004ac6] text-[10.5px] font-bold">
                        {proc.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-on-surface leading-snug">
                        {proc.title}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1">{proc.subtitle}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 text-xs text-on-surface leading-relaxed">
                      <span className="font-mono font-bold text-primary block mb-0.5">현장 관찰 포인트</span>
                      {proc.observation}
                    </div>

                    <div className="p-3 rounded-2xl bg-[#e9ddff]/60 border border-purple-200/80 text-xs text-slate-900 leading-relaxed">
                      <span className="font-mono font-bold text-purple-800 block mb-0.5">Lua 워크벤치 매핑</span>
                      {proc.luaMapping}
                    </div>

                    <div className="rounded-2xl border border-outline-variant/40 bg-white p-3 space-y-1 text-[11.5px]">
                      <div className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                        3단계 셋업 지시서 요약
                      </div>
                      <div>
                        <b className="text-on-surface">전역 변수:</b>{' '}
                        <span className="font-mono text-primary">{proc.setupSummary.globals}</span>
                      </div>
                      <div>
                        <b className="text-on-surface">I/O 핀 맵:</b>{' '}
                        <span className="text-on-surface-variant">{proc.setupSummary.ioPins}</span>
                      </div>
                      <div>
                        <b className="text-on-surface">티칭 좌표:</b>{' '}
                        <span className="font-mono text-on-surface-variant">{proc.setupSummary.poses}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {proc.apiTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-surface-container-low border border-outline-variant/40 font-mono text-[10.5px] font-semibold text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => openWorkbenchAt(`#recipe=${proc.recipeId}`)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-display font-bold transition shadow-sm cursor-pointer"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      워크벤치에서 레시피 #{proc.recipeNum} 코드 · 셋업 지시서 열기
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 2: Next-Gen Physical AI & Showroom Insights */}
        <section id="physical-ai" className="scroll-mt-24 space-y-5 pb-6">
          <div className="rounded-3xl bg-[#e9ddff] border border-purple-300/50 p-5 sm:p-6">
            <span className="font-mono text-[11px] font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              02. FIELD INSIGHTS · NEXT-GEN PHYSICAL AI
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              현장 견학 인사이트 — 군집 협동로봇 · 4족 보행 · 휠 기반 휴머노이드
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">
              단일 고정식 워크셀을 넘어 다축 동기 제어, 비정형 지형 극복, 양팔 Embodied AI로 확장되는 산업 자동화의 현장 방향성 기록입니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {BRILS_PHYSICAL_AI_GALLERY.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl bg-white/95 border border-outline-variant/45 overflow-hidden shadow-glass flex flex-col justify-between"
              >
                <div className="p-3 pb-0 flex justify-center">
                  {item.mediaType === 'video' ? (
                    <div className="rounded-2xl overflow-hidden bg-[#141923] border border-slate-800 aspect-[9/16] w-full max-w-[238px] mx-auto">
                      <video
                        src={item.mediaSrc}
                        poster={item.posterSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-full object-contain block"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          src: item.mediaSrc,
                          title: item.title,
                          subtitle: item.insight,
                        })
                      }
                      className="group relative rounded-2xl overflow-hidden bg-[#141923] border border-slate-800 aspect-[9/16] w-full max-w-[238px] mx-auto cursor-zoom-in block"
                    >
                      <img
                        src={item.mediaSrc}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-[#141923]/0 group-hover:bg-[#141923]/35 transition-colors flex items-center justify-center">
                        <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#141923] text-sky-300 font-mono text-[10px] font-bold">
                      {item.badge}
                    </span>
                    <h3 className="font-display text-sm sm:text-[15px] font-bold text-on-surface leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{item.insight}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-surface-container-low border border-outline-variant/40 font-mono text-[10px] font-semibold text-on-surface-variant"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen BRILS Workbench Modal (Deep-linked to selected Field Recipe #17~#22) */}
      <FullscreenLabModal
        open={Boolean(activeLab)}
        lab={activeLab}
        labs={PORTABLE_LABS}
        iframeHash={labHash}
        onSwitchLab={(nextLab, nextHash = '') => {
          setActiveLab(nextLab);
          setLabHash(nextHash);
        }}
        onClose={() => {
          setActiveLab(null);
          setLabHash('');
        }}
      />

      {/* Photo Lightbox Modal */}
      <MediaLightboxModal item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
