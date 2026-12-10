'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Plug,
  RotateCcw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  COMMISSIONING_STEPS,
  MODBUS_DIAG_STEPS,
  MODBUS_TCP_NETWORK_PLAN,
  PLC_GOLDEN_RULES,
  Q03UDE_LED_SPECS,
} from '@/data/plcData';

export function PlcWiringGuide() {
  return (
    <div className="space-y-6">
      {/* Section A: MELSEC-Q Sink vs Source (QX40/QX80 & QY40P/QY80 공식 정정판) */}
      <section className="rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant/35 bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-display font-semibold text-on-surface flex items-center gap-2">
            <Plug className="w-4 h-4 text-primary" />
            Section A. MELSEC-Q 입출력 극성 완벽 해부 — QX40/QX80 &amp; QY40P/QY80
          </h2>
          <span className="px-3 py-0.5 rounded-full bg-surface-container text-primary font-mono text-[11px] font-bold">
            단방향 고정 모듈 · IEC 60947-5-2
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 bg-surface-container-low/60 rounded-2xl border border-outline-variant/35 p-3 overflow-x-auto">
              <svg viewBox="0 0 640 226" className="w-full min-w-[540px] h-auto block">
                {/* QX40: Positive Common / Sink Input (NPN) */}
                <rect x="10" y="10" width="295" height="206" rx="10" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.5" />
                <text x="157" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#004ac6">
                  QX40 · +COM 전용 (미쓰비시 Sink · NPN)
                </text>
                <rect x="26" y="56" width="46" height="128" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                <text x="49" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                  DC24V
                </text>
                <circle cx="72" cy="72" r="5" fill="#ef4444" />
                <text x="58" y="76" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#dc2626">
                  P24
                </text>
                <circle cx="72" cy="172" r="5" fill="#334155" />
                <text x="58" y="176" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">
                  N24
                </text>
                <rect x="218" y="50" width="76" height="134" rx="6" fill="#eff4ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="256" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#004ac6">
                  QX40 INPUT
                </text>
                <circle cx="218" cy="92" r="6" fill="#ffffff" stroke="#004ac6" strokeWidth="2" />
                <text x="250" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#004ac6">
                  X0
                </text>
                <circle cx="218" cy="150" r="6" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
                <text x="258" y="154" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#dc2626">
                  TB17 (+COM)
                </text>
                <path d="M 72 72 L 154 72 L 154 150 L 212 150" fill="none" stroke="#ef4444" strokeWidth="2.2" />
                <path d="M 72 172 L 120 172 L 120 92 L 136 92" fill="none" stroke="#334155" strokeWidth="2.2" />
                <line x1="136" y1="92" x2="166" y2="78" stroke="#0b1c30" strokeWidth="2.5" />
                <circle cx="136" cy="92" r="3" fill="#0b1c30" />
                <circle cx="170" cy="92" r="3" fill="#0b1c30" />
                <text x="153" y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                  NPN/PB
                </text>
                <line x1="170" y1="92" x2="212" y2="92" stroke="#004ac6" strokeWidth="2.2" />
                <text x="157" y="204" textAnchor="middle" fontSize="10" fill="#475569">
                  TB17에 (+)24V 고정 → X0로 (-)0V 입력
                </text>

                {/* QX80: Negative Common / Source Input (PNP) */}
                <rect x="316" y="10" width="314" height="206" rx="10" fill="#ffffff" stroke="#a7f3d0" strokeWidth="1.5" />
                <text x="473" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857">
                  QX80 · -COM 전용 (미쓰비시 Source · PNP)
                </text>
                <rect x="332" y="56" width="46" height="128" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                <text x="355" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                  DC24V
                </text>
                <circle cx="378" cy="72" r="5" fill="#ef4444" />
                <text x="364" y="76" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#dc2626">
                  P24
                </text>
                <circle cx="378" cy="172" r="5" fill="#334155" />
                <text x="364" y="176" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">
                  N24
                </text>
                <rect x="524" y="50" width="90" height="134" rx="6" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                <text x="569" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
                  QX80 INPUT
                </text>
                <circle cx="524" cy="92" r="6" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                <text x="556" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
                  X0
                </text>
                <circle cx="524" cy="150" r="6" fill="#ffffff" stroke="#475569" strokeWidth="2" />
                <text x="568" y="154" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  TB17 (-COM)
                </text>
                <path d="M 378 72 L 426 72 L 426 92 L 442 92" fill="none" stroke="#ef4444" strokeWidth="2.2" />
                <line x1="442" y1="92" x2="472" y2="78" stroke="#0b1c30" strokeWidth="2.5" />
                <circle cx="442" cy="92" r="3" fill="#0b1c30" />
                <circle cx="476" cy="92" r="3" fill="#0b1c30" />
                <text x="459" y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                  PNP/PB
                </text>
                <line x1="476" y1="92" x2="518" y2="92" stroke="#10b981" strokeWidth="2.2" />
                <path d="M 378 172 L 460 172 L 460 150 L 518 150" fill="none" stroke="#334155" strokeWidth="2.2" />
                <text x="480" y="204" textAnchor="middle" fontSize="10" fill="#475569">
                  TB17에 (-)0V 고정 → X0로 (+)24V 입력
                </text>
              </svg>
            </div>

            <div className="lg:col-span-5 space-y-3 text-xs leading-relaxed">
              <div className="p-4 rounded-2xl bg-rose-50/85 border border-rose-200">
                <div className="font-bold text-rose-900 mb-1">
                  🚨 왜 책마다 Sink/Source가 반대로 써 있을까?
                </div>
                <p className="text-rose-950/90">
                  <b>미쓰비시 Q 매뉴얼</b>은 <u>외부 센서 기준</u>으로 불러 <b>QX40(+24V COM, NPN 연결) = Sink 입력</b>, <b>QX80(0V COM, PNP 연결) = Source 입력</b>이라 표기합니다. 반면 IEC/유럽 책은 PLC 단자 기준으로 반대로 부릅니다. 혼동을 없애려면 용어 대신 <b>&quot;TB17 COM이 +24V냐 0V냐&quot;</b>로 외우세요!
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200">
                <div className="font-bold text-amber-900 mb-1">
                  ⚠️ S/S 공용 단자 주의 &amp; 3선식 센서 표준 색상
                </div>
                <p className="text-amber-950/90">
                  양방향 <b>S/S 단자</b>는 FX3U/FX5U 스펙이며 Q시리즈(QX40/QX80)는 단방향 고정입니다. 3선식 근접/광센서 국제 표준(IEC 60947-5-2) 배선색은 <b>갈색(+24V) · 청색(0V) · 흑색(OUT)</b>입니다.
                </p>
              </div>
            </div>
          </div>

          {/* 4대 입출력 모듈 한눈에 대조표 (QX40/QX80/QY40P/QY80) */}
          <div className="overflow-x-auto rounded-2xl border border-outline-variant/40 bg-white">
            <table className="w-full text-left border-collapse text-xs min-w-[640px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant/35 text-[11px] font-display font-bold text-on-surface-variant">
                  <th className="py-2.5 px-4">모듈 형명</th>
                  <th className="py-2.5 px-4">구분 (16점)</th>
                  <th className="py-2.5 px-4">COM 단자 극성</th>
                  <th className="py-2.5 px-4">연결 타입</th>
                  <th className="py-2.5 px-4">현장 핵심 주의점</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                <tr>
                  <td className="py-2.5 px-4 font-mono font-bold text-primary">QX40</td>
                  <td className="py-2.5 px-4">DC 24V 입력</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-rose-600">+24V (Positive COM)</td>
                  <td className="py-2.5 px-4 font-semibold">NPN 센서 / 0V 스위치</td>
                  <td className="py-2.5 px-4 text-on-surface-variant">국내·일본 설비 주류 (단방향 고정, S/S 아님)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-bold text-emerald-700">QX80</td>
                  <td className="py-2.5 px-4">DC 24V 입력</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-slate-700">0V (Negative COM)</td>
                  <td className="py-2.5 px-4 font-semibold">PNP 센서 / +24V 스위치</td>
                  <td className="py-2.5 px-4 text-on-surface-variant">지락(차체 단락) 시 안전 측 차단 유리(유럽·북미 선호)</td>
                </tr>
                <tr className="bg-amber-50/50">
                  <td className="py-2.5 px-4 font-mono font-bold text-amber-800">QY40P ★함정</td>
                  <td className="py-2.5 px-4">Tr 출력</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-slate-700">0V (Negative COM)</td>
                  <td className="py-2.5 px-4 font-bold text-amber-900">Sink (NPN형) 출력</td>
                  <td className="py-2.5 px-4 font-semibold text-amber-950">⚠️ P는 PNP가 아니라 과열·과부하 보호(Protection)! (0.1A/점)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-bold text-purple-700">QY80</td>
                  <td className="py-2.5 px-4">Tr 출력</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-rose-600">+24V (Positive COM)</td>
                  <td className="py-2.5 px-4 font-semibold">Source (PNP형) 출력</td>
                  <td className="py-2.5 px-4 text-on-surface-variant">0.5A/점, 6.7A 퓨즈 내장 (단선 시 LED·CPU 알림)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section B: FREQROL-E700 Inverter Master Card */}
      <section className="rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant/35 bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-display font-semibold text-on-surface flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            Section B. 미쓰비시 인버터 (FREQROL-E700 / D700) 마스터 카드
          </h2>
          <span className="px-3 py-0.5 rounded-full bg-surface-container text-primary font-mono text-[11px] font-bold">
            Dry Contact · Pr.79 · SD/PC 점퍼
          </span>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-4">
            <div className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 text-xs space-y-2.5">
              <div className="font-bold text-on-surface text-sm">1. 드라이 컨택 제어 배선 &amp; Sink(SD)/Source(PC) 점퍼</div>
              <p className="text-on-surface-variant leading-relaxed">
                인버터 내부에 자체 DC 24V가 있어 PLC는 무전압 스위치(다리) 역할만 합니다. 단, <b>인버터 내부 Sink(SD 공통) / Source(PC 공통) 점퍼</b>가 PLC 출력 모듈(QY40P=Sink / QY80=Source)과 일치해야 하며 <b>MRS(출력차단)</b> 오입력이 없어야 합니다.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                <div className="bg-surface-container-lowest p-2.5 rounded-xl border border-primary/25 text-center">
                  <div className="text-on-surface-variant">정회전</div>
                  <div className="font-bold text-primary">Y20 ↔ STF</div>
                </div>
                <div className="bg-surface-container-lowest p-2.5 rounded-xl border border-tertiary/25 text-center">
                  <div className="text-on-surface-variant">역회전</div>
                  <div className="font-bold text-tertiary">Y21 ↔ STR</div>
                </div>
                <div className="bg-surface-container-lowest p-2.5 rounded-xl border border-outline-variant/50 text-center">
                  <div className="text-on-surface-variant">공통선</div>
                  <div className="font-bold text-on-surface">COM ↔ SD/PC</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/35 text-xs space-y-2">
              <div className="font-bold text-on-surface text-sm">2. 3상 동력 배선: R/S/T vs U/V/W</div>
              <ul className="space-y-1.5 text-on-surface-variant">
                <li>
                  <b className="font-mono text-on-surface">R / S / T (입력):</b> 분전반 3상 전원 인입. 내부 DC 변환으로 상순 무관.
                </li>
                <li>
                  <b className="font-mono text-primary">U / V / W (출력):</b> 모터가 반대로 돌면 <b>U·V·W 중 아무 두 선만 서로 교체</b>하면 즉시 해결!
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/75 border border-emerald-200 text-xs space-y-2">
              <div className="font-bold text-emerald-900 text-sm">3. 주파수(Hz) 수동 설정 3단계 (안 먹힐 때)</div>
              <div className="flex flex-wrap items-center gap-1.5 font-semibold text-emerald-800">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300">① PU/EXT → PU 점등</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300">② 다이얼로 Hz 맞춤</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white">③ SET 버튼 확정!</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-surface-container-low/70 rounded-2xl border border-outline-variant/35 p-4 flex flex-col justify-between">
            <div>
              <div className="font-bold text-on-surface text-sm mb-1">4. 마스터 파라미터 Pr.79 운전 모드 선택표</div>
              <p className="text-xs text-on-surface-variant mb-3">
                ⚠️ <b>운전 중에는 Pr.79 변경 불가</b> — 반드시 정지(STOP) 상태에서 변경하세요.
              </p>
              <div className="overflow-x-auto bg-surface-container-lowest rounded-xl border border-outline-variant/40">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant/40 text-[11px] text-on-surface-variant">
                      <th className="py-2.5 px-3">Pr.79 값</th>
                      <th className="py-2.5 px-3">운전 모드</th>
                      <th className="py-2.5 px-3">특징 및 용도</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/25">
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-on-surface">0 (초기값)</td>
                      <td className="py-2.5 px-3 font-semibold">PU / EXT 전환</td>
                      <td className="py-2.5 px-3 text-on-surface-variant">패널 버튼으로 수동/외부 자유 전환</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-on-surface">1</td>
                      <td className="py-2.5 px-3 font-semibold">PU 전용</td>
                      <td className="py-2.5 px-3 text-on-surface-variant">본체 다이얼/버튼으로만 수동 조작</td>
                    </tr>
                    <tr className="bg-primary-fixed/40">
                      <td className="py-2.5 px-3 font-mono font-bold text-primary">2 ★공장표준</td>
                      <td className="py-2.5 px-3 font-bold text-primary">EXT 전용</td>
                      <td className="py-2.5 px-3 text-on-surface">PLC 외부 신호(STF/STR/RH·RM·RL)만 수용</td>
                    </tr>
                    <tr className="bg-emerald-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">3 ★실습추천</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">혼합 (외부기동)</td>
                      <td className="py-2.5 px-3 text-emerald-900">주파수=본체 다이얼, 시작/정지=PLC 신호</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-mono font-bold text-on-surface">4</td>
                      <td className="py-2.5 px-3 font-semibold">혼합 (PU기동)</td>
                      <td className="py-2.5 px-3 text-on-surface-variant">주파수=외부 신호, 시작/정지=본체 RUN 버튼</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section C: Noise & Grounding */}
      <section className="space-y-3.5">
        <h2 className="text-sm sm:text-base font-display font-semibold text-on-surface flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          Section C. 현장 노이즈 &amp; 접지(Earth) 치명적 휴먼에러 3대 수칙
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              badge: '수칙 1 · 혼촉 배선 금지',
              badgeCls: 'bg-rose-50 text-rose-700',
              borderCls: 'border-rose-200',
              title: '전력선과 신호선 완벽 분리',
              desc: '인버터 동력선(PWM 고주파 노이즈원)과 PLC 24V 센서·통신선을 같은 덕트에 묶으면 유도 노이즈로 오작동이 발생합니다.',
              fix: '✅ 해결: 최소 20cm 이상 이격 배선, 불가피하게 교차 시 반드시 90° 직각 교차!',
            },
            {
              badge: '수칙 2 · 그라운드 루프 차단',
              badgeCls: 'bg-amber-50 text-amber-800',
              borderCls: 'border-amber-200',
              title: '실드선 편단 접지 (1점 접지)',
              desc: '실드 케이블 양쪽 끝을 모두 접지하면 양측 0V 전위차로 인해 실드망에 노이즈 전류(Ground Loop)가 흐릅니다.',
              fix: '✅ 해결: 제어반(PLC) 측 한쪽 끝에만 접지하고, 현장 센서 측은 절연 테이핑 마감!',
            },
            {
              badge: '수칙 3 · 데이지 체인 금지',
              badgeCls: 'bg-primary-fixed text-primary',
              borderCls: 'border-primary/25',
              title: '접지선 스타 토폴로지 (단독 접지)',
              desc: '인버터 접지를 PLC 접지에 직렬로 물리면 인버터 노이즈가 PLC로 역류해 CPU가 다운됩니다.',
              fix: '✅ 해결: 메인 접지 바(Earth Bar)에서 인버터·모터·PLC로 각각 단독 방사형 결선!',
            },
          ].map((rule) => (
            <div
              key={rule.title}
              className={`rounded-2xl bg-surface-container-lowest/95 border p-5 shadow-glass space-y-2.5 ${rule.borderCls}`}
            >
              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${rule.badgeCls}`}>
                {rule.badge}
              </span>
              <h3 className="text-sm font-bold text-on-surface">{rule.title}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">{rule.desc}</p>
              <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-[11px] font-semibold text-emerald-900">
                {rule.fix}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PlcChecklistTab() {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [phaseFilter, setPhaseFilter] = useState<string>('all');

  const totalCheckItems = useMemo(
    () => COMMISSIONING_STEPS.reduce((sum, st) => sum + st.items.length, 0),
    []
  );
  const completedCheckItems = Object.values(checkedMap).filter(Boolean).length;
  const checkProgress = Math.round((completedCheckItems / totalCheckItems) * 100);

  const toggleCheck = (key: string) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const visiblePhases = useMemo(
    () =>
      phaseFilter === 'all'
        ? COMMISSIONING_STEPS
        : COMMISSIONING_STEPS.filter((s) => s.id === phaseFilter),
    [phaseFilter]
  );

  return (
    <div className="space-y-6">
      {/* 1. Interactive 6-Phase Field Commissioning Checklist (Merged Docs + War Room) */}
      <section className="rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant/35 bg-gradient-to-r from-[#dce9ff] via-[#edf4ff] to-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5" />
              FIELD COMMISSIONING SOP · 6-PHASE CHECKLIST
            </span>
            <h2 className="text-base sm:text-lg font-display font-bold text-on-surface mt-0.5">
              현장 시운전 &amp; 트러블슈팅 6단계 인터랙티브 체크리스트 (Q03UDE 기준)
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-28 sm:w-36 h-2.5 bg-white border border-outline-variant/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${checkProgress}%` }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-emerald-700">
                {completedCheckItems}/{totalCheckItems} ({checkProgress}%)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCheckedMap({})}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-surface-container border border-outline-variant/50 text-on-surface-variant text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              초기화
            </button>
          </div>
        </div>

        {/* Phase Quick Filter Strip */}
        <div className="px-5 pt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPhaseFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-display font-semibold border transition cursor-pointer ${
              phaseFilter === 'all'
                ? 'bg-[#141923] text-white border-[#141923]'
                : 'bg-white text-on-surface-variant border-outline-variant/45 hover:bg-surface-container-low'
            }`}
          >
            전체 6단계 ({totalCheckItems}항목)
          </button>
          {COMMISSIONING_STEPS.map((st) => {
            const doneCount = st.items.filter((_, idx) => checkedMap[`${st.id}-${idx}`]).length;
            const active = phaseFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setPhaseFilter(st.id)}
                className={`px-3 py-1 rounded-full text-xs font-display font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-primary text-white border-primary'
                    : doneCount === st.items.length
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-on-surface-variant border-outline-variant/45 hover:bg-surface-container-low'
                }`}
              >
                {st.phase} · {st.stageTag} ({doneCount}/{st.items.length})
              </button>
            );
          })}
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePhases.map((st) => {
            const doneCount = st.items.filter((_, idx) => checkedMap[`${st.id}-${idx}`]).length;
            const allDone = doneCount === st.items.length;
            return (
              <div
                key={st.id}
                className={`rounded-2xl border p-4 space-y-2.5 transition ${
                  allDone
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-outline-variant/40 bg-surface-container-low/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-display font-bold shrink-0">
                      {st.phase}
                    </span>
                    <span className="text-[10.5px] font-mono font-bold text-on-surface-variant truncate">
                      {st.stageTag}
                    </span>
                  </div>
                  <span className="font-mono text-[10.5px] font-bold text-emerald-700 shrink-0">
                    {doneCount}/{st.items.length}
                  </span>
                </div>
                <h3 className="text-xs sm:text-[13px] font-bold text-on-surface">{st.title}</h3>
                <div className="space-y-2">
                  {st.items.map((text, idx) => {
                    const key = `${st.id}-${idx}`;
                    const checked = Boolean(checkedMap[key]);
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-2 p-2.5 rounded-xl border cursor-pointer transition text-xs ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 line-through decoration-emerald-500/60'
                            : 'bg-surface-container-lowest border-outline-variant/40 text-on-surface-variant hover:border-primary/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheck(key)}
                          className="mt-0.5 w-3.5 h-3.5 accent-emerald-600 shrink-0 cursor-pointer"
                        />
                        <span className="leading-snug">{text}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Q03UDE 전면 6-LED 빠른 판독표 + 래더 설계 7대 철칙 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
          <div className="px-5 py-3.5 border-b border-outline-variant/35 bg-surface-container-low/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-display font-semibold text-on-surface">
                Q03UDE CPU 전면 6-LED 현장 빠른 판독표
              </h2>
            </div>
            <span className="font-mono text-[10.5px] font-bold text-primary">5초 상태 판별</span>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-outline-variant/35 text-[11px] text-on-surface-variant">
                  <th className="py-2 px-2.5">LED</th>
                  <th className="py-2 px-2.5">정상</th>
                  <th className="py-2 px-2.5">이상 상태</th>
                  <th className="py-2 px-2.5">즉시 조치</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {Q03UDE_LED_SPECS.map((r) => (
                  <tr key={r.led}>
                    <td className="py-2 px-2.5 font-mono font-bold text-on-surface whitespace-nowrap">
                      {r.led}
                    </td>
                    <td className="py-2 px-2.5 text-emerald-700 font-semibold">{r.normal}</td>
                    <td className="py-2 px-2.5 text-rose-700">{r.abnormal}</td>
                    <td className="py-2 px-2.5 text-on-surface-variant">{r.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
          <div className="px-5 py-3.5 border-b border-outline-variant/35 bg-surface-container-low/70 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-display font-semibold text-on-surface">
              실전 MELSEC-Q 래더 설계 7대 철칙
            </h2>
          </div>
          <div className="p-4 space-y-2 text-xs">
            {PLC_GOLDEN_RULES.map(([title, desc]) => (
              <div key={title} className="p-2.5 rounded-xl bg-surface-container-low/65 border border-outline-variant/35">
                <div className="font-bold text-on-surface">{title}</div>
                <p className="text-on-surface-variant mt-0.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. GT Designer 3 (HMI) 작화 3대 원칙 */}
      <section className="rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 p-5 shadow-glass space-y-3 text-xs">
        <div className="font-display font-semibold text-on-surface text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          GT Designer 3 (HMI / GOT) 작화 3대 원칙
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-on-surface-variant">
          <div className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/35">
            <b className="text-on-surface block mb-1">1. 절대 좌표 &amp; 고정 해상도</b>
            반응형 웹이 아닌 패널 고정 픽셀(예: 800×480)에 격자(Grid) 맞춰 배치.
          </div>
          <div className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/35">
            <b className="text-on-surface block mb-1">2. 현장 장갑 터치 UX</b>
            안전장갑 착용 터치 고려해 버튼은 큼직하게, ON(녹/적)·OFF(회색) 대비 극대화.
          </div>
          <div className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/35">
            <b className="text-on-surface block mb-1">3. PLC 메모리 1:1 매칭</b>
            도형/버튼 속성에 <code className="font-mono text-primary font-bold">M20, D100, D200</code> 주소만 연결하면 실시간 연동 완료.
          </div>
        </div>
      </section>

      {/* 4. 산업용 통신 (Modbus TCP) · PLC-로봇-PC 동일망 IP 설계 & 3단계 진단 */}
      <section className="rounded-3xl bg-surface-container-lowest/95 border border-outline-variant/40 shadow-glass overflow-hidden">
        <div className="px-5 py-3.5 border-b border-outline-variant/35 bg-[#dce9ff]/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Plug className="w-4 h-4 text-[#004ac6]" />
            <h2 className="text-sm font-display font-semibold text-on-surface">
              산업용 통신(Modbus TCP · Port 502) — PLC · 로봇 · PC IP 설계 &amp; 3단계 진단
            </h2>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-[#004ac6]">255.255.255.0 · Slave ID 65</span>
        </div>
        <div className="p-5 space-y-4 text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/35 text-[11px] text-on-surface-variant">
                  <th className="py-2 px-2.5">장비명</th>
                  <th className="py-2 px-2.5">할당 IP 예시</th>
                  <th className="py-2 px-2.5">서브넷</th>
                  <th className="py-2 px-2.5">통신 역할</th>
                  <th className="py-2 px-2.5">운영 비고</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {MODBUS_TCP_NETWORK_PLAN.map((row) => (
                  <tr key={row.device}>
                    <td className="py-2 px-2.5 font-bold text-on-surface whitespace-nowrap">{row.device}</td>
                    <td className="py-2 px-2.5 font-mono text-primary font-semibold whitespace-nowrap">{row.ip}</td>
                    <td className="py-2 px-2.5 font-mono text-on-surface-variant whitespace-nowrap">{row.mask}</td>
                    <td className="py-2 px-2.5 font-semibold text-on-surface">{row.role}</td>
                    <td className="py-2 px-2.5 text-on-surface-variant">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {MODBUS_DIAG_STEPS.map(([title, desc]) => (
              <div key={title} className="p-3 rounded-xl bg-surface-container-low/70 border border-outline-variant/35">
                <b className="text-on-surface block mb-1">{title}</b>
                <p className="text-on-surface-variant leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
