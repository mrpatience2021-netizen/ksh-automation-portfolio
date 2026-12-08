'use client';

import React from 'react';
import {
  Coil,
  ContactA,
  ContactB,
  ContactRise,
  Dot,
  EndRung,
  InstBox,
  LadderRails,
  RungNum,
  TimerCoil,
  Wire,
  risingEdge,
  stepTimer,
} from './ladderPrimitives';
import { CircuitDef } from './circuitTypes';

// ============================================================================
// Category 1 & 2 (Circuits 01 ~ 08): [공통 기초] 기본 점등 · 자기유지 · 인터록 · 타이머
// 모든 코일/타이머/응용명령은 100% 우측 모선 끝에만 배치 (GX Works2 정석)
// ============================================================================
export const BASIC_CIRCUITS: CircuitDef[] = [
  // 01. a접점 · b접점 & AND/OR 기본 점등
  {
    id: 0,
    code: 'B-01',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[공통 기초] 모든 공장 필수',
    title: '01. [공통 기초] a·b접점 & AND/OR 기본 점등 회로',
    inputs: [
      { dev: 'X0', label: '버튼 A (a접점)', color: 'blue' },
      { dev: 'X1', label: '버튼 B (AND/OR)', color: 'emerald' },
      { dev: 'X2', label: '비상차단 (b접점)', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: 'AND 직렬 점등', color: 'blue' },
      { dev: 'Y21', label: 'OR 병렬 점등', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20', 'Y21'] },
    scan(s) {
      s.Y.Y20 = Boolean(s.X.X0 && s.X.X1 && !s.X.X2);
      s.Y.Y21 = Boolean((s.X.X0 || s.X.X1) && !s.X.X2);
    },
    renderLadder(s) {
      const h = 320;
      const and1 = Boolean(s.X.X0 && s.X.X1);
      const orMerged = Boolean(s.X.X0 || s.X.X1);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: AND 직렬 */}
          <RungNum y={56} num="0" />
          <Wire x1={42} y1={56} x2={132} y2={56} on />
          <ContactA x={150} y={56} dev="X0" label="조건 A" on={s.X.X0} theme="blue" />
          <Wire x1={168} y1={56} x2={272} y2={56} on={s.X.X0} />
          <ContactA x={290} y={56} dev="X1" label="조건 B" on={s.X.X1} theme="green" />
          <Wire x1={308} y1={56} x2={442} y2={56} on={and1} />
          <ContactB x={460} y={56} dev="X2" label="차단(b)" on={!s.X.X2} theme="red" />
          <Wire x1={478} y1={56} x2={690} y2={56} on={s.Y.Y20} />
          <Coil x={718} y={56} dev="Y20" label="AND 점등" on={s.Y.Y20} theme="blue" />
          <Wire x1={746} y1={56} x2={798} y2={56} on={s.Y.Y20} />

          {/* Rung 4: OR 병렬 */}
          <RungNum y={146} num="4" />
          <Wire x1={42} y1={146} x2={132} y2={146} on />
          <ContactA x={150} y={146} dev="X0" label="전면 버튼" on={s.X.X0} theme="blue" />
          <Wire x1={168} y1={146} x2={280} y2={146} on={s.X.X0} />
          <Wire x1={42} y1={216} x2={132} y2={216} on />
          <ContactA x={150} y={216} dev="X1" label="후면 버튼" on={s.X.X1} theme="green" />
          <Wire x1={168} y1={216} x2={280} y2={216} on={s.X.X1} />
          <Wire x1={280} y1={146} x2={280} y2={216} on={s.X.X1} />
          <Dot x={280} y={146} on={orMerged} />
          <Wire x1={280} y1={146} x2={442} y2={146} on={orMerged} />
          <ContactB x={460} y={146} dev="X2" label="차단(b)" on={!s.X.X2} theme="red" />
          <Wire x1={478} y1={146} x2={690} y2={146} on={s.Y.Y21} />
          <Coil x={718} y={146} dev="Y21" label="OR 점등" on={s.Y.Y21} theme="green" />
          <Wire x1={746} y1={146} x2={798} y2={146} on={s.Y.Y21} />

          <EndRung y={282} step={8} />
        </svg>
      );
    },
    note: {
      principle:
        '직렬 배치(AND)는 모든 조건이 ON일 때만 켜지고, 병렬 배치(OR)는 둘 중 하나만 ON이어도 켜집니다. b접점(X2)은 평소 닫혀 있다가 누르면 전류를 끊습니다.',
      pitfall:
        'GX Works2에서 접점은 항상 왼쪽, 출력 코일 (Y20)은 반드시 오른쪽 모선 끝에만 배치합니다. 코일 오른쪽에 접점을 이어 붙일 수 없습니다.',
      analogy: 'Y20 = (X0 && X1 && !X2), Y21 = ((X0 || X1) && !X2) 불리언 논리식 그대로입니다.',
      shortcuts: ['F5 : a접점(LD/AND)', 'Shift+F5 : 병렬 a접점(OR)', 'F6 : b접점(LDI/ANI)', 'F7 : 출력 코일'],
      field: '양손 조작 프레스 안전장치(AND), 설비 전/후면 이중 시작 버튼(OR)의 가장 기본 토대입니다.',
      test: [
        'X0만 누르면 Y21(OR)만 켜지고, X0 고정 후 X1을 같이 누르면 Y20(AND)도 점등됩니다.',
        'X2(b접점)를 누르면 두 램프가 동시에 차단되는지 확인하세요.',
      ],
    },
  },

  // 02. 자기유지 회로 (시작 / 정지 우선)
  {
    id: 1,
    code: 'B-02',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[공통 기초] 모든 공장 필수',
    title: '02. [공통 기초] 자기유지 회로 (시작 · 정지 우선)',
    inputs: [
      { dev: 'X0', label: '시작 (START)', color: 'emerald' },
      { dev: 'X1', label: '정지 (STOP)', color: 'rose' },
    ],
    outputs: [{ dev: 'Y20', label: '모터 운전등', color: 'emerald' }],
    watchDevices: { Y: ['Y20'] },
    hasMotor: true,
    getMotor(s) {
      return s.Y.Y20
        ? { mode: 'cw', speed: '0.6s', badge: 'RUN (자기유지)', freq: '60.0 Hz', desc: 'X0에서 손을 떼도 Y20 자신의 a접점으로 운전 유지 중' }
        : { mode: 'stop', badge: 'STOP', freq: '0.0 Hz', desc: 'X0(시작)을 한 번 눌렀다 떼어 보세요.' };
    },
    scan(s) {
      s.Y.Y20 = Boolean((s.X.X0 || s.Y.Y20) && !s.X.X1);
    },
    renderLadder(s) {
      const h = 250;
      const merged = Boolean(s.X.X0 || s.Y.Y20);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={62} num="0" />
          <Wire x1={42} y1={62} x2={142} y2={62} on />
          <ContactA x={160} y={62} dev="X0" label="시작 (a)" on={s.X.X0} theme="green" />
          <Wire x1={178} y1={62} x2={290} y2={62} on={s.X.X0} />

          <Wire x1={42} y1={142} x2={142} y2={142} on />
          <ContactA x={160} y={142} dev="Y20" label="자기유지" on={s.Y.Y20} theme="blue" />
          <Wire x1={178} y1={142} x2={290} y2={142} on={s.Y.Y20} />

          <Wire x1={290} y1={62} x2={290} y2={142} on={s.Y.Y20} />
          <Dot x={290} y={62} on={merged} />
          <Wire x1={290} y1={62} x2={432} y2={62} on={merged} />
          <ContactB x={450} y={62} dev="X1" label="정지 (우선)" on={!s.X.X1} theme="red" />
          <Wire x1={468} y1={62} x2={690} y2={62} on={s.Y.Y20} />
          <Coil x={718} y={62} dev="Y20" label="모터 출력" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={62} x2={798} y2={62} on={s.Y.Y20} />

          <EndRung y={214} step={4} />
        </svg>
      );
    },
    note: {
      principle:
        '푸시버튼(X0)에서 손을 떼도 출력 코일 Y20 자신의 a접점을 병렬로 걸어 전류를 계속 유지합니다. 정지 버튼(X1 b접점)이 병렬 합류점 뒤에 직렬로 있어 동시 입력 시 정지가 우선(Stop Priority)됩니다.',
      pitfall:
        '정지 버튼(X1)을 자기유지(Y20) 줄 안쪽에만 넣으면 시작 버튼(X0)이 눌린 상태(고착)에서 정지가 안 먹힙니다. 안전을 위해 정지 b접점은 반드시 합류점 오른쪽 메인 라인에 둡니다.',
      analogy: '버튼 클릭으로 isRunning = true를 유지하고 정지 버튼으로 false로 끊는 가장 기본적인 상태 유지 패턴입니다.',
      shortcuts: ['F5 : 시작 a접점', 'Shift+F5 : 자기유지 병렬 접점', 'F6 : 정지 b접점', 'F7 : 출력 코일'],
      field: '컨베이어 연속 가동, 펌프·집진기 운전, M 릴레이 순차 스텝의 가장 기본 뼈대입니다.',
      test: [
        'X0를 짧게 눌렀다 떼어 Y20과 모터가 계속 유지되는지 확인하세요.',
        'X1(정지)을 누르면 즉시 차단되며, X0를 고정한 채 X1을 눌러도 정지가 우선됨을 확인하세요.',
      ],
    },
  },

  // 03. 정·역회전 인터록 회로 (STF/STR 상호잠금)
  {
    id: 2,
    code: 'B-03',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[공통 기초] 모든 공장 필수',
    title: '03. [공통 기초] 정·역회전 인터록 (STF/STR 상호잠금)',
    inputs: [
      { dev: 'X0', label: '정회전 (FWD)', color: 'blue' },
      { dev: 'X1', label: '역회전 (REV)', color: 'purple' },
      { dev: 'X2', label: '정지 (STOP)', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: 'STF 정회전', color: 'blue' },
      { dev: 'Y21', label: 'STR 역회전', color: 'purple' },
    ],
    watchDevices: { Y: ['Y20', 'Y21'] },
    hasMotor: true,
    getMotor(s) {
      if (s.Y.Y20) return { mode: 'cw', speed: '0.6s', badge: 'FWD (STF)', freq: '+60.0 Hz', desc: '정회전 중 — Y20 b접점이 역회전(Y21) 통로를 완벽 잠금' };
      if (s.Y.Y21) return { mode: 'ccw', speed: '0.6s', badge: 'REV (STR)', freq: '-60.0 Hz', desc: '역회전 중 — Y21 b접점이 정회전(Y20) 통로를 완벽 잠금' };
      return { mode: 'stop', badge: 'STOP', freq: '0.0 Hz', desc: '정회전(X0) 또는 역회전(X1)을 눌러 상호잠금을 확인하세요.' };
    },
    scan(s) {
      s.Y.Y20 = Boolean((s.X.X0 || s.Y.Y20) && !s.X.X2 && !s.Y.Y21);
      s.Y.Y21 = Boolean((s.X.X1 || s.Y.Y21) && !s.X.X2 && !s.Y.Y20);
    },
    renderLadder(s) {
      const h = 380;
      const m0 = Boolean(s.X.X0 || s.Y.Y20);
      const a0 = Boolean(m0 && !s.X.X2);
      const m1 = Boolean(s.X.X1 || s.Y.Y21);
      const a1 = Boolean(m1 && !s.X.X2);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={54} num="0" />
          <Wire x1={42} y1={54} x2={122} y2={54} on />
          <ContactA x={140} y={54} dev="X0" label="정회전" on={s.X.X0} theme="blue" />
          <Wire x1={158} y1={54} x2={245} y2={54} on={s.X.X0} />
          <Wire x1={42} y1={124} x2={122} y2={124} on />
          <ContactA x={140} y={124} dev="Y20" label="유지" on={s.Y.Y20} theme="blue" />
          <Wire x1={158} y1={124} x2={245} y2={124} on={s.Y.Y20} />
          <Wire x1={245} y1={54} x2={245} y2={124} on={s.Y.Y20} />
          <Dot x={245} y={54} on={m0} />
          <Wire x1={245} y1={54} x2={342} y2={54} on={m0} />
          <ContactB x={360} y={54} dev="X2" label="정지" on={!s.X.X2} theme="red" />
          <Wire x1={378} y1={54} x2={502} y2={54} on={a0} />
          <ContactB x={520} y={54} dev="Y21" label="역회전 인터록" on={!s.Y.Y21} theme="amber" />
          <Wire x1={538} y1={54} x2={690} y2={54} on={s.Y.Y20} />
          <Coil x={718} y={54} dev="Y20" label="STF 정회전" on={s.Y.Y20} theme="blue" />
          <Wire x1={746} y1={54} x2={798} y2={54} on={s.Y.Y20} />

          <RungNum y={210} num="5" />
          <Wire x1={42} y1={210} x2={122} y2={210} on />
          <ContactA x={140} y={210} dev="X1" label="역회전" on={s.X.X1} theme="purple" />
          <Wire x1={158} y1={210} x2={245} y2={210} on={s.X.X1} />
          <Wire x1={42} y1={280} x2={122} y2={280} on />
          <ContactA x={140} y={280} dev="Y21" label="유지" on={s.Y.Y21} theme="purple" />
          <Wire x1={158} y1={280} x2={245} y2={280} on={s.Y.Y21} />
          <Wire x1={245} y1={210} x2={245} y2={280} on={s.Y.Y21} />
          <Dot x={245} y={210} on={m1} />
          <Wire x1={245} y1={210} x2={342} y2={210} on={m1} />
          <ContactB x={360} y={210} dev="X2" label="정지" on={!s.X.X2} theme="red" />
          <Wire x1={378} y1={210} x2={502} y2={210} on={a1} />
          <ContactB x={520} y={210} dev="Y20" label="정회전 인터록" on={!s.Y.Y20} theme="amber" />
          <Wire x1={538} y1={210} x2={690} y2={210} on={s.Y.Y21} />
          <Coil x={718} y={210} dev="Y21" label="STR 역회전" on={s.Y.Y21} theme="purple" />
          <Wire x1={746} y1={210} x2={798} y2={210} on={s.Y.Y21} />

          <EndRung y={346} step={10} />
        </svg>
      );
    },
    note: {
      principle:
        '동시에 켜지면 안 되는 두 출력(Y20 정회전, Y21 역회전) 앞에 서로의 b접점을 교차 배치합니다. 한쪽이 켜져 있으면 반대쪽 출력 통로가 논리적으로 잠깁니다.',
      pitfall:
        'PLC 소프트웨어 인터록 외에 현장 대용량 모터(전자접촉기 MC)에는 반드시 하드웨어 보조 b접점 인터록도 이중으로 겁니다. 또한 급반전 충격을 막기 위해 현장에선 정지 후 0.5초 휴지 타이머를 추가하기도 합니다.',
      analogy: '멀티스레드 Mutex(상호 배제 락)로 두 리소스의 동시 진입을 원천 차단하는 구조입니다.',
      shortcuts: ['F6 : 상대 출력 b접점 인터록 삽입'],
      field: '인버터 정/역회전(STF/STR), 복동 실린더 전진/후진, 리프트 상승/하강의 필수 안전장치입니다.',
      test: [
        'X0로 정회전 중 X1(역회전)을 눌러도 Y20 b접점에 막혀 차단되는지 확인하세요.',
        'X2(정지)를 누른 뒤 X1을 눌러 역회전으로 안전하게 전환하세요.',
      ],
    },
  },

  // 04. 조그(JOG) + 연속 운전 분리 정석 (안전 버그 교정본)
  {
    id: 3,
    code: 'B-04',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[공통 기초] 복합 인터록 정석',
    title: '04. [공통 기초] 인칭(JOG) + 연속 자기유지 분리 정석',
    inputs: [
      { dev: 'X0', label: '연속 시작', color: 'emerald' },
      { dev: 'X1', label: '정지 (STOP)', color: 'rose' },
      { dev: 'X2', label: '조그 (JOG)', color: 'amber' },
    ],
    outputs: [
      { dev: 'M0', label: '연속유지 릴레이', color: 'blue' },
      { dev: 'Y20', label: '모터 출력', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20'], M: ['M0'] },
    hasMotor: true,
    getMotor(s) {
      if (!s.Y.Y20) return { mode: 'stop', badge: 'STOP', freq: '0.0 Hz', desc: 'X0(연속 유지)와 X2(누르는 동안만 조그)를 비교해 보세요.' };
      if (s.X.X2 && !s.M.M0) return { mode: 'cw', speed: '1.4s', badge: 'JOG (저속)', freq: '5.0 Hz', desc: '조그 운전 중 — M0가 꺼져 있어 손을 떼면 즉시 정지!' };
      return { mode: 'cw', speed: '0.6s', badge: 'RUN (연속)', freq: '60.0 Hz', desc: 'M0 자기유지 연속 운전 중' };
    },
    scan(s) {
      s.M.M0 = Boolean((s.X.X0 || s.M.M0) && !s.X.X1 && !s.X.X2);
      s.Y.Y20 = Boolean((s.M.M0 || s.X.X2) && !s.X.X1);
    },
    renderLadder(s) {
      const h = 365;
      const m0Or = Boolean(s.X.X0 || s.M.M0);
      const m0A1 = Boolean(m0Or && !s.X.X1);
      const yOr = Boolean(s.M.M0 || s.X.X2);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: M0 연속 자기유지 전용 */}
          <RungNum y={54} num="0" />
          <Wire x1={42} y1={54} x2={122} y2={54} on />
          <ContactA x={140} y={54} dev="X0" label="연속 시작" on={s.X.X0} theme="green" />
          <Wire x1={158} y1={54} x2={250} y2={54} on={s.X.X0} />
          <Wire x1={42} y1={124} x2={122} y2={124} on />
          <ContactA x={140} y={124} dev="M0" label="연속 유지" on={s.M.M0} theme="blue" />
          <Wire x1={158} y1={124} x2={250} y2={124} on={s.M.M0} />
          <Wire x1={250} y1={54} x2={250} y2={124} on={s.M.M0} />
          <Dot x={250} y={54} on={m0Or} />
          <Wire x1={250} y1={54} x2={342} y2={54} on={m0Or} />
          <ContactB x={360} y={54} dev="X1" label="정지" on={!s.X.X1} theme="red" />
          <Wire x1={378} y1={54} x2={492} y2={54} on={m0A1} />
          <ContactB x={510} y={54} dev="X2" label="조그시 해제" on={!s.X.X2} theme="amber" />
          <Wire x1={528} y1={54} x2={690} y2={54} on={s.M.M0} />
          <Coil x={718} y={54} dev="M0" label="연속 릴레이" on={s.M.M0} theme="blue" />
          <Wire x1={746} y1={54} x2={798} y2={54} on={s.M.M0} />

          {/* Rung 5: Y20 최종 출력 (연속 M0 OR 조그 X2) */}
          <RungNum y={204} num="5" />
          <Wire x1={42} y1={204} x2={122} y2={204} on />
          <ContactA x={140} y={204} dev="M0" label="연속 운전" on={s.M.M0} theme="blue" />
          <Wire x1={158} y1={204} x2={250} y2={204} on={s.M.M0} />
          <Wire x1={42} y1={274} x2={122} y2={274} on />
          <ContactA x={140} y={274} dev="X2" label="조그(비유지)" on={s.X.X2} theme="amber" />
          <Wire x1={158} y1={274} x2={250} y2={274} on={s.X.X2} />
          <Wire x1={250} y1={204} x2={250} y2={274} on={s.X.X2} />
          <Dot x={250} y={204} on={yOr} />
          <Wire x1={250} y1={204} x2={432} y2={204} on={yOr} />
          <ContactB x={450} y={204} dev="X1" label="정지" on={!s.X.X1} theme="red" />
          <Wire x1={468} y1={204} x2={690} y2={204} on={s.Y.Y20} />
          <Coil x={718} y={204} dev="Y20" label="모터 출력" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={204} x2={798} y2={204} on={s.Y.Y20} />

          <EndRung y={334} step={9} />
        </svg>
      );
    },
    note: {
      principle:
        '연속 자기유지(M0)와 최종 모터 출력(Y20)을 2개 랭으로 분리합니다. X2(조그)를 누르면 아래 랭으로 Y20만 바로 돌고 M0는 꺼져 있으므로, 조그에서 손을 떼는 순간 즉시 안전하게 멈춥니다.',
      pitfall:
        '⚠️ 최다 실물 사고 함정: 한 줄에 (Y20 && !X2) || X2로 짜면 불 대수 흡수법칙상 (Y20 || X2)와 동일해져, 실물 PLC에서 조그 손을 떼도 자기유지되어 모터가 안 멈춥니다! 반드시 M0와 Y20을 분리하세요.',
      analogy: '지속 상태(M0)와 일시 버튼(X2)을 분리한 뒤 최종 출력에서 OR 병합하는 X→M→Y 분리 정석입니다.',
      shortcuts: ['F5/F6 : M0 연속 유지 + X2 차단', 'Shift+F5 : 최종 출력 병렬 분기'],
      field: '설비 셋업 시 기구 간섭 확인, 컨베이어 미세 위치 정렬(인칭), 인버터 저속 테스트에 필수입니다.',
      test: [
        'X2(조그)를 꾹 눌렀다가 손을 떼어 즉시 멈추는지 확인하세요.',
        'X0(연속)로 연속 운전 중 X2를 눌렀다 떼면 M0가 해제되어 정지하는 것도 확인하세요.',
      ],
    },
  },

  // 05. SET / RST 래치 & SM402 초기화 (교수 교안 p.11~12 오류 교정)
  {
    id: 4,
    code: 'B-05',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[교수 교안 교정] 기본 래치',
    title: '05. [교수 교안 교정] SET / RST 래치 & SM402 초기화',
    inputs: [
      { dev: 'X0', label: 'SET (켜기)', color: 'emerald' },
      { dev: 'X1', label: 'RST (끄기)', color: 'rose' },
    ],
    outputs: [{ dev: 'Y20', label: '래치 출력', color: 'emerald' }],
    watchDevices: { Y: ['Y20'] },
    scan(s) {
      if (s.X.X0) s.Y.Y20 = true;
      if (s.X.X1 || s.SM402) s.Y.Y20 = false;
    },
    renderLadder(s) {
      const h = 330;
      const sm = Boolean(s.SM402 || s.fl.sm402 > 0);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={54} num="0" />
          <Wire x1={42} y1={54} x2={142} y2={54} on />
          <ContactA x={160} y={54} dev="X0" label="SET 입력" on={s.X.X0} theme="green" />
          <Wire x1={178} y1={54} x2={610} y2={54} on={s.X.X0} />
          <InstBox x={686} y={54} cmd="SET Y20" label="ON 유지(래치)" on={s.X.X0 || s.Y.Y20} liveText={s.Y.Y20 ? 'Y20 = ON' : 'Y20 = OFF'} theme="green" />
          <Wire x1={762} y1={54} x2={798} y2={54} on={s.X.X0} />

          <RungNum y={136} num="2" />
          <Wire x1={42} y1={136} x2={142} y2={136} on />
          <ContactA x={160} y={136} dev="X1" label="RST 입력" on={s.X.X1} theme="red" />
          <Wire x1={178} y1={136} x2={610} y2={136} on={s.X.X1} />
          <InstBox x={686} y={136} cmd="RST Y20" label="강제 OFF" on={s.X.X1} theme="red" />
          <Wire x1={762} y1={136} x2={798} y2={136} on={s.X.X1} />

          <RungNum y={218} num="4" />
          <Wire x1={42} y1={218} x2={142} y2={218} on />
          <ContactA x={160} y={218} dev="SM402" label="RUN 1스캔" on={sm} theme="purple" />
          <Wire x1={178} y1={218} x2={610} y2={218} on={sm} />
          <InstBox x={686} y={218} cmd="RST Y20" label="전원투입 초기화" on={sm} liveText={sm ? 'INIT PULSE!' : ''} theme="purple" />
          <Wire x1={762} y1={218} x2={798} y2={218} on={sm} />

          <EndRung y={294} step={6} />
        </svg>
      );
    },
    note: {
      principle:
        '병렬 자기유지 선 없이 [SET Y20]으로 1을 쓰고 [RST Y20]으로 0을 씁니다. SM402는 PLC가 RUN 될 때 딱 1스캔만 켜지는 초기화 특수 릴레이입니다.',
      pitfall:
        '교수 교안 p.12처럼 SET과 RST 입력을 둘 다 X0로 쓰면 같은 스캔 아래쪽 RST가 이겨서 영원히 안 켜집니다(반드시 X0/X1 분리!). 또한 SET/RST는 이중 코일이 아니므로 알람·스텝 유지에 자유롭게 쓰지만, 해제(RST) 조건을 빼먹지 않도록 주의하세요.',
      analogy: 'SET = (flag = true), RST = (flag = false), SM402 = useEffect(..., []) 최초 1회 초기화입니다.',
      shortcuts: ['F8 : [SET Y20] / [RST Y20]', 'SM402 : 최초 1스캔 ON'],
      field: '알람 래치(작업자가 리셋하기 전까지 유지), 장비 전원 투입 시 잔류 상태 일괄 초기화에 필수입니다.',
      test: [
        'X0를 눌러 Y20이 래치(유지)되는지 확인한 뒤, X1 또는 상단 "회로 초기화(SM402)"로 꺼지는지 확인하세요.',
      ],
    },
  },

  // 06. 펄스 엣지(↑) & 원버튼 토글 (QCPU 네이티브 FF)
  {
    id: 5,
    code: 'B-06',
    category: '1. 공통 기초 · 점등 · 인터록',
    tierBadge: '[공통 기초] 원버튼 토글',
    title: '06. [공통 기초] 상승 엣지(↑) & 원버튼 토글 (QCPU FF)',
    inputs: [
      { dev: 'X0', label: '원버튼 ON/OFF', color: 'purple' },
      { dev: 'X1', label: '수량 카운트(+1)', color: 'blue' },
    ],
    outputs: [
      { dev: 'Y20', label: '토글 램프(FF)', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20'], D: ['D0'] },
    scan(s) {
      if (risingEdge(s, 'B06_FF', Boolean(s.X.X0))) {
        s.Y.Y20 = !s.Y.Y20;
        s.fl.p1 = 6;
      }
      if (risingEdge(s, 'B06_INC', Boolean(s.X.X1))) {
        s.D.D0 += 1;
        s.fl.p2 = 6;
      }
    },
    renderLadder(s) {
      const h = 265;
      const p1 = Boolean(s.X.X0 || s.fl.p1 > 0);
      const p2 = Boolean(s.X.X1 || s.fl.p2 > 0);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={58} num="0" />
          <Wire x1={42} y1={58} x2={142} y2={58} on />
          <ContactRise x={160} y={58} dev="X0" label="상승엣지(↑)" on={p1} theme="purple" />
          <Wire x1={178} y1={58} x2={610} y2={58} on={p1} />
          <InstBox x={686} y={58} cmd="FF Y20" label="QCPU 원버튼 반전" on={p1 || s.Y.Y20} liveText={s.Y.Y20 ? 'Y20 = ON' : 'Y20 = OFF'} theme="green" />
          <Wire x1={762} y1={58} x2={798} y2={58} on={p1} />

          <RungNum y={146} num="3" />
          <Wire x1={42} y1={146} x2={142} y2={146} on />
          <ContactA x={160} y={146} dev="X1" label="제품 감지" on={s.X.X1} theme="blue" />
          <Wire x1={178} y1={146} x2={610} y2={146} on={s.X.X1} />
          <InstBox x={686} y={146} cmd="INCP D0" label="1스캔 +1 (폭주방지)" on={p2} liveText={`D0 = ${s.D.D0}`} theme="blue" />
          <Wire x1={762} y1={146} x2={798} y2={146} on={s.X.X1} />

          <EndRung y={226} step={6} />
        </svg>
      );
    },
    note: {
      principle:
        'PLC는 1초에 수백 번 스캔하므로, 버튼이 OFF→ON으로 바뀌는 딱 1스캔만 잡는 상승 엣지(|↑| LDP)나 명령어 뒤 P(INCP)가 없으면 램프가 고속 점멸하거나 수량이 순식간에 수백 개로 폭주합니다.',
      pitfall:
        'MELSEC-Q(SH-080809)의 공식 반전 명령은 [FF Y20]이며, [ALTP Y20]도 QnU에서 사용 가능합니다. 일반 [ALT]나 [INC]를 a접점과 쓰면 누르는 동안 매 스캔 실행되어 대형 오작동이 납니다.',
      analogy: 'while 루프가 아니라 단 1회만 발동하는 onClick 이벤트 핸들러입니다.',
      shortcuts: ['Shift+F7 : 상승 엣지(|↑|)', 'Shift+F8 : 하강 엣지(|↓|)', 'F8 : [FF Y20] / [INCP D0]'],
      field: '원버튼 작업등·모드 토글, 컨베이어 통과 수량 집계, 바코드/로봇 통신 1회 트리거에 매일 씁니다.',
      test: [
        'X0를 꾹 누르고 있어도 Y20이 딱 1번만 반전되는지 확인하세요.',
        'X1을 길게 눌러도 D0가 1씩만 정확히 증가하는지 확인하세요.',
      ],
    },
  },

  // 07. 온딜레이 타이머 (T0 K30 — 3.0초 지연 점등)
  {
    id: 6,
    code: 'B-07',
    category: '2. 타이머 · 점멸 · 카운터',
    tierBadge: '[공통 기초] 타이머 코일 정석',
    title: '07. [공통 기초] 온딜레이 타이머 (T0 K30 · 3초 지연 점등)',
    inputs: [
      { dev: 'X0', label: '시작 (START)', color: 'emerald' },
      { dev: 'X1', label: '정지 / 리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'M0', label: '운전 유지', color: 'blue' },
      { dev: 'Y20', label: '3초 뒤 점등', color: 'amber' },
    ],
    watchDevices: { Y: ['Y20'], M: ['M0'], T: ['T0'] },
    scan(s) {
      s.M.M0 = Boolean((s.X.X0 || s.M.M0) && !s.X.X1);
      const t0 = stepTimer(s, 'T0', s.M.M0, 30);
      s.Y.Y20 = t0.done;
    },
    renderLadder(s) {
      const h = 325;
      const m = Boolean(s.X.X0 || s.M.M0);
      const t0 = s.T.T0 || { acc: 0, preset: 30, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={56} num="0" />
          <Wire x1={42} y1={56} x2={122} y2={56} on />
          <ContactA x={140} y={56} dev="X0" label="시작" on={s.X.X0} theme="green" />
          <Wire x1={158} y1={56} x2={250} y2={56} on={s.X.X0} />
          <Wire x1={42} y1={134} x2={122} y2={134} on />
          <ContactA x={140} y={134} dev="M0" label="자기유지" on={s.M.M0} theme="blue" />
          <Wire x1={158} y1={134} x2={250} y2={134} on={s.M.M0} />
          <Wire x1={250} y1={56} x2={250} y2={134} on={s.M.M0} />
          <Dot x={250} y={56} on={m} />
          <Wire x1={250} y1={56} x2={342} y2={56} on={m} />
          <ContactB x={360} y={56} dev="X1" label="정지" on={!s.X.X1} theme="red" />
          <Wire x1={378} y1={56} x2={520} y2={56} on={s.M.M0} />
          <Dot x={520} y={56} on={s.M.M0} />
          <Wire x1={520} y1={56} x2={690} y2={56} on={s.M.M0} />
          <Coil x={718} y={56} dev="M0" label="운전 릴레이" on={s.M.M0} theme="blue" />
          <Wire x1={746} y1={56} x2={798} y2={56} on={s.M.M0} />

          {/* 병렬 분기 타이머 코일 (우측 모선 끝 정렬!) */}
          <Wire x1={520} y1={56} x2={520} y2={134} on={s.M.M0} />
          <Wire x1={520} y1={134} x2={620} y2={134} on={s.M.M0} />
          <TimerCoil x={686} y={134} cmd="T0 K30" label="3.0초" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={30} />
          <Wire x1={752} y1={134} x2={798} y2={134} on={t0.done} />

          <RungNum y={222} num="8" />
          <Wire x1={42} y1={222} x2={122} y2={222} on />
          <ContactA x={140} y={222} dev="T0" label="3초 완료" on={t0.done} theme="blue" />
          <Wire x1={158} y1={222} x2={690} y2={222} on={s.Y.Y20} />
          <Coil x={718} y={222} dev="Y20" label="지연 출력" on={s.Y.Y20} theme="amber" />
          <Wire x1={746} y1={222} x2={798} y2={222} on={s.Y.Y20} />

          <EndRung y={292} step={10} />
        </svg>
      );
    },
    note: {
      principle:
        '일반 타이머(T)는 100ms(0.1초) 단위입니다. GX Works2에서 F7 코일로 ( T0 K30 )을 입력하면 입력이 유지되는 3.0초 뒤에 T0 접점이 ON 되며, 입력이 끊기면 자동으로 0 초기화됩니다.',
      pitfall:
        'AI나 타사 교재가 타이머를 사각 박스 [T0 K30]로 그리는 경우가 많지만, MELSEC-Q GX Works2 Simple Ladder 정석은 반드시 둥근 코일 ( T0 K30 )입니다! 또한 타이머는 코일이므로 우측 모선 끝에 병렬 분기로 배치합니다.',
      analogy: 'JavaScript의 setTimeout(callback, 3000) + 입력 OFF 시 clearTimeout() 자동 초기화 조합입니다.',
      shortcuts: ['F7 입력 후 "T0 K30" 타이핑 (OUT T0 K30)'],
      field: '기동 전 3초 경고 부저, 실린더 압착 유지 시간, 모터 Y-Δ 기동 전환 시간에 매일 쓰입니다.',
      test: [
        'X0를 눌러 T0가 0 → 30(3.0초)까지 올라간 뒤 Y20이 점등되는지 확인하세요.',
        '중간에 X1을 누르면 T0가 즉시 0으로 자동 리셋됩니다.',
      ],
    },
  },

  // 08. 순차 기동 타이머 시퀀스 (0s -> 2s -> 4s, 기존 12번 Y20 누락 교정!)
  {
    id: 7,
    code: 'B-08',
    category: '2. 타이머 · 점멸 · 카운터',
    tierBadge: '[공통 기초] 다단 기동 정석',
    title: '08. [공통 기초] 순차 기동 타이머 (Y20 0s → Y21 2s → Y22 4s)',
    inputs: [
      { dev: 'X0', label: '라인 가동', color: 'emerald' },
      { dev: 'X1', label: '전체 정지', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: '1차 모터(0s)', color: 'emerald' },
      { dev: 'Y21', label: '2차 모터(2s)', color: 'blue' },
      { dev: 'Y22', label: '3차 모터(4s)', color: 'purple' },
    ],
    watchDevices: { Y: ['Y20', 'Y21', 'Y22'], T: ['T0', 'T1'] },
    scan(s) {
      s.Y.Y20 = Boolean((s.X.X0 || s.Y.Y20) && !s.X.X1);
      const t0 = stepTimer(s, 'T0', s.Y.Y20, 20);
      s.Y.Y21 = t0.done;
      const t1 = stepTimer(s, 'T1', s.Y.Y21, 20);
      s.Y.Y22 = t1.done;
    },
    renderLadder(s) {
      const h = 410;
      const m = Boolean(s.X.X0 || s.Y.Y20);
      const t0 = s.T.T0 || { acc: 0, preset: 20, coil: false, done: false };
      const t1 = s.T.T1 || { acc: 0, preset: 20, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: 1차 모터(Y20) + T0 K20 병렬 */}
          <RungNum y={50} num="0" />
          <Wire x1={42} y1={50} x2={122} y2={50} on />
          <ContactA x={140} y={50} dev="X0" label="라인 시작" on={s.X.X0} theme="green" />
          <Wire x1={158} y1={50} x2={245} y2={50} on={s.X.X0} />
          <Wire x1={42} y1={122} x2={122} y2={122} on />
          <ContactA x={140} y={122} dev="Y20" label="자기유지" on={s.Y.Y20} theme="green" />
          <Wire x1={158} y1={122} x2={245} y2={122} on={s.Y.Y20} />
          <Wire x1={245} y1={50} x2={245} y2={122} on={s.Y.Y20} />
          <Dot x={245} y={50} on={m} />
          <Wire x1={245} y1={50} x2={342} y2={50} on={m} />
          <ContactB x={360} y={50} dev="X1" label="전체 정지" on={!s.X.X1} theme="red" />
          <Wire x1={378} y1={50} x2={520} y2={50} on={s.Y.Y20} />
          <Dot x={520} y={50} on={s.Y.Y20} />
          <Wire x1={520} y1={50} x2={690} y2={50} on={s.Y.Y20} />
          <Coil x={718} y={50} dev="Y20" label="1차 모터(0s)" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={50} x2={798} y2={50} on={s.Y.Y20} />
          <Wire x1={520} y1={50} x2={520} y2={122} on={s.Y.Y20} />
          <Wire x1={520} y1={122} x2={620} y2={122} on={s.Y.Y20} />
          <TimerCoil x={686} y={122} cmd="T0 K20" label="2.0초" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={20} />
          <Wire x1={752} y1={122} x2={798} y2={122} on={t0.done} />

          {/* Rung 8: 2차 모터(Y21) + T1 K20 병렬 */}
          <RungNum y={208} num="8" />
          <Wire x1={42} y1={208} x2={122} y2={208} on />
          <ContactA x={140} y={208} dev="T0" label="2초 후" on={t0.done} theme="blue" />
          <Wire x1={158} y1={208} x2={520} y2={208} on={t0.done} />
          <Dot x={520} y={208} on={t0.done} />
          <Wire x1={520} y1={208} x2={690} y2={208} on={s.Y.Y21} />
          <Coil x={718} y={208} dev="Y21" label="2차 모터(2s)" on={s.Y.Y21} theme="blue" />
          <Wire x1={746} y1={208} x2={798} y2={208} on={s.Y.Y21} />
          <Wire x1={520} y1={208} x2={520} y2={276} on={t0.done} />
          <Wire x1={520} y1={276} x2={620} y2={276} on={t0.done} />
          <TimerCoil x={686} y={276} cmd="T1 K20" label="+2.0초" coilOn={t1.coil} done={t1.done} acc={t1.acc} preset={20} />
          <Wire x1={752} y1={276} x2={798} y2={276} on={t1.done} />

          {/* Rung 14: 3차 모터(Y22) */}
          <RungNum y={336} num="14" />
          <Wire x1={42} y1={336} x2={122} y2={336} on />
          <ContactA x={140} y={336} dev="T1" label="4초 후" on={t1.done} theme="purple" />
          <Wire x1={158} y1={336} x2={690} y2={336} on={s.Y.Y22} />
          <Coil x={718} y={336} dev="Y22" label="3차 모터(4s)" on={s.Y.Y22} theme="purple" />
          <Wire x1={746} y1={336} x2={798} y2={336} on={s.Y.Y22} />

          <EndRung y={386} step={16} />
        </svg>
      );
    },
    note: {
      principle:
        '대용량 모터 3대를 동시에 켜면 돌입전류로 차단기가 떨어집니다. 1차 모터(Y20)와 타이머(T0)를 병렬 분기해 2초 간격으로 Y20 → Y21 → Y22를 순차 기동합니다.',
      pitfall:
        '구버전 회로에서는 1차 코일을 (M0)로만 쓰고 (Y20) 코일을 빠뜨리는 실수가 있었습니다. 화면 래더에 그려진 출력 코일(Y20, Y21, Y22)이 실물 출력과 1:1 일치해야 합니다.',
      analogy: 'async/await로 await delay(2000)를 거쳐 단계별 서비스를 부팅하는 시퀀스입니다.',
      shortcuts: ['F7 : 코일과 타이머 병렬 출력 분기'],
      field: '다단 컨베이어 라인, 집진기+가공기+이송기 순차 가동 시 전력 피크 분산에 매일 쓰입니다.',
      test: [
        'X0를 1회 눌러 Y20(즉시) → Y21(2초) → Y22(4초) 순으로 점등되는지 확인하고, X1로 일괄 정지하세요.',
      ],
    },
  },
];
