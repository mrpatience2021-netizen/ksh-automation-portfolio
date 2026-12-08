import React from 'react';
import { SimState } from './ladderPrimitives';

export interface InputDef {
  dev: string;
  label: string;
  color: 'blue' | 'emerald' | 'rose' | 'amber' | 'purple';
  /** NC(상시 닫힘) 비상정지·안전도어·원점 리드센서 등 초기 ON(고정) 권장 여부 */
  defaultHeld?: boolean;
  /** 토글/셀렉터 스위치 스타일 강조 */
  isSelector?: boolean;
}

export interface OutputDef {
  dev: string;
  label: string;
  color: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose';
}

export interface SliderDef {
  dev: string;
  label: string;
  min: number;
  max: number;
}

export interface MotorInfo {
  mode: 'stop' | 'cw' | 'ccw';
  speed?: string;
  badge: string;
  freq: string;
  desc: string;
}

export interface CircuitNote {
  /** 동작 원리 & 실무 매뉴얼 */
  principle: string;
  /** 헷갈리기 쉬운 포인트 & 인터록/스캔 함정 */
  pitfall: string;
  /** SW / 웹 개발 관점 비유 */
  analogy: string;
  /** GX Works2 필수 단축키 */
  shortcuts: string[];
  /** 실제 공장 적용처 */
  field: string;
  /** 단계별 직접 테스트 미션 */
  test: string[];
}

export interface CircuitDef {
  id: number;
  code: string;
  category: string;
  tierBadge: string;
  title: string;
  inputs: InputDef[];
  outputs: OutputDef[];
  sliders?: SliderDef[];
  initData?: Record<string, number>;
  initM?: Record<string, boolean>;
  /** 라이브 디바이스 모니터에 중점 표시할 디바이스 목록 */
  watchDevices?: {
    Y?: string[];
    M?: string[];
    T?: string[];
    C?: string[];
    D?: string[];
  };
  hasMotor?: boolean;
  getMotor?: (s: SimState) => MotorInfo;
  /** 실린더·컨베이어·경광등·로봇 핸드셰이크 등 우측 현장제어반 전용 시각화 위젯 */
  renderVisual?: (s: SimState) => React.ReactNode;
  scan: (s: SimState) => void;
  renderLadder: (s: SimState) => React.ReactNode;
  note: CircuitNote;
}

export function createFreshSimForCircuit(c: CircuitDef): SimState {
  const X: Record<string, boolean> = {};
  const prevX: Record<string, boolean> = {};
  c.inputs.forEach((inp) => {
    const initOn = Boolean(inp.defaultHeld);
    X[inp.dev] = initOn;
    prevX[inp.dev] = initOn;
  });

  const Y: Record<string, boolean> = {
    Y20: false,
    Y21: false,
    Y22: false,
    Y23: false,
    Y24: false,
    Y25: false,
    Y2A: false,
    Y2B: false,
    Y2C: false,
    Y2D: false,
    Y30: false,
  };

  const M: Record<string, boolean> = {
    ...(c.initM || {}),
  };

  const D: Record<string, number> = {
    D0: 0,
    D1: 0,
    D2: 0,
    D3: 0,
    D100: 0,
    D110: 0,
    D200: 0,
    D201: 0,
    D202: 0,
    D210: 0,
    D211: 0,
    ...(c.initData || {}),
  };

  return {
    X,
    prevX,
    Y,
    M,
    T: {},
    C: {},
    D,
    edges: {},
    SM400: true,
    SM402: true,
    SM411: false,
    prevSM411: false,
    SM412: false,
    prevSM412: false,
    clockTick: 0,
    fl: { sm402: 10 },
  };
}
