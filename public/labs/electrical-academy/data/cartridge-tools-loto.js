(function (global) {
  'use strict';

  const CARTRIDGE_TOOLS_LOTO = {
    id: 'lv4-tools-loto',
    level: 'Lv.4',
    title: '계측공구 4종 & LOTO 안전 게이트',
    subtitle: '멀티미터 · 클램프미터(1선 vs 2선 함정) · 메거 · LOTO 6단계 Zero-Energy & 안전문서',
    toolOrder: ['multimeter', 'clamp', 'megger', 'loto'],
    tools: {
      multimeter: {
        id: 'multimeter',
        short: '멀티미터',
        name: '디지털 멀티미터 (DMM)',
        usName: 'Digital Multimeter (Fluke)',
        photo: 'assets/photos/tool-multimeter.jpg',
        nickname: '전압·저항·단선을 잡는 보전반 청진기',
        hotspots: [
          { x: 50, y: 26, title: '백라이트 디지털 LCD 창 (24.0 V DC)', detail: '전압(V)·저항(Ω)·도통 여부를 숫자로 읽습니다. DC/AC 기호가 제대로 선택됐는지 꼭 확인하세요.' },
          { x: 50, y: 56, title: '중앙 로터리 모드 다이얼', detail: 'V~(교류 전압) · V⎓(직류 24V) · Ω/삐-(무전압 도통) 모드를 측정 전에 반드시 먼저 맞춥니다.' },
          { x: 56, y: 79, title: '하단 프로브 잭 (V·Ω 빨강 / COM 검정)', detail: '검정 리드는 항상 COM에, 빨강 리드는 전압·저항 측정 시 V·Ω 잭에 꽂습니다. (10A 잭에 꽂고 전압 찍으면 단락 폭발!)' }
        ],
        interviewAnswer: '멀티미터는 활선 병렬 접촉으로 AC/DC 전압과 결상을 확인하고, 전원 차단 후 무전압 상태에서 단선 및 릴레이·EOCR 접점 도통을 점검하는 보전 필수 계측기입니다.',
        scenarios: [
          { id: 'dc24', label: 'DC V · SMPS 24V 확인', reading: '24.0 V DC', tone: 'on', note: '빨간 리드(+V), 검은 리드(-V) 접촉 → 24.0V면 SMPS 정상! 0V면 입력 AC 또는 SMPS 불량.' },
          { id: 'ac480', label: 'AC V · 3상 선간전압 확인', reading: '480.2 V AC', tone: 'amber', note: 'R-S, S-T, T-R 3쌍 모두 약 480V 균형 확인. 한 상이 0V면 결상(퓨즈/차단기 이상)!' },
          { id: 'cont', label: 'Ω·도통(삐-) · 단선/접점 확인', reading: '0.2 Ω · BEEP!', tone: 'on', note: '★반드시 전원 OFF 후 측정! 삐- 소리(0Ω)면 연결 정상, OL이면 단선 또는 접점 개방.' }
        ],
        modes: {
          intuitive: '전압이 살아있는지(AC/DC V), 전선이 중간에 끊어졌는지(도통 삐- 소리)를 가장 먼저 찍어보는 만능 청진기예요.',
          field: '전압 측정은 활선 병렬 접촉, 저항/도통 측정은 반드시 무전압(전원 OFF) 상태에서 수행합니다. 검전 전에는 살아있는 전원(Known Live)에 먼저 대어 계측기 고장 여부를 확인(Live-Dead-Live)합니다.',
          interview: '멀티미터는 AC/DC 전압 확인, 결상 점검, 무전압 상태에서의 단선 및 릴레이·EOCR 접점 도통 확인에 쓰는 가장 기본적인 보전 계측기입니다.'
        },
        pitfall: '전압이 살아있는 480V 단자에 저항(Ω) 또는 전류(A) 모드로 리드를 갖다 대면 계측기 퓨즈가 터지거나 아크 사고가 납니다! 반드시 다이얼 모드를 눈으로 2번 확인하세요.'
      },
      clamp: {
        id: 'clamp',
        short: '클램프미터',
        name: '클램프미터 (후크메타)',
        usName: 'Clamp Meter',
        photo: 'assets/photos/tool-clamp.jpg',
        nickname: '전선을 안 자르고 집게로 물어 전류(A)를 재는 계측기',
        hotspots: [
          { x: 50, y: 22, title: '상단 전류 감지 집게 조 (Jaw)', detail: '전선 주변 자기장을 감싸 전류를 잽니다. ★반드시 R·S·T 중 1가닥만 분리해서 물어야 합니다!' },
          { x: 38, y: 49, title: '좌측 집게 개폐 트리거 레버', detail: '한 손으로 눌러 집게를 벌린 뒤 전선 1가닥을 감싸고, 집게 끝이 완전히 맞물려 닫히도록 합니다.' },
          { x: 51, y: 71, title: '실측 운전 전류 LCD (10.2 A)', detail: '가동 중 3상 전류를 각각 재서 정격 암산값(미국 480V 1.5A/kW) 대비 과부하·불평형을 즉시 진단합니다.' }
        ],
        interviewAnswer: '클램프미터는 회로를 끊지 않고 전선 1가닥의 자기장을 감지해 가동 중 모터 전류를 측정합니다. 2가닥을 함께 물면 자기장이 상쇄되어 0A가 나오므로 반드시 1가닥씩 측정합니다.',
        scenarios: [
          { id: 'one-wire', label: '✓ 전선 1가닥만 물기 (정상)', reading: '10.2 A AC', tone: 'on', note: '정답! R·S·T 각 1가닥씩 따로 물면 자기장이 감지되어 모터 운전 전류(10.2A)와 3상 불평형을 안전하게 측정합니다.' },
          { id: 'two-wire', label: '✗ 2가닥 통째로 물기 (단골 함정!)', reading: '0.0 A (상쇄!)', tone: 'alert', note: '실수 함정! 가는 전류(+10A)와 돌아오는 전류(-10A)의 자기장이 서로 상쇄되어 0.0A로 찍힙니다. 반드시 1가닥만 분리해 물어야 합니다!' }
        ],
        modes: {
          intuitive: '전선 주변에 생기는 자기장을 집게로 쏙 감싸 전류(A)를 재요. 전선을 끊지 않고도 모터가 과식 중인지 바로 알 수 있어요!',
          field: '가동 중인 모터 R·S·T 상별 전류를 1가닥씩 개별 측정해 정격 대비 과부하(미국 480V 1.5A/kW 기준)와 3상 전류 불평형을 진단합니다.',
          interview: '클램프미터는 회로를 끊지 않고 전선 1가닥의 자기장을 감지해 운전 전류를 측정하는 계측기입니다. 2가닥을 함께 물면 자기장이 상쇄되어 0A가 나오므로 반드시 1가닥만 측정합니다.'
        },
        pitfall: '현장 초보자 1위 실수: 전원 코드 통째(2~3가닥)를 클램프로 물고 "전류가 0A인데?"라고 착각! 반드시 개별 상선 1가닥만 물어야 합니다.'
      },
      megger: {
        id: 'megger',
        short: '메거 (절연저항계)',
        name: '절연저항계 (메거 · Megger)',
        usName: 'Insulation Resistance Tester',
        photo: 'assets/photos/tool-megger.jpg',
        nickname: '전선 피복과 모터 속 누전 구멍을 찾는 500V X-Ray',
        hotspots: [
          { x: 50, y: 16, title: '상단 500V 고전압 프로브 단자 (+ / COM)', detail: '빨간 리드를 모터 U·V·W 단자에, 검정 리드를 모터 금속 외함(접지 PE)에 대고 절연저항을 측정합니다.' },
          { x: 50, y: 50, title: '주황색 고전압 TEST 버튼', detail: '★전원 차단(LOTO)과 인버터(VFD) 선 분리 확인 후★ 눌러 DC 500V 시험 전압을 인가합니다.' },
          { x: 50, y: 68, title: '시험 전압 선택 다이얼 (250V · 500V · 1000V)', detail: '480V/380V 모터 및 저압 배선 절연 점검 시 표준 DC 500V 레인지를 선택해 1MΩ 이상 양호 여부를 판정합니다.' }
        ],
        interviewAnswer: '절연저항계(메거)는 전원 차단 및 인버터·PLC 분리 후 DC 500V를 인가해 모터 권선과 금속 외함 사이의 절연저항(MΩ)을 측정, 누전과 지락 사고를 사전 진단합니다.',
        scenarios: [
          { id: 'good', label: '정상 모터 절연 (U상 ↔ 외함 PE)', reading: '120 MΩ · PASS', tone: 'on', note: 'DC 500V 시험 전압 인가 시 수십~수백 MΩ(기준 ≥1MΩ 이상) → 모터 코일과 쇠껍데기 사이 절연이 완벽합니다!' },
          { id: 'bad', label: '누전·소손 모터 (습기/절연 파괴)', reading: '0.08 MΩ · FAIL', tone: 'alert', note: '절연 불량! 코일 피복이 녹았거나 습기가 차서 외함으로 전기가 샙니다. 전원을 올리면 즉시 ELB/VFD 지락 트립이 발생합니다.' }
        ],
        modes: {
          intuitive: '일반 멀티미터는 약한 건전지라 미세한 피복 틈을 못 찾아요. 메거는 500V 고압을 쏴서 "모터 코일과 껍데기 사이에 전기가 새는 틈이 없나?" 확인합니다.',
          field: '★전원 완전 차단(LOTO) + 인버터(VFD)/PLC 케이블 분리 후★ 모터 U·V·W 단자와 프레임 접지(PE) 사이에 DC 500V를 인가해 절연저항(MΩ)을 측정합니다.',
          interview: '절연저항계(메거)는 전원 차단 상태에서 DC 500V 시험 전압을 인가해 모터 권선이나 케이블과 외함 사이의 절연 상태(MΩ)를 측정, 누전과 지락 사고를 사전 진단하는 계측기입니다.'
        },
        pitfall: '절대 금지 2가지: ① 전원이 살아있는 활선에 메거 측정 금지 ② 인버터(VFD)나 PLC에 연결된 채로 500V 메거를 쏘면 내부 전자 기판이 즉시 타버립니다! 반드시 선을 분리하고 측정하세요.'
      },
      loto: {
        id: 'loto',
        short: 'LOTO 키트',
        name: 'LOTO 잠금·표지 장치',
        usName: 'Lockout / Tagout Kit',
        photo: 'assets/photos/tool-loto.svg',
        nickname: '작업 중 다른 사람이 스위치를 못 올리게 내 자물쇠로 봉인',
        hotspots: [
          { x: 23, y: 48, title: '개인 전용 빨간 안전 자물쇠 (1인 1열쇠)', detail: '작업자 본인만 열쇠를 소지하며, 타인이 임의로 열거나 대신 해제하는 것은 절대 금지입니다.' },
          { x: 50, y: 44, title: '6홀 다중 잠금 해스프 (Multi-Lock Hasp)', detail: '보전·기구·로봇 작업자가 함께 투입될 때 각자의 자물쇠를 모두 걸어 마지막 1명이 나올 때까지 전원을 봉인합니다.' },
          { x: 77, y: 45, title: 'OSHA DANGER 작업자 식별 태그', detail: '작업자 성명, 소속, 연락처, 작업 일시를 명확히 기재해 현장 누구나 작업 중임을 즉시 식별하게 합니다.' }
        ],
        interviewAnswer: 'LOTO는 정비 전 차단기를 개인 자물쇠와 태그로 물리 봉인해 오조작을 막는 안전 절차이며, 반드시 콘덴서·공압 잔류에너지 방출과 Try-Start 및 0V 검전(Zero Energy) 확인 후 진입합니다.',
        scenarios: [
          { id: 'locked', label: '개인 자물쇠 + 위험 태그 체결', reading: 'LOCKED · SAFE', tone: 'on', note: '1인 1자물쇠(열쇠는 오직 본인 주머니에만!). 작업자 3명이면 해스프(Hasp)에 자물쇠 3개를 모두 겁니다.' },
          { id: 'try-start', label: 'Try-Start & 검전 0V 검증', reading: '0.0 V · ZERO ENERGY', tone: 'on', note: '자물쇠만 걸고 끝이 아닙니다! 기동 버튼(Try-Start)을 눌러 안 움직이는지 확인하고, 멀티미터로 0V(Zero Energy)를 확인해야 작업 시작!' }
        ],
        modes: {
          intuitive: '내가 기계 안을 고치고 있는데 누가 모르고 전원을 켜면 큰일 나죠! 차단기에 내 자물쇠와 이름표를 걸고, 진짜 전기 0V인지 확인한 뒤 작업하는 생명줄입니다.',
          field: '미국 OSHA 핵심 규정(1910.147). 1인 1자물쇠 원칙 + 잔류에너지(VFD 콘덴서·에어 공압·중력 하강) 방출 + Zero Energy Verification(검전 0V) 통과 전 절대 진입 금지.',
          interview: 'LOTO는 정비 전 차단기를 물리적으로 잠그고 작업자 태그를 부착해 오조작을 원천 차단하는 절차이며, 반드시 잔류에너지 방출과 Try-Start 및 0V 검전(Zero Energy)까지 검증한 뒤 작업을 시작합니다.'
        },
        pitfall: '미국 공장(아진조지아 포함)에서 LOTO 위반(남의 자물쇠 임의 해제, 자물쇠 없이 정비 진입)은 경고 없이 즉시 해고 사유가 되는 최우선 안전 규정입니다.'
      }
    },
    handTools: [
      { name: '절연 드라이버 (+ / -)', role: '단자대 볼트 체결 · 1000V 절연 등급' },
      { name: '와이어 스트리퍼', role: '전선 피복을 심선 손상 없이 깔끔하게 탈피' },
      { name: '압착기 (Crimper)', role: 'Y/O링·페룰 터미널을 전선에 단단히 압착' },
      { name: '롱노즈 플라이어 & 니퍼', role: '좁은 판넬 내부 배선 정리 및 케이블타이 절단' },
      { name: '육각 렌치 (L렌치) 세트', role: '모터 커플링·센서 브래킷·기구 체결' },
      { name: '토크 렌치 & 스패너', role: '동력 버스바·모터 볼트 규정 토크 조임' },
      { name: '비접촉 검전기 (NCV)', role: '접촉 전 1차 활선 유무 빠른 경고 확인' },
      { name: '라벨 프린터 & 튜브', role: '전선 넘버링 마킹(트러블슈팅 핵심 습관)' }
    ],
    lotoSteps: [
      { step: 1, title: '① 작업 공지 (Notify)', desc: '생산 오퍼레이터와 관련 작업자에게 설비 정지 및 정비 시작을 사전 통보' },
      { step: 2, title: '② 정상 정지 (Shutdown)', desc: 'HMI/제어반 정지 버튼으로 설비를 안전하게 정상 정지 (비상정지 버튼에만 의존 금지)' },
      { step: 3, title: '③ 에너지원 차단 (Isolate)', desc: '메인 MCCB 차단기 OFF + 공압/유압 메인 밸브 잠금으로 모든 에너지원 분리' },
      { step: 4, title: '④ 개인 자물쇠·태그 체결 (Lock & Tag)', desc: '본인 전용 자물쇠와 이름·연락처 태그를 차단기에 체결 (열쇠는 본인만 보관)' },
      { step: 5, title: '⑤ 잔류에너지 방출 (Release Stored Energy)', desc: '인버터 DC 콘덴서 방전 대기, 공압 배관 잔압 배출, 상부 지그 낙하 방지 블록 고정' },
      { step: 6, title: '⑥ 무에너지 검증 (Try-Start & 0V Check)', desc: '기동 버튼(Try-Start) 눌러 무동작 확인 + 멀티미터 Live-Dead-Live로 0V 최종 확인!' }
    ],
    safetyDocs: [
      {
        code: 'SOP',
        name: '안전작업표준서 (안전지침서)',
        en: 'Standard Operating Procedure',
        role: '설비를 안전하고 표준화된 순서대로 운전·정비·점검하기 위한 기준 매뉴얼',
        when: '신규 설비 투입, 반복 보전 작업 전 절차와 보호구(PPE) 기준 확인 시'
      },
      {
        code: 'PTW / LOTO',
        name: '안전작업허가서 · LOTO 확인서',
        en: 'Permit To Work / LOTO Verification',
        role: '고위험 작업(활선 인근, 고소, 밀폐, 화기, 설비 내부 진입) 전 안전 조치 완료를 서면 승인·확인하는 문서',
        when: '실제 정비 착수 직전 관리자·작업자 교차 서명 (무허가 진입 금지)'
      },
      {
        code: 'TBM',
        name: '작업 전 안전미팅 (위험성 평가)',
        en: 'Tool Box Meeting / JSA',
        role: '작업 직전 5~10분간 오늘 작업의 잠재 위험(끼임·감전·낙하)과 대책을 팀원끼리 구두 확인·서명',
        when: '매일 작업 시작 전 및 비정형 긴급 트러블슈팅 착수 직전'
      }
    ],
    quizzes: [
      {
        id: 'lv4-q1',
        level: 'Lv.4',
        symptom: '가동 중인 컨베이어 모터 전류를 재려고 클램프미터로 3상 케이블 통째(3가닥 한꺼번에)를 물었더니 화면에 0.0A가 떴다. 원인과 해결책은?',
        options: [
          { id: 'a', label: '왕복 전류 자기장이 상쇄됨 → 반드시 전선 1가닥씩 분리해 측정', sub: '클램프미터 기본 원칙' },
          { id: 'b', label: '모터가 고장 나서 전류가 안 흐르는 것', sub: '가동 중이라면 오판' },
          { id: 'c', label: '클램프미터를 500V 메거 모드로 바꿔야 함', sub: '기능 무관' },
          { id: 'd', label: '전원을 끄고 측정해야 전류가 나옴', sub: '전류는 가동 중 측정' }
        ],
        answerId: 'a',
        hint: '나가는 전류와 돌아오는 전류를 같이 물면 자기장이 서로 어떻게 될까요?',
        explanation: '여러 가닥을 함께 물면 왕복 전류의 자기장이 서로 상쇄되어 0A로 표시됩니다. 반드시 R·S·T 중 1가닥만 분리해 집게로 물어야 정확한 운전 전류가 측정됩니다.'
      },
      {
        id: 'lv4-q2',
        level: 'Lv.4',
        symptom: '누전이 의심되는 인버터(VFD) 구동 모터의 절연저항을 메거(500V)로 측정하려 한다. 반드시 지켜야 할 필수 사전 조치는?',
        options: [
          { id: 'a', label: '전원 차단(LOTO) + 인버터 출력단에서 모터 전선을 완전 분리 후 측정', sub: '인버터 전자기판 소손 방지' },
          { id: 'b', label: '모터를 60Hz로 돌리면서 활선 상태에서 바로 측정', sub: '감전·계측기 폭발 위험' },
          { id: 'c', label: '인버터에 연결한 채로 1000V로 강하게 측정', sub: 'VFD IGBT 파괴!' },
          { id: 'd', label: '도통(삐-) 모드로 480V 단자를 직접 측정', sub: '멀티미터 파손' }
        ],
        answerId: 'a',
        hint: '메거는 500V 고전압을 쏘아대는데, 반도체 기판(VFD/PLC)이 연결되어 있으면 어떻게 될까요?',
        explanation: '메거는 DC 500V 고전압을 인가하므로 반드시 전원을 차단하고, VFD나 PLC 같은 전자 장비와 모터 전선을 물리적으로 분리한 뒤 모터 단자와 외함(PE) 사이를 측정해야 합니다.'
      },
      {
        id: 'lv4-q3',
        level: 'Lv.4',
        symptom: 'LOTO 절차에서 메인 차단기를 OFF하고 개인 자물쇠와 태그까지 걸었다. 설비 내부에 손을 넣기 직전 반드시 거쳐야 할 마지막 검증 단계는?',
        options: [
          { id: 'a', label: '잔류에너지 방출 + Try-Start 및 멀티미터 0V 검전(Zero Energy)', sub: '생명 지키는 최종 확인' },
          { id: 'b', label: '자물쇠를 걸었으니 바로 내부 정비 시작', sub: '콘덴서·오차단 위험!' },
          { id: 'c', label: '열쇠를 반장님 책상에 맡겨두고 진입', sub: '1인 1열쇠 원칙 위반' },
          { id: 'd', label: '비상정지 버튼만 눌러두고 차단기는 ON 유지', sub: 'LOTO 위반' }
        ],
        answerId: 'a',
        hint: '잘못된 차단기를 잠갔거나, 인버터 콘덴서·공압에 잔류 에너지가 남아있을 수 있습니다.',
        explanation: '차단기를 잠근 뒤에도 인버터 콘덴서 잔류전압이나 공압 잔압이 남을 수 있고 다른 차단기를 내렸을 위험도 있으므로, 반드시 잔류에너지 방출 + Try-Start + 0V 검전(Zero Energy) 후 진입합니다.'
      },
      {
        id: 'lv4-q4',
        level: 'Lv.4',
        symptom: '면접관이 "안전지침서(SOP)와 안전작업허가서(PTW/LOTO 확인서)의 차이"를 물었다. 가장 정확한 구분은?',
        options: [
          { id: 'a', label: 'SOP는 표준 작업 절차 매뉴얼, PTW/확인서는 착수 전 안전조치 완료를 검증·승인하는 기록', sub: '절차 기준 vs 실행 승인' },
          { id: 'b', label: '둘 다 같은 문서이며 이름만 다르다', sub: '구분 필요' },
          { id: 'c', label: 'SOP는 전기공구 목록, PTW는 모터 사양서다', sub: '오답' },
          { id: 'd', label: 'SOP는 관리자용, PTW는 외부 고객용 계약서다', sub: '오답' }
        ],
        answerId: 'a',
        hint: 'SOP는 "어떻게 안전하게 일할지" 적은 표준서, 확인서/허가서는 "오늘 실제로 안전조치를 다 했는지" 체크하고 서명하는 문서입니다.',
        explanation: 'SOP(안전지침서)는 설비별 표준 안전 절차와 보호구 기준을 담은 지침이고, PTW/LOTO 확인서는 고위험 작업 착수 전 LOTO·검전·위험요소 제거가 완료되었음을 교차 확인·승인하는 실행 문서입니다.'
      }
    ],
    flashcards: [
      {
        id: 'fc-lv4-tools',
        level: 'Lv.4',
        category: 'Lv.4 공구·안전',
        question: '자동화 설비 유지보수용 핵심 계측기 3종(멀티미터·클램프·메거)의 용도를 말해보세요.',
        hint: '멀티미터(전압/도통) · 클램프(1선 전류) · 메거(무전압 500V 절연)',
        answer: '멀티미터는 AC/DC 전압과 무전압 단선·접점 도통을 확인하고, 클램프미터는 전선 1가닥을 물어 가동 중 운전 전류를 측정합니다. 메거는 전원 차단 및 인버터 분리 후 DC 500V로 모터·케이블의 절연저항(누전)을 진단합니다.'
      },
      {
        id: 'fc-lv4-loto',
        level: 'Lv.4',
        category: 'Lv.4 공구·안전',
        question: 'LOTO의 의미와 작업 진입 전 반드시 확인해야 할 핵심 단계는?',
        hint: 'Lockout/Tagout · 1인 1자물쇠 · 잔류에너지 방출 · Try-Start & 0V 검전',
        answer: 'LOTO(Lockout/Tagout)는 정비 중 오조작을 막기 위해 에너지원을 차단하고 작업자 개인 자물쇠와 태그를 거는 안전 절차입니다. 잠금 후 반드시 콘덴서·공압 잔류에너지를 방출하고 Try-Start와 멀티미터 0V 검전(Zero Energy)을 확인해야 합니다.'
      },
      {
        id: 'fc-lv4-docs',
        level: 'Lv.4',
        category: 'Lv.4 공구·안전',
        question: '현장의 안전지침서(SOP), 안전작업허가서(PTW/확인서), TBM의 차이는?',
        hint: 'SOP(표준 매뉴얼) · PTW/확인서(착수 전 승인) · TBM(작업 직전 위험 미팅)',
        answer: 'SOP는 설비 운전·정비의 표준 안전 절차와 보호구 기준을 담은 지침서이고, PTW/LOTO 확인서는 고위험 작업 착수 전 안전조치 완료를 서면 확인·승인받는 문서이며, TBM은 작업 직전 팀원들이 당일 위험요소를 구두 점검하는 안전미팅입니다.'
      }
    ]
  };

  global.CARTRIDGE_TOOLS_LOTO = CARTRIDGE_TOOLS_LOTO;
})(window);
