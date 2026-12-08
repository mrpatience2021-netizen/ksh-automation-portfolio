'use client';

import React from 'react';
import {
  Coil,
  CompareContact,
  ContactA,
  ContactB,
  ContactRise,
  CounterCoil,
  Dot,
  EndRung,
  InstBox,
  LadderRails,
  RungNum,
  TimerCoil,
  Wire,
  risingEdge,
  stepCounter,
  stepTimer,
} from './ladderPrimitives';
import { CircuitDef } from './circuitTypes';

// ============================================================================
// Category 2 & 3 (Circuits 09 ~ 16)
// 카운터 · 플리커 점멸 · SM412 2진수 점멸 · [중소·셀 M릴레이] vs [대형·양산 D스텝] · 교육장 실물 공정
// 100% GX Works2 정석 규격: 모든 코일·타이머·카운터·응용명령은 우측 모선 끝에만 배치!
// ============================================================================
export const SEQUENCE_CIRCUITS: CircuitDef[] = [
  // 09. 카운터 (C0 K3) 및 리셋
  {
    id: 8,
    code: 'B-09',
    category: '2. 타이머 · 점멸 · 카운터',
    tierBadge: '[공통 기초] 카운터 코일 정석',
    title: '09. [공통 기초] 카운터 (C0 K3) & 리셋 (RST C0)',
    inputs: [
      { dev: 'X0', label: '제품감지 센서', color: 'blue' },
      { dev: 'X1', label: '카운터 리셋', color: 'rose' },
    ],
    outputs: [{ dev: 'Y20', label: '3개 포장완료', color: 'emerald' }],
    watchDevices: { Y: ['Y20'], C: ['C0'] },
    scan(s) {
      const c0 = stepCounter(s, 'C0', Boolean(s.X.X0), 3);
      s.Y.Y20 = c0.done;
      if (s.X.X1) {
        c0.acc = 0;
        c0.done = false;
      }
    },
    renderLadder(s) {
      const h = 325;
      const c0 = s.C.C0 || { acc: 0, preset: 3, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={54} num="0" />
          <Wire x1={42} y1={54} x2={142} y2={54} on />
          <ContactA x={160} y={54} dev="X0" label="제품 센서" on={s.X.X0} theme="blue" />
          <Wire x1={178} y1={54} x2={620} y2={54} on={s.X.X0} />
          <CounterCoil x={686} y={54} cmd="C0 K3" label="3개 카운트" done={c0.done} acc={c0.acc} preset={3} />
          <Wire x1={752} y1={54} x2={798} y2={54} on={c0.done} />

          <RungNum y={136} num="5" />
          <Wire x1={42} y1={136} x2={142} y2={136} on />
          <ContactA x={160} y={136} dev="C0" label="카운트 완료" on={c0.done} theme="green" />
          <Wire x1={178} y1={136} x2={690} y2={136} on={s.Y.Y20} />
          <Coil x={718} y={136} dev="Y20" label="포장 완료등" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={136} x2={798} y2={136} on={s.Y.Y20} />

          <RungNum y={218} num="7" />
          <Wire x1={42} y1={218} x2={142} y2={218} on />
          <ContactA x={160} y={218} dev="X1" label="리셋 버튼" on={s.X.X1} theme="red" />
          <Wire x1={178} y1={218} x2={610} y2={218} on={s.X.X1} />
          <InstBox x={686} y={218} cmd="RST C0" label="카운터 초기화" on={s.X.X1} theme="red" />
          <Wire x1={762} y1={218} x2={798} y2={218} on={s.X.X1} />

          <EndRung y={292} step={10} />
        </svg>
      );
    },
    note: {
      principle:
        '카운터(C)는 F7 코일 ( C0 K3 )로 작성하며 입력이 OFF→ON 될 때마다 1씩 누적됩니다. 타이머와 달리 입력이 꺼져도 값을 기억하므로 반드시 [RST C0]로 0 초기화해야 합니다.',
      pitfall:
        'GX Works2 F3 모니터에서 카운터 코일 (C0 K3)는 버튼을 누르는 순간이 아니라 현재값 ≥ 설정값(3/3)에 도달했을 때 파랗게 점등됩니다.',
      analogy: 'count++ 누적 후 count >= 3 조건을 체크하고, 리셋 버튼에서 count = 0 하는 구조입니다.',
      shortcuts: ['F7 : ( C0 K3 ) 카운터 코일', 'F8 : [RST C0] 초기화'],
      field: '트레이 적재 수량 카운트, 박스 포장 단위 배출, 반복 가공 횟수 제어에 매일 쓰입니다.',
      test: [
        'X0를 3번 눌러 C0가 3/3에 도달하며 Y20이 켜지는지 확인하고, X1로 리셋하세요.',
      ],
    },
  },

  // 10. 2-타이머 플리커(T0/T1) + 카운터(C0 K4) 1사이클 정지 정석 (모든 코일 우측 정렬!)
  {
    id: 9,
    code: 'B-10',
    category: '2. 타이머 · 점멸 · 카운터',
    tierBadge: '[공통 기초] 점멸·1사이클 정석',
    title: '10. [공통 기초] 2-타이머 점멸 플리커(T0/T1) + C0 K4 1사이클 정지',
    inputs: [
      { dev: 'X0', label: '시작 (START)', color: 'emerald' },
      { dev: 'X1', label: '강제 정지/리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'M0', label: '사이클 운전중', color: 'blue' },
      { dev: 'Y20', label: '1구간 점멸(2회)', color: 'emerald' },
      { dev: 'Y21', label: '2구간 점멸(2회)', color: 'amber' },
    ],
    watchDevices: { Y: ['Y20', 'Y21'], M: ['M0'], T: ['T0', 'T1'], C: ['C0'] },
    scan(s) {
      const c0PrevDone = Boolean(s.C.C0?.done);
      s.M.M0 = Boolean((s.X.X0 || s.M.M0) && !s.X.X1 && !c0PrevDone);

      const t0WasDone = Boolean(s.T.T0?.done);
      const t1WasDone = Boolean(s.T.T1?.done);
      const t0 = stepTimer(s, 'T0', Boolean(s.M.M0 && !t1WasDone), 5);
      const t1 = stepTimer(s, 'T1', Boolean(s.M.M0 && t0WasDone), 5);

      const c0 = stepCounter(s, 'C0', Boolean(t1.done), 4);

      s.Y.Y20 = Boolean(s.M.M0 && !t0.done && c0.acc < 2);
      s.Y.Y21 = Boolean(s.M.M0 && !t0.done && c0.acc >= 2 && c0.acc < 4);

      // 핵심 정석: M0가 꺼진 뒤(/M0)에 RST C0 실행 -> 실물 Q03UDE에서도 100% 1사이클 정지!
      if (!s.M.M0 || s.X.X1) {
        c0.acc = 0;
        c0.done = false;
      }
    },
    renderLadder(s) {
      const h = 560;
      const t0 = s.T.T0 || { acc: 0, preset: 5, coil: false, done: false };
      const t1 = s.T.T1 || { acc: 0, preset: 5, coil: false, done: false };
      const c0 = s.C.C0 || { acc: 0, preset: 4, done: false };
      const mOr = Boolean(s.X.X0 || s.M.M0);
      const mA1 = Boolean(mOr && !s.X.X1);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: M0 자기유지 */}
          <RungNum y={48} num="0" />
          <Wire x1={42} y1={48} x2={112} y2={48} on />
          <ContactA x={130} y={48} dev="X0" label="시작" on={s.X.X0} theme="green" />
          <Wire x1={148} y1={48} x2={220} y2={48} on={s.X.X0} />
          <Wire x1={42} y1={112} x2={112} y2={112} on />
          <ContactA x={130} y={112} dev="M0" label="유지" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={112} x2={220} y2={112} on={s.M.M0} />
          <Wire x1={220} y1={48} x2={220} y2={112} on={s.M.M0} />
          <Dot x={220} y={48} on={mOr} />
          <Wire x1={220} y1={48} x2={312} y2={48} on={mOr} />
          <ContactB x={330} y={48} dev="X1" label="정지" on={!s.X.X1} theme="red" />
          <Wire x1={348} y1={48} x2={462} y2={48} on={mA1} />
          <ContactB x={480} y={48} dev="C0" label="4회완료차단" on={!c0.done} theme="purple" />
          <Wire x1={498} y1={48} x2={690} y2={48} on={s.M.M0} />
          <Coil x={718} y={48} dev="M0" label="운전 릴레이" on={s.M.M0} theme="blue" />
          <Wire x1={746} y1={48} x2={798} y2={48} on={s.M.M0} />

          {/* Rung 5: T0 K5 (ON 0.5s) */}
          <RungNum y={180} num="5" />
          <Wire x1={42} y1={180} x2={112} y2={180} on />
          <ContactA x={130} y={180} dev="M0" label="운전" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={180} x2={252} y2={180} on={s.M.M0} />
          <ContactB x={270} y={180} dev="T1" label="재시작" on={!t1.done} theme="purple" />
          <Wire x1={288} y1={180} x2={620} y2={180} on={t0.coil} />
          <TimerCoil x={686} y={180} cmd="T0 K5" label="ON 0.5s" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={5} />
          <Wire x1={752} y1={180} x2={798} y2={180} on={t0.done} />

          {/* Rung 11: T1 K5 (OFF 0.5s) */}
          <RungNum y={248} num="11" />
          <Wire x1={42} y1={248} x2={112} y2={248} on />
          <ContactA x={130} y={248} dev="M0" label="운전" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={248} x2={252} y2={248} on={s.M.M0} />
          <ContactA x={270} y={248} dev="T0" label="0.5s후" on={t0.done} theme="amber" />
          <Wire x1={288} y1={248} x2={620} y2={248} on={t1.coil} />
          <TimerCoil x={686} y={248} cmd="T1 K5" label="OFF 0.5s" coilOn={t1.coil} done={t1.done} acc={t1.acc} preset={5} />
          <Wire x1={752} y1={248} x2={798} y2={248} on={t1.done} />

          {/* Rung 17: C0 K4 */}
          <RungNum y={316} num="17" />
          <Wire x1={42} y1={316} x2={112} y2={316} on />
          <ContactA x={130} y={316} dev="T1" label="1주기완료" on={t1.done} theme="purple" />
          <Wire x1={148} y1={316} x2={620} y2={316} on={t1.done} />
          <CounterCoil x={686} y={316} cmd="C0 K4" label="총 4회" done={c0.done} acc={c0.acc} preset={4} />
          <Wire x1={752} y1={316} x2={798} y2={316} on={c0.done} />

          {/* Rung 22: Y20 (0~1회) & Y21 (2~3회) — 각각 독립 랭으로 우측 모선 끝 정렬! */}
          <RungNum y={384} num="22" />
          <Wire x1={42} y1={384} x2={112} y2={384} on />
          <ContactA x={130} y={384} dev="M0" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={384} x2={242} y2={384} on={s.M.M0} />
          <ContactB x={260} y={384} dev="T0" label="점등구간" on={!t0.done} theme="green" />
          <Wire x1={278} y1={384} x2={379} y2={384} on={Boolean(s.M.M0 && !t0.done)} />
          <CompareContact x={440} y={384} expr="< C0 K2" label="0~1회" on={c0.acc < 2} />
          <Wire x1={501} y1={384} x2={690} y2={384} on={s.Y.Y20} />
          <Coil x={718} y={384} dev="Y20" label="1구간(2회)" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={384} x2={798} y2={384} on={s.Y.Y20} />

          <RungNum y={448} num="28" />
          <Wire x1={42} y1={448} x2={112} y2={448} on />
          <ContactA x={130} y={448} dev="M0" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={448} x2={242} y2={448} on={s.M.M0} />
          <ContactB x={260} y={448} dev="T0" label="점등구간" on={!t0.done} theme="amber" />
          <Wire x1={278} y1={448} x2={379} y2={448} on={Boolean(s.M.M0 && !t0.done)} />
          <CompareContact x={440} y={448} expr=">= C0 K2" label="2~3회" on={c0.acc >= 2 && c0.acc < 4} />
          <Wire x1={501} y1={448} x2={690} y2={448} on={s.Y.Y21} />
          <Coil x={718} y={448} dev="Y21" label="2구간(2회)" on={s.Y.Y21} theme="amber" />
          <Wire x1={746} y1={448} x2={798} y2={448} on={s.Y.Y21} />

          {/* Rung 34: 안전 리셋 (/M0 -> RST C0) */}
          <RungNum y={504} num="34" />
          <Wire x1={42} y1={504} x2={112} y2={504} on />
          <ContactB x={130} y={504} dev="M0" label="운전종료후" on={!s.M.M0} theme="red" />
          <Wire x1={148} y1={504} x2={610} y2={504} on={!s.M.M0} />
          <InstBox x={686} y={504} cmd="RST C0" label="안전 리셋" on={!s.M.M0} theme="red" />
          <Wire x1={762} y1={504} x2={798} y2={504} on={!s.M.M0} />

          <EndRung y={544} step={37} />
        </svg>
      );
    },
    note: {
      principle:
        'T0(ON 0.5s)와 T1(OFF 0.5s) 두 타이머 코일로 정밀한 점멸(플리커) 주기를 만들고, T1 완료마다 카운터 (C0 K4)를 올려 Y20 2회 → Y21 2회 점멸 후 정확히 1사이클만 돌고 자동 정지합니다.',
      pitfall:
        '🚨 실물 PLC 최다 함정: 마지막 랭을 [C0 ── RST C0]로 짜면 같은 스캔 안에 C0가 0으로 리셋되어 다음 스캔 Rung 0의 C0 b접점이 절대 열리지 않아 무한 반복됩니다! 반드시 [/M0 ── RST C0]로 M0가 꺼진 뒤 리셋하세요.',
      analogy: '타이머 루프 종료 신호를 상위 상태(M0=false)가 소비한 다음 스캔에서 카운터를 정리하는 안전 패턴입니다.',
      shortcuts: ['F7 : ( T0 K5 ) / ( C0 K4 ) 코일', 'F8 : [< C0 K2] / [RST C0]'],
      field: '경광등 교대 점멸, 반복 타격·에어블로우·세척 등 정해진 횟수만 점멸/반복 후 정지하는 공정에 매일 쓰입니다.',
      test: [
        'X0를 1회 눌렀다 떼세요 → Y20 2회, Y21 2회 점멸 후 M0가 자동으로 꺼지고 C0가 0으로 리셋됩니다.',
      ],
    },
  },

  // 11. [교수 교안 교정] SM412 1초 클럭 + 2진수 순차 점멸 (K1Y20, 소등 랭 + D1 나머지 교정!)
  {
    id: 10,
    code: 'B-11',
    category: '2. 타이머 · 점멸 · 카운터',
    tierBadge: '[교수 교안 교정] SM412 · K1Y20',
    title: '11. [교수 교안 교정] SM412 1초 점멸 & 2진수 순차 이동 (K1Y20)',
    inputs: [
      { dev: 'X0', label: '초기값(D0=8)', color: 'blue' },
      { dev: 'X1', label: '자동 점멸 ON', color: 'emerald', isSelector: true },
    ],
    outputs: [
      { dev: 'Y23', label: 'BIT3 (8)', color: 'rose' },
      { dev: 'Y22', label: 'BIT2 (4)', color: 'amber' },
      { dev: 'Y21', label: 'BIT1 (2)', color: 'blue' },
      { dev: 'Y20', label: 'BIT0 (1)', color: 'emerald' },
    ],
    initData: { D0: 8, D1: 0 },
    watchDevices: { Y: ['Y23', 'Y22', 'Y21', 'Y20'], D: ['D0', 'D1'] },
    scan(s) {
      if (risingEdge(s, 'B11_INIT', Boolean(s.X.X0))) {
        s.D.D0 = 8;
        s.D.D1 = 0;
        s.fl.p1 = 6;
      }
      const smRise = s.SM412 && !s.prevSM412;
      if (s.X.X1 && smRise) {
        // 실제 QCPU 16비트 나눗셈 / D0 K2 D0: 몫=D0, 나머지=D1 동시 기록!
        const rem = s.D.D0 % 2;
        const quot = Math.trunc(s.D.D0 / 2);
        s.D.D0 = quot;
        s.D.D1 = rem;
        s.fl.p2 = 5;
      }
      if (s.D.D0 < 1) {
        s.D.D0 = 8;
      }
      if (s.X.X1) {
        s.Y.Y20 = Boolean(s.D.D0 & 1);
        s.Y.Y21 = Boolean(s.D.D0 & 2);
        s.Y.Y22 = Boolean(s.D.D0 & 4);
        s.Y.Y23 = Boolean(s.D.D0 & 8);
      } else {
        // Rung 16: [/X1 -> MOV K0 K1Y20] 명시적 소등 랭!
        s.Y.Y20 = false;
        s.Y.Y21 = false;
        s.Y.Y22 = false;
        s.Y.Y23 = false;
      }
    },
    renderLadder(s) {
      const h = 420;
      const p1 = Boolean(s.X.X0 || s.fl.p1 > 0);
      const p2 = Boolean(s.fl.p2 > 0);
      const bin = (s.D.D0 || 0).toString(2).padStart(4, '0');
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={48} num="0" />
          <Wire x1={42} y1={48} x2={132} y2={48} on />
          <ContactRise x={150} y={48} dev="X0" label="초기값(↑)" on={p1} theme="blue" />
          <Wire x1={168} y1={48} x2={606} y2={48} on={p1} />
          <InstBox x={684} y={48} cmd="MOV K8 D0" label="D0 = 8 (1000₂)" on={p1} liveText={`D0=${s.D.D0}`} theme="blue" width={156} />
          <Wire x1={762} y1={48} x2={798} y2={48} on={p1} />

          <RungNum y={120} num="4" />
          <Wire x1={42} y1={120} x2={132} y2={120} on />
          <ContactA x={150} y={120} dev="X1" label="점멸 스위치" on={s.X.X1} theme="green" />
          <Wire x1={168} y1={120} x2={292} y2={120} on={s.X.X1} />
          <ContactRise x={310} y={120} dev="SM412" label="1초클럭(↑)" on={p2} theme="purple" />
          <Wire x1={328} y1={120} x2={606} y2={120} on={p2} />
          <InstBox x={684} y={120} cmd="/ D0 K2 D0" label="몫=D0 · 나머지=D1!" on={p2} liveText={`D1(나머지)=${s.D.D1}`} theme="purple" width={156} />
          <Wire x1={762} y1={120} x2={798} y2={120} on={p2} />

          <RungNum y={192} num="10" />
          <Wire x1={42} y1={192} x2={119} y2={192} on />
          <CompareContact x={180} y={192} expr="< D0 K1" label="0이 되면" on={s.D.D0 < 1} />
          <Wire x1={241} y1={192} x2={606} y2={192} on={s.D.D0 < 1} />
          <InstBox x={684} y={192} cmd="MOV K8 D0" label="다시 8로 순환" on={s.D.D0 < 1} theme="amber" width={156} />
          <Wire x1={762} y1={192} x2={798} y2={192} on={s.D.D0 < 1} />

          <RungNum y={264} num="15" />
          <Wire x1={42} y1={264} x2={132} y2={264} on />
          <ContactA x={150} y={264} dev="X1" label="출력 ON" on={s.X.X1} theme="green" />
          <Wire x1={168} y1={264} x2={606} y2={264} on={s.X.X1} />
          <InstBox x={684} y={264} cmd="MOV D0 K1Y20" label="Y23~Y20 동시출력" on={s.X.X1} liveText={`BIN ${bin}₂`} theme="green" width={156} />
          <Wire x1={762} y1={264} x2={798} y2={264} on={s.X.X1} />

          <RungNum y={334} num="19" />
          <Wire x1={42} y1={334} x2={132} y2={334} on />
          <ContactB x={150} y={334} dev="X1" label="정지 시 소등" on={!s.X.X1} theme="red" />
          <Wire x1={168} y1={334} x2={606} y2={334} on={!s.X.X1} />
          <InstBox x={684} y={334} cmd="MOV K0 K1Y20" label="명시적 소등(필수!)" on={!s.X.X1} theme="red" width={156} />
          <Wire x1={762} y1={334} x2={798} y2={334} on={!s.X.X1} />

          <EndRung y={392} step={23} />
        </svg>
      );
    },
    note: {
      principle:
        '교재 핵심 예제 교정본입니다. SM412(1초 클럭) 상승 엣지마다 D0를 2로 나누어 8(1000₂)→4(0100₂)→2(0010₂)→1(0001₂)로 이동시키고, K1Y20(Y20~Y23 4비트 묶음)에 바로 출력합니다.',
      pitfall:
        '⚠️ 교재/구버전의 2대 누락 교정: ① [/X1 → MOV K0 K1Y20] 소등 랭이 없으면 X1을 꺼도 마지막 램프가 그대로 켜져 있습니다! ② [/ D0 K2 D0]는 나머지(1)를 D1에 덮어쓰므로 D1에 다른 변수를 두면 안 됩니다.',
      analogy: 'setInterval(1000)으로 비트 우측 시프트(val >>= 1) 후 4비트 포트에 쓰고, 정지 시 0으로 클리어하는 구조입니다.',
      shortcuts: ['SM412 : 1초 클럭', 'K1Y20 : Y20~Y23 4비트 디지트 지정'],
      field: '경광등·상태표시등 순차 점멸과 2진수 비트 가중치(8·4·2·1) 감각을 익히는 대표 실습입니다.',
      test: [
        'X1(자동 점멸)을 고정 ON하면 1초마다 Y23 → Y22 → Y21 → Y20으로 점등이 이동하며, 1÷2 순간 D1=1(나머지)이 찍힙니다.',
        'X1 고정을 끄면 Rung 19(MOV K0 K1Y20)가 동작해 깔끔히 전체 소등됩니다.',
      ],
    },
  },

  // 12. [중소·셀 · M릴레이] I/O 버퍼 매핑 (X->M->Y) & 안전/모드 분리
  {
    id: 11,
    code: 'M-12',
    category: '3. M릴레이 vs D스텝 & 실습 공정',
    tierBadge: '[중소·셀 · M릴레이] X→M→Y 뼈대',
    title: '12. [중소·셀 · M릴레이] X→M→Y 매핑 & 안전(NC)/모드 분리',
    inputs: [
      { dev: 'X0', label: '비상정지 정상(NC)', color: 'rose', defaultHeld: true, isSelector: true },
      { dev: 'X1', label: 'AUTO 모드(ON)', color: 'blue', defaultHeld: true, isSelector: true },
      { dev: 'X2', label: '자동 운전 지령', color: 'emerald' },
      { dev: 'X3', label: '수동 조그 지령', color: 'amber' },
    ],
    outputs: [
      { dev: 'M0', label: 'SAFE_OK 버퍼', color: 'rose' },
      { dev: 'M1', label: 'AUTO 모드버퍼', color: 'blue' },
      { dev: 'Y20', label: '단일 출력코일', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20'], M: ['M0', 'M1', 'M20', 'M30'] },
    scan(s) {
      s.M.M0 = Boolean(s.X.X0);
      s.M.M1 = Boolean(s.X.X1);
      s.M.M20 = Boolean(s.X.X2);
      s.M.M30 = Boolean(s.X.X3);
      s.Y.Y20 = s.M.M0 && ((s.M.M1 && s.M.M20) || (!s.M.M1 && s.M.M30));
    },
    renderLadder(s) {
      const h = 385;
      const autoPath = Boolean(s.M.M0 && s.M.M1 && s.M.M20);
      const manPath = Boolean(s.M.M0 && !s.M.M1 && s.M.M30);
      const merged = autoPath || manPath;
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={50} num="0" />
          <Wire x1={42} y1={50} x2={132} y2={50} on />
          <ContactA x={150} y={50} dev="X0" label="E-STOP(NC)" on={s.X.X0} theme="red" />
          <Wire x1={168} y1={50} x2={690} y2={50} on={s.M.M0} />
          <Coil x={718} y={50} dev="M0" label="SAFE_OK" on={s.M.M0} theme="red" />
          <Wire x1={746} y1={50} x2={798} y2={50} on={s.M.M0} />

          <RungNum y={118} num="2" />
          <Wire x1={42} y1={118} x2={132} y2={118} on />
          <ContactA x={150} y={118} dev="X1" label="모드선택" on={s.X.X1} theme="blue" />
          <Wire x1={168} y1={118} x2={690} y2={118} on={s.M.M1} />
          <Coil x={718} y={118} dev="M1" label="AUTO모드" on={s.M.M1} theme="blue" />
          <Wire x1={746} y1={118} x2={798} y2={118} on={s.M.M1} />

          {/* Output Mapping Single Coil Y20 */}
          <RungNum y={196} num="4" />
          <Wire x1={42} y1={196} x2={132} y2={196} on />
          <ContactA x={150} y={196} dev="M0" label="SAFE_OK" on={s.M.M0} theme="red" />
          <Wire x1={168} y1={196} x2={240} y2={196} on={s.M.M0} />
          <Dot x={240} y={196} on={s.M.M0} />
          <Wire x1={240} y1={196} x2={302} y2={196} on={s.M.M0} />
          <ContactA x={320} y={196} dev="M1" label="AUTO" on={s.M.M1} theme="blue" />
          <Wire x1={338} y1={196} x2={452} y2={196} on={Boolean(s.M.M0 && s.M.M1)} />
          <ContactA x={470} y={196} dev="M20" label="자동(X2)" on={s.M.M20} theme="green" />
          <Wire x1={488} y1={196} x2={590} y2={196} on={autoPath} />

          <Wire x1={240} y1={196} x2={240} y2={270} on={s.M.M0} />
          <Wire x1={240} y1={270} x2={302} y2={270} on={s.M.M0} />
          <ContactB x={320} y={270} dev="M1" label="MANUAL" on={!s.M.M1} theme="amber" />
          <Wire x1={338} y1={270} x2={452} y2={270} on={Boolean(s.M.M0 && !s.M.M1)} />
          <ContactA x={470} y={270} dev="M30" label="수동(X3)" on={s.M.M30} theme="amber" />
          <Wire x1={488} y1={270} x2={590} y2={270} on={manPath} />

          <Wire x1={590} y1={196} x2={590} y2={270} on={manPath} />
          <Dot x={590} y={196} on={merged} />
          <Wire x1={590} y1={196} x2={690} y2={196} on={s.Y.Y20} />
          <Coil x={718} y={196} dev="Y20" label="단일 출력코일" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={196} x2={798} y2={196} on={s.Y.Y20} />

          <EndRung y={348} step={12} />
        </svg>
      );
    },
    note: {
      principle:
        '가장 직관적인 X → M → Y 3단 분리 뼈대입니다. 위에서 X를 M으로 받아 정리하고, 아래 출력부에서 자동(M20)과 수동(M30)을 합쳐 물리 출력(Y20) 코일을 딱 1번만 구동합니다.',
      pitfall:
        '비상정지(X0)는 단선 시 안전하게 멈추도록 하드웨어 NC(평상시 ON)로 배선하고 래더에서는 a접점(--| |--)으로 받습니다. 자동·수동 각각에 (Y20)을 두 번 쓰면 이중 코일 오동작이 납니다.',
      analogy: '하드웨어 핀(X/Y)과 내부 상태(M)를 분리해 유지보수성을 극대화하는 HAL 레이어입니다.',
      shortcuts: ['F5/F6 : 모드 분기', 'Ctrl+F : 이중 코일 검색'],
      field: '크기에 상관없이 모든 설비에서 가장 먼저 잡는 안전·모드·출력 단일화 표준 뼈대입니다.',
      test: [
        'X1(AUTO) ON 시 X2만 먹고 X3는 차단됨을, X1 OFF(MANUAL) 시 X3만 먹음을 확인하세요.',
        'X0(비상정지 NC) 고정을 끄면 자동·수동 모두 즉시 차단됩니다.',
      ],
    },
  },

  // 13. [중소·셀 · M릴레이] 센서 -> 타이머 -> 다음 공정 (직관 M0->M1->M2 버전!)
  {
    id: 12,
    code: 'M-13',
    category: '3. M릴레이 vs D스텝 & 실습 공정',
    tierBadge: '[중소·셀 · M릴레이] 직관 표준',
    title: '13. [중소·셀 · M릴레이] 센서 → 타이머 → 다음 공정 (M0→M1→M2)',
    inputs: [
      { dev: 'X0', label: '시작(제품감지)', color: 'emerald' },
      { dev: 'X1', label: '전진 완료센서', color: 'blue' },
      { dev: 'X2', label: '후진 완료센서', color: 'purple', defaultHeld: true, isSelector: true },
      { dev: 'X3', label: '전체 리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'M0', label: '1단계: 전진중', color: 'blue' },
      { dev: 'M1', label: '2단계: 1.5s안착', color: 'amber' },
      { dev: 'M2', label: '3단계: 복귀중', color: 'purple' },
      { dev: 'Y20', label: '실린더 전진SOL', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20'], M: ['M0', 'M1', 'M2'], T: ['T0'] },
    scan(s) {
      if (s.X.X3) {
        s.M.M0 = false;
        s.M.M1 = false;
        s.M.M2 = false;
      }
      // 1단계 M0: 시작(X0) -> 자기유지, 다음 단계(M1) 켜지면 꺼짐!
      s.M.M0 = Boolean((s.X.X0 && !s.M.M1 && !s.M.M2 || s.M.M0) && !s.M.M1 && !s.X.X3);
      // 2단계 M1: M0 + 전진센서(X1) -> 자기유지 + T0 1.5초 대기, 다음 단계(M2) 켜지면 꺼짐!
      s.M.M1 = Boolean(((s.M.M0 && s.X.X1) || s.M.M1) && !s.M.M2 && !s.X.X3);
      const t0 = stepTimer(s, 'T0', s.M.M1, 15);
      // 3단계 M2: M1 + T0 완료 -> 자기유지, 후진센서(X2) 닿으면 끝!
      s.M.M2 = Boolean(((s.M.M1 && t0.done) || s.M.M2) && !s.X.X2 && !s.X.X3);
      // 출력 Y20: 1단계(M0)와 2단계(M1) 동안만 전진 유지!
      s.Y.Y20 = Boolean(s.M.M0 || s.M.M1);
    },
    renderLadder(s) {
      const h = 490;
      const t0 = s.T.T0 || { acc: 0, preset: 15, coil: false, done: false };
      const m0Or = Boolean((s.X.X0 && !s.M.M1 && !s.M.M2) || s.M.M0);
      const m1Or = Boolean((s.M.M0 && s.X.X1) || s.M.M1);
      const m2Or = Boolean((s.M.M1 && t0.done) || s.M.M2);
      const yOr = Boolean(s.M.M0 || s.M.M1);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: 1단계 M0 (시작 -> 전진) */}
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={112} y2={46} on />
          <ContactA x={130} y={46} dev="X0" label="시작" on={s.X.X0} theme="green" />
          <Wire x1={148} y1={46} x2={240} y2={46} on={s.X.X0} />
          <Wire x1={42} y1={104} x2={112} y2={104} on />
          <ContactA x={130} y={104} dev="M0" label="1단계유지" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={104} x2={240} y2={104} on={s.M.M0} />
          <Wire x1={240} y1={46} x2={240} y2={104} on={s.M.M0} />
          <Dot x={240} y={46} on={m0Or} />
          <Wire x1={240} y1={46} x2={372} y2={46} on={m0Or} />
          <ContactB x={390} y={46} dev="M1" label="2단계시OFF" on={!s.M.M1} theme="amber" />
          <Wire x1={408} y1={46} x2={512} y2={46} on={Boolean(m0Or && !s.M.M1)} />
          <ContactB x={530} y={46} dev="X3" label="리셋" on={!s.X.X3} theme="red" />
          <Wire x1={548} y1={46} x2={690} y2={46} on={s.M.M0} />
          <Coil x={718} y={46} dev="M0" label="1단계:전진" on={s.M.M0} theme="blue" />
          <Wire x1={746} y1={46} x2={798} y2={46} on={s.M.M0} />

          {/* Rung 5: 2단계 M1 + 타이머 T0 K15 병렬 */}
          <RungNum y={168} num="5" />
          <Wire x1={42} y1={168} x2={112} y2={168} on />
          <ContactA x={130} y={168} dev="M0" label="1단계중" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={168} x2={212} y2={168} on={s.M.M0} />
          <ContactA x={230} y={168} dev="X1" label="전진센서" on={s.X.X1} theme="blue" />
          <Wire x1={248} y1={168} x2={310} y2={168} on={Boolean(s.M.M0 && s.X.X1)} />
          <Wire x1={42} y1={226} x2={112} y2={226} on />
          <ContactA x={130} y={226} dev="M1" label="2단계유지" on={s.M.M1} theme="amber" />
          <Wire x1={148} y1={226} x2={310} y2={226} on={s.M.M1} />
          <Wire x1={310} y1={168} x2={310} y2={226} on={s.M.M1} />
          <Dot x={310} y={168} on={m1Or} />
          <Wire x1={310} y1={168} x2={392} y2={168} on={m1Or} />
          <ContactB x={410} y={168} dev="M2" label="3단계시OFF" on={!s.M.M2} theme="purple" />
          <Wire x1={428} y1={168} x2={520} y2={168} on={s.M.M1} />
          <Dot x={520} y={168} on={s.M.M1} />
          <Wire x1={520} y1={168} x2={690} y2={168} on={s.M.M1} />
          <Coil x={718} y={168} dev="M1" label="2단계:안착" on={s.M.M1} theme="amber" />
          <Wire x1={746} y1={168} x2={798} y2={168} on={s.M.M1} />
          <Wire x1={520} y1={168} x2={520} y2={226} on={s.M.M1} />
          <Wire x1={520} y1={226} x2={620} y2={226} on={s.M.M1} />
          <TimerCoil x={686} y={226} cmd="T0 K15" label="1.5초대기" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={15} />
          <Wire x1={752} y1={226} x2={798} y2={226} on={t0.done} />

          {/* Rung 14: 3단계 M2 (T0 완료 -> 복귀, X2 닿으면 완료) */}
          <RungNum y={294} num="14" />
          <Wire x1={42} y1={294} x2={112} y2={294} on />
          <ContactA x={130} y={294} dev="M1" label="2단계중" on={s.M.M1} theme="amber" />
          <Wire x1={148} y1={294} x2={212} y2={294} on={s.M.M1} />
          <ContactA x={230} y={294} dev="T0" label="1.5s완료" on={t0.done} theme="blue" />
          <Wire x1={248} y1={294} x2={310} y2={294} on={Boolean(s.M.M1 && t0.done)} />
          <Wire x1={42} y1={352} x2={112} y2={352} on />
          <ContactA x={130} y={352} dev="M2" label="3단계유지" on={s.M.M2} theme="purple" />
          <Wire x1={148} y1={352} x2={310} y2={352} on={s.M.M2} />
          <Wire x1={310} y1={294} x2={310} y2={352} on={s.M.M2} />
          <Dot x={310} y={294} on={m2Or} />
          <Wire x1={310} y1={294} x2={462} y2={294} on={m2Or} />
          <ContactB x={480} y={294} dev="X2" label="후진센서끝" on={!s.X.X2} theme="purple" />
          <Wire x1={498} y1={294} x2={690} y2={294} on={s.M.M2} />
          <Coil x={718} y={294} dev="M2" label="3단계:복귀" on={s.M.M2} theme="purple" />
          <Wire x1={746} y1={294} x2={798} y2={294} on={s.M.M2} />

          {/* Rung 20: 출력 매핑 Y20 (M0 OR M1) */}
          <RungNum y={412} num="20" />
          <Wire x1={42} y1={412} x2={112} y2={412} on />
          <ContactA x={130} y={412} dev="M0" label="1단계" on={s.M.M0} theme="blue" />
          <Wire x1={148} y1={412} x2={240} y2={412} on={s.M.M0} />
          <Wire x1={42} y1={448} x2={112} y2={448} on />
          <ContactA x={130} y={448} dev="M1" label="2단계" on={s.M.M1} theme="amber" />
          <Wire x1={148} y1={448} x2={240} y2={448} on={s.M.M1} />
          <Wire x1={240} y1={412} x2={240} y2={448} on={s.M.M1} />
          <Dot x={240} y={412} on={yOr} />
          <Wire x1={240} y1={412} x2={690} y2={412} on={s.Y.Y20} />
          <Coil x={718} y={412} dev="Y20" label="실린더 전진" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={412} x2={798} y2={412} on={s.Y.Y20} />

          <EndRung y={474} step={24} />
        </svg>
      );
    },
    note: {
      principle:
        '가장 직관적인 X → M → Y 순차 자기유지 공식입니다! [이전 단계 M + 완료 조건(센서 또는 타이머)]로 다음 단계 M을 켜고, 다음 단계 M의 b접점으로 이전 단계를 끄며, 맨 아래에서 필요한 M만 묶어 Y20을 켭니다.',
      pitfall:
        '오늘 실습에서 헷갈렸던 포인트: 타이머(T0)는 자기 단계(M1) 코일과 병렬로 걸고, T0 완료 접점이 다음 단계(M2)를 켜게 만들면 끝! 다음 14번 회로(대형 설비 D100 버전)와 바로 비교해 보세요.',
      analogy: '릴레이 바통 터치(M0 → M1 → M2)처럼 앞 주자가 바통을 넘기면 뒤 주자가 켜지며 앞 주자를 끄는 방식입니다.',
      shortcuts: ['Shift+F5 : 자기유지 병렬', 'F6 : 다음단계 b접점 차단', 'F7 : ( T0 K15 ) 병렬 타이머'],
      field: '소·중형 자동화 셀(5~15공정)과 교육장 실습에서 F3 모니터 가독성이 가장 좋아 가장 많이 씁니다.',
      test: [
        'X2(후진센서) 고정을 푼 뒤 X0(시작) → M0·Y20 ON을 확인하세요.',
        'X1(전진센서)을 누르면 M0가 꺼지고 M1 + T0(1.5초) 시작 → 1.5초 뒤 M2 ON(Y20 OFF 복귀) → X2 누르면 완료!',
      ],
    },
  },

  // 14. [대형·양산 · D스텝] 센서 -> 타이머 -> 다음 공정 (13번과 1:1 비교용 D100 버전!)
  {
    id: 13,
    code: 'D-14',
    category: '3. M릴레이 vs D스텝 & 실습 공정',
    tierBadge: '[대형·양산 · D스텝] 13번 비교',
    title: '14. [대형·양산 · D스텝] 센서 → 타이머 → 다음 공정 (D100 비교)',
    inputs: [
      { dev: 'X0', label: '시작(제품감지)', color: 'emerald' },
      { dev: 'X1', label: '전진 완료센서', color: 'blue' },
      { dev: 'X2', label: '후진 완료센서', color: 'purple', defaultHeld: true, isSelector: true },
      { dev: 'X3', label: '전체 리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: '실린더 전진SOL', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20'], T: ['T0'], D: ['D100'] },
    renderVisual(s) {
      const steps = [
        { k: 0, name: 'K0 · 대기', hint: 'X0 시작 대기' },
        { k: 10, name: 'K10 · 전진', hint: 'Y20 ON → X1 대기' },
        { k: 20, name: 'K20 · 1.5s안착', hint: 'T0 카운트 중' },
        { k: 30, name: 'K30 · 복귀', hint: 'Y20 OFF → X2 끝' },
      ];
      return (
        <div className="p-3 rounded-2xl bg-[#141923] text-white border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-sky-300 font-bold">대형 설비 STEP (D100)</span>
            <span className="px-2 py-0.5 rounded bg-[#2563EB] text-white font-bold">D100 = K{s.D.D100}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {steps.map((st) => (
              <div
                key={st.k}
                className={`p-2 rounded-xl border text-[10.5px] ${
                  s.D.D100 === st.k ? 'bg-[#2563EB]/30 border-[#2563EB] text-white' : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <div className="font-mono font-bold">{st.name}</div>
                <div className="text-[9.5px] opacity-85">{st.hint}</div>
              </div>
            ))}
          </div>
        </div>
      );
    },
    scan(s) {
      if (s.X.X3) s.D.D100 = 0;
      if (s.D.D100 === 0 && s.X.X0) s.D.D100 = 10;
      if (s.D.D100 === 10 && s.X.X1) s.D.D100 = 20;
      const t0 = stepTimer(s, 'T0', s.D.D100 === 20, 15);
      if (s.D.D100 === 20 && t0.done) s.D.D100 = 30;
      if (s.D.D100 === 30 && s.X.X2) s.D.D100 = 0;
      s.Y.Y20 = s.D.D100 === 10 || s.D.D100 === 20;
    },
    renderLadder(s) {
      const h = 540;
      const t0 = s.T.T0 || { acc: 0, preset: 15, coil: false, done: false };
      const st0 = s.D.D100 === 0;
      const st10 = s.D.D100 === 10;
      const st20 = s.D.D100 === 20;
      const st30 = s.D.D100 === 30;
      const yOr = st10 || st20;
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: 전체 리셋 X3 -> MOV K0 D100 */}
          <RungNum y={42} num="0" />
          <Wire x1={42} y1={42} x2={132} y2={42} on />
          <ContactA x={150} y={42} dev="X3" label="전체리셋" on={s.X.X3} theme="red" />
          <Wire x1={168} y1={42} x2={606} y2={42} on={s.X.X3} />
          <InstBox x={684} y={42} cmd="MOV K0 D100" label="스텝 0 초기화" on={s.X.X3} theme="red" width={156} />
          <Wire x1={762} y1={42} x2={798} y2={42} on={s.X.X3} />

          <RungNum y={108} num="4" />
          <Wire x1={42} y1={108} x2={99} y2={108} on />
          <CompareContact x={160} y={108} expr="= D100 K0" label="대기" on={st0} />
          <Wire x1={221} y1={108} x2={312} y2={108} on={st0} />
          <ContactA x={330} y={108} dev="X0" label="시작" on={s.X.X0} theme="green" />
          <Wire x1={348} y1={108} x2={606} y2={108} on={Boolean(st0 && s.X.X0)} />
          <InstBox x={684} y={108} cmd="MOV K10 D100" label="→ 1단계(10)" on={Boolean(st0 && s.X.X0)} theme="blue" width={156} />
          <Wire x1={762} y1={108} x2={798} y2={108} on={Boolean(st0 && s.X.X0)} />

          <RungNum y={174} num="11" />
          <Wire x1={42} y1={174} x2={99} y2={174} on />
          <CompareContact x={160} y={174} expr="= D100 K10" label="전진" on={st10} />
          <Wire x1={221} y1={174} x2={312} y2={174} on={st10} />
          <ContactA x={330} y={174} dev="X1" label="전진센서" on={s.X.X1} theme="blue" />
          <Wire x1={348} y1={174} x2={606} y2={174} on={Boolean(st10 && s.X.X1)} />
          <InstBox x={684} y={174} cmd="MOV K20 D100" label="→ 2단계(20)" on={Boolean(st10 && s.X.X1)} theme="amber" width={156} />
          <Wire x1={762} y1={174} x2={798} y2={174} on={Boolean(st10 && s.X.X1)} />

          <RungNum y={240} num="18" />
          <Wire x1={42} y1={240} x2={99} y2={240} on />
          <CompareContact x={160} y={240} expr="= D100 K20" label="안착대기" on={st20} />
          <Wire x1={221} y1={240} x2={620} y2={240} on={st20} />
          <TimerCoil x={686} y={240} cmd="T0 K15" label="1.5초" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={15} />
          <Wire x1={752} y1={240} x2={798} y2={240} on={t0.done} />

          <RungNum y={306} num="25" />
          <Wire x1={42} y1={306} x2={99} y2={306} on />
          <CompareContact x={160} y={306} expr="= D100 K20" on={st20} />
          <Wire x1={221} y1={306} x2={312} y2={306} on={st20} />
          <ContactA x={330} y={306} dev="T0" label="1.5s완료" on={t0.done} theme="blue" />
          <Wire x1={348} y1={306} x2={606} y2={306} on={st20 && t0.done} />
          <InstBox x={684} y={306} cmd="MOV K30 D100" label="→ 3단계(30)" on={st20 && t0.done} theme="purple" width={156} />
          <Wire x1={762} y1={306} x2={798} y2={306} on={st20 && t0.done} />

          <RungNum y={372} num="32" />
          <Wire x1={42} y1={372} x2={99} y2={372} on />
          <CompareContact x={160} y={372} expr="= D100 K30" label="복귀" on={st30} />
          <Wire x1={221} y1={372} x2={312} y2={372} on={st30} />
          <ContactA x={330} y={372} dev="X2" label="후진센서" on={s.X.X2} theme="purple" />
          <Wire x1={348} y1={372} x2={606} y2={372} on={Boolean(st30 && s.X.X2)} />
          <InstBox x={684} y={372} cmd="MOV K0 D100" label="→ 대기(0)" on={Boolean(st30 && s.X.X2)} theme="green" width={156} />
          <Wire x1={762} y1={372} x2={798} y2={372} on={Boolean(st30 && s.X.X2)} />

          {/* 출력부 병렬: [= D100 K10] OR [= D100 K20] -> (Y20) */}
          <RungNum y={440} num="39" />
          <Wire x1={42} y1={440} x2={99} y2={440} on />
          <CompareContact x={160} y={440} expr="= D100 K10" on={st10} />
          <Wire x1={221} y1={440} x2={290} y2={440} on={st10} />
          <Wire x1={42} y1={484} x2={99} y2={484} on />
          <CompareContact x={160} y={484} expr="= D100 K20" on={st20} />
          <Wire x1={221} y1={484} x2={290} y2={484} on={st20} />
          <Wire x1={290} y1={440} x2={290} y2={484} on={st20} />
          <Dot x={290} y={440} on={yOr} />
          <Wire x1={290} y1={440} x2={690} y2={440} on={s.Y.Y20} />
          <Coil x={718} y={440} dev="Y20" label="실린더 전진" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={440} x2={798} y2={440} on={s.Y.Y20} />

          <EndRung y={520} step={46} />
        </svg>
      );
    },
    note: {
      principle:
        '13번(M릴레이 방식)과 완전히 똑같은 동작을 대형 공장 표준인 D100 정수 스텝(0→10→20→30)으로 짠 비교판입니다. 자기유지 선이나 이전 스텝 끄기(b접점)가 전혀 필요 없고 숫자만 바꿔주면 됩니다.',
      pitfall:
        '5~10단계 작은 설비는 13번(M릴레이)이 눈으로 보기 훨씬 편합니다. 또한 D스텝을 실전에 쓸 때 앞·뒤 센서(X0·X1)가 동시에 켜져 있으면 1스캔 만에 두 단계를 건너뛸 수 있으므로, 현장에선 스텝을 역순(30→20→10→0)으로 배치하거나 전환 버퍼(D101→D100)를 둡니다.',
      analogy: '13번이 boolean 플래그 여러 개(step1, step2, step3)라면, 14번은 enum step = 0 | 10 | 20 | 30 변수 1개입니다.',
      shortcuts: ['F8 : [= D100 K10] / [MOV K20 D100]'],
      field: '2차전지 조립·활성화, 반도체 핸들러 등 수십 개 공정이 이어지는 대형 양산 라인 표준입니다.',
      test: [
        '13번과 똑같이 X2 고정 해제 → X0 → X1 → 1.5초 대기 → X2 순으로 눌러보며 M방식과 D방식의 차이를 체감해 보세요.',
      ],
    },
  },

  // 15. [교육장 실습 · M릴레이] 공급·송출 실린더 + 컨베이어 셀 (plc 실습.gxw 직관 M1->M2->M3->M4 버전!)
  {
    id: 14,
    code: 'P-15',
    category: '3. M릴레이 vs D스텝 & 실습 공정',
    tierBadge: '[교육장 실습 · M릴레이] plc 실습.gxw',
    title: '15. [교육장 실습 · M릴레이] 공급·송출 실린더 + 컨베이어 (M1→M4)',
    inputs: [
      { dev: 'X0', label: 'PB1 시작', color: 'emerald' },
      { dev: 'X1', label: '공급후진센서', color: 'blue', defaultHeld: true, isSelector: true },
      { dev: 'X2', label: '공급전진센서', color: 'blue' },
      { dev: 'X3', label: '송출후진센서', color: 'purple', defaultHeld: true, isSelector: true },
      { dev: 'X4', label: '송출전진센서', color: 'purple' },
      { dev: 'X5', label: 'PB3 정지/리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: '공급전진', color: 'blue' },
      { dev: 'Y21', label: '공급후진', color: 'amber' },
      { dev: 'Y22', label: '송출전진', color: 'purple' },
      { dev: 'Y23', label: '송출후진', color: 'amber' },
      { dev: 'Y24', label: '컨베이어', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20', 'Y21', 'Y22', 'Y23', 'Y24'], M: ['M1', 'M2', 'M3', 'M4'], T: ['T0', 'T1'] },
    renderVisual(s) {
      const supplyExt = s.X.X2 ? 100 : s.Y.Y20 ? 55 : 0;
      const ejectExt = s.X.X4 ? 100 : s.Y.Y22 ? 55 : 0;
      const curText = s.M.M1
        ? 'M1: 공급전진(Y20) → X2 대기'
        : s.M.M2
        ? 'M2: 0.5s안착 후 공급후진(Y21) → X1 대기'
        : s.M.M3
        ? 'M3: 송출전진(Y22) → X4 대기'
        : s.M.M4
        ? 'M4: 송출후진(Y23) + 컨베이어 2s(Y24)'
        : '대기 (X1·X3 원점 확인 후 PB1 시작)';
      return (
        <div className="p-3.5 rounded-2xl bg-[#141923] text-white border border-white/10 space-y-2.5 text-[11px]">
          <div className="flex items-center justify-between font-mono">
            <span className="text-sky-300 font-bold">Q03UDE 실물 셀 (M1→M4)</span>
            <span className="px-2 py-0.5 rounded bg-[#2563EB] text-white font-bold">
              {s.M.M1 ? 'M1' : s.M.M2 ? 'M2' : s.M.M3 ? 'M3' : s.M.M4 ? 'M4' : 'WAIT'}
            </span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-300">{curText}</div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-300">
              <span>공급 실린더 (Y20/Y21)</span>
              <span>{s.X.X2 ? '전진끝(X2)' : s.X.X1 ? '후진끝(X1)' : '이동중'}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-300 rounded-full" style={{ width: `${Math.max(12, supplyExt)}%` }} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-300">
              <span>송출 실린더 (Y22/Y23)</span>
              <span>{s.X.X4 ? '전진끝(X4)' : s.X.X3 ? '후진끝(X3)' : '이동중'}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-purple-500 transition-all duration-300 rounded-full" style={{ width: `${Math.max(12, ejectExt)}%` }} />
            </div>
          </div>
          <div className={`px-2.5 py-1.5 rounded-xl border font-mono text-[10.5px] flex items-center justify-between ${s.Y.Y24 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-white/5 border-white/10 text-slate-400'}`}>
            <span>컨베이어 벨트 (Y24)</span>
            <span className="font-bold">{s.Y.Y24 ? '▶▶ 이송 중 (T1)' : '■ 정지'}</span>
          </div>
        </div>
      );
    },
    scan(s) {
      if (s.X.X5) {
        s.M.M1 = false;
        s.M.M2 = false;
        s.M.M3 = false;
        s.M.M4 = false;
      }
      const idle = !s.M.M1 && !s.M.M2 && !s.M.M3 && !s.M.M4;
      const startTrig = risingEdge(s, 'P15_PB1', Boolean(s.X.X0)) && idle && s.X.X1 && s.X.X3;
      // M1: 공급전진 -> X2 닿으면 M2
      s.M.M1 = Boolean((startTrig || s.M.M1) && !s.M.M2 && !s.X.X5);
      // M2: 0.5초 안착(T0) 후 공급후진 -> X1 닿으면 M3
      s.M.M2 = Boolean(((s.M.M1 && s.X.X2) || s.M.M2) && !s.M.M3 && !s.X.X5);
      const t0 = stepTimer(s, 'T0', s.M.M2, 5);
      // M3: 송출전진 -> X4 닿으면 M4
      s.M.M3 = Boolean(((s.M.M2 && t0.done && s.X.X1) || s.M.M3) && !s.M.M4 && !s.X.X5);
      // M4: 송출후진(X3 확인) + 컨베이어 2초(T1) 후 종료!
      const t1PrevDone = Boolean(s.T.T1?.done);
      s.M.M4 = Boolean(((s.M.M3 && s.X.X4) || s.M.M4) && !t1PrevDone && !s.X.X5);
      stepTimer(s, 'T1', Boolean(s.M.M4 && s.X.X3), 20);

      // 하단 단일 출력 매핑 (X -> M -> Y 정석!)
      s.Y.Y20 = s.M.M1;
      s.Y.Y21 = Boolean(s.M.M2 && t0.done && !s.X.X1);
      s.Y.Y22 = s.M.M3;
      s.Y.Y23 = Boolean(s.M.M4 && !s.X.X3);
      s.Y.Y24 = Boolean(s.M.M4 && s.X.X3);
    },
    renderLadder(s) {
      const h = 590;
      const t0 = s.T.T0 || { acc: 0, preset: 5, coil: false, done: false };
      const t1 = s.T.T1 || { acc: 0, preset: 20, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: M1 (PB1+원점 -> 공급전진) */}
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={102} y2={46} on />
          <ContactRise x={120} y={46} dev="X0" label="PB1(↑)" on={s.X.X0} theme="green" />
          <Wire x1={138} y1={46} x2={192} y2={46} on={s.X.X0} />
          <ContactA x={210} y={46} dev="X1" label="공급후진" on={s.X.X1} theme="blue" />
          <Wire x1={228} y1={46} x2={282} y2={46} on={Boolean(s.X.X0 && s.X.X1)} />
          <ContactA x={300} y={46} dev="X3" label="송출후진" on={s.X.X3} theme="purple" />
          <Wire x1={318} y1={46} x2={370} y2={46} on={Boolean(s.X.X0 && s.X.X1 && s.X.X3)} />
          <Wire x1={42} y1={102} x2={102} y2={102} on />
          <ContactA x={120} y={102} dev="M1" label="M1유지" on={s.M.M1} theme="blue" />
          <Wire x1={138} y1={102} x2={370} y2={102} on={s.M.M1} />
          <Wire x1={370} y1={46} x2={370} y2={102} on={s.M.M1} />
          <Dot x={370} y={46} on={s.M.M1} />
          <Wire x1={370} y1={46} x2={442} y2={46} on={s.M.M1} />
          <ContactB x={460} y={46} dev="M2" label="다음시OFF" on={!s.M.M2} theme="amber" />
          <Wire x1={478} y1={46} x2={542} y2={46} on={Boolean(s.M.M1 && !s.M.M2)} />
          <ContactB x={560} y={46} dev="X5" label="PB3리셋" on={!s.X.X5} theme="red" />
          <Wire x1={578} y1={46} x2={690} y2={46} on={s.M.M1} />
          <Coil x={718} y={46} dev="M1" label="1:공급전진" on={s.M.M1} theme="blue" />
          <Wire x1={746} y1={46} x2={798} y2={46} on={s.M.M1} />

          {/* Rung 8: M2 + T0 K5 병렬 (우측 정렬!) */}
          <RungNum y={162} num="8" />
          <Wire x1={42} y1={162} x2={102} y2={162} on />
          <ContactA x={120} y={162} dev="M1" on={s.M.M1} theme="blue" />
          <Wire x1={138} y1={162} x2={192} y2={162} on={s.M.M1} />
          <ContactA x={210} y={162} dev="X2" label="공급전진센서" on={s.X.X2} theme="blue" />
          <Wire x1={228} y1={162} x2={290} y2={162} on={Boolean(s.M.M1 && s.X.X2)} />
          <Wire x1={42} y1={218} x2={102} y2={218} on />
          <ContactA x={120} y={218} dev="M2" label="M2유지" on={s.M.M2} theme="amber" />
          <Wire x1={138} y1={218} x2={290} y2={218} on={s.M.M2} />
          <Wire x1={290} y1={162} x2={290} y2={218} on={s.M.M2} />
          <Dot x={290} y={162} on={s.M.M2} />
          <Wire x1={290} y1={162} x2={372} y2={162} on={s.M.M2} />
          <ContactB x={390} y={162} dev="M3" label="다음시OFF" on={!s.M.M3} theme="purple" />
          <Wire x1={408} y1={162} x2={452} y2={162} on={Boolean(s.M.M2 && !s.M.M3)} />
          <ContactB x={470} y={162} dev="X5" label="리셋" on={!s.X.X5} theme="red" />
          <Wire x1={488} y1={162} x2={540} y2={162} on={s.M.M2} />
          <Dot x={540} y={162} on={s.M.M2} />
          <Wire x1={540} y1={162} x2={690} y2={162} on={s.M.M2} />
          <Coil x={718} y={162} dev="M2" label="2:공급후진" on={s.M.M2} theme="amber" />
          <Wire x1={746} y1={162} x2={798} y2={162} on={s.M.M2} />
          <Wire x1={540} y1={162} x2={540} y2={218} on={s.M.M2} />
          <Wire x1={540} y1={218} x2={620} y2={218} on={s.M.M2} />
          <TimerCoil x={686} y={218} cmd="T0 K5" label="0.5s안착" coilOn={t0.coil} done={t0.done} acc={t0.acc} preset={5} />
          <Wire x1={752} y1={218} x2={798} y2={218} on={t0.done} />

          {/* Rung 17: M3 (T0완료+X1후진 -> 송출전진) */}
          <RungNum y={280} num="17" />
          <Wire x1={42} y1={280} x2={102} y2={280} on />
          <ContactA x={120} y={280} dev="M2" on={s.M.M2} theme="amber" />
          <Wire x1={138} y1={280} x2={192} y2={280} on={s.M.M2} />
          <ContactA x={210} y={280} dev="T0" label="0.5s후" on={t0.done} theme="blue" />
          <Wire x1={228} y1={280} x2={282} y2={280} on={Boolean(s.M.M2 && t0.done)} />
          <ContactA x={300} y={280} dev="X1" label="공급후진끝" on={s.X.X1} theme="blue" />
          <Wire x1={318} y1={280} x2={370} y2={280} on={Boolean(s.M.M2 && t0.done && s.X.X1)} />
          <Wire x1={42} y1={336} x2={102} y2={336} on />
          <ContactA x={120} y={336} dev="M3" label="M3유지" on={s.M.M3} theme="purple" />
          <Wire x1={138} y1={336} x2={370} y2={336} on={s.M.M3} />
          <Wire x1={370} y1={280} x2={370} y2={336} on={s.M.M3} />
          <Dot x={370} y={280} on={s.M.M3} />
          <Wire x1={370} y1={280} x2={442} y2={280} on={s.M.M3} />
          <ContactB x={460} y={280} dev="M4" label="다음시OFF" on={!s.M.M4} theme="green" />
          <Wire x1={478} y1={280} x2={542} y2={280} on={Boolean(s.M.M3 && !s.M.M4)} />
          <ContactB x={560} y={280} dev="X5" label="PB3리셋" on={!s.X.X5} theme="red" />
          <Wire x1={578} y1={280} x2={690} y2={280} on={s.M.M3} />
          <Coil x={718} y={280} dev="M3" label="3:송출전진" on={s.M.M3} theme="purple" />
          <Wire x1={746} y1={280} x2={798} y2={280} on={s.M.M3} />

          {/* Rung 24: M4 (X4송출전진 -> 송출후진+컨베이어, T1 2초 후 종료) */}
          <RungNum y={396} num="24" />
          <Wire x1={42} y1={396} x2={102} y2={396} on />
          <ContactA x={120} y={396} dev="M3" on={s.M.M3} theme="purple" />
          <Wire x1={138} y1={396} x2={192} y2={396} on={s.M.M3} />
          <ContactA x={210} y={396} dev="X4" label="송출전진센서" on={s.X.X4} theme="purple" />
          <Wire x1={228} y1={396} x2={290} y2={396} on={Boolean(s.M.M3 && s.X.X4)} />
          <Wire x1={42} y1={450} x2={102} y2={450} on />
          <ContactA x={120} y={450} dev="M4" label="M4유지" on={s.M.M4} theme="green" />
          <Wire x1={138} y1={450} x2={290} y2={450} on={s.M.M4} />
          <Wire x1={290} y1={396} x2={290} y2={450} on={s.M.M4} />
          <Dot x={290} y={396} on={s.M.M4} />
          <Wire x1={290} y1={396} x2={412} y2={396} on={s.M.M4} />
          <ContactB x={430} y={396} dev="T1" label="2s완료종료" on={!t1.done} theme="green" />
          <Wire x1={448} y1={396} x2={542} y2={396} on={Boolean(s.M.M4 && !t1.done)} />
          <ContactB x={560} y={396} dev="X5" label="PB3리셋" on={!s.X.X5} theme="red" />
          <Wire x1={578} y1={396} x2={690} y2={396} on={s.M.M4} />
          <Coil x={718} y={396} dev="M4" label="4:송출후진/이송" on={s.M.M4} theme="green" />
          <Wire x1={746} y1={396} x2={798} y2={396} on={s.M.M4} />

          {/* Rung 30: 출력 집중부 (M4 & X3 -> Y24 컨베이어 + T1 K20 병렬!) */}
          <RungNum y={506} num="30" />
          <Wire x1={42} y1={506} x2={102} y2={506} on />
          <ContactA x={120} y={506} dev="M4" label="4단계" on={s.M.M4} theme="green" />
          <Wire x1={138} y1={506} x2={212} y2={506} on={s.M.M4} />
          <ContactA x={230} y={506} dev="X3" label="송출후진확인" on={s.X.X3} theme="purple" />
          <Wire x1={248} y1={506} x2={520} y2={506} on={s.Y.Y24} />
          <Dot x={520} y={506} on={s.Y.Y24} />
          <Wire x1={520} y1={506} x2={690} y2={506} on={s.Y.Y24} />
          <Coil x={718} y={506} dev="Y24" label="컨베이어(Y20~23연동)" on={s.Y.Y24} theme="green" />
          <Wire x1={746} y1={506} x2={798} y2={506} on={s.Y.Y24} />
          <Wire x1={520} y1={506} x2={520} y2={552} on={s.Y.Y24} />
          <Wire x1={520} y1={552} x2={620} y2={552} on={s.Y.Y24} />
          <TimerCoil x={686} y={552} cmd="T1 K20" label="2.0s이송" coilOn={t1.coil} done={t1.done} acc={t1.acc} preset={20} />
          <Wire x1={752} y1={552} x2={798} y2={552} on={t1.done} />

          <EndRung y={576} step={37} />
        </svg>
      );
    },
    note: {
      principle:
        '오늘 교육장 Q03UDE 실습 파일(plc 실습.gxw)의 공급·송출 실린더 + 컨베이어 공정을 가장 직관적인 X→M→Y(M1→M2→M3→M4) 순차 자기유지로 구성했습니다. 파란 불이 M1→M2→M3→M4로 내려가는 흐름을 눈으로 바로 따라갈 수 있습니다.',
      pitfall:
        '송출 실린더가 후진 완료(X3)된 뒤에야 컨베이어(Y24)와 타이머(T1)가 병렬로 돌도록 조건을 걸어야 제품이 실린더 로드에 걸려 파손되지 않습니다. (Y20=M1, Y21=M2·T0·/X1, Y22=M3, Y23=M4·/X3)',
      analogy: '4단계 릴레이 바통 터치(M1 공급전진 → M2 공급후진 → M3 송출전진 → M4 송출후진+컨베이어) 파이프라인입니다.',
      shortcuts: ['Shift+F5 : 단계별 M 자기유지', 'F6 : 다음단계 M b접점 차단', 'F7 : Y24와 T1 병렬 분기'],
      field: '실습실 Q03UDE 보드에 그대로 입력해 바로 돌려볼 수 있는 실물 공정 템플릿입니다.',
      test: [
        'X1(공급후진)·X3(송출후진) ON 상태에서 X0(PB1) → M1·Y20(공급전진) ON.',
        'X1 고정 해제 후 X2(공급전진센서) → M2(0.5s 후 Y21 공급후진) → X1 누르면 M3·Y22(송출전진).',
        'X3 고정 해제 후 X4(송출전진센서) → M4(Y23 송출후진) → X3 누르면 Y24 컨베이어가 2초 구동 후 자동 종료!',
      ],
    },
  },

  // 16. [공통 실전] 공압 실린더 표준 블록 (3초 타임아웃 + 센서 동시 ON 고장 감지 — 모든 코일 우측 정렬!)
  {
    id: 15,
    code: 'F-16',
    category: '3. M릴레이 vs D스텝 & 실습 공정',
    tierBadge: '[공통 실전] 실린더 95% 필수',
    title: '16. [공통 실전] 공압 실린더 보호 블록 (3초 타임아웃 + 센서 고장)',
    inputs: [
      { dev: 'X0', label: '전진 지령(CMD)', color: 'blue', isSelector: true },
      { dev: 'X1', label: '전진 리드센서', color: 'emerald' },
      { dev: 'X2', label: '후진 리드센서', color: 'amber', defaultHeld: true, isSelector: true },
      { dev: 'X3', label: '알람 리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: '실린더 전진SOL', color: 'blue' },
      { dev: 'M501', label: '3초 타임아웃', color: 'rose' },
      { dev: 'M503', label: '센서 동시ON고장', color: 'purple' },
    ],
    watchDevices: { Y: ['Y20'], M: ['M501', 'M503'], T: ['T20', 'T22'] },
    scan(s) {
      if (risingEdge(s, 'F16_RST', Boolean(s.X.X3))) {
        s.M.M501 = false;
        s.M.M503 = false;
      }
      s.Y.Y20 = Boolean(s.X.X0 && !s.M.M501 && !s.M.M503);
      const t20 = stepTimer(s, 'T20', Boolean(s.Y.Y20 && !s.X.X1), 30);
      if (t20.done) s.M.M501 = true;
      const t22 = stepTimer(s, 'T22', Boolean(s.X.X1 && s.X.X2), 5);
      if (t22.done) s.M.M503 = true;
    },
    renderLadder(s) {
      const h = 460;
      const t20 = s.T.T20 || { acc: 0, preset: 30, coil: false, done: false };
      const t22 = s.T.T22 || { acc: 0, preset: 5, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={132} y2={46} on />
          <ContactA x={150} y={46} dev="X0" label="전진지령" on={s.X.X0} theme="blue" />
          <Wire x1={168} y1={46} x2={272} y2={46} on={s.X.X0} />
          <ContactB x={290} y={46} dev="M501" label="타임아웃없음" on={!s.M.M501} theme="red" />
          <Wire x1={308} y1={46} x2={412} y2={46} on={Boolean(s.X.X0 && !s.M.M501)} />
          <ContactB x={430} y={46} dev="M503" label="센서정상" on={!s.M.M503} theme="purple" />
          <Wire x1={448} y1={46} x2={690} y2={46} on={s.Y.Y20} />
          <Coil x={718} y={46} dev="Y20" label="전진 SOL" on={s.Y.Y20} theme="blue" />
          <Wire x1={746} y1={46} x2={798} y2={46} on={s.Y.Y20} />

          {/* Rung 4: 전진 3초 타임아웃 타이머 (우측 끝 정렬!) */}
          <RungNum y={114} num="4" />
          <Wire x1={42} y1={114} x2={132} y2={114} on />
          <ContactA x={150} y={114} dev="Y20" label="전진출력ON" on={s.Y.Y20} theme="blue" />
          <Wire x1={168} y1={114} x2={272} y2={114} on={s.Y.Y20} />
          <ContactB x={290} y={114} dev="X1" label="전진미도달" on={!s.X.X1} theme="green" />
          <Wire x1={308} y1={114} x2={620} y2={114} on={t20.coil} />
          <TimerCoil x={686} y={114} cmd="T20 K30" label="3.0s감시" coilOn={t20.coil} done={t20.done} acc={t20.acc} preset={30} />
          <Wire x1={752} y1={114} x2={798} y2={114} on={t20.done} />

          <RungNum y={180} num="10" />
          <Wire x1={42} y1={180} x2={132} y2={180} on />
          <ContactA x={150} y={180} dev="T20" label="3초초과" on={t20.done} theme="red" />
          <Wire x1={168} y1={180} x2={610} y2={180} on={t20.done} />
          <InstBox x={686} y={180} cmd="SET M501" label="타임아웃 래치" on={t20.done || s.M.M501} theme="red" />
          <Wire x1={762} y1={180} x2={798} y2={180} on={t20.done} />

          {/* Rung 12: 전/후진 센서 동시 ON 타이머 -> 다음 랭에서 SET M503 (코일 우측 정렬!) */}
          <RungNum y={246} num="12" />
          <Wire x1={42} y1={246} x2={132} y2={246} on />
          <ContactA x={150} y={246} dev="X1" label="전진센서" on={s.X.X1} theme="green" />
          <Wire x1={168} y1={246} x2={272} y2={246} on={s.X.X1} />
          <ContactA x={290} y={246} dev="X2" label="후진센서" on={s.X.X2} theme="amber" />
          <Wire x1={308} y1={246} x2={620} y2={246} on={t22.coil} />
          <TimerCoil x={686} y={246} cmd="T22 K5" label="0.5s고장감지" coilOn={t22.coil} done={t22.done} acc={t22.acc} preset={5} />
          <Wire x1={752} y1={246} x2={798} y2={246} on={t22.done} />

          <RungNum y={312} num="18" />
          <Wire x1={42} y1={312} x2={132} y2={312} on />
          <ContactA x={150} y={312} dev="T22" label="동시ON확정" on={t22.done} theme="purple" />
          <Wire x1={168} y1={312} x2={610} y2={312} on={t22.done} />
          <InstBox x={686} y={312} cmd="SET M503" label="센서 고장래치" on={t22.done || s.M.M503} theme="purple" />
          <Wire x1={762} y1={312} x2={798} y2={312} on={t22.done} />

          <RungNum y={376} num="20" />
          <Wire x1={42} y1={376} x2={132} y2={376} on />
          <ContactRise x={150} y={376} dev="X3" label="리셋(↑)" on={s.X.X3} theme="blue" />
          <Wire x1={168} y1={376} x2={606} y2={376} on={s.X.X3} />
          <InstBox x={684} y={376} cmd="BKRST M501 K5" label="알람 일괄리셋" on={s.X.X3} theme="blue" width={156} />
          <Wire x1={762} y1={376} x2={798} y2={376} on={s.X.X3} />

          <EndRung y={432} step={25} />
        </svg>
      );
    },
    note: {
      principle:
        '현장 실린더는 공압 저하·호스 빠짐·제품 끼임으로 도중에 멈출 수 있습니다. 모든 실린더에 ① 3초 미도달 타임아웃(T20 → SET M501)과 ② 전/후진 센서 동시 ON 감시(T22 → SET M503)를 붙여야 고장 원인을 즉시 찾습니다.',
      pitfall:
        '타이머 (T22 K5)와 [SET M503]은 한 줄에 직렬로 놓을 수 없으며, 반드시 위처럼 타이머 코일 랭 → T22 접점 + [SET M503] 2개 랭으로 분리해야 GX Works2에서 정상 컴파일됩니다.',
      analogy: '하드웨어 I/O 요청에 Timeout(3000ms)과 센서 무결성 Assertion을 반드시 거는 방어 로직입니다.',
      shortcuts: ['F7 : ( T20 K30 ) / ( T22 K5 )', 'F8 : [SET M501] / [BKRST M501 K5]'],
      field: '모든 공압 클램프·스토퍼·푸셔 실린더의 표준 보호 블록입니다.',
      test: [
        'X0(전진지령) 고정 후 X1을 누르지 않고 3초 기다리면 M501 타임아웃이 뜨며 Y20이 차단됩니다.',
        'X3 리셋 후 X1과 X2를 동시에 0.5초 켜면 M503(센서 동시 ON 고장)이 감지됩니다.',
      ],
    },
  },
];
