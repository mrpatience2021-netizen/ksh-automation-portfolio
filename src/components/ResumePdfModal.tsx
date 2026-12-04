'use client';

import React, { useEffect } from 'react';
import { Copy, ExternalLink, Globe, Mail, MapPin, Phone, Printer, X } from 'lucide-react';
import { SITE_META } from '@data/site';
import { PROFILE_IDENTITY } from '@/data/profileIdentity';
import { CAREER_TIMELINE, CORE_SKILL_CARDS, HR_PROFILE, SPEC_TILES } from '@/data/profileData';
import { useSiteUI } from './SiteUIProvider';

interface ResumePdfModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumePdfModal({ open, onClose }: ResumePdfModalProps) {
  const { copyText } = useSiteUI();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const coreTimeline = CAREER_TIMELINE.filter((c) => c.track === 'robotics' || c.track === 'global');
  const sideTimeline = CAREER_TIMELINE.filter((c) => c.track === 'side');

  return (
    <div
      className="print-modal-root fixed inset-0 z-[70] flex items-center justify-center bg-[#141923]/55 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="print-only-sheet relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Action Bar (인쇄 시 숨김) */}
        <div className="no-print sticky top-0 z-10 px-5 sm:px-7 py-4 bg-[#F3F5F8]/95 backdrop-blur-xl border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-display text-[11px] uppercase tracking-[0.06em] text-[#2563EB] font-bold">
              A4 PRINT-READY SUMMARY · SINGLE SOURCE OF TRUTH
            </span>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              이력서 · 기술 리포트 인쇄 / PDF 저장 뷰 (1~2장 제출용)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141923] hover:bg-[#2563EB] text-white text-xs font-display font-semibold shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PDF 저장 / 인쇄</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#141923] text-slate-700 hover:text-white border border-slate-200 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body (단일 정상 문서 흐름) */}
        <div className="p-6 sm:p-8 print:p-0 space-y-5 print:space-y-4 text-slate-900">
          {/* 1. Document Header */}
          <header className="print-avoid-break pb-4 border-b-2 border-[#2563EB]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#eef4ff] text-[#2563EB] font-display text-[10px] font-bold uppercase tracking-wider mb-1.5">
                {SITE_META.portfolioBadge}
              </div>
              <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight">
                {HR_PROFILE.nameKr}{' '}
                <span className="text-base sm:text-lg font-semibold text-[#2563EB]">
                  | {HR_PROFILE.nameEn}
                </span>
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-700 mt-1.5 leading-relaxed font-medium">
                {HR_PROFILE.positioning}
              </p>
            </div>

            <div className="space-y-1 text-[11.5px] text-slate-700 shrink-0">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>{HR_PROFILE.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="font-mono font-semibold text-slate-900">{HR_PROFILE.phone}</span>
                <button
                  type="button"
                  onClick={() => copyText(HR_PROFILE.phone, '연락처')}
                  className="no-print text-[#2563EB] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="font-mono font-semibold text-slate-900">{HR_PROFILE.email}</span>
                <button
                  type="button"
                  onClick={() => copyText(HR_PROFILE.email, '이메일')}
                  className="no-print text-[#2563EB] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <a
                  href={PROFILE_IDENTITY.livePortfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-[#2563EB] underline inline-flex items-center gap-1"
                >
                  <span>{PROFILE_IDENTITY.livePortfolioUrl.replace('https://', '')}</span>
                  <ExternalLink className="w-3 h-3 no-print" />
                </a>
              </div>
            </div>
          </header>

          {/* 2. Top 3 KPI Strip (기술 2 + 현장 1) */}
          <section className="print-avoid-break grid grid-cols-3 gap-2.5">
            {HR_PROFILE.metrics.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-[#f3f6fc] border border-[#dce6f7]"
              >
                <div className="font-display text-[15px] font-extrabold text-[#2563EB] leading-tight">
                  {m.value}
                </div>
                <div className="text-[11px] font-bold text-slate-900 mt-1 leading-snug">
                  {m.label}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{m.sublabel}</div>
              </div>
            ))}
          </section>

          {/* 3. 핵심 보유 역량 & 현장 활용 4카드 (2×2 그리드) */}
          <section className="space-y-2">
            <h3 className="font-display text-[11px] uppercase tracking-wider text-[#2563EB] font-bold">
              01 / CORE CAPABILITIES &amp; FIELD APPLICATION (4 PILLARS)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CORE_SKILL_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="print-avoid-break p-3.5 rounded-xl bg-[#f8faff] border border-slate-200/90 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white font-mono text-[9.5px] font-bold uppercase">
                      {card.tier}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900">{card.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {card.techTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[9.5px] font-semibold text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <ul className="space-y-1 text-[10.5px] text-slate-700 leading-snug">
                    {card.fieldApplications.map((line) => (
                      <li key={line} className="flex items-start gap-1.5">
                        <span className="text-[#2563EB] font-bold">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 4. 로봇·자동화 집중 교육 & 자체 구축 웹 툴 3종 상세 */}
          <section className="space-y-2">
            <h3 className="font-display text-[11px] uppercase tracking-wider text-[#2563EB] font-bold">
              02 / ROBOTICS TRAINING &amp; SELF-BUILT AUTOMATION TOOLS
            </h3>
            <div className="space-y-2.5">
              {coreTimeline
                .filter((c) => c.track === 'robotics')
                .map((c) => (
                  <div
                    key={c.id}
                    className="print-avoid-break p-3.5 rounded-xl border border-slate-200/90 bg-white space-y-1.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-slate-900">{c.title}</span>
                        <span className="text-[11px] text-slate-500 ml-1.5">· {c.org}</span>
                      </div>
                      <span className="font-mono text-[10.5px] font-bold text-[#2563EB]">
                        {c.period}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-700">{c.summary}</p>
                    <ul className="space-y-1 text-[10.5px] text-slate-600 leading-snug">
                      {c.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-1.5">
                          <span className="text-[#2563EB] font-bold">·</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </section>

          {/* 5. 글로벌 현장 PM 경력 & AI·웹 사이드 프로젝트 요약 */}
          <section className="print-avoid-break space-y-2">
            <h3 className="font-display text-[11px] uppercase tracking-wider text-[#2563EB] font-bold">
              03 / GLOBAL FIELD EXPERIENCE &amp; AI SIDE PROJECTS (2009 – 2026)
            </h3>
            <div className="divide-y divide-slate-200/75 border border-slate-200/90 rounded-xl overflow-hidden bg-white">
              {[...coreTimeline.filter((c) => c.track === 'global'), ...sideTimeline].map((c) => (
                <div
                  key={c.id}
                  className="px-3.5 py-2 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 text-[11px]"
                >
                  <span className="font-mono font-bold text-[#2563EB] sm:w-32 shrink-0">
                    {c.period}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-slate-900">{c.title}</span>{' '}
                    <span className="text-slate-500 text-[10.5px]">· {c.org}</span>
                    <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">{c.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Verified Specifications Compact Grid */}
          <section className="print-avoid-break space-y-2">
            <h3 className="font-display text-[11px] uppercase tracking-wider text-[#2563EB] font-bold">
              04 / VERIFIED CREDENTIALS · LANGUAGES · EDUCATION
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SPEC_TILES.map((spec) => (
                <div
                  key={spec.id}
                  className="p-2.5 rounded-lg border border-slate-200/90 bg-[#f8faff] space-y-1"
                >
                  <div className="text-[11px] font-bold text-slate-900">{spec.title}</div>
                  <div className="text-[10px] text-slate-600 leading-snug">
                    {spec.tags.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
