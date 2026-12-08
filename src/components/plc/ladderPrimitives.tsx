'use client';

import React from 'react';

export interface TimerState {
  acc: number; // 0.1s ticks (e.g. 30 = 3.0s)
  preset: number;
  coil: boolean;
  done: boolean;
}

export interface CounterState {
  acc: number;
  preset: number;
  done: boolean;
}

export interface SimState {
  X: Record<string, boolean>;
  prevX: Record<string, boolean>;
  Y: Record<string, boolean>;
  M: Record<string, boolean>;
  T: Record<string, TimerState>;
  C: Record<string, CounterState>;
  D: Record<string, number>;
  edges: Record<string, boolean>;
  SM400: boolean;
  SM402: boolean;
  SM411: boolean;
  prevSM411: boolean;
  SM412: boolean;
  prevSM412: boolean;
  clockTick: number;
  fl: Record<string, number>;
}

export type ThemeTone = 'green' | 'blue' | 'red' | 'amber' | 'purple';

const THEME_MAP: Record<ThemeTone, { active: string; fill: string; text: string; border: string }> = {
  green: { active: '#16a34a', fill: '#dcfce7', text: '#15803d', border: '#86efac' },
  blue: { active: '#2563eb', fill: '#dbeafe', text: '#1d4ed8', border: '#93c5fd' },
  red: { active: '#dc2626', fill: '#fee2e2', text: '#b91c1c', border: '#fca5a5' },
  amber: { active: '#d97706', fill: '#fef3c7', text: '#b45309', border: '#fcd34d' },
  purple: { active: '#7c3aed', fill: '#ede9fe', text: '#6d28d9', border: '#c4b5fd' },
};

const OFF_STROKE = '#94a3b8';
const ON_WIRE = '#2563eb';

export function Wire({
  x1,
  y1,
  x2,
  y2,
  on = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  on?: boolean;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={on ? ON_WIRE : OFF_STROKE}
      strokeWidth={on ? 3.2 : 2.1}
      strokeLinecap="round"
    />
  );
}

export function Dot({ x, y, on = false }: { x: number; y: number; on?: boolean }) {
  return <circle cx={x} cy={y} r={on ? 4 : 3.2} fill={on ? ON_WIRE : '#64748b'} />;
}

/** MELSEC-Q GX Works2 정석 좌/우 모선 (AC L/N 라벨 배제, 깔끔한 스텝 컬럼) */
export function LadderRails({ height, width = 820 }: { height: number; width?: number }) {
  const rightX = width - 22;
  return (
    <g>
      <rect x={0} y={0} width={38} height={height} fill="#f8fafc" />
      <line x1={38} y1={0} x2={38} y2={height} stroke="#e2e8f0" strokeWidth={1} />
      <line x1={42} y1={12} x2={42} y2={height - 12} stroke="#0f172a" strokeWidth={3.5} />
      <line x1={rightX} y1={12} x2={rightX} y2={height - 12} stroke="#64748b" strokeWidth={2.5} />
    </g>
  );
}

export function RungNum({ y, num }: { y: number; num: string | number }) {
  return (
    <text
      x={32}
      y={y + 4}
      textAnchor="end"
      fontSize={11}
      fontWeight={700}
      fill="#64748b"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
    >
      {num}
    </text>
  );
}

/** a접점 (NO · F5) */
export function ContactA({
  x,
  y,
  dev,
  label = '',
  on = false,
  theme = 'blue',
}: {
  x: number;
  y: number;
  dev: string;
  label?: string;
  on?: boolean;
  theme?: ThemeTone;
}) {
  const th = THEME_MAP[theme];
  const st = on ? th.active : '#1e293b';
  const sw = on ? 3.2 : 2.3;
  return (
    <g>
      {on && (
        <rect
          x={x - 18}
          y={y - 15}
          width={36}
          height={30}
          rx={6}
          fill={th.fill}
          stroke={th.border}
          strokeWidth={1.3}
        />
      )}
      <line x1={x - 10} y1={y - 13} x2={x - 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <line x1={x + 10} y1={y - 13} x2={x + 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={800}
        fill={on ? th.text : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {dev}
      </text>
      {label && (
        <text x={x} y={y + 27} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** b접점 (NC · F6) */
export function ContactB({
  x,
  y,
  dev,
  label = '',
  on = false,
  theme = 'red',
}: {
  x: number;
  y: number;
  dev: string;
  label?: string;
  on?: boolean;
  theme?: ThemeTone;
}) {
  const st = on ? '#2563eb' : '#94a3b8';
  const sw = on ? 3 : 2.3;
  return (
    <g>
      {on && (
        <rect
          x={x - 18}
          y={y - 15}
          width={36}
          height={30}
          rx={6}
          fill="#eff6ff"
          stroke="#93c5fd"
          strokeWidth={1.3}
        />
      )}
      <line x1={x - 10} y1={y - 13} x2={x - 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <line x1={x + 10} y1={y - 13} x2={x + 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <line x1={x - 8} y1={y + 11} x2={x + 8} y2={y - 11} stroke={on ? '#1d4ed8' : '#dc2626'} strokeWidth={2.3} />
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={800}
        fill={on ? '#1d4ed8' : '#b91c1c'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {dev}
      </text>
      {label && (
        <text x={x} y={y + 27} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** 상승 엣지 접점 (|↑| · Shift+F7) */
export function ContactRise({
  x,
  y,
  dev,
  label = '',
  on = false,
  theme = 'purple',
}: {
  x: number;
  y: number;
  dev: string;
  label?: string;
  on?: boolean;
  theme?: ThemeTone;
}) {
  const th = THEME_MAP[theme];
  const st = on ? th.active : '#1e293b';
  const sw = on ? 3.2 : 2.3;
  return (
    <g>
      {on && (
        <rect
          x={x - 18}
          y={y - 15}
          width={36}
          height={30}
          rx={6}
          fill={th.fill}
          stroke={th.border}
          strokeWidth={1.3}
        />
      )}
      <line x1={x - 10} y1={y - 13} x2={x - 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <line x1={x + 10} y1={y - 13} x2={x + 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <path d={`M ${x} ${y + 8} L ${x} ${y - 6} M ${x - 4.5} ${y - 2} L ${x} ${y - 7.5} L ${x + 4.5} ${y - 2}`} stroke={st} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={800}
        fill={on ? th.text : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {dev}
      </text>
      {label && (
        <text x={x} y={y + 27} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** 하강 엣지 접점 (|↓| · Shift+F8) */
export function ContactFall({
  x,
  y,
  dev,
  label = '',
  on = false,
  theme = 'amber',
}: {
  x: number;
  y: number;
  dev: string;
  label?: string;
  on?: boolean;
  theme?: ThemeTone;
}) {
  const th = THEME_MAP[theme];
  const st = on ? th.active : '#1e293b';
  const sw = on ? 3.2 : 2.3;
  return (
    <g>
      {on && (
        <rect
          x={x - 18}
          y={y - 15}
          width={36}
          height={30}
          rx={6}
          fill={th.fill}
          stroke={th.border}
          strokeWidth={1.3}
        />
      )}
      <line x1={x - 10} y1={y - 13} x2={x - 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <line x1={x + 10} y1={y - 13} x2={x + 10} y2={y + 13} stroke={st} strokeWidth={sw} />
      <path d={`M ${x} ${y - 8} L ${x} ${y + 6} M ${x - 4.5} ${y + 2} L ${x} ${y + 7.5} L ${x + 4.5} ${y + 2}`} stroke={st} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={800}
        fill={on ? th.text : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {dev}
      </text>
      {label && (
        <text x={x} y={y + 27} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/**
 * GX Works2 정석 인라인 비교 접점 ([ = D100 K10 ] · F8)
 * 가독성 높은 깔끔한 카드 배경 + 선명한 대괄호 [ ] 표시
 */
export function CompareContact({
  x,
  y,
  expr,
  label = '',
  on = false,
  width = 122,
}: {
  x: number;
  y: number;
  expr: string;
  label?: string;
  on?: boolean;
  width?: number;
}) {
  const half = width / 2;
  const st = on ? '#2563eb' : '#334155';
  const fill = on ? '#dbeafe' : '#f8fafc';
  const border = on ? '#93c5fd' : '#cbd5e1';
  const bLen = 8;
  return (
    <g>
      <rect x={x - half} y={y - 15} width={width} height={30} rx={6} fill={fill} stroke={border} strokeWidth={1.2} />
      <path
        d={`M ${x - half + bLen} ${y - 14} L ${x - half + 1} ${y - 14} L ${x - half + 1} ${y + 14} L ${x - half + bLen} ${y + 14}`}
        fill="none"
        stroke={st}
        strokeWidth={2.5}
      />
      <path
        d={`M ${x + half - bLen} ${y - 14} L ${x + half - 1} ${y - 14} L ${x + half - 1} ${y + 14} L ${x + half - bLen} ${y + 14}`}
        fill="none"
        stroke={st}
        strokeWidth={2.5}
      />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={on ? '#1d4ed8' : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {expr}
      </text>
      {label && (
        <text x={x} y={y + 28} textAnchor="middle" fontSize={10} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** 출력 코일 (( Y20 ), ( M0 ) · F7 · 반드시 우측 모선 끝 배치) */
export function Coil({
  x,
  y,
  dev,
  label = '',
  on = false,
  theme = 'green',
}: {
  x: number;
  y: number;
  dev: string;
  label?: string;
  on?: boolean;
  theme?: ThemeTone;
}) {
  const th = THEME_MAP[theme];
  const st = on ? th.active : '#1e293b';
  const sw = on ? 3.2 : 2.3;
  return (
    <g>
      <rect
        x={x - 28}
        y={y - 16}
        width={56}
        height={32}
        rx={16}
        fill={on ? th.fill : '#ffffff'}
        stroke={on ? th.border : '#e2e8f0'}
        strokeWidth={1.3}
      />
      <path d={`M ${x - 19} ${y - 13} A 14 14 0 0 0 ${x - 19} ${y + 13}`} fill="none" stroke={st} strokeWidth={sw} />
      <path d={`M ${x + 19} ${y - 13} A 14 14 0 0 1 ${x + 19} ${y + 13}`} fill="none" stroke={st} strokeWidth={sw} />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={on ? th.text : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {dev}
      </text>
      {label && (
        <text x={x} y={y + 29} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** MELSEC-Q 정석 타이머 코일 (( T0 K30 ) · F7 · 반드시 우측 모선 끝 배치) */
export function TimerCoil({
  x,
  y,
  cmd,
  label = '',
  coilOn = false,
  done = false,
  acc = 0,
  preset = 10,
  width = 132,
}: {
  x: number;
  y: number;
  cmd: string;
  label?: string;
  coilOn?: boolean;
  done?: boolean;
  acc?: number;
  preset?: number;
  width?: number;
}) {
  const half = width / 2;
  const st = done ? '#2563eb' : coilOn ? '#d97706' : '#1e293b';
  const fill = done ? '#dbeafe' : coilOn ? '#fef3c7' : '#ffffff';
  const border = done ? '#93c5fd' : coilOn ? '#fcd34d' : '#cbd5e1';
  const textFill = done ? '#1d4ed8' : coilOn ? '#b45309' : '#0f172a';
  const cur = Math.floor(acc);
  return (
    <g>
      <rect x={x - half} y={y - 16} width={width} height={32} rx={16} fill={fill} stroke={border} strokeWidth={1.3} />
      <path d={`M ${x - half + 12} ${y - 14} A 14 14 0 0 0 ${x - half + 12} ${y + 14}`} fill="none" stroke={st} strokeWidth={2.8} />
      <path d={`M ${x + half - 12} ${y - 14} A 14 14 0 0 1 ${x + half - 12} ${y + 14}`} fill="none" stroke={st} strokeWidth={2.8} />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={textFill}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {cmd}
      </text>
      <text
        x={x}
        y={y + 29}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        fill={done ? '#1d4ed8' : coilOn ? '#b45309' : '#64748b'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {cur}/{preset} ({(cur / 10).toFixed(1)}s){label ? ` · ${label}` : ''}
      </text>
    </g>
  );
}

/** MELSEC-Q 정석 카운터 코일 (( C0 K3 ) · F7 · 반드시 우측 모선 끝 배치) */
export function CounterCoil({
  x,
  y,
  cmd,
  label = '',
  done = false,
  acc = 0,
  preset = 4,
  width = 132,
}: {
  x: number;
  y: number;
  cmd: string;
  label?: string;
  done?: boolean;
  acc?: number;
  preset?: number;
  width?: number;
}) {
  const half = width / 2;
  const st = done ? '#2563eb' : '#1e293b';
  const fill = done ? '#dbeafe' : '#ffffff';
  const border = done ? '#93c5fd' : '#cbd5e1';
  const textFill = done ? '#1d4ed8' : '#0f172a';
  return (
    <g>
      <rect x={x - half} y={y - 16} width={width} height={32} rx={16} fill={fill} stroke={border} strokeWidth={1.3} />
      <path d={`M ${x - half + 12} ${y - 14} A 14 14 0 0 0 ${x - half + 12} ${y + 14}`} fill="none" stroke={st} strokeWidth={2.8} />
      <path d={`M ${x + half - 12} ${y - 14} A 14 14 0 0 1 ${x + half - 12} ${y + 14}`} fill="none" stroke={st} strokeWidth={2.8} />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={textFill}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {cmd}
      </text>
      <text
        x={x}
        y={y + 29}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        fill={done ? '#1d4ed8' : '#64748b'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {acc}/{preset}회{label ? ` · ${label}` : ''}
      </text>
    </g>
  );
}

/** GX Works2 응용명령어 ([ MOV K10 D100 ], [ SET M0 ], [ RST C0 ] · F8 · 우측 모선 끝 배치) */
export function InstBox({
  x,
  y,
  cmd,
  label = '',
  on = false,
  liveText = '',
  theme = 'blue',
  width = 152,
}: {
  x: number;
  y: number;
  cmd: string;
  label?: string;
  on?: boolean;
  liveText?: string;
  theme?: ThemeTone;
  width?: number;
}) {
  const th = THEME_MAP[theme];
  const half = width / 2;
  const st = on ? th.active : '#1e293b';
  const fill = on ? th.fill : '#ffffff';
  const border = on ? th.border : '#cbd5e1';
  const bLen = 9;
  return (
    <g>
      <rect x={x - half} y={y - 16} width={width} height={32} rx={6} fill={fill} stroke={border} strokeWidth={1.3} />
      <path
        d={`M ${x - half + bLen} ${y - 15} L ${x - half + 1} ${y - 15} L ${x - half + 1} ${y + 15} L ${x - half + bLen} ${y + 15}`}
        fill="none"
        stroke={st}
        strokeWidth={2.5}
      />
      <path
        d={`M ${x + half - bLen} ${y - 15} L ${x + half - 1} ${y - 15} L ${x + half - 1} ${y + 15} L ${x + half - bLen} ${y + 15}`}
        fill="none"
        stroke={st}
        strokeWidth={2.5}
      />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill={on ? th.text : '#0f172a'}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {cmd}
      </text>
      {label && (
        <text x={x} y={y + 29} textAnchor="middle" fontSize={10} fontWeight={600} fill="#475569">
          {label}
        </text>
      )}
      {liveText && (
        <text
          x={x}
          y={y - 21}
          textAnchor="middle"
          fontSize={10}
          fontWeight={700}
          fill={on ? th.text : '#64748b'}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {liveText}
        </text>
      )}
    </g>
  );
}

/** 필수 프로그램 종료 랭 ([ END ]) */
export function EndRung({ y, step, width = 820 }: { y: number; step: number | string; width?: number }) {
  const rightX = width - 22;
  const cx = rightX - 72;
  return (
    <g>
      <RungNum y={y} num={step} />
      <Wire x1={42} y1={y} x2={cx - 48} y2={y} on />
      <InstBox x={cx} y={y} cmd="END" width={96} theme="blue" />
      <Wire x1={cx + 48} y1={y} x2={rightX} y2={y} />
    </g>
  );
}

export function risingEdge(s: SimState, key: string, cond: boolean): boolean {
  const prev = Boolean(s.edges[key]);
  s.edges[key] = cond;
  return cond && !prev;
}

export function fallingEdge(s: SimState, key: string, cond: boolean): boolean {
  const prev = Boolean(s.edges[key]);
  s.edges[key] = cond;
  return !cond && prev;
}

export function stepTimer(s: SimState, key: string, coil: boolean, preset: number): TimerState {
  if (!s.T[key]) {
    s.T[key] = { acc: 0, preset, coil: false, done: false };
  }
  const t = s.T[key];
  t.preset = preset;
  t.coil = coil;
  if (coil) {
    if (t.acc < preset) t.acc = Math.min(preset, t.acc + 0.5);
    t.done = t.acc >= preset;
  } else {
    t.acc = 0;
    t.done = false;
  }
  return t;
}

export function stepCounter(s: SimState, key: string, pulseCond: boolean, preset: number): CounterState {
  if (!s.C[key]) {
    s.C[key] = { acc: 0, preset, done: false };
  }
  const c = s.C[key];
  c.preset = preset;
  if (risingEdge(s, `CNT_${key}`, pulseCond)) {
    if (c.acc < preset) c.acc += 1;
    if (c.acc >= preset) c.done = true;
  }
  return c;
}
