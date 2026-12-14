// Real BRILS Studio (192.168.3.x:7000/#/programming) 6-Color Block Palette Catalog + Verified Teach UI Photos

export const BLOCK_PALETTE_CATEGORIES = [
  {
    id: 'move',
    name: '이동',
    uiLabel: '이동 (청록)',
    colorClass: 'pal-move',
    hex: '#0d9488',
    photo: './assets/blocks/palette-move.jpg',
    summary: '로봇 관절/직선/원호/TCP·Wobj 기준 이동 및 모션 옵션 블록',
    blocks: [
      { tag: 'Move', ko: '이동', hint: '기본 경유점 이동 그룹' },
      { tag: 'MoveJ', ko: '관절 이동', hint: '홈 복귀 · 스테이션 간 빠른 이동 (특이점 회피)' },
      { tag: 'MoveL', ko: '선 이동', hint: '픽업/적재 수직 하강·상승 직선 보간' },
      { tag: 'MoveC', ko: '호 이동', hint: '3점 원호 궤적 (실링·디스펜싱)' },
      { tag: 'MoveTCP', ko: '이동 tcp', hint: '툴(TCP) 기준 상대 오프셋 이동' },
      { tag: 'MoveWobj', ko: '이동 wobj', hint: '유저 좌표계(uf1 등) 기준 상대 이동' },
      { tag: 'Spline', ko: '스플라인 이동', hint: '다점 곡선 연속 보간' },
      { tag: 'MotionConfig', ko: '모션 구성', hint: '가감속·블렌드 등 모션 전역 설정' },
      { tag: 'MoveSpiral', ko: '나선형 이동', hint: '홀 탐색·나선 도포' },
      { tag: 'CombineMotion', ko: '컴바인 모션 구성', hint: '용접 위빙 등 복합 모션' }
    ]
  },
  {
    id: 'basic',
    name: '기본',
    uiLabel: '기본 (초록)',
    colorClass: 'pal-basic',
    hex: '#65a30d',
    photo: './assets/blocks/palette-basic.jpg',
    summary: '스크립트(Lua)·I/O 출력·대기·페이로드·타이머 등 가장 많이 쓰는 핵심 블록',
    blocks: [
      { tag: 'Set', ko: 'Set', hint: 'DO 출력 ON/OFF 또는 변수 값 즉시 설정' },
      { tag: 'Wait', ko: 'Wait', hint: '시간 대기(ms) 또는 DI 센서 신호 들어올 때까지 대기' },
      { tag: 'Script', ko: '스크립트', hint: 'Lua 코드 직접 입력 (함수 선언 · Modbus · pose_trans · 소켓)' },
      { tag: 'Log', ko: 'Log', hint: '하단 로그 창에 변수/상태 문자열 기록' },
      { tag: 'Message', ko: '메시지', hint: '티치펜던트 화면 팝업 알림' },
      { tag: 'Comment', ko: '주석', hint: '블록 트리 가독성용 메모' },
      { tag: 'Group', ko: '그룹', hint: '여러 블록을 폴더처럼 묶어 접기/정리' },
      { tag: 'CoordOffset', ko: '좌표 오프셋', hint: '기준 좌표계 오프셋 적용' },
      { tag: 'SetLoad', ko: '로드 데이터 설정', hint: '그리퍼 + 워크피스 무게(kg) · 무게중심 설정 (충돌 오감지 방지)' },
      { tag: 'TimerStart', ko: '타이머 시작', hint: '사이클 타임 · 타임아웃 측정 시작' },
      { tag: 'TimerEnd', ko: '타이머 종료', hint: '타이머 경과 시간 측정 종료' },
      { tag: 'Stop', ko: '중지', hint: '프로그램 즉시 정지' }
    ]
  },
  {
    id: 'flow',
    name: '흐름',
    uiLabel: '기본 · 흐름 (파랑)',
    colorClass: 'pal-flow',
    hex: '#2563eb',
    photo: './assets/blocks/palette-flow.jpg',
    summary: 'While / If / Goto / Label 4종으로 로봇의 반복·조건 분기·점프 흐름(Flow)을 설계',
    blocks: [
      { tag: 'While', ko: 'Loop', hint: '조건이 참인 동안 하위 블록 반복 실행' },
      { tag: 'If', ko: '조건', hint: '센서/변수/수신값 조건에 따라 하위 블록 분기 실행' },
      { tag: 'Elsif', ko: '추가 조건', hint: 'If 아래에 연달아 붙이는 추가 조건 분기' },
      { tag: 'Else', ko: '그 외', hint: '위 조건이 모두 거짓일 때 실행 (예외/복귀)' },
      { tag: 'Goto', ko: '점프', hint: '지정한 Label 블록 위치로 흐름 즉시 점프' },
      { tag: 'Label', ko: '이동 레이블', hint: 'Goto가 되돌아올 이정표 (예: Label main, Label dd)' }
    ]
  },
  {
    id: 'comm',
    name: '통신',
    uiLabel: '뉴스레터 · 통신 (보라)',
    colorClass: 'pal-comm',
    hex: '#7c3aed',
    photo: './assets/blocks/palette-comm.jpg',
    summary: 'BR_Studio 한국어 UI에 "뉴스레터"로 오번역된 소켓/외부 통신 블록 모음 (비전·PC·PLC 연동)',
    blocks: [
      { tag: 'SocketOpen', ko: '소켓 열기', hint: 'TCP/IP 서버(IP, 포트, 소켓명, 타임아웃 ms) 연결' },
      { tag: 'SocketClose', ko: '소켓 닫기', hint: '열린 소켓 정상 종료 및 재연결 전 정리' },
      { tag: 'SocketSend', ko: '소켓 보내기', hint: '외부 PC/비전/PLC로 트리거·응답 문자열 송신' },
      { tag: 'SocketRecv', ko: '소켓 수신', hint: '외부 명령/좌표 문자열 수신 후 파싱' },
      { tag: 'CommSend', ko: '데이터 보내기', hint: '시리얼/일반 통신 송신' },
      { tag: 'CommRecv', ko: '데이터 받기', hint: '시리얼/일반 통신 수신' }
    ]
  },
  {
    id: 'advanced',
    name: '고급',
    uiLabel: '고급 (주황)',
    colorClass: 'pal-advanced',
    hex: '#ea580c',
    photo: './assets/blocks/palette-advanced.jpg',
    summary: '하위 프로그램 · 내장 Pallet(팔레트/디팔레트) · 힘 제어(Force) · 충돌 감지 · 백그라운드 스레드',
    blocks: [
      { tag: 'Subprogram', ko: '하위 프로그램', hint: '별도 .jspf 파일 호출 (공정 모듈화)' },
      { tag: 'Pallet', ko: '팔레트화/디팔레트화', hint: 'BR_Studio 내장 팔레트/디팔레트 블록 (격자·레이어)' },
      { tag: 'Force', ko: '포스', hint: '힘 제어 구간 활성화' },
      { tag: 'ForceGuard', ko: '포스 가드', hint: '지정 힘(N) 도달 시 안전 정지' },
      { tag: 'ForceSetZero', ko: '강제 설정 0', hint: '힘 센서 영점(Zero) 초기화' },
      { tag: 'CollisionDetect', ko: '충돌 감지', hint: '충돌 민감도 레벨(L1~L5) 동적 설정' },
      { tag: 'RecordPoseTrans', ko: '포즈 변환 기록', hint: '기준 좌표 대비 변환 포즈 기록' },
      { tag: 'Replay', ko: '트랙 재생', hint: '핸드티칭 녹화 궤적 재생' }
    ]
  },
  {
    id: 'extension',
    name: '확장',
    uiLabel: '확장 (자주)',
    colorClass: 'pal-extension',
    hex: '#c026d3',
    photo: './assets/blocks/palette-extension.jpg',
    summary: '컨베이어 트래킹 등 확장 옵션 모듈',
    blocks: [
      { tag: 'Conveyor', ko: 'Conveyor track', hint: '엔코더 연동 컨베이어 추종 픽업' }
    ]
  }
];

export const REAL_FLOW_GALLERY = [
  {
    id: 'flow-tree-socket',
    title: '실물 블록 플로우 + Script 에디터 조립 예시',
    subtitle: 'Start → Script(초기화) → Script(소켓 열기/송신) → Label dd → Script(수신) → If → Script → Goto dd',
    photo: './assets/blocks/flow-tree-socket.jpg',
    takeaways: [
      '왼쪽에 블록으로 큰 흐름(Label / If / Goto)을 먼저 세우고, 각 Script 블록에 짧은 Lua 코드를 채워 넣습니다.',
      'socket_open("192.168.2.55",5000,"sock1",3000) 실패 시 socket_close 후 goto first로 안전 재시도합니다.',
      '하단 [확인]을 눌러 블록을 저장하고, 위쪽 파랑 바의 [수동 / 실제 로봇 / 충돌 L3] 상태를 항상 확인합니다.'
    ]
  },
  {
    id: 'flow-socket-read',
    title: '실물 소켓 문자열 수신 + str_split 파싱 스크립트',
    subtitle: 'socket_read_string(200, "(", ")", "sock1", 3000) → str_split(cmd, ",") → seq = data[1]',
    photo: './assets/blocks/flow-socket-read.jpg',
    takeaways: [
      'prefix "(" ~ suffix ")" 사이 문자열만 잘라 받아서 nil/빈 문자열이면 ::second::로 재대기합니다.',
      'str_split(cmd, ",")로 쉼표 구분 데이터를 배열로 쪼갠 뒤 Lua 1-based 인덱스 data[1]을 seq에 담습니다.',
      '이후 파랑 [If] 블록에서 seq 값에 따라 로봇 Pick/Place 동작 분기를 실행합니다.'
    ]
  }
];

const BLOCK_META_MAP = {
  Start: { category: 'start', uiPath: '프로그램 시작점 (고정)', colorClass: 'tag-start', short: 'START', settingHint: '초기 홈/전역 속도 기준 시작 블록 (수정 불가)' },
  Script: { category: 'basic', uiPath: '초록 [기본] → Script', colorClass: 'tag-code', short: 'SCRIPT', settingHint: '우측 스크립트 에디터에 짧은 Lua 코드를 입력·복사해 넣는 핵심 실행 블록' },
  Set: { category: 'basic', uiPath: '초록 [기본] → Set', colorClass: 'tag-basic', short: 'SET', settingHint: 'DO 핀 ON/OFF 또는 글로벌 변수 값을 코드 없이 클릭으로 설정' },
  Wait: { category: 'basic', uiPath: '초록 [기본] → Wait', colorClass: 'tag-basic', short: 'WAIT', settingHint: '시간(ms) 대기 또는 DI 센서 입력이 True가 될 때까지 대기' },
  SetLoad: { category: 'basic', uiPath: '초록 [기본] → SetLoad', colorClass: 'tag-basic', short: 'LOAD', settingHint: '그리퍼 + 워크피스 무게(kg) 설정 (충돌 알람 오감지 방지)' },
  Group: { category: 'basic', uiPath: '초록 [기본] → Group', colorClass: 'tag-basic', short: 'GROUP', settingHint: '관련 블록들을 묶어 접어두는 정리 컨테이너' },
  If: { category: 'flow', uiPath: '파랑 [기본(흐름)] → If', colorClass: 'tag-if', short: 'IF', settingHint: '조건식(예: get_value("start") == true) 입력 후, 참일 때 실행할 블록을 하위에 배치' },
  Elsif: { category: 'flow', uiPath: '파랑 [기본(흐름)] → If 아래 Elsif', colorClass: 'tag-elif', short: 'ELSIF', settingHint: '앞선 If가 거짓일 때 검사할 추가 조건 분기' },
  Else: { category: 'flow', uiPath: '파랑 [기본(흐름)] → If 아래 Else', colorClass: 'tag-else', short: 'ELSE', settingHint: '모든 조건이 거짓일 때 실행할 예외·대기·복귀 분기' },
  While: { category: 'flow', uiPath: '파랑 [기본(흐름)] → While', colorClass: 'tag-flow', short: 'WHILE', settingHint: '조건이 참인 동안 하위 블록을 계속 반복 실행' },
  Label: { category: 'flow', uiPath: '파랑 [기본(흐름)] → Label', colorClass: 'tag-flow', short: 'LABEL', settingHint: 'Goto 블록이 점프해 되돌아올 이정표 이름 설정 (예: main, dd)' },
  Goto: { category: 'flow', uiPath: '파랑 [기본(흐름)] → Goto', colorClass: 'tag-flow', short: 'GOTO', settingHint: '지정한 Label 블록 이름으로 실행 흐름을 즉시 점프' },
  MoveJ: { category: 'move', uiPath: '청록 [이동] → MoveJ', colorClass: 'tag-move', short: 'MOVEJ', settingHint: '티칭 포인트로 관절 보간 이동 (홈 복귀·원거리 이동)' },
  MoveL: { category: 'move', uiPath: '청록 [이동] → MoveL', colorClass: 'tag-move', short: 'MOVEL', settingHint: '티칭 포인트로 직선 보간 이동 (수직 하강/상승)' },
  SocketOpen: { category: 'comm', uiPath: '보라 [뉴스레터(통신)] → SocketOpen', colorClass: 'tag-comm', short: 'SOCK+', settingHint: '외부 IP · 포트 · 소켓 이름 · 타임아웃(ms) 연결 설정' },
  SocketSend: { category: 'comm', uiPath: '보라 [뉴스레터(통신)] → SocketSend', colorClass: 'tag-comm', short: 'SEND', settingHint: '연결된 소켓으로 명령 문자열 송신' },
  SocketRecv: { category: 'comm', uiPath: '보라 [뉴스레터(통신)] → SocketRecv', colorClass: 'tag-comm', short: 'RECV', settingHint: '연결된 소켓에서 응답 문자열 수신' },
  Subprogram: { category: 'advanced', uiPath: '주황 [고급] → Subprogram', colorClass: 'tag-call', short: 'SUB', settingHint: '별도 저장한 .jspf 서브프로그램 호출' },
  Pallet: { category: 'advanced', uiPath: '주황 [고급] → Pallet', colorClass: 'tag-adv', short: 'PALLET', settingHint: 'BR_Studio 내장 팔레트/디팔레트 마법사 블록 (또는 Script pose_trans로 정밀 제어)' },
  CollisionDetect: { category: 'advanced', uiPath: '주황 [고급] → CollisionDetect', colorClass: 'tag-adv', short: 'COLL', settingHint: '충돌 민감도 레벨(L1~L5) 설정' },
  Conveyor: { category: 'extension', uiPath: '자주 [확장] → Conveyor', colorClass: 'tag-ext', short: 'CONV', settingHint: '컨베이어 트래킹 확장 모듈' }
};

export function getBlockMeta(tag) {
  return BLOCK_META_MAP[tag] || {
    category: 'basic',
    uiPath: `BR_Studio → ${tag}`,
    colorClass: 'tag-code',
    short: String(tag || 'BLK').toUpperCase().slice(0, 6),
    settingHint: '블록 파라미터를 설정하세요.'
  };
}
