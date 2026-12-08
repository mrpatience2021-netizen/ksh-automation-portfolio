'use client';

import React from 'react';
import {
  Coil,
  CompareContact,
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
// Category 4 & 5 (Circuits 17 ~ 22)
// 인버터 다단속 · 누적 게이지 · 16비트 연산/FMOV · 경광등/부저 · 디바운스/원점 · 로봇 핸드셰이크/워치독
// 100% GX Works2 정석 규격: 모든 코일·타이머·응용명령은 우측 모선 끝에만 배치!
// ============================================================================
export const FIELD_CIRCUITS: CircuitDef[] = [
  // 17. [교수 교안 교정] 인버터(FR-E700) 다단속도 바이너리 제어
  {
    id: 16,
    code: 'I-17',
    category: '4. 인버터 · 게이지 · 데이터 연산',
    tierBadge: '[교수 교안 교정] 인버터 다단속',
    title: '17. [교수 교안 교정] 인버터(FR-E700) 다단속도 (INCP/DECP + K1Y20)',
    inputs: [
      { dev: 'X0', label: '속도 UP (+1)', color: 'blue' },
      { dev: 'X1', label: '속도 DOWN (-1)', color: 'amber' },
      { dev: 'X2', label: '정지 (0단)', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y22', label: 'RH (4)', color: 'purple' },
      { dev: 'Y21', label: 'RM (2)', color: 'blue' },
      { dev: 'Y20', label: 'RL (1)', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y22', 'Y21', 'Y20'], D: ['D0'] },
    hasMotor: true,
    getMotor(s) {
      const d0 = s.D.D0 || 0;
      const freqs = [0, 10, 20, 30, 40, 45, 50, 60];
      const durs = ['0s', '2.0s', '1.4s', '1.0s', '0.75s', '0.6s', '0.45s', '0.32s'];
      const bin = d0.toString(2).padStart(3, '0');
      if (d0 === 0) return { mode: 'stop', badge: '0단 (STOP)', freq: '0.0 Hz', desc: 'X0(UP)을 눌러 1~7단 바이너리(RH/RM/RL) 조합을 테스트하세요.' };
      return {
        mode: 'cw',
        speed: durs[d0],
        badge: `${d0}단 (${bin}₂)`,
        freq: `${freqs[d0].toFixed(1)} Hz`,
        desc: `RH(Y22)=${(d0 >> 2) & 1}, RM(Y21)=${(d0 >> 1) & 1}, RL(Y20)=${d0 & 1}`,
      };
    },
    scan(s) {
      if (risingEdge(s, 'I17_INC', Boolean(s.X.X0 && s.D.D0 < 7))) {
        s.D.D0 += 1;
        s.fl.p1 = 5;
      }
      if (risingEdge(s, 'I17_DEC', Boolean(s.X.X1 && s.D.D0 > 0))) {
        s.D.D0 -= 1;
        s.fl.p2 = 5;
      }
      if (s.X.X2) {
        s.D.D0 = 0;
        s.fl.p3 = 5;
      }
      s.Y.Y20 = Boolean(s.D.D0 & 1);
      s.Y.Y21 = Boolean(s.D.D0 & 2);
      s.Y.Y22 = Boolean(s.D.D0 & 4);
      s.Y.Y23 = Boolean(s.D.D0 & 8);
    },
    renderLadder(s) {
      const h = 365;
      const p1 = Boolean(s.X.X0 || s.fl.p1 > 0);
      const p2 = Boolean(s.X.X1 || s.fl.p2 > 0);
      const p3 = Boolean(s.X.X2 || s.fl.p3 > 0);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={112} y2={46} on />
          <ContactA x={130} y={46} dev="X0" label="속도 UP" on={s.X.X0} theme="blue" />
          <Wire x1={148} y1={46} x2={239} y2={46} on={s.X.X0} />
          <CompareContact x={300} y={46} expr="< D0 K7" label="상한 7단" on={s.D.D0 < 7} />
          <Wire x1={361} y1={46} x2={610} y2={46} on={p1 && s.D.D0 < 7} />
          <InstBox x={686} y={46} cmd="INCP D0" label="1단 가속" on={p1} liveText={`D0 = ${s.D.D0}`} theme="blue" />
          <Wire x1={762} y1={46} x2={798} y2={46} on={p1} />

          <RungNum y={118} num="6" />
          <Wire x1={42} y1={118} x2={112} y2={118} on />
          <ContactA x={130} y={118} dev="X1" label="속도 DN" on={s.X.X1} theme="amber" />
          <Wire x1={148} y1={118} x2={239} y2={118} on={s.X.X1} />
          <CompareContact x={300} y={118} expr="> D0 K0" label="하한 0단" on={s.D.D0 > 0} />
          <Wire x1={361} y1={118} x2={610} y2={118} on={p2 && s.D.D0 > 0} />
          <InstBox x={686} y={118} cmd="DECP D0" label="1단 감속" on={p2} theme="amber" />
          <Wire x1={762} y1={118} x2={798} y2={118} on={p2} />

          <RungNum y={190} num="12" />
          <Wire x1={42} y1={190} x2={112} y2={190} on />
          <ContactA x={130} y={190} dev="X2" label="정지" on={s.X.X2} theme="red" />
          <Wire x1={148} y1={190} x2={610} y2={190} on={p3} />
          <InstBox x={686} y={190} cmd="MOV K0 D0" label="0단 정지" on={p3} theme="red" />
          <Wire x1={762} y1={190} x2={798} y2={190} on={p3} />

          <RungNum y={262} num="16" />
          <Wire x1={42} y1={262} x2={112} y2={262} on />
          <ContactA x={130} y={262} dev="SM400" label="상시ON" on theme="green" />
          <Wire x1={148} y1={262} x2={606} y2={262} on />
          <InstBox x={684} y={262} cmd="MOV D0 K1Y20" label="RH·RM·RL 일괄전송" on={s.D.D0 > 0} liveText={`BIN ${s.D.D0.toString(2).padStart(4, '0')}₂`} theme="green" width={156} />
          <Wire x1={762} y1={262} x2={798} y2={262} on />

          <EndRung y={330} step={21} />
        </svg>
      );
    },
    note: {
      principle:
        '인버터(FR-E700)의 RH(Y22)·RM(Y21)·RL(Y20) 3단자 조합(1~7단)을 개별 코일 7줄로 짜지 않고, D0를 INCP/DECP로 조절한 뒤 [MOV D0 K1Y20] 단 1줄로 전송합니다.',
      pitfall:
        '현장에서 PLC 출력 불이 켜졌는데 모터가 안 돌면 인버터 정지 상태에서 Pr.79=2(EXT 전용) 및 Sink(SD)/Source(PC) 점퍼를 먼저 확인하세요.',
      analogy: '3비트 비트마스크(speed & 0b111)를 출력 포트에 한 번에 쓰는 다단 속도 제어입니다.',
      shortcuts: ['F8 : [< D0 K7] / [INCP D0] / [MOV D0 K1Y20]', 'SM400 : 상시 ON'],
      field: '컨베이어 저속 정렬(1단) ↔ 고속 이송(7단) 전환, 펌프·팬 다단 속도 제어에 활용됩니다.',
      test: [
        'X0(UP)를 1~7회 눌러 우측 모터 회전 속도와 RH·RM·RL 2진수 조합이 일치하는지 확인하세요.',
      ],
    },
  },

  // 18. [교수 교안 교정] 누적 점등 게이지 (INCP/DECP + >= 비교 정석)
  {
    id: 17,
    code: 'I-18',
    category: '4. 인버터 · 게이지 · 데이터 연산',
    tierBadge: '[교수 교안 교정] 누적 게이지',
    title: '18. [교수 교안 교정] 누적 점등 게이지 (INCP/DECP + >= 비교)',
    inputs: [
      { dev: 'X0', label: '게이지 UP (+1)', color: 'blue' },
      { dev: 'X1', label: '게이지 DN (-1)', color: 'amber' },
      { dev: 'X2', label: '0 초기화', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y20', label: '1단계 (D0≥1)', color: 'emerald' },
      { dev: 'Y21', label: '2단계 (D0≥2)', color: 'blue' },
      { dev: 'Y22', label: '3단계 (D0≥3)', color: 'purple' },
      { dev: 'Y23', label: '4단계 (D0≥4)', color: 'rose' },
    ],
    watchDevices: { Y: ['Y20', 'Y21', 'Y22', 'Y23'], D: ['D0'] },
    scan(s) {
      if (risingEdge(s, 'I18_INC', Boolean(s.X.X0 && s.D.D0 < 4))) s.D.D0 += 1;
      if (risingEdge(s, 'I18_DEC', Boolean(s.X.X1 && s.D.D0 > 0))) s.D.D0 -= 1;
      if (s.X.X2) s.D.D0 = 0;
      s.Y.Y20 = s.D.D0 >= 1;
      s.Y.Y21 = s.D.D0 >= 2;
      s.Y.Y22 = s.D.D0 >= 3;
      s.Y.Y23 = s.D.D0 >= 4;
    },
    renderLadder(s) {
      const h = 475;
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={44} num="0" />
          <Wire x1={42} y1={44} x2={112} y2={44} on />
          <ContactA x={130} y={44} dev="X0" label="UP" on={s.X.X0} theme="blue" />
          <Wire x1={148} y1={44} x2={239} y2={44} on={s.X.X0} />
          <CompareContact x={300} y={44} expr="< D0 K4" label="최대 4" on={s.D.D0 < 4} />
          <Wire x1={361} y1={44} x2={610} y2={44} on={Boolean(s.X.X0 && s.D.D0 < 4)} />
          <InstBox x={686} y={44} cmd="INCP D0" label={`D0 = ${s.D.D0} / 4`} on={Boolean(s.X.X0 && s.D.D0 < 4)} theme="blue" />
          <Wire x1={762} y1={44} x2={798} y2={44} on={Boolean(s.X.X0 && s.D.D0 < 4)} />

          <RungNum y={110} num="6" />
          <Wire x1={42} y1={110} x2={112} y2={110} on />
          <ContactA x={130} y={110} dev="X1" label="DOWN" on={s.X.X1} theme="amber" />
          <Wire x1={148} y1={110} x2={239} y2={110} on={s.X.X1} />
          <CompareContact x={300} y={110} expr="> D0 K0" label="최소 0" on={s.D.D0 > 0} />
          <Wire x1={361} y1={110} x2={610} y2={110} on={Boolean(s.X.X1 && s.D.D0 > 0)} />
          <InstBox x={686} y={110} cmd="DECP D0" label="1단계 감소" on={Boolean(s.X.X1 && s.D.D0 > 0)} theme="amber" />
          <Wire x1={762} y1={110} x2={798} y2={110} on={Boolean(s.X.X1 && s.D.D0 > 0)} />

          <RungNum y={176} num="12" />
          <Wire x1={42} y1={176} x2={112} y2={176} on />
          <ContactA x={130} y={176} dev="X2" label="초기화" on={s.X.X2} theme="red" />
          <Wire x1={148} y1={176} x2={610} y2={176} on={s.X.X2} />
          <InstBox x={686} y={176} cmd="MOV K0 D0" label="전체 소등" on={s.X.X2} theme="red" />
          <Wire x1={762} y1={176} x2={798} y2={176} on={s.X.X2} />

          {/* 누적 출력 4줄 (정확한 QCPU 스텝: 16, 20, 24, 28) */}
          {[
            { k: 1, y: 242, step: 16, dev: 'Y20', label: '1단계', theme: 'green' as const },
            { k: 2, y: 298, step: 20, dev: 'Y21', label: '2단계', theme: 'blue' as const },
            { k: 3, y: 354, step: 24, dev: 'Y22', label: '3단계', theme: 'purple' as const },
            { k: 4, y: 410, step: 28, dev: 'Y23', label: '4단계', theme: 'red' as const },
          ].map((row) => {
            const on = s.D.D0 >= row.k;
            return (
              <g key={row.dev}>
                <RungNum y={row.y} num={row.step} />
                <Wire x1={42} y1={row.y} x2={119} y2={row.y} on />
                <CompareContact x={180} y={row.y} expr={`>= D0 K${row.k}`} on={on} />
                <Wire x1={241} y1={row.y} x2={690} y2={row.y} on={on} />
                <Coil x={718} y={row.y} dev={row.dev} label={row.label} on={on} theme={row.theme} />
                <Wire x1={746} y1={row.y} x2={798} y2={row.y} on={on} />
              </g>
            );
          })}

          <EndRung y={456} step={32} />
        </svg>
      );
    },
    note: {
      principle:
        '단일 점등(K1, K2, K4, K8)을 매 줄 분기하지 않고, D0에 현재 단계(0~4)를 담은 뒤 [>= D0 K1]~[>= D0 K4] 비교 접점으로 출력하면 탱크 수위·적재량 게이지를 가장 깔끔하게 구현할 수 있습니다.',
      pitfall:
        '구버전은 QCPU 스텝 번호가 어긋나 있었고 비교 접점이 사각 박스로 그려졌습니다. QCPU에서 [>= D0 K1](3스텝) + (Y20)(1스텝) = 4스텝씩 정확히 증가합니다.',
      analogy: 'level >= 1, level >= 2, level >= 3, level >= 4 조건으로 프로그레스 바 LED를 켜는 선언형 렌더링입니다.',
      shortcuts: ['F8 : [>= D0 K1] 비교 접점', 'F8 : [INCP D0] / [DECP D0]'],
      field: '탱크 수위 표시등, 버퍼 컨베이어 적재량 게이지, 다단 히터/팬 단계별 투입에 자주 씁니다.',
      test: [
        'X0를 4번 눌러 Y20 → Y21 → Y22 → Y23이 누적 점등되는지 확인하고, X1로 1칸씩 내려 보세요.',
      ],
    },
  },

  // 19. 16비트 사칙연산(+P/-P/*P//P) · D+1 나머지 점유 & FMOV 일괄 초기화
  {
    id: 18,
    code: 'I-19',
    category: '4. 인버터 · 게이지 · 데이터 연산',
    tierBadge: '[공통 실전] 16/32비트 메모리 주의',
    title: '19. [공통 실전] 16비트 나눗셈(/) D+1 나머지 & FMOV 일괄 초기화',
    inputs: [
      { dev: 'X0', label: '나눗셈(/P) 실행', color: 'blue' },
      { dev: 'X1', label: '곱셈(*P) 실행', color: 'purple' },
      { dev: 'X2', label: 'FMOV 0 초기화', color: 'rose' },
    ],
    outputs: [{ dev: 'Y20', label: '결과 유효(D2>0)', color: 'emerald' }],
    sliders: [
      { dev: 'D0', label: '피제수 D0 (예: 25)', min: 0, max: 100 },
      { dev: 'D1', label: '제수 D1 (예: 4)', min: 0, max: 20 },
    ],
    initData: { D0: 25, D1: 4, D2: 0, D3: 0 },
    watchDevices: { Y: ['Y20'], D: ['D0', 'D1', 'D2', 'D3'] },
    scan(s) {
      if (risingEdge(s, 'I19_DIV', Boolean(s.X.X0 && s.D.D1 > 0))) {
        s.D.D2 = Math.trunc(s.D.D0 / s.D.D1);
        s.D.D3 = s.D.D0 % s.D.D1;
        s.fl.p1 = 6;
      }
      if (risingEdge(s, 'I19_MUL', Boolean(s.X.X1))) {
        const prod = s.D.D0 * s.D.D1;
        s.D.D2 = prod & 0xffff;
        s.D.D3 = (prod >> 16) & 0xffff;
        s.fl.p2 = 6;
      }
      if (risingEdge(s, 'I19_CLR', Boolean(s.X.X2))) {
        s.D.D2 = 0;
        s.D.D3 = 0;
        s.fl.p3 = 6;
      }
      s.Y.Y20 = s.D.D2 > 0;
    },
    renderLadder(s) {
      const h = 365;
      const p1 = Boolean((s.X.X0 && s.D.D1 > 0) || s.fl.p1 > 0);
      const p2 = Boolean(s.X.X1 || s.fl.p2 > 0);
      const p3 = Boolean(s.X.X2 || s.fl.p3 > 0);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={112} y2={46} on />
          <ContactA x={130} y={46} dev="X0" label="나눗셈" on={s.X.X0} theme="blue" />
          <Wire x1={148} y1={46} x2={239} y2={46} on={s.X.X0} />
          <CompareContact x={300} y={46} expr="> D1 K0" label="0나누기방지" on={s.D.D1 > 0} />
          <Wire x1={361} y1={46} x2={606} y2={46} on={p1} />
          <InstBox x={684} y={46} cmd="/P D0 D1 D2" label="몫=D2 · 나머지=D3" on={p1} liveText={`D2=${s.D.D2}, D3=${s.D.D3}`} theme="blue" width={156} />
          <Wire x1={762} y1={46} x2={798} y2={46} on={p1} />

          <RungNum y={120} num="7" />
          <Wire x1={42} y1={120} x2={112} y2={120} on />
          <ContactA x={130} y={120} dev="X1" label="곱셈" on={s.X.X1} theme="purple" />
          <Wire x1={148} y1={120} x2={606} y2={120} on={p2} />
          <InstBox x={684} y={120} cmd="*P D0 D1 D2" label="32bit(D2+D3 점유)" on={p2} theme="purple" width={156} />
          <Wire x1={762} y1={120} x2={798} y2={120} on={p2} />

          <RungNum y={194} num="11" />
          <Wire x1={42} y1={194} x2={112} y2={194} on />
          <ContactA x={130} y={194} dev="X2" label="결과리셋" on={s.X.X2} theme="red" />
          <Wire x1={148} y1={194} x2={606} y2={194} on={p3} />
          <InstBox x={684} y={194} cmd="FMOVP K0 D2 K2" label="D2~D3 일괄 0" on={p3} theme="red" width={156} />
          <Wire x1={762} y1={194} x2={798} y2={194} on={p3} />

          <RungNum y={266} num="16" />
          <Wire x1={42} y1={266} x2={99} y2={266} on />
          <CompareContact x={160} y={266} expr="> D2 K0" label="결과양수" on={s.Y.Y20} />
          <Wire x1={221} y1={266} x2={690} y2={266} on={s.Y.Y20} />
          <Coil x={718} y={266} dev="Y20" label="유효 출력" on={s.Y.Y20} theme="green" />
          <Wire x1={746} y1={266} x2={798} y2={266} on={s.Y.Y20} />

          <EndRung y={330} step={21} />
        </svg>
      );
    },
    note: {
      principle:
        'MELSEC-Q에서 16비트 나눗셈([/P D0 D1 D2])은 몫=D2, 나머지=D3 연속 2워드에 저장되며, 0 나누기 연산 에러(4100)를 막기 위해 [> D1 K0] 가드를 반드시 걸어야 합니다.',
      pitfall:
        'D3에 다른 변수를 써 두었는데 앞 줄에서 [/ D0 D1 D2]를 실행하면 D3 값이 몰래 덮어써집니다! 곱셈·나눗셈·32비트(DMOV/FLT) 결과는 반드시 2칸씩 띄워 배치하세요.',
      analogy: '32비트 워드가 인접 메모리 주소를 침범하지 않도록 2칸 간격으로 메모리를 할당하는 규칙입니다.',
      shortcuts: ['F8 : [/P D0 D1 D2] / [*P D0 D1 D2] / [FMOVP K0 D2 K2]'],
      field: '팔레타이징 행/열 좌표 계산(인덱스 ÷ 열수 = 몫:행, 나머지:열), 아날로그 스케일링에 쓰입니다.',
      test: [
        'D0=25, D1=4에서 X0를 눌러 D2=6(몫), D3=1(나머지)이 동시에 기록됨을 확인하세요.',
        'D1을 0으로 내리면 [> D1 K0] 가드가 0 나누기 에러를 차단합니다.',
      ],
    },
  },

  // 20. [공통 실전] 알람 래치 · 3색 경광등(SM412) · 부저 소거(Mute) & BKRST
  {
    id: 19,
    code: 'F-20',
    category: '5. 경광등 · 원점 · 로봇 핸드셰이크',
    tierBadge: '[공통 실전] 경광등·부저 100%',
    title: '20. [공통 실전] 알람 래치 · 3색 경광등(SM412) · 부저 소거(Mute)',
    inputs: [
      { dev: 'X0', label: '자동 운전중', color: 'emerald', defaultHeld: true, isSelector: true },
      { dev: 'X1', label: '알람 발생(과부하)', color: 'rose' },
      { dev: 'X2', label: '부저 소거(MUTE)', color: 'amber' },
      { dev: 'X3', label: '알람 리셋(RESET)', color: 'blue' },
    ],
    outputs: [
      { dev: 'Y2A', label: '녹색등(정상)', color: 'emerald' },
      { dev: 'Y2B', label: '황색등(대기)', color: 'amber' },
      { dev: 'Y2C', label: '적색등(1Hz점멸)', color: 'rose' },
      { dev: 'Y2D', label: '부저(BUZZER)', color: 'purple' },
    ],
    watchDevices: { Y: ['Y2A', 'Y2B', 'Y2C', 'Y2D'], M: ['M500', 'M509'] },
    renderVisual(s) {
      return (
        <div className="p-3 rounded-2xl bg-[#141923] text-white border border-white/10 flex items-center gap-3">
          <div className="flex flex-col gap-1.5 p-2 rounded-xl bg-white/10 border border-white/10">
            <span className={`w-6 h-4 rounded-sm border transition ${s.Y.Y2C ? 'bg-rose-500 border-rose-200 shadow-[0_0_12px_#f43f5e]' : 'bg-slate-700 border-slate-600'}`} />
            <span className={`w-6 h-4 rounded-sm border transition ${s.Y.Y2B ? 'bg-amber-400 border-amber-100 shadow-[0_0_12px_#f59e0b]' : 'bg-slate-700 border-slate-600'}`} />
            <span className={`w-6 h-4 rounded-sm border transition ${s.Y.Y2A ? 'bg-emerald-500 border-emerald-200 shadow-[0_0_12px_#10b981]' : 'bg-slate-700 border-slate-600'}`} />
          </div>
          <div className="text-[11px] space-y-0.5">
            <div className="font-mono font-bold text-sky-300">TOWER LAMP</div>
            <div className="text-slate-100 font-semibold">
              {s.M.M500 ? '🚨 알람 래치 (적색 1Hz 점멸)' : s.X.X0 ? '✅ 정상 가동 (녹색)' : '⏸ 대기 상태 (황색)'}
            </div>
            <div className="text-[10px] text-slate-400">
              부저: {s.Y.Y2D ? '🔊 울림 중 (X2로 소거)' : s.M.M500 ? '🔇 소거됨 (알람 유지)' : 'OFF'}
            </div>
          </div>
        </div>
      );
    },
    scan(s) {
      if (risingEdge(s, 'F20_ALM', Boolean(s.X.X1))) {
        s.M.M500 = true;
        s.M.M509 = true;
        s.fl.p1 = 6;
      }
      if (risingEdge(s, 'F20_MUTE', Boolean(s.X.X2))) {
        s.M.M509 = false;
        s.fl.p2 = 6;
      }
      if (risingEdge(s, 'F20_RST', Boolean(s.X.X3)) && !s.X.X1) {
        s.M.M500 = false;
        s.M.M509 = false;
        s.fl.p3 = 6;
      }
      s.Y.Y2A = Boolean(s.X.X0 && !s.M.M500);
      s.Y.Y2B = Boolean(!s.X.X0 && !s.M.M500);
      s.Y.Y2C = Boolean(s.M.M500 && s.SM412);
      s.Y.Y2D = Boolean(s.M.M500 && s.M.M509);
    },
    renderLadder(s) {
      const h = 470;
      const p1 = Boolean(s.X.X1 || s.fl.p1 > 0);
      const p2 = Boolean(s.X.X2 || s.fl.p2 > 0);
      const p3 = Boolean((s.X.X3 && !s.X.X1) || s.fl.p3 > 0);
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={132} y2={46} on />
          <ContactRise x={150} y={46} dev="X1" label="알람감지(↑)" on={p1} theme="red" />
          <Wire x1={168} y1={46} x2={520} y2={46} on={p1} />
          <Dot x={520} y={46} on={p1} />
          <Wire x1={520} y1={46} x2={610} y2={46} on={p1} />
          <InstBox x={686} y={46} cmd="SET M500" label="알람 래치" on={p1 || s.M.M500} theme="red" />
          <Wire x1={762} y1={46} x2={798} y2={46} on={p1} />
          <Wire x1={520} y1={46} x2={520} y2={106} on={p1} />
          <Wire x1={520} y1={106} x2={610} y2={106} on={p1} />
          <InstBox x={686} y={106} cmd="SET M509" label="부저 래치" on={p1 || s.M.M509} theme="purple" />
          <Wire x1={762} y1={106} x2={798} y2={106} on={p1} />

          <RungNum y={168} num="4" />
          <Wire x1={42} y1={168} x2={132} y2={168} on />
          <ContactRise x={150} y={168} dev="X2" label="부저소거(↑)" on={p2} theme="amber" />
          <Wire x1={168} y1={168} x2={610} y2={168} on={p2} />
          <InstBox x={686} y={168} cmd="RST M509" label="부저만 해제" on={p2} theme="amber" />
          <Wire x1={762} y1={168} x2={798} y2={168} on={p2} />

          <RungNum y={232} num="7" />
          <Wire x1={42} y1={232} x2={132} y2={232} on />
          <ContactRise x={150} y={232} dev="X3" label="리셋(↑)" on={p3} theme="blue" />
          <Wire x1={168} y1={232} x2={272} y2={232} on={p3} />
          <ContactB x={290} y={232} dev="X1" label="원인해소시" on={!s.X.X1} theme="red" />
          <Wire x1={308} y1={232} x2={606} y2={232} on={p3} />
          <InstBox x={684} y={232} cmd="BKRST M500 K10" label="M500~M509 일괄" on={p3} theme="blue" width={156} />
          <Wire x1={762} y1={232} x2={798} y2={232} on={p3} />

          <RungNum y={298} num="12" />
          <Wire x1={42} y1={298} x2={132} y2={298} on />
          <ContactA x={150} y={298} dev="X0" label="운전중" on={s.X.X0} theme="green" />
          <Wire x1={168} y1={298} x2={272} y2={298} on={s.X.X0} />
          <ContactB x={290} y={298} dev="M500" label="무알람" on={!s.M.M500} theme="red" />
          <Wire x1={308} y1={298} x2={690} y2={298} on={s.Y.Y2A} />
          <Coil x={718} y={298} dev="Y2A" label="녹색등" on={s.Y.Y2A} theme="green" />
          <Wire x1={746} y1={298} x2={798} y2={298} on={s.Y.Y2A} />

          <RungNum y={356} num="15" />
          <Wire x1={42} y1={356} x2={132} y2={356} on />
          <ContactA x={150} y={356} dev="M500" label="중알람" on={s.M.M500} theme="red" />
          <Wire x1={168} y1={356} x2={272} y2={356} on={s.M.M500} />
          <ContactA x={290} y={356} dev="SM412" label="1초클럭" on={s.SM412} theme="purple" />
          <Wire x1={308} y1={356} x2={690} y2={356} on={s.Y.Y2C} />
          <Coil x={718} y={356} dev="Y2C" label="적색 1Hz" on={s.Y.Y2C} theme="red" />
          <Wire x1={746} y1={356} x2={798} y2={356} on={s.Y.Y2C} />

          <RungNum y={412} num="18" />
          <Wire x1={42} y1={412} x2={132} y2={412} on />
          <ContactA x={150} y={412} dev="M500" label="중알람" on={s.M.M500} theme="red" />
          <Wire x1={168} y1={412} x2={272} y2={412} on={s.M.M500} />
          <ContactA x={290} y={412} dev="M509" label="부저래치" on={s.M.M509} theme="purple" />
          <Wire x1={308} y1={412} x2={690} y2={412} on={s.Y.Y2D} />
          <Coil x={718} y={412} dev="Y2D" label="부저 출력" on={s.Y.Y2D} theme="purple" />
          <Wire x1={746} y1={412} x2={798} y2={412} on={s.Y.Y2D} />

          <EndRung y={452} step={21} />
        </svg>
      );
    },
    note: {
      principle:
        '순간 발생한 고장도 SET(M500)으로 래치해 원인을 보존합니다. 부저(M509)는 X2(소거)로 먼저 끌 수 있지만 적색 경광등(SM412 1Hz 점멸)은 원인 해소 + X3 리셋(BKRST M500 K10 → M500~M509 일괄 해제) 전까지 유지됩니다.',
      pitfall:
        '리셋 랭에 원인 해소 조건(/X1)을 빼먹으면 고장이 안 고쳐진 상태에서도 알람이 지워집니다. QCPU 비트 일괄 리셋 [BKRST M500 K10]은 M500~M509까지만 지우므로 부저 래치도 범위 안(M509)에 배치합니다.',
      analogy: 'ISA-18.2 알람 관리(Unacknowledged → Acknowledged → Cleared)의 공장 표준 구현입니다.',
      shortcuts: ['F8 : [SET M500] / [RST M509] / [BKRST M500 K10]', 'SM412 : 1초 점멸'],
      field: '모든 공장 자동화 설비 상단 3색 경광등(Tower Lamp)과 부저 소거 로직에 100% 적용됩니다.',
      test: [
        'X1(알람)을 눌렀다 떼어 적색 1Hz 점멸과 부저가 래치되는지 확인하세요.',
        'X2(부저 소거)로 부저만 끈 뒤 X3(리셋)으로 정상 녹색등 복귀를 확인하세요.',
      ],
    },
  },

  // 21. [중소·셀 · M릴레이] 센서 디바운스(T30/T31) & 원점 복귀(M10->M11->M15)
  {
    id: 20,
    code: 'M-21',
    category: '5. 경광등 · 원점 · 로봇 핸드셰이크',
    tierBadge: '[중소·셀 · M릴레이] 디바운스·원점',
    title: '21. [중소·셀 · M릴레이] 센서 디바운스(T30/T31) & 원점 복귀',
    inputs: [
      { dev: 'X0', label: '광센서(채터링)', color: 'blue' },
      { dev: 'X1', label: '원점복귀 시작PB', color: 'emerald' },
      { dev: 'X2', label: 'Z축 상승센서', color: 'amber' },
      { dev: 'X3', label: '로봇 HOME센서', color: 'purple' },
    ],
    outputs: [
      { dev: 'M8', label: '디바운스 확정ON', color: 'blue' },
      { dev: 'Y20', label: 'Z축 상승지령', color: 'amber' },
      { dev: 'Y21', label: '로봇 HOME요청', color: 'purple' },
      { dev: 'M15', label: '원점완료(ORIGIN)', color: 'emerald' },
    ],
    watchDevices: { Y: ['Y20', 'Y21'], M: ['M8', 'M10', 'M11', 'M15'], T: ['T30', 'T31'] },
    scan(s) {
      if (s.SM402) {
        s.M.M10 = false;
        s.M.M11 = false;
        s.M.M15 = false;
      }
      // 0.5초 ON/OFF 히스테리시스 디바운스
      const t30 = stepTimer(s, 'T30', Boolean(s.X.X0), 5);
      const t31 = stepTimer(s, 'T31', !s.X.X0, 5);
      if (t30.done) s.M.M8 = true;
      if (t31.done) s.M.M8 = false;

      // M 릴레이 순차 원점 복귀 (M10: Z축상승 -> M11: 로봇HOME -> M15: 원점완료)
      const orgStart = risingEdge(s, 'M21_ORG', Boolean(s.X.X1));
      if (orgStart) s.M.M15 = false;
      s.M.M10 = Boolean((orgStart || s.M.M10) && !s.X.X2);
      s.M.M11 = Boolean(((s.M.M10 && s.X.X2) || s.M.M11) && !s.X.X3);
      if (s.M.M11 && s.X.X3) s.M.M15 = true;
      s.Y.Y20 = s.M.M10;
      s.Y.Y21 = s.M.M11;
    },
    renderLadder(s) {
      const h = 610;
      const t30 = s.T.T30 || { acc: 0, preset: 5, coil: false, done: false };
      const t31 = s.T.T31 || { acc: 0, preset: 5, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: ON Debounce Timer */}
          <RungNum y={42} num="0" />
          <Wire x1={42} y1={42} x2={132} y2={42} on />
          <ContactA x={150} y={42} dev="X0" label="광센서ON" on={s.X.X0} theme="blue" />
          <Wire x1={168} y1={42} x2={620} y2={42} on={t30.coil} />
          <TimerCoil x={686} y={42} cmd="T30 K5" label="ON 0.5s필터" coilOn={t30.coil} done={t30.done} acc={t30.acc} preset={5} />
          <Wire x1={752} y1={42} x2={798} y2={42} on={t30.done} />

          {/* Rung 5: OFF Debounce Timer */}
          <RungNum y={104} num="5" />
          <Wire x1={42} y1={104} x2={132} y2={104} on />
          <ContactB x={150} y={104} dev="X0" label="광센서OFF" on={!s.X.X0} theme="amber" />
          <Wire x1={168} y1={104} x2={620} y2={104} on={t31.coil} />
          <TimerCoil x={686} y={104} cmd="T31 K5" label="OFF 0.5s필터" coilOn={t31.coil} done={t31.done} acc={t31.acc} preset={5} />
          <Wire x1={752} y1={104} x2={798} y2={104} on={t31.done} />

          {/* Rung 10: SET M8 & Rung 12: RST M8 */}
          <RungNum y={166} num="10" />
          <Wire x1={42} y1={166} x2={132} y2={166} on />
          <ContactA x={150} y={166} dev="T30" label="확정ON" on={t30.done} theme="blue" />
          <Wire x1={168} y1={166} x2={610} y2={166} on={t30.done} />
          <InstBox x={686} y={166} cmd="SET M8" label="노이즈제거 ON" on={s.M.M8} theme="blue" />
          <Wire x1={762} y1={166} x2={798} y2={166} on={t30.done} />

          <RungNum y={226} num="12" />
          <Wire x1={42} y1={226} x2={132} y2={226} on />
          <ContactA x={150} y={226} dev="T31" label="확정OFF" on={t31.done} theme="amber" />
          <Wire x1={168} y1={226} x2={610} y2={226} on={t31.done} />
          <InstBox x={686} y={226} cmd="RST M8" label="노이즈제거 OFF" on={t31.done} theme="amber" />
          <Wire x1={762} y1={226} x2={798} y2={226} on={t31.done} />

          {/* Rung 14: 원점 1단계 M10 (Z축 상승 Y20) */}
          <RungNum y={292} num="14" />
          <Wire x1={42} y1={292} x2={112} y2={292} on />
          <ContactRise x={130} y={292} dev="X1" label="원점PB(↑)" on={s.X.X1} theme="green" />
          <Wire x1={148} y1={292} x2={240} y2={292} on={s.X.X1} />
          <Wire x1={42} y1={342} x2={112} y2={342} on />
          <ContactA x={130} y={342} dev="M10" label="유지" on={s.M.M10} theme="amber" />
          <Wire x1={148} y1={342} x2={240} y2={342} on={s.M.M10} />
          <Wire x1={240} y1={292} x2={240} y2={342} on={s.M.M10} />
          <Dot x={240} y={292} on={s.M.M10} />
          <Wire x1={240} y1={292} x2={382} y2={292} on={s.M.M10} />
          <ContactB x={400} y={292} dev="X2" label="Z상승끝" on={!s.X.X2} theme="amber" />
          <Wire x1={418} y1={292} x2={690} y2={292} on={s.M.M10} />
          <Coil x={718} y={292} dev="M10" label="1:Z축상승(Y20)" on={s.M.M10} theme="amber" />
          <Wire x1={746} y1={292} x2={798} y2={292} on={s.M.M10} />

          {/* Rung 19: 원점 2단계 M11 (로봇 HOME Y21) */}
          <RungNum y={404} num="19" />
          <Wire x1={42} y1={404} x2={112} y2={404} on />
          <ContactA x={130} y={404} dev="M10" label="1단계" on={s.M.M10} theme="amber" />
          <Wire x1={148} y1={404} x2={212} y2={404} on={s.M.M10} />
          <ContactA x={230} y={404} dev="X2" label="Z상승끝" on={s.X.X2} theme="amber" />
          <Wire x1={248} y1={404} x2={310} y2={404} on={Boolean(s.M.M10 && s.X.X2)} />
          <Wire x1={42} y1={454} x2={112} y2={454} on />
          <ContactA x={130} y={454} dev="M11" label="유지" on={s.M.M11} theme="purple" />
          <Wire x1={148} y1={454} x2={310} y2={454} on={s.M.M11} />
          <Wire x1={310} y1={404} x2={310} y2={454} on={s.M.M11} />
          <Dot x={310} y={404} on={s.M.M11} />
          <Wire x1={310} y1={404} x2={412} y2={404} on={s.M.M11} />
          <ContactB x={430} y={404} dev="X3" label="HOME끝" on={!s.X.X3} theme="purple" />
          <Wire x1={448} y1={404} x2={690} y2={404} on={s.M.M11} />
          <Coil x={718} y={404} dev="M11" label="2:로봇HOME(Y21)" on={s.M.M11} theme="purple" />
          <Wire x1={746} y1={404} x2={798} y2={404} on={s.M.M11} />

          {/* Rung 25: 원점 완료 SET M15 */}
          <RungNum y={516} num="25" />
          <Wire x1={42} y1={516} x2={112} y2={516} on />
          <ContactA x={130} y={516} dev="M11" label="2:로봇HOME" on={s.M.M11} theme="purple" />
          <Wire x1={148} y1={516} x2={272} y2={516} on={s.M.M11} />
          <ContactA x={290} y={516} dev="X3" label="HOME완료" on={s.X.X3} theme="purple" />
          <Wire x1={308} y1={516} x2={610} y2={516} on={Boolean(s.M.M11 && s.X.X3)} />
          <InstBox x={686} y={516} cmd="SET M15" label="원점완료(ORIGIN)" on={s.M.M15} theme="green" />
          <Wire x1={762} y1={516} x2={798} y2={516} on={Boolean(s.M.M11 && s.X.X3)} />

          <EndRung y={576} step={29} />
        </svg>
      );
    },
    note: {
      principle:
        '광센서 진동(채터링)은 ON/OFF 양쪽 0.5초(현장 0.2초 K2) 디바운스 타이머로 거르고, 원점 복귀는 충돌을 막기 위해 반드시 "1단계 Z축 상승(M10) → 2단계 로봇 HOME(M11) → 완료(M15)" 순서를 지킵니다.',
      pitfall:
        '원점 복귀 시 모든 축을 동시에 돌리면 지그에 꽂힌 채 옆으로 움직여 기구가 파손됩니다. 반드시 Z축 상승(안전 공간 확보)을 먼저 완료한 뒤 다음 축을 움직이세요.',
      analogy: '입력 디바운스(debounce) + 의존성 순서대로 안전 상태를 맞추는 초기화(Origin) 시퀀스입니다.',
      shortcuts: ['F7 : ( T30 K5 ) / ( T31 K5 )', 'F8 : [SET M8] / [SET M15]'],
      field: '포토센서 오감지 방지와 아침 전원 투입·비상정지 해제 후 자동 운전 허용 전 필수 선행 시퀀스입니다.',
      test: [
        'X0를 짧게 연타하면 M8이 반응하지 않고, 0.5초 이상 누르고 있어야 M8이 확정 ON됩니다.',
        'X1(원점PB) → Y20(Z축 상승) → X2(Z상승센서) → Y21(로봇 HOME) → X3(HOME센서) 순으로 눌러 M15 완료를 확인하세요.',
      ],
    },
  },

  // 22. [대형·로봇 셀] 로봇 4-스텝 핸드셰이크 (REQ->BUSY/COMP) & 통신 워치독 (Heartbeat)
  {
    id: 21,
    code: 'R-22',
    category: '5. 경광등 · 원점 · 로봇 핸드셰이크',
    tierBadge: '[대형·로봇 셀] 2-Way I/O + 워치독',
    title: '22. [대형·로봇 셀] 로봇 핸드셰이크(REQ→COMP) & 통신 워치독',
    inputs: [
      { dev: 'X0', label: '로봇 HOME+READY', color: 'blue', defaultHeld: true, isSelector: true },
      { dev: 'X1', label: '픽업 요청(START)', color: 'emerald' },
      { dev: 'X2', label: '로봇 COMP(완료)', color: 'purple', isSelector: true },
      { dev: 'X3', label: '상위PC Heartbeat', color: 'amber', isSelector: true },
      { dev: 'X4', label: '알람 리셋', color: 'rose' },
    ],
    outputs: [
      { dev: 'Y30', label: 'PICK_REQ(레벨유지)', color: 'blue' },
      { dev: 'M510', label: '로봇 타임아웃', color: 'rose' },
      { dev: 'M520', label: '통신단절 워치독', color: 'rose' },
    ],
    watchDevices: { Y: ['Y30'], M: ['M20', 'M21', 'M510', 'M520'], T: ['T50', 'T60', 'T61'] },
    renderVisual(s) {
      const state = s.M.M510
        ? '🚨 로봇 응답 타임아웃(M510)'
        : s.M.M20
        ? '1단계: Y30 PICK_REQ 유지 중 → 로봇 COMP(X2) 대기'
        : s.M.M21
        ? '2단계: Y30 OFF → 로봇 COMP(X2) 해제 대기 (중복 차단!)'
        : '대기 (X0 READY 확인 후 X1 픽업 요청)';
      return (
        <div className="p-3 rounded-2xl bg-[#141923] text-white border border-white/10 space-y-2 text-[11px] font-mono">
          <div className="flex items-center justify-between">
            <span className="text-sky-300 font-bold">ROBOT HANDSHAKE &amp; LINK</span>
            <span className={`px-2 py-0.5 rounded font-bold ${s.M.M520 ? 'bg-rose-600' : 'bg-emerald-600'}`}>
              {s.M.M520 ? 'HB LOST' : 'LINK OK'}
            </span>
          </div>
          <div className="text-[10.5px] font-sans font-semibold text-emerald-300">{state}</div>
        </div>
      );
    },
    scan(s) {
      if (risingEdge(s, 'R22_RST', Boolean(s.X.X4))) {
        s.M.M510 = false;
        s.M.M520 = false;
        s.M.M20 = false;
        s.M.M21 = false;
      }
      // 직관적 M 릴레이 4-스텝 핸드셰이크:
      // M20: REQ 유지 (X0 READY + X1 시작 -> COMP X2 들어올 때까지 유지)
      const trig = risingEdge(s, 'R22_START', Boolean(s.X.X1)) && s.X.X0 && !s.M.M20 && !s.M.M21 && !s.M.M510;
      s.M.M20 = Boolean((trig || s.M.M20) && !s.X.X2 && !s.M.M510);
      // M21: REQ 해제 후 로봇이 COMP(X2)를 내릴 때까지 대기 (중복 트리거 원천 차단!)
      s.M.M21 = Boolean(((s.M.M20 && s.X.X2) || s.M.M21) && s.X.X2);
      s.Y.Y30 = s.M.M20;

      // 로봇 응답 5초 타임아웃 (현장 20초 K200)
      const t50 = stepTimer(s, 'T50', Boolean(s.Y.Y30 && !s.X.X2), 50);
      if (t50.done) s.M.M510 = true;

      // 통신 워치독 (Heartbeat X3 ON 3초 고착 OR OFF 3초 고착 -> M520!)
      const t60 = stepTimer(s, 'T60', Boolean(s.X.X3), 30);
      const t61 = stepTimer(s, 'T61', !s.X.X3, 30);
      if (t60.done || t61.done) s.M.M520 = true;
    },
    renderLadder(s) {
      const h = 590;
      const t50 = s.T.T50 || { acc: 0, preset: 50, coil: false, done: false };
      const t60 = s.T.T60 || { acc: 0, preset: 30, coil: false, done: false };
      const t61 = s.T.T61 || { acc: 0, preset: 30, coil: false, done: false };
      return (
        <svg viewBox={`0 0 820 ${h}`} className="w-full min-w-[660px] h-auto block">
          <LadderRails height={h} />
          {/* Rung 0: M20 (PICK_REQ 레벨 유지 + Y30 병렬!) */}
          <RungNum y={46} num="0" />
          <Wire x1={42} y1={46} x2={102} y2={46} on />
          <ContactA x={120} y={46} dev="X0" label="READY" on={s.X.X0} theme="blue" />
          <Wire x1={138} y1={46} x2={192} y2={46} on={s.X.X0} />
          <ContactRise x={210} y={46} dev="X1" label="요청(↑)" on={Boolean(s.X.X0 && s.X.X1)} theme="green" />
          <Wire x1={228} y1={46} x2={290} y2={46} on={Boolean(s.X.X0 && s.X.X1)} />
          <Wire x1={42} y1={104} x2={102} y2={104} on />
          <ContactA x={120} y={104} dev="M20" label="REQ유지" on={s.M.M20} theme="blue" />
          <Wire x1={138} y1={104} x2={290} y2={104} on={s.M.M20} />
          <Wire x1={290} y1={46} x2={290} y2={104} on={s.M.M20} />
          <Dot x={290} y={46} on={s.M.M20} />
          <Wire x1={290} y1={46} x2={372} y2={46} on={s.M.M20} />
          <ContactB x={390} y={46} dev="X2" label="COMP수신시OFF" on={!s.X.X2} theme="purple" />
          <Wire x1={408} y1={46} x2={520} y2={46} on={s.M.M20} />
          <Dot x={520} y={46} on={s.M.M20} />
          <Wire x1={520} y1={46} x2={690} y2={46} on={s.M.M20} />
          <Coil x={718} y={46} dev="M20" label="요청 상태" on={s.M.M20} theme="blue" />
          <Wire x1={746} y1={46} x2={798} y2={46} on={s.M.M20} />
          <Wire x1={520} y1={46} x2={520} y2={104} on={s.Y.Y30} />
          <Wire x1={520} y1={104} x2={690} y2={104} on={s.Y.Y30} />
          <Coil x={718} y={104} dev="Y30" label="PICK_REQ" on={s.Y.Y30} theme="blue" />
          <Wire x1={746} y1={104} x2={798} y2={104} on={s.Y.Y30} />

          {/* Rung 8: 로봇 응답 타임아웃 T50 K50 -> 다음 랭 SET M510 */}
          <RungNum y={172} num="8" />
          <Wire x1={42} y1={172} x2={102} y2={172} on />
          <ContactA x={120} y={172} dev="Y30" label="REQ중" on={s.Y.Y30} theme="blue" />
          <Wire x1={138} y1={172} x2={252} y2={172} on={s.Y.Y30} />
          <ContactB x={270} y={172} dev="X2" label="COMP미수신" on={!s.X.X2} theme="purple" />
          <Wire x1={288} y1={172} x2={620} y2={172} on={t50.coil} />
          <TimerCoil x={686} y={172} cmd="T50 K50" label="5s타임아웃" coilOn={t50.coil} done={t50.done} acc={t50.acc} preset={50} />
          <Wire x1={752} y1={172} x2={798} y2={172} on={t50.done} />

          <RungNum y={236} num="14" />
          <Wire x1={42} y1={236} x2={102} y2={236} on />
          <ContactA x={120} y={236} dev="T50" label="응답초과" on={t50.done} theme="red" />
          <Wire x1={138} y1={236} x2={610} y2={236} on={t50.done} />
          <InstBox x={686} y={236} cmd="SET M510" label="로봇 무응답 알람" on={s.M.M510} theme="red" />
          <Wire x1={762} y1={236} x2={798} y2={236} on={t50.done} />

          {/* Rung 16: 통신 워치독 (Heartbeat ON/OFF 3초 고착 감시 — 코일 우측 끝 정렬!) */}
          <RungNum y={300} num="16" />
          <Wire x1={42} y1={300} x2={102} y2={300} on />
          <ContactA x={120} y={300} dev="X3" label="HB ON고착" on={s.X.X3} theme="amber" />
          <Wire x1={138} y1={300} x2={620} y2={300} on={t60.coil} />
          <TimerCoil x={686} y={300} cmd="T60 K30" label="ON 3초" coilOn={t60.coil} done={t60.done} acc={t60.acc} preset={30} />
          <Wire x1={752} y1={300} x2={798} y2={300} on={t60.done} />

          <RungNum y={362} num="21" />
          <Wire x1={42} y1={362} x2={102} y2={362} on />
          <ContactB x={120} y={362} dev="X3" label="HB OFF고착" on={!s.X.X3} theme="purple" />
          <Wire x1={138} y1={362} x2={620} y2={362} on={t61.coil} />
          <TimerCoil x={686} y={362} cmd="T61 K30" label="OFF 3초" coilOn={t61.coil} done={t61.done} acc={t61.acc} preset={30} />
          <Wire x1={752} y1={362} x2={798} y2={362} on={t61.done} />

          <RungNum y={416} num="26" />
          <Wire x1={42} y1={416} x2={102} y2={416} on />
          <ContactA x={120} y={416} dev="T60" label="ON고착" on={t60.done} theme="red" />
          <Wire x1={138} y1={416} x2={230} y2={416} on={t60.done} />
          <Wire x1={42} y1={466} x2={102} y2={466} on />
          <ContactA x={120} y={466} dev="T61" label="OFF고착" on={t61.done} theme="red" />
          <Wire x1={138} y1={466} x2={230} y2={466} on={t61.done} />
          <Wire x1={230} y1={416} x2={230} y2={466} on={t61.done} />
          <Dot x={230} y={416} on={t60.done || t61.done} />
          <Wire x1={230} y1={416} x2={610} y2={416} on={t60.done || t61.done} />
          <InstBox x={686} y={416} cmd="SET M520" label="통신단절 워치독" on={s.M.M520} theme="red" />
          <Wire x1={762} y1={416} x2={798} y2={416} on={t60.done || t61.done} />

          {/* Rung 30: 알람 리셋 X4 -> BKRST M510 K11 (M510~M520 일괄 해제) */}
          <RungNum y={522} num="30" />
          <Wire x1={42} y1={522} x2={102} y2={522} on />
          <ContactRise x={120} y={522} dev="X4" label="리셋(↑)" on={s.X.X4} theme="blue" />
          <Wire x1={138} y1={522} x2={606} y2={522} on={s.X.X4} />
          <InstBox x={684} y={522} cmd="BKRST M510 K11" label="M510~M520 일괄" on={s.X.X4} theme="blue" width={156} />
          <Wire x1={762} y1={522} x2={798} y2={522} on={s.X.X4} />

          <EndRung y={566} step={35} />
        </svg>
      );
    },
    note: {
      principle:
        '로봇-PLC 연동(BRILS·FANUC·MELFA 공통)은 0.1초 펄스 호출 대신 Y30(PICK_REQ)을 레벨 유지하고 로봇 COMP(X2)를 확인한 뒤 REQ를 내리는 2-Way 핸드셰이크를 씁니다. 상위 PC/로봇 프리징은 Heartbeat(X3)의 ON/OFF 3초 고착(T60/T61)으로 즉시 검출합니다.',
      pitfall:
        'LAN 케이블이 빠지면 마지막 수신 비트가 1로 얼어붙어(Frozen) 불량품도 통과시키는 사고가 납니다. 그래서 반드시 ON 고착(T60)과 OFF 고착(T61)을 둘 다 감시해야 합니다.',
      analogy: 'TCP Handshake(REQ→ACK) + 마이크로서비스 Health Check Heartbeat(3s TTL)의 PLC 구현입니다.',
      shortcuts: ['F7 : ( T50 K50 ) / ( T60 K30 ) / ( T61 K30 )', 'F8 : [SET M510] / [SET M520]'],
      field: '협동로봇·산업용 로봇 텐딩 셀, 비전 검사기, MES/AutoOps Tower 통신 인터페이스에 필수입니다.',
      test: [
        'X1(요청)을 누르면 Y30(PICK_REQ)이 유지됩니다. 5초 내 X2(COMP)를 고정 ON하면 Y30이 꺼지고, X2를 내리면 완료!',
        'X3(Heartbeat)를 3초간 토글하지 않으면 T60/T61이 동작해 M520 통신 단절 알람이 뜹니다.',
      ],
    },
  },
];
