'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, RotateCw, X } from 'lucide-react';
import type { PortableLabConfig } from '@/data/portableLabs';

interface FullscreenLabModalProps {
  open: boolean;
  onClose: () => void;
  lab: PortableLabConfig | null;
}

/**
 * 공용 전체화면 실습 랩 모달 (Fullscreen Sandbox Launcher)
 * - 독립형 3D/HMI 웹앱을 포트폴리오 CSS/Tailwind와 충돌 0%로 전체화면 팝업 실행합니다.
 * - 모달을 닫으면 iframe이 즉시 언마운트되어 WebGL/GPU 메모리가 깔끔하게 해제됩니다.
 */
export default function FullscreenLabModal({ open, onClose, lab }: FullscreenLabModalProps) {
  const [iframeKey, setIframeKey] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoaded(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, lab?.url, onClose]);

  if (!open || !lab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fullscreen-lab-modal-title"
      className="fixed inset-0 z-[85] bg-[#0b1220]/75 backdrop-blur-sm p-1.5 sm:p-3 flex flex-col"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full rounded-2xl overflow-hidden bg-[#080b12] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.65)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Slim Top Control Bar */}
        <header className="h-12 px-3.5 sm:px-5 bg-gradient-to-r from-[#141923] via-[#1c2638] to-[#213145] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB]/25 border border-sky-400/35 font-mono text-[10px] font-bold text-sky-300 shrink-0">
              <Maximize2 className="w-3 h-3" />
              {lab.badge}
            </span>
            <h2
              id="fullscreen-lab-modal-title"
              className="font-display text-xs sm:text-sm font-bold text-white truncate"
            >
              {lab.title}
            </h2>
            <span className="hidden xl:inline font-mono text-[11px] text-slate-400 truncate">
              — {lab.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setLoaded(false);
                setIframeKey((k) => k + 1);
              }}
              title="시뮬레이터 새로고침"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-100 text-[11px] font-semibold transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">초기화</span>
            </button>

            <a
              href={lab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2563EB] hover:bg-blue-600 text-white text-[11px] font-semibold shadow-sm transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">새 탭 전체화면</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="전체화면 랩 닫기"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 hover:bg-rose-600 text-white text-[11px] font-bold transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">닫기 (ESC)</span>
            </button>
          </div>
        </header>

        {/* Sandboxed Standalone Lab Viewport */}
        <div className="flex-1 relative bg-[#080b12]">
          {!loaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#080b12] text-slate-300">
              <div className="w-9 h-9 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin" />
              <div className="font-mono text-xs text-sky-300 font-semibold">
                3D WebGL 워크벤치를 불러오는 중입니다...
              </div>
            </div>
          )}
          <iframe
            key={`${lab.id}-${iframeKey}`}
            src={lab.url}
            title={lab.title}
            onLoad={() => setLoaded(true)}
            allow="clipboard-read; clipboard-write; fullscreen"
            className="w-full h-full border-0 block"
          />
        </div>
      </div>
    </div>
  );
}
