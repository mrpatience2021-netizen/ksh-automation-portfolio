'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Cpu, Eye, Layers, X } from 'lucide-react';
import {
  BRILS_FINAL_HANDSHAKE_TABLE,
  BRILS_FINAL_LUA_SOURCE,
  BRILS_FINAL_POU_SPECS,
} from '@/data/brilsFinalData';

interface ControlSourceModalProps {
  open: boolean;
  onClose: () => void;
}

type SourceTab = 'lua' | 'plc';

/**
 * 열람 전용(View-Only) 최종 제어 소스 모달
 * - 다운로드/인쇄/저장 버튼 없이 BRILS v5.0 Lua 스크립트와 .gx3 3-POU 95 Rung 사양만 깔끔하게 열람합니다.
 */
export default function ControlSourceModal({ open, onClose }: ControlSourceModalProps) {
  const [tab, setTab] = useState<SourceTab>('lua');

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const luaLines = BRILS_FINAL_LUA_SOURCE.trimEnd().split('\n');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="control-source-modal-title"
      className="fixed inset-0 z-[85] bg-[#0b1220]/75 backdrop-blur-sm p-2 sm:p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden bg-[#0b1120] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.65)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Unified Dark Control Header (matches FullscreenLabModal) */}
        <header className="min-h-12 px-4 sm:px-5 py-2 bg-gradient-to-r from-[#141923] via-[#1c2638] to-[#213145] border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB]/25 border border-sky-400/35 font-mono text-[10px] font-bold text-sky-300 shrink-0">
              <Eye className="w-3 h-3" />
              VIEW-ONLY · SOURCE ARCHIVE
            </span>
            <h2
              id="control-source-modal-title"
              className="font-display text-xs sm:text-sm font-bold text-white truncate"
            >
              최종 제어 소스 아카이브 — BRILS v5.0 Lua &amp; MELSEC R04ENCPU 3-POU
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="제어 소스 탭 전환"
            className="flex items-center gap-1 p-1 rounded-full bg-black/35 border border-white/15"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'lua'}
              onClick={() => setTab('lua')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-display font-bold transition cursor-pointer ${
                tab === 'lua'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              BRILS v5.0 Lua
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'plc'}
              onClick={() => setTab('plc')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-display font-bold transition cursor-pointer ${
                tab === 'plc'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              PLC 3-POU · 핸드셰이크
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="제어 소스 모달 닫기"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 hover:bg-rose-600 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">닫기 (ESC)</span>
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'lua' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
                <div className="space-y-0.5">
                  <div className="font-mono text-xs font-bold text-sky-300">
                    06_BRILS_로봇_2x2단층_v5_0.lua
                  </div>
                  <p className="text-xs text-slate-300">
                    PLC 192.168.3.37:5010 · OnRobot RG2 열림 60mm(간섭방지) · Tool 좌표계(Y- 62mm / Z+ 70mm / X+ 100mm) · 만재 &quot;5&quot;(H35)
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 font-mono text-[10.5px] font-bold text-emerald-300">
                  실기 100% 검증 완료 · 열람 전용
                </span>
              </div>

              <div className="rounded-xl bg-[#070b14] border border-white/10 overflow-x-auto">
                <pre className="p-4 text-[12px] leading-relaxed font-mono text-slate-200">
                  {luaLines.map((line, i) => {
                    const isComment = line.trim().startsWith('--');
                    const isLabel = line.trim().startsWith('::');
                    return (
                      <div key={i} className="flex gap-4 hover:bg-white/5 px-1 rounded">
                        <span className="w-8 text-right text-slate-500 select-none shrink-0">
                          {i + 1}
                        </span>
                        <span
                          className={
                            isComment
                              ? 'text-emerald-300/85'
                              : isLabel
                              ? 'text-amber-300 font-bold'
                              : 'text-slate-100'
                          }
                        >
                          {line || ' '}
                        </span>
                      </div>
                    );
                  })}
                </pre>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 3-POU Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-white">
                  <Layers className="w-4 h-4 text-sky-400" />
                  <h3 className="font-display text-sm sm:text-base font-bold">
                    MELSEC R04ENCPU 최종 프로젝트 구성 — 로봇-PLC_1팀 최종.gx3 (총 95 Rung · 코멘트 158건)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {BRILS_FINAL_POU_SPECS.map((pou) => (
                    <div
                      key={pou.name}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-white">{pou.name}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/25 border border-sky-400/35 font-mono text-[10.5px] font-bold text-sky-300">
                          {pou.rungs}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-emerald-300">{pou.role}</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{pou.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Handshake Spec Table */}
              <div className="space-y-3">
                <h3 className="font-display text-sm sm:text-base font-bold text-white">
                  TCP 5010 양방향 6-코드 핸드셰이크 규격 (v5.0 실측 기준)
                </h3>
                <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/5 text-slate-300 font-mono">
                          <th className="px-4 py-3 font-semibold">방향</th>
                          <th className="px-4 py-3 font-semibold">ASCII 코드</th>
                          <th className="px-4 py-3 font-semibold">PLC 디바이스</th>
                          <th className="px-4 py-3 font-semibold">실기 동작 의미</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-slate-200">
                        {BRILS_FINAL_HANDSHAKE_TABLE.map((row) => (
                          <tr key={`${row.dir}-${row.code}`} className="hover:bg-white/5">
                            <td className="px-4 py-3 font-semibold text-sky-300 whitespace-nowrap">
                              {row.dir}
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-emerald-300 whitespace-nowrap">
                              {row.code}
                            </td>
                            <td className="px-4 py-3 font-mono text-amber-200 whitespace-nowrap">
                              {row.plcTag}
                            </td>
                            <td className="px-4 py-3 text-slate-200">{row.meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
