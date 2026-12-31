'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Info,
  Keyboard,
  Maximize2,
  Play,
  Plug,
  RotateCcw,
  Sliders,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import SubpageBreadcrumb from '@/components/SubpageBreadcrumb';
import { CIRCUIT_GROUPS, CIRCUITS, createFreshSim } from '@/components/plc/circuits';
import { SimState } from '@/components/plc/ladderPrimitives';
import PlcPdfViewerModal from '@/components/plc/PlcPdfViewerModal';
import FullscreenLabModal from '@/components/workspace/FullscreenLabModal';
import { ELECTRICAL_ACADEMY_LAB } from '@/data/portableLabs';
import {
  PlcPrinciplesTab,
  PlcTopCommandsTab,
  PlcWiringCommissioningTab,
} from '@/components/plc/PlcReferenceTabs';
import {
  PlcAiPromptTab,
  PlcIssueLogTab,
  PlcTroubleshootingDbTab,
} from '@/components/plc/PlcFieldLogTabs';
import { BINARY_TABLE_DATA } from '@/data/plcData';

type PillarId = 'lab' | 'reference' | 'fieldlog';
type LabSubTab = 'simulator' | 'binary';
type RefSubTab = 'principles' | 'commands' | 'wiring';
type FieldSubTab = 'db' | 'prompt' | 'issuelog';

const BTN_COLORS: Record<string, string> = {
  blue: 'bg-blue-600 hover:bg-blue-700 border-blue-700 text-white shadow-[0_4px_0_#1e40af]',
  emerald: 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-[0_4px_0_#065f46]',
  rose: 'bg-rose-600 hover:bg-rose-700 border-rose-700 text-white shadow-[0_4px_0_#9f1239]',
  amber: 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white shadow-[0_4px_0_#b45309]',
  purple: 'bg-purple-600 hover:bg-purple-700 border-purple-700 text-white shadow-[0_4px_0_#6b21a8]',
};

const LAMP_ON_COLORS: Record<string, string> = {
  blue: 'bg-blue-500 border-blue-200 text-white shadow-[0_0_14px_rgba(37,99,235,0.6)]',
  emerald: 'bg-emerald-500 border-emerald-200 text-white shadow-[0_0_14px_rgba(16,185,129,0.6)]',
  amber: 'bg-amber-400 border-amber-200 text-slate-900 shadow-[0_0_14px_rgba(245,158,11,0.6)]',
  purple: 'bg-purple-500 border-purple-200 text-white shadow-[0_0_14px_rgba(168,85,247,0.6)]',
  rose: 'bg-rose-500 border-rose-200 text-white shadow-[0_0_14px_rgba(244,63,94,0.6)]',
};

const BINARY_TAG_TONES: Record<string, string> = {
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
};

function getInitialHeldForCircuit(idx: number): Record<string, boolean> {
  const c = CIRCUITS[idx] || CIRCUITS[0];
  const map: Record<string, boolean> = {};
  c.inputs.forEach((inp) => {
    if (inp.defaultHeld) map[inp.dev] = true;
  });
  return map;
}

function cloneSimState(s: SimState): SimState {
  const T: SimState['T'] = {};
  Object.keys(s.T).forEach((k) => {
    T[k] = { ...s.T[k] };
  });
  const C: SimState['C'] = {};
  Object.keys(s.C).forEach((k) => {
    C[k] = { ...s.C[k] };
  });
  return {
    X: { ...s.X },
    prevX: { ...s.prevX },
    Y: { ...s.Y },
    M: { ...s.M },
    T,
    C,
    D: { ...s.D },
    edges: { ...s.edges },
    SM400: s.SM400,
    SM402: s.SM402,
    SM411: s.SM411,
    prevSM411: s.prevSM411,
    SM412: s.SM412,
    prevSM412: s.prevSM412,
    clockTick: s.clockTick,
    fl: { ...s.fl },
  };
}

export default function PlcLabPage() {
  // ---- 3-Pillar Primary Switcher & Active Sub-tabs ----
  const [activePillar, setActivePillar] = useState<PillarId>('lab');
  const [labTab, setLabTab] = useState<LabSubTab>('simulator');
  const [refTab, setRefTab] = useState<RefSubTab>('principles');
  const [fieldTab, setFieldTab] = useState<FieldSubTab>('db');
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [electricalModalOpen, setElectricalModalOpen] = useState(false);

  const handleCloseElectricalModal = useCallback(() => {
    setElectricalModalOpen(false);
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace(/^#/, '').toLowerCase();
      if (h === 'electrical-academy') {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, []);

  // Hash deep-link routing (e.g. /plc#simulator, /plc#electrical-academy, /plc#binary, /plc#wiring, /plc#troubleshooting)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const applyHash = () => {
      const h = window.location.hash.replace(/^#/, '').toLowerCase();
      if (!h) return;
      if (h === 'electrical-academy') {
        setActivePillar('lab');
        setLabTab('simulator');
        setElectricalModalOpen(true);
        window.setTimeout(() => {
          document.getElementById('electrical-academy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      } else if (h === 'simulator') {
        setActivePillar('lab');
        setLabTab('simulator');
      } else if (h === 'binary' || h === 'k1y20') {
        setActivePillar('lab');
        setLabTab('binary');
      } else if (h === 'principles') {
        setActivePillar('reference');
        setRefTab('principles');
      } else if (h === 'commands') {
        setActivePillar('reference');
        setRefTab('commands');
      } else if (h === 'wiring' || h === 'checklist') {
        setActivePillar('reference');
        setRefTab('wiring');
      } else if (h === 'troubleshooting' || h === 'db') {
        setActivePillar('fieldlog');
        setFieldTab('db');
      } else if (h === 'prompt') {
        setActivePillar('fieldlog');
        setFieldTab('prompt');
      } else if (h === 'issuelog') {
        setActivePillar('fieldlog');
        setFieldTab('issuelog');
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // ---- Lab Sub-tab 1: 15-Circuit Field Simulator State ----
  // 기본 진입 회로: 05. D100 정수 스텝 머신 or 01. I/O 매핑 (0부터 시작)
  const [circuitIdx, setCircuitIdx] = useState(0);
  const [heldInputs, setHeldInputs] = useState<Record<string, boolean>>(() =>
    getInitialHeldForCircuit(0)
  );
  const [pressedInputs, setPressedInputs] = useState<Record<string, boolean>>({});

  const simRef = useRef<SimState>(createFreshSim(0));
  const heldRef = useRef<Record<string, boolean>>(getInitialHeldForCircuit(0));
  const pressedRef = useRef<Record<string, boolean>>({});
  const circuitIdxRef = useRef(0);
  const [simSnap, setSimSnap] = useState<SimState>(() => createFreshSim(0));

  const switchCircuit = (newIdx: number) => {
    const normalized = (newIdx + CIRCUITS.length) % CIRCUITS.length;
    circuitIdxRef.current = normalized;
    setCircuitIdx(normalized);
    const initHeld = getInitialHeldForCircuit(normalized);
    heldRef.current = initHeld;
    pressedRef.current = {};
    setHeldInputs(initHeld);
    setPressedInputs({});
    const fresh = createFreshSim(normalized);
    simRef.current = fresh;
    setSimSnap(cloneSimState(fresh));
  };

  const resetCurrentCircuit = () => switchCircuit(circuitIdxRef.current);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const s = simRef.current;
      const c = CIRCUITS[circuitIdxRef.current];

      // 50ms 스캔 틱: SM411(0.1초 클럭 = 매 틱 토글), SM412(1.0초 클럭 = 10틱마다 토글)
      s.prevSM411 = s.SM411;
      s.SM411 = !s.SM411;

      s.prevSM412 = s.SM412;
      s.clockTick = (s.clockTick + 1) % 10;
      if (s.clockTick === 0) s.SM412 = !s.SM412;

      // 입력 이미지 리프레시
      c.inputs.forEach((inp) => {
        s.X[inp.dev] = Boolean(pressedRef.current[inp.dev] || heldRef.current[inp.dev]);
      });

      // Step 0 ~ END 순차 연산
      c.scan(s);

      // 스캔 후처리
      s.SM402 = false;
      Object.keys(s.fl).forEach((k) => {
        if (s.fl[k] > 0) s.fl[k] -= 1;
      });
      c.inputs.forEach((inp) => {
        s.prevX[inp.dev] = Boolean(s.X[inp.dev]);
      });

      setSimSnap(cloneSimState(s));
    }, 50);

    return () => window.clearInterval(timer);
  }, []);

  const setPress = (dev: string, isDown: boolean) => {
    pressedRef.current = { ...pressedRef.current, [dev]: isDown };
    setPressedInputs((prev) => ({ ...prev, [dev]: isDown }));
  };

  const toggleHold = (dev: string) => {
    const next = !heldRef.current[dev];
    heldRef.current = { ...heldRef.current, [dev]: next };
    setHeldInputs((prev) => ({ ...prev, [dev]: next }));
  };

  const updateSlider = (dev: string, val: string) => {
    const num = Number(val);
    simRef.current.D[dev] = num;
    setSimSnap((prev) => ({ ...prev, D: { ...prev.D, [dev]: num } }));
  };

  // ---- Lab Sub-tab 2: K1Y20 4-Bit Binary Calculator State ----
  const [binaryVal, setBinaryVal] = useState(5);
  const [binaryFilter, setBinaryFilter] = useState<'all' | 'single' | 'cumulative' | 'inverter'>('all');

  const filteredBinaryRows = useMemo(() => {
    return BINARY_TABLE_DATA.filter((row) => {
      if (binaryFilter === 'single') return row.isSingle;
      if (binaryFilter === 'cumulative') return row.isCumulative;
      if (binaryFilter === 'inverter') return row.isInverter;
      return true;
    });
  }, [binaryFilter]);

  const currentBinaryMeta = BINARY_TABLE_DATA[binaryVal] || BINARY_TABLE_DATA[0];

  const currentCircuit = CIRCUITS[circuitIdx];
  const motorInfo = currentCircuit.hasMotor && currentCircuit.getMotor ? currentCircuit.getMotor(simSnap) : null;
  const activeGroup = CIRCUIT_GROUPS.find((g) => g.ids.includes(circuitIdx)) || CIRCUIT_GROUPS[0];

  const watchY = currentCircuit.watchDevices?.Y || ['Y20', 'Y21', 'Y22'];
  const watchM = currentCircuit.watchDevices?.M || [];
  const watchT = currentCircuit.watchDevices?.T || [];
  const watchC = currentCircuit.watchDevices?.C || [];
  const watchD = currentCircuit.watchDevices?.D || [];

  return (
    <div className="relative min-h-screen bg-surface overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-[0.045] bg-[radial-gradient(#004ac6_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-6">
        <SubpageBreadcrumb
          sectionCode="02. PLC BRIDGE · MELSEC-Q FIELD WORKSPACE"
          sectionTitle="MELSEC Q03UDE PLC 실전 아키텍처 & 시운전 허브"
          subtitle="공식 매뉴얼(SH-080809)과 교육장 실물 설비(Q03UDE · GX Works2 · Ethernet Direct) 기준으로 구축한 22종 마스터 시뮬레이터(공통 기초 · 교수 교안 교정 · 중소 M릴레이 vs 대형 D스텝), Q vs A · 슬롯·극성 교본, 6단계 시운전 체크리스트 허브입니다."
          rightBadge="Q03UDE · GX Works2 · 22 Master Circuits · 6-Phase SOP"
        />

        {/* Final R04ENCPU 3-POU 95 Rung Graduation Project Banner */}
        <section
          aria-label="MELSEC R04ENCPU 최종 실기 프로젝트 바로가기"
          className="mb-4 rounded-2xl bg-gradient-to-r from-[#dce9ff]/85 via-[#edf4ff] to-[#e9ddff]/70 border border-[#2563EB]/30 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
              <span className="px-2.5 py-0.5 rounded-full bg-[#141923] text-white font-bold">
                2026.12.31 실물 완성 · 3-POU 95 Rung
              </span>
              <span className="text-[#004ac6] font-bold">
                MELSEC R04ENCPU (.3.37:5010) · RD77MS2 서보 · BRILS TCP 소켓
              </span>
            </div>
            <p className="text-xs sm:text-sm font-display font-bold text-[#141923] truncate">
              로봇-PLC_1팀 최종.gx3 역컴파일 시각 래더 매뉴얼 · 전체 구조도 · 22대 트러블슈팅 DB
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#004ac6] text-white text-xs font-display font-bold shadow-sm transition shrink-0"
          >
            <span>최종 프로젝트 보기</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </section>

        {/* ===================================================================
            PRIMARY NAVIGATION: 3-PILLAR SWITCHER (Lab · Reference · Field Log)
           =================================================================== */}
        <section
          aria-label="PLC 3-Pillar 대분류 선택"
          className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6"
        >
          {/* PILLAR 1: Lab (Deep Charcoal #141923 ~ #213145) */}
          <button
            type="button"
            onClick={() => setActivePillar('lab')}
            aria-pressed={activePillar === 'lab'}
            className={`group relative overflow-hidden text-left rounded-3xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border ${
              activePillar === 'lab'
                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/70 shadow-[0_20px_44px_-8px_rgba(37,99,235,0.38)] -translate-y-0.5'
                : 'border-white/10 opacity-85 hover:opacity-100 hover:-translate-y-0.5 shadow-glass-dark'
            }`}
          >
            <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-[#2563EB]/25 blur-2xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 font-mono text-[10.5px] font-bold text-sky-300">
                  <Zap className="w-3 h-3" />
                  PILLAR 01 · LAB
                </span>
                {activePillar === 'lab' ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-mono text-[10px] font-bold">
                    ● ACTIVE
                  </span>
                ) : (
                  <span className="font-mono text-[10.5px] text-slate-400">2 Tools</span>
                )}
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                Lab · 현장 실전 시뮬레이터
              </h2>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                공통 기초·교안 교정·중소 M릴레이 vs 대형 D스텝 22종 시뮬레이터 &amp; K1Y20 계산기
              </p>
            </div>
            <div className="relative z-10 mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 font-mono text-[10.5px] text-sky-200 font-semibold">
                22종 마스터 회로
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 font-mono text-[10.5px] text-emerald-200 font-semibold">
                좌 래더 · 우 제어반
              </span>
            </div>
          </button>

          {/* PILLAR 2: Reference (Cool Blue) */}
          <button
            type="button"
            onClick={() => setActivePillar('reference')}
            aria-pressed={activePillar === 'reference'}
            className={`group relative overflow-hidden text-left rounded-3xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between bg-gradient-to-br from-[#dce9ff] via-[#e7f0ff] to-[#f7faff] text-on-surface border ${
              activePillar === 'reference'
                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/60 shadow-[0_20px_44px_-10px_rgba(37,99,235,0.28)] -translate-y-0.5'
                : 'border-outline-variant/45 opacity-90 hover:opacity-100 hover:-translate-y-0.5 shadow-glass'
            }`}
          >
            <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-primary/15 blur-2xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-primary font-mono text-[10.5px] font-bold shadow-xs">
                  <BookOpen className="w-3 h-3" />
                  PILLAR 02 · REFERENCE
                </span>
                {activePillar === 'reference' ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-mono text-[10px] font-bold">
                    ● ACTIVE
                  </span>
                ) : (
                  <span className="font-mono text-[10.5px] text-on-surface-variant">3 Guides + SOP</span>
                )}
              </div>
              <h2 className="font-display text-xl font-bold text-on-surface">
                Reference · PLC 전반 &amp; 시운전 교본
              </h2>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                투입 전 노트(Q vs A·슬롯·GXW2), Q표준 명령어·함정 5선, 6단계 시운전 체크리스트
              </p>
            </div>
            <div className="relative z-10 mt-4 pt-3 border-t border-outline-variant/40 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-primary font-semibold">
                Q vs A · 슬롯
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-on-surface font-semibold">
                명령어 · 함정 5선
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-on-surface font-semibold">
                6단계 시운전
              </span>
            </div>
          </button>

          {/* PILLAR 3: Field Log (Soft Lavender) */}
          <button
            type="button"
            onClick={() => setActivePillar('fieldlog')}
            aria-pressed={activePillar === 'fieldlog'}
            className={`group relative overflow-hidden text-left rounded-3xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between bg-gradient-to-br from-[#e9ddff] via-[#e4e6ff] to-[#ffffff] text-on-surface border ${
              activePillar === 'fieldlog'
                ? 'border-tertiary ring-2 ring-tertiary/55 shadow-[0_20px_44px_-10px_rgba(99,46,205,0.26)] -translate-y-0.5'
                : 'border-outline-variant/45 opacity-90 hover:opacity-100 hover:-translate-y-0.5 shadow-glass'
            }`}
          >
            <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-tertiary/15 blur-2xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-tertiary font-mono text-[10.5px] font-bold shadow-xs">
                  <Wrench className="w-3 h-3" />
                  PILLAR 03 · FIELD LOG
                </span>
                {activePillar === 'fieldlog' ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-tertiary text-white font-mono text-[10px] font-bold">
                    ● ACTIVE
                  </span>
                ) : (
                  <span className="font-mono text-[10.5px] text-on-surface-variant">9 Cases · 4 Logs</span>
                )}
              </div>
              <h2 className="font-display text-xl font-bold text-on-surface">
                Field Log · 현장 CS &amp; 에러 진단
              </h2>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Q03UDE 에러코드(2501·2100·1600·4100) DB, AI 진단 프롬프트, 시운전 Issue Log
              </p>
            </div>
            <div className="relative z-10 mt-4 pt-3 border-t border-outline-variant/40 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-tertiary font-semibold">
                트러블슈팅 DB
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-on-surface font-semibold">
                AI 진단 프롬프트
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 font-mono text-[10.5px] text-on-surface font-semibold">
                Issue Log
              </span>
            </div>
          </button>
        </section>

        {/* ===================================================================
            ELECTRICAL ACADEMY V2 · 480V CONTROL PANEL & MAINTENANCE LAUNCHER
           =================================================================== */}
        {activePillar === 'lab' && (
          <section
            id="electrical-academy"
            aria-label="Electrical Academy v2 전기·제어판넬 통합 시뮬레이터 런처"
            className="scroll-mt-24 mb-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#141923] via-[#1c2638] to-[#213145] text-white border border-[#2563EB]/45 p-5 sm:p-6 shadow-glass-dark"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 w-60 h-60 rounded-full bg-[#2563EB]/25 blur-3xl" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-mono text-[10px] font-bold">
                    <Zap className="w-3 h-3" />
                    {ELECTRICAL_ACADEMY_LAB.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[10px] font-semibold text-sky-200">
                    {ELECTRICAL_ACADEMY_LAB.status}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                  {ELECTRICAL_ACADEMY_LAB.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {ELECTRICAL_ACADEMY_LAB.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {ELECTRICAL_ACADEMY_LAB.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10.5px] font-medium text-sky-100"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-stretch gap-2 shrink-0 lg:min-w-[220px]">
                <button
                  type="button"
                  onClick={() => setElectricalModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-display font-bold shadow-sm transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>전체화면 시뮬레이터 실행</span>
                  <Maximize2 className="w-3.5 h-3.5 opacity-85" />
                </button>
                <a
                  href={ELECTRICAL_ACADEMY_LAB.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-xs font-semibold transition"
                >
                  <span>새 탭으로 열기</span>
                  <ExternalLink className="w-3.5 h-3.5 text-sky-300" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECONDARY NAVIGATION: CONTEXTUAL SEGMENTED SUB-TAB BAR
           =================================================================== */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-white/85 backdrop-blur-xl border border-outline-variant/45 shadow-xs">
          {activePillar === 'lab' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'simulator', label: '22종 마스터 래더 시뮬레이터', icon: Zap },
                  { id: 'binary', label: 'K1Y20 바이너리 계산기', icon: Calculator },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = labTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLabTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-[13px] font-display font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#141923] text-white shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-sky-400' : 'text-primary'}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activePillar === 'reference' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'principles', label: 'PLC 전반 · 투입 전 노트', icon: BookOpen },
                  { id: 'commands', label: 'Q표준 명령어 · 함정 5선', icon: Terminal },
                  { id: 'wiring', label: '6단계 시운전 · 배선/극성', icon: Plug },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = refTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRefTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-[13px] font-display font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-primary'}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activePillar === 'fieldlog' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'db', label: 'Q03UDE 트러블슈팅 DB', icon: Wrench },
                  { id: 'prompt', label: 'AI 정밀 진단 프롬프트', icon: Sparkles },
                  { id: 'issuelog', label: '시운전 Issue Log', icon: FileText },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = fieldTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFieldTab(t.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-[13px] font-display font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-tertiary text-white shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-tertiary'}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {activePillar === 'reference' ? (
              <button
                type="button"
                onClick={() => setPdfModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141923] hover:bg-[#2563EB] text-white text-xs font-display font-semibold shadow-sm transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-sky-300" />
                <span>MELSEC PLC 시각 교본 PDF 보기</span>
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low font-mono text-[11px] font-semibold text-on-surface-variant">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {activePillar === 'lab'
                  ? `GX WORKS2 F3 LIVE · ${currentCircuit.code} (${currentCircuit.tierBadge})`
                  : 'Q03UDE FIELD CS WORKSPACE'}
              </span>
            )}
          </div>
        </div>

        {/* ===================================================================
            WORKSPACE BODY — RENDER ACTIVE PILLAR & SUB-TAB
           =================================================================== */}
        <div className="space-y-6">
          {/* ---------------- PILLAR 1: LAB — 15종 현장 래더 시뮬레이터 ----------------
              레이아웃: 상단 셀렉터 → 좌측(8col) 래더+모니터 / 우측(4col sticky) 현장제어반 → 하단(12col) 학습 매뉴얼 */}
          {activePillar === 'lab' && labTab === 'simulator' && (
            <div className="space-y-5">
              {/* Top: Category Quick Pills + Circuit Selector Control Bar */}
              <div className="rounded-2xl bg-white/95 border border-outline-variant/45 p-3.5 shadow-glass space-y-3">
                {/* Category Quick Switcher */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {CIRCUIT_GROUPS.map((grp) => {
                    const isActiveGrp = activeGroup.id === grp.id;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => switchCircuit(grp.ids[0])}
                        className={`px-3 py-1 rounded-full text-xs font-display font-semibold border transition cursor-pointer ${
                          isActiveGrp
                            ? 'bg-[#141923] text-white border-[#141923]'
                            : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
                        }`}
                      >
                        {grp.short} ({grp.ids.length})
                      </button>
                    );
                  })}
                  <span className="ml-auto hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed/70 text-primary font-mono text-[11px] font-bold">
                    {currentCircuit.tierBadge}
                  </span>
                </div>

                {/* Prev / Select / Next / Reset */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => switchCircuit(circuitIdx - 1)}
                      className="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-on-surface text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">이전</span>
                    </button>

                    <select
                      value={circuitIdx}
                      onChange={(e) => switchCircuit(Number(e.target.value))}
                      aria-label="PLC 래더 회로 선택"
                      className="flex-1 min-w-0 bg-white border border-outline-variant/60 focus:border-primary rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-on-surface outline-none cursor-pointer"
                    >
                      {CIRCUIT_GROUPS.map((grp) => (
                        <optgroup key={grp.label} label={grp.label}>
                          {grp.ids.map((id) => (
                            <option key={id} value={id}>
                              {CIRCUITS[id].title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => switchCircuit(circuitIdx + 1)}
                      className="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-on-surface text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span className="hidden sm:inline">다음</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={resetCurrentCircuit}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    회로 초기화 (SM402)
                  </button>
                </div>
              </div>

              {/* MAIN WORKSPACE ROW: LEFT = LADDER + LIVE MONITOR (8col) | RIGHT = FIELD CONTROL PANEL (4col sticky) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* LEFT: MELSEC-Q GX Works2 Native Ladder Canvas + Live Device Monitor */}
                <div className="xl:col-span-8 space-y-4">
                  <section className="rounded-3xl bg-white/95 border border-outline-variant/45 shadow-glass overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-outline-variant/35 bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#141923] text-sky-300 shrink-0">
                          {currentCircuit.code}
                        </span>
                        <h2 className="text-sm sm:text-base font-display font-bold text-on-surface truncate">
                          {currentCircuit.title}
                        </h2>
                      </div>
                      <span className="text-[11px] font-mono text-primary font-semibold shrink-0">
                        ● 파란색 = 통전 (F3 ON) · ( ) 코일 / [ ] 명령·비교
                      </span>
                    </div>

                    <div className="p-3 sm:p-4 bg-surface-container-low/35">
                      <div className="blueprint-canvas rounded-2xl border border-outline-variant/40 overflow-x-auto bg-white">
                        {currentCircuit.renderLadder(simSnap)}
                      </div>
                    </div>

                    {/* Live Device Monitor Strip right under Ladder */}
                    <div className="px-5 py-3 border-t border-outline-variant/35 bg-surface-container-low/65">
                      <div className="text-[10px] font-display font-bold text-on-surface-variant uppercase tracking-wider mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span>Live Device Monitor (Q03UDE · 50ms Scan)</span>
                        <span className="font-mono flex items-center gap-2">
                          <span className={simSnap.SM411 ? 'text-amber-700 font-bold' : ''}>
                            SM411(0.1s): {simSnap.SM411 ? '1' : '0'}
                          </span>
                          <span>|</span>
                          <span className={simSnap.SM412 ? 'text-primary font-bold' : ''}>
                            SM412(1s): {simSnap.SM412 ? 'ON' : 'OFF'}
                          </span>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                        {watchY.map((yk) => (
                          <span
                            key={yk}
                            className={`px-2 py-0.5 rounded-lg border ${
                              simSnap.Y[yk]
                                ? 'bg-primary-fixed border-primary/40 text-primary font-bold'
                                : 'bg-white border-outline-variant/40 text-on-surface-variant'
                            }`}
                          >
                            {yk}:{simSnap.Y[yk] ? '1' : '0'}
                          </span>
                        ))}
                        {watchM.map((mk) => (
                          <span
                            key={mk}
                            className={`px-2 py-0.5 rounded-lg border ${
                              simSnap.M[mk]
                                ? 'bg-tertiary-fixed border-tertiary/40 text-tertiary font-bold'
                                : 'bg-white border-outline-variant/40 text-on-surface-variant'
                            }`}
                          >
                            {mk}:{simSnap.M[mk] ? '1' : '0'}
                          </span>
                        ))}
                        {watchT.map((tk) => {
                          const t = simSnap.T[tk];
                          return (
                            <span
                              key={tk}
                              className={`px-2 py-0.5 rounded-lg border ${
                                t?.done
                                  ? 'bg-primary-fixed border-primary/40 text-primary font-bold'
                                  : t?.coil
                                  ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold'
                                  : 'bg-white border-outline-variant/40 text-on-surface-variant'
                              }`}
                            >
                              {tk}:{t ? `${Math.floor(t.acc)}/${t.preset}` : '0'}
                            </span>
                          );
                        })}
                        {watchC.map((ck) => {
                          const c = simSnap.C[ck];
                          return (
                            <span
                              key={ck}
                              className={`px-2 py-0.5 rounded-lg border ${
                                c?.done
                                  ? 'bg-primary-fixed border-primary/40 text-primary font-bold'
                                  : 'bg-white border-outline-variant/40 text-on-surface'
                              }`}
                            >
                              {ck}:{c ? `${c.acc}/${c.preset}` : '0'}
                            </span>
                          );
                        })}
                        {watchD.map((dk) => (
                          <span
                            key={dk}
                            className={`px-2 py-0.5 rounded-lg border ${
                              (simSnap.D[dk] || 0) !== 0
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                                : 'bg-white border-outline-variant/40 text-on-surface-variant'
                            }`}
                          >
                            {dk}={simSnap.D[dk] ?? 0}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>
                </div>

                {/* RIGHT: Field Control Panel (현장 제어반 — Sticky right beside the ladder!) */}
                <aside className="xl:col-span-4 xl:sticky xl:top-20 rounded-3xl bg-white/95 border border-outline-variant/45 shadow-glass overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#141923] text-white flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-display font-bold">
                      <Sliders className="w-4 h-4 text-sky-400" />
                      현장 제어반 (Control Panel)
                    </div>
                    <span className="font-mono text-[10px] text-sky-300">누름 ON · 고정 체크</span>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* 1. Custom Live Visual Widget (Cylinder/Conveyor, Tower Lamp, Step Sequencer, Robot, MES) */}
                    {currentCircuit.renderVisual && currentCircuit.renderVisual(simSnap)}

                    {/* 2. Motor Visualizer (when hasMotor) */}
                    {motorInfo && (
                      <div className="p-3 rounded-2xl bg-[#141923] text-white border border-white/10 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                          <svg
                            className={`w-8 h-8 ${
                              motorInfo.mode === 'cw'
                                ? 'text-sky-400'
                                : motorInfo.mode === 'ccw'
                                ? 'text-purple-400'
                                : 'text-slate-500'
                            }`}
                            style={
                              motorInfo.mode === 'cw'
                                ? { animation: `spinCW ${motorInfo.speed || '0.7s'} linear infinite` }
                                : motorInfo.mode === 'ccw'
                                ? { animation: `spinCCW ${motorInfo.speed || '0.7s'} linear infinite` }
                                : undefined
                            }
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <circle cx="12" cy="12" r="2.2" />
                            <path d="M12 2C14.4 2 15.8 4.4 13.8 7.8C13.2 8.9 12.6 9.8 12 9.8C11.4 9.8 10.8 8.9 10.2 7.8C8.2 4.4 9.6 2 12 2Z" />
                            <path d="M22 12C22 14.4 19.6 15.8 16.2 13.8C15.1 13.2 14.2 12.6 14.2 12C14.2 11.4 15.1 10.8 16.2 10.2C19.6 8.2 22 9.6 22 12Z" />
                            <path d="M12 22C9.6 22 8.2 19.6 10.2 16.2C10.8 15.1 11.4 14.2 12 14.2C12.6 14.2 13.2 15.1 13.8 16.2C15.8 19.6 14.4 22 12 22Z" />
                            <path d="M2 12C2 9.6 4.4 8.2 7.8 10.2C8.9 10.8 9.8 11.4 9.8 12C9.8 12.6 8.9 13.2 7.8 13.8C4.4 15.8 2 14.4 2 12Z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[10.5px] font-bold ${
                                motorInfo.mode === 'stop' ? 'bg-white/10 text-slate-300' : 'bg-[#2563EB] text-white'
                              }`}
                            >
                              {motorInfo.badge}
                            </span>
                            <span className="font-mono text-xs font-bold text-sky-300">{motorInfo.freq}</span>
                          </div>
                          <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">{motorInfo.desc}</p>
                        </div>
                      </div>
                    )}

                    {/* 3. Input Pushbuttons & Selector Hold Switches */}
                    <div className="p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-display font-bold text-on-surface-variant uppercase tracking-wider">
                          입력 조작반 (Input X)
                        </span>
                        <span className="text-[10px] text-on-surface-variant">센서·NC는 고정 토글</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-2.5">
                        {currentCircuit.inputs.map((inp) => {
                          const isActive = Boolean(pressedInputs[inp.dev] || heldInputs[inp.dev]);
                          return (
                            <div
                              key={inp.dev}
                              className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                                isActive
                                  ? 'bg-primary-fixed/40 border-primary/40'
                                  : 'bg-white border-outline-variant/40'
                              }`}
                            >
                              <button
                                type="button"
                                onMouseDown={() => setPress(inp.dev, true)}
                                onMouseUp={() => setPress(inp.dev, false)}
                                onMouseLeave={() => setPress(inp.dev, false)}
                                onTouchStart={(e) => {
                                  e.preventDefault();
                                  setPress(inp.dev, true);
                                }}
                                onTouchEnd={(e) => {
                                  e.preventDefault();
                                  setPress(inp.dev, false);
                                }}
                                className={`w-14 h-14 rounded-full border-2 font-mono font-bold text-xs flex items-center justify-center transition select-none cursor-pointer ${
                                  BTN_COLORS[inp.color] || BTN_COLORS.blue
                                } ${isActive ? 'translate-y-[2px] scale-95 brightness-110' : ''}`}
                              >
                                {inp.dev}
                              </button>
                              <span className="text-[11px] font-bold text-on-surface text-center leading-tight">
                                {inp.label}
                              </span>
                              <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-low border border-outline-variant/40 cursor-pointer hover:border-primary select-none">
                                <input
                                  type="checkbox"
                                  checked={Boolean(heldInputs[inp.dev])}
                                  onChange={() => toggleHold(inp.dev)}
                                  className="w-3 h-3 accent-primary cursor-pointer"
                                />
                                <span className="text-[10px] font-semibold text-on-surface-variant">
                                  {inp.isSelector ? 'ON 고정' : '고정'}
                                </span>
                              </label>
                            </div>
                          );
                        })}
                      </div>

                      {/* Sliders (if any) */}
                      {currentCircuit.sliders && currentCircuit.sliders.length > 0 && (
                        <div className="pt-2.5 border-t border-outline-variant/35 space-y-2">
                          {currentCircuit.sliders.map((sl) => (
                            <div key={sl.dev} className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                                <span className="text-primary">{sl.label}</span>
                                <span className="px-2 py-0.5 rounded bg-white border border-outline-variant/50 text-on-surface">
                                  {simSnap.D[sl.dev] ?? 0}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={sl.min}
                                max={sl.max}
                                value={simSnap.D[sl.dev] ?? 0}
                                onChange={(e) => updateSlider(sl.dev, e.target.value)}
                                className="w-full accent-primary cursor-pointer"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 4. Output Pilot Lamps */}
                    <div className="p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 space-y-2.5">
                      <div className="text-[11px] font-display font-bold text-on-surface-variant uppercase tracking-wider">
                        출력 파일럿 램프 (Output Y / M)
                      </div>
                      <div className="flex flex-wrap items-center justify-around gap-2.5">
                        {currentCircuit.outputs.map((outp) => {
                          const isOn = outp.dev.startsWith('M')
                            ? Boolean(simSnap.M[outp.dev])
                            : Boolean(simSnap.Y[outp.dev]);
                          return (
                            <div key={outp.dev} className="flex flex-col items-center gap-1 min-w-[60px]">
                              <div
                                className={`w-10 h-10 rounded-full border-4 flex items-center justify-center font-mono text-[10px] font-bold transition-all ${
                                  isOn
                                    ? LAMP_ON_COLORS[outp.color] || LAMP_ON_COLORS.emerald
                                    : 'bg-surface-container border-outline-variant/60 text-on-surface-variant'
                                }`}
                              >
                                {isOn ? 'ON' : 'OFF'}
                              </div>
                              <span className="font-mono text-[11px] font-bold text-on-surface">{outp.dev}</span>
                              <span className="text-[10px] text-on-surface-variant text-center leading-tight">
                                {outp.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </aside>
              </div>

              {/* BOTTOM: Full-Width Study Manual & Pitfall Guide (하단 학습·매뉴얼 구역) */}
              <section className="rounded-3xl bg-white/95 border border-outline-variant/45 shadow-glass overflow-hidden">
                <div className="px-5 py-3.5 bg-gradient-to-r from-[#dce9ff] via-[#ecf3ff] to-white border-b border-outline-variant/35 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" />
                    <h3 className="text-sm sm:text-base font-display font-bold text-on-surface">
                      실전 학습 매뉴얼 &amp; 테스트 가이드 — {currentCircuit.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-primary">
                    {currentCircuit.category}
                  </span>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs leading-relaxed">
                  {/* Card 1: Principle & Manual */}
                  <div className="p-4 rounded-2xl bg-surface-container-low/75 border border-outline-variant/35 space-y-1.5">
                    <div className="font-bold text-on-surface flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-primary" />
                      1. 동작 원리 &amp; 실무 매뉴얼
                    </div>
                    <p className="text-on-surface-variant">{currentCircuit.note.principle}</p>
                    <div className="pt-2 border-t border-outline-variant/30 text-[11px] text-emerald-900">
                      <b className="text-emerald-700">현장 적용처:</b> {currentCircuit.note.field}
                    </div>
                  </div>

                  {/* Card 2: Confusing Pitfalls & Interlock Watchouts */}
                  <div className="p-4 rounded-2xl bg-rose-50/75 border border-rose-200 space-y-1.5">
                    <div className="font-bold text-rose-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      2. 헷갈리는 함정 &amp; 인터록 주의
                    </div>
                    <p className="text-rose-950/90">{currentCircuit.note.pitfall}</p>
                  </div>

                  {/* Card 3: SW Analogy & GX Works2 Shortcuts */}
                  <div className="p-4 rounded-2xl bg-primary-fixed/35 border border-primary/20 space-y-2.5">
                    <div>
                      <div className="font-bold text-primary flex items-center gap-1.5 mb-1">
                        <Terminal className="w-3.5 h-3.5 text-primary" />
                        3. SW 개발자 관점 비유
                      </div>
                      <p className="text-on-surface">{currentCircuit.note.analogy}</p>
                    </div>
                    <div className="pt-2 border-t border-primary/15">
                      <div className="font-bold text-on-surface flex items-center gap-1.5 mb-1.5 text-[11px]">
                        <Keyboard className="w-3.5 h-3.5 text-on-surface-variant" />
                        GX Works2 필수 단축키
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {currentCircuit.note.shortcuts.map((sc) => (
                          <span
                            key={sc}
                            className="px-2 py-0.5 rounded-lg bg-white border border-outline-variant/45 font-mono text-[10.5px] font-semibold text-on-surface"
                          >
                            {sc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Step-by-Step Interactive Test Mission */}
                  <div className="p-4 rounded-2xl bg-amber-50/85 border border-amber-200 space-y-1.5">
                    <div className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      4. 단계별 직접 테스트 미션
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-amber-950/90">
                      {currentCircuit.note.test.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ---------------- PILLAR 1: LAB — K1Y20 바이너리 계산기 ---------------- */}
          {activePillar === 'lab' && labTab === 'binary' && (
            <div className="space-y-6">
              <section className="rounded-3xl bg-white/95 border border-outline-variant/45 shadow-glass overflow-hidden">
                <div className="px-6 py-4 bg-surface-container-low/70 border-b border-outline-variant/35 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-primary" />
                    <h2 className="text-sm sm:text-base font-display font-bold text-on-surface">
                      인터랙티브 4-Bit 바이너리 계산기 (K1Y20 = Y23 · Y22 · Y21 · Y20)
                    </h2>
                  </div>
                  <span className="text-xs text-on-surface-variant">
                    각 램프 카드를 클릭해 0/1을 토글하며 10진수 K값 및 FR-E700 7단 속도 조합을 확인하세요.
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {[
                      { dev: 'Y23', weight: 8, sub: '2³ (MSB)' },
                      { dev: 'Y22', weight: 4, sub: '2² (RH)' },
                      { dev: 'Y21', weight: 2, sub: '2¹ (RM)' },
                      { dev: 'Y20', weight: 1, sub: '2⁰ (RL/LSB)' },
                    ].map((b) => {
                      const isOn = Boolean(binaryVal & b.weight);
                      return (
                        <button
                          key={b.dev}
                          type="button"
                          onClick={() => setBinaryVal((prev) => prev ^ b.weight)}
                          className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition cursor-pointer select-none ${
                            isOn
                              ? 'bg-primary-fixed/55 border-primary shadow-sm'
                              : 'bg-surface-container-low/65 border-outline-variant/40 hover:border-primary/40'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full text-[11px] font-mono">
                            <span className="font-bold text-on-surface">{b.dev}</span>
                            <span className="text-on-surface-variant">{b.sub}</span>
                          </div>
                          <div
                            className={`w-14 h-14 rounded-full border-4 flex items-center justify-center font-mono text-xl font-bold transition-all ${
                              isOn
                                ? 'bg-primary border-primary-fixed text-white shadow-[0_0_18px_rgba(0,74,198,0.45)]'
                                : 'bg-white border-outline-variant/60 text-on-surface-variant'
                            }`}
                          >
                            {isOn ? '1' : '0'}
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-bold ${
                              isOn ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            가중치 +{b.weight}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/40 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-bold text-on-surface-variant">10진수 &amp; 2진수</div>
                        <div className="font-mono text-xl font-bold text-primary mt-0.5">
                          K{binaryVal}{' '}
                          <span className="text-on-surface-variant text-sm font-normal">
                            ({currentBinaryMeta.bin}₂)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBinaryVal(0)}
                        className="px-3 py-1 rounded-full bg-white hover:bg-surface-container border border-outline-variant/50 text-xs font-bold text-on-surface cursor-pointer"
                      >
                        K0
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/40">
                      <div className="text-[11px] font-bold text-on-surface-variant">가중치 합산 공식</div>
                      <div className="font-mono text-base font-bold text-on-surface mt-1">
                        {currentBinaryMeta.formula}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-primary-fixed/55 border border-primary/25">
                      <div className="text-[11px] font-bold text-primary">PLC 래더 명령어</div>
                      <div className="font-mono text-base font-bold text-on-primary-fixed mt-1">
                        [ MOV K{binaryVal} K1Y20 ]
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-tertiary-fixed/45 border border-tertiary/25">
                      <div className="text-[11px] font-bold text-tertiary">FR-E700 다단속도 (RH·RM·RL)</div>
                      <div className="font-mono text-base font-bold text-on-surface mt-1">
                        {(binaryVal & 7) === 0 ? '0단 (정지)' : `${binaryVal & 7}단 속도 조합`}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/30">
                    <span className="text-xs font-bold text-on-surface-variant mr-1">빠른 프리셋:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-primary">단일 점등</span>
                      {[1, 2, 4, 8].map((v) => (
                        <button
                          key={`s-${v}`}
                          type="button"
                          onClick={() => setBinaryVal(v)}
                          className={`px-2.5 py-1 rounded-full font-mono text-xs font-bold border cursor-pointer transition ${
                            binaryVal === v
                              ? 'bg-primary text-white border-primary'
                              : 'bg-primary-fixed/60 text-primary border-primary/25 hover:bg-primary-fixed'
                          }`}
                        >
                          K{v}
                        </button>
                      ))}
                    </div>
                    <span className="text-outline-variant hidden sm:inline">|</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-emerald-700">누적 점등</span>
                      {[1, 3, 7, 15].map((v) => (
                        <button
                          key={`c-${v}`}
                          type="button"
                          onClick={() => setBinaryVal(v)}
                          className={`px-2.5 py-1 rounded-full font-mono text-xs font-bold border cursor-pointer transition ${
                            binaryVal === v
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          K{v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* K0~K15 Full Conversion Table */}
              <section className="rounded-3xl bg-white/95 border border-outline-variant/45 shadow-glass overflow-hidden">
                <div className="p-5 border-b border-outline-variant/35 bg-surface-container-low/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-display font-bold text-on-surface">
                      K0 ~ K15 (0000 ~ 1111) 완전 변환표
                    </h3>
                    <p className="text-[11px] text-on-surface-variant">
                      원하는 행을 클릭하면 위 4-Bit 바이너리 계산기에 즉시 로드됩니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: '전체 (0~15)' },
                        { id: 'single', label: '단일 점등 (1,2,4,8)' },
                        { id: 'cumulative', label: '누적 점등 (1,3,7,15)' },
                        { id: 'inverter', label: '인버터 1~7단' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBinaryFilter(f.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-display font-semibold border transition cursor-pointer ${
                          binaryFilter === f.id
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-surface-container-low/60 border-b border-outline-variant/35 text-[11px] font-display font-bold text-on-surface-variant uppercase">
                        <th className="py-3 px-4">10진수 (K값)</th>
                        <th className="py-3 px-4">2진수 (Y23·Y22·Y21·Y20)</th>
                        <th className="py-3 px-4">가중치 합산식</th>
                        <th className="py-3 px-4 text-center">4개 램프 상태 (Y23→Y20)</th>
                        <th className="py-3 px-4">실무 용도 태그</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20 text-xs">
                      {filteredBinaryRows.map((row) => {
                        const selected = row.k === binaryVal;
                        return (
                          <tr
                            key={row.k}
                            onClick={() => setBinaryVal(row.k)}
                            className={`cursor-pointer transition ${
                              selected ? 'bg-primary-fixed/50' : 'hover:bg-surface-container-low/50'
                            }`}
                          >
                            <td className="py-2.5 px-4 font-mono font-bold text-primary">K{row.k}</td>
                            <td className="py-2.5 px-4 font-mono font-bold text-on-surface tracking-widest">
                              {row.bin}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-on-surface-variant">{row.formula}</td>
                            <td className="py-2.5 px-4">
                              <div className="flex items-center justify-center gap-2">
                                {row.bits.map((bit, i) => (
                                  <span
                                    key={i}
                                    title={['Y23(8)', 'Y22(4)', 'Y21(2)', 'Y20(1)'][i]}
                                    className={`w-4 h-4 rounded-full border transition ${
                                      bit
                                        ? 'bg-rose-500 border-rose-600 shadow-[0_0_8px_rgba(244,63,94,0.65)]'
                                        : 'bg-surface-container border-outline-variant/60'
                                    }`}
                                  />
                                ))}
                              </div>
                            </td>
                            <td className="py-2.5 px-4">
                              <div className="flex flex-wrap gap-1">
                                {row.tags.length > 0 ? (
                                  row.tags.map((t) => (
                                    <span
                                      key={t.text}
                                      className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${
                                        BINARY_TAG_TONES[t.tone]
                                      }`}
                                    >
                                      {t.text}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[11px] text-on-surface-variant/70">일반 4비트 조합</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ---------------- PILLAR 2: REFERENCE ---------------- */}
          {activePillar === 'reference' && refTab === 'principles' && <PlcPrinciplesTab />}
          {activePillar === 'reference' && refTab === 'commands' && <PlcTopCommandsTab />}
          {activePillar === 'reference' && refTab === 'wiring' && <PlcWiringCommissioningTab />}

          {/* ---------------- PILLAR 3: FIELD LOG ---------------- */}
          {activePillar === 'fieldlog' && fieldTab === 'db' && <PlcTroubleshootingDbTab />}
          {activePillar === 'fieldlog' && fieldTab === 'prompt' && <PlcAiPromptTab />}
          {activePillar === 'fieldlog' && fieldTab === 'issuelog' && <PlcIssueLogTab />}
        </div>
      </div>

      {/* PDF Visual Reference Viewer Modal */}
      <PlcPdfViewerModal open={pdfModalOpen} onClose={() => setPdfModalOpen(false)} />

      {/* Fullscreen Sandbox Modal for Electrical Academy v2 */}
      <FullscreenLabModal
        open={electricalModalOpen}
        onClose={handleCloseElectricalModal}
        lab={ELECTRICAL_ACADEMY_LAB}
      />
    </div>
  );
}
