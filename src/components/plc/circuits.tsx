import { BASIC_CIRCUITS } from './circuitsBasic';
import { SEQUENCE_CIRCUITS } from './circuitsSequence';
import { FIELD_CIRCUITS } from './circuitsField';
import { CircuitDef, createFreshSimForCircuit } from './circuitTypes';
import { SimState } from './ladderPrimitives';

export type { CircuitDef, InputDef, OutputDef, SliderDef, MotorInfo, CircuitNote } from './circuitTypes';

export const CIRCUITS: CircuitDef[] = [
  ...BASIC_CIRCUITS,
  ...SEQUENCE_CIRCUITS,
  ...FIELD_CIRCUITS,
];

export const CIRCUIT_GROUPS = [
  { id: 'cat1', short: '1. 공통 기초·인터록', label: '1. [공통 기초] 점등 · 자기유지 · 정역/조그 인터록 · SET/RST · 토글 (01~06)', ids: [0, 1, 2, 3, 4, 5] },
  { id: 'cat2', short: '2. 타이머·점멸·카운터', label: '2. [공통 기초 / 교안 교정] 타이머 · 순차기동 · 카운터 · 플리커 · SM412 2진점멸 (07~11)', ids: [6, 7, 8, 9, 10] },
  { id: 'cat3', short: '3. M릴레이 vs D스텝', label: '3. [중소·셀 M릴레이] vs [대형 D스텝] & 교육장 실물 공정 plc 실습.gxw (12~16)', ids: [11, 12, 13, 14, 15] },
  { id: 'cat4', short: '4. 인버터·게이지·연산', label: '4. [교수 교안 교정] 인버터 다단속 · 누적 게이지 · 16비트 나눗셈/FMOV (17~19)', ids: [16, 17, 18] },
  { id: 'cat5', short: '5. 경광등·원점·로봇셀', label: '5. [현장 실전] 경광등/부저 · 디바운스/원점 · 로봇 핸드셰이크 & 워치독 (20~22)', ids: [19, 20, 21] },
];

export function createFreshSim(circuitIndex = 0): SimState {
  const c = CIRCUITS[circuitIndex] || CIRCUITS[0];
  return createFreshSimForCircuit(c);
}
