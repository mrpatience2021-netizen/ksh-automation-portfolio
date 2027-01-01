(function (global) {
  'use strict';

  const CARTRIDGE_US_TERMS = {
    categories: [
      { id: 'ALL', label: '전체 (19)' },
      { id: 'safety', label: '보전·안전 (5)' },
      { id: 'electric', label: '전기·제어 (7)' },
      { id: 'pneumatic', label: '공압·로봇 (5)' },
      { id: 'tools', label: '필수 공구 (2)' }
    ],
    terms: [
      // 1. 보전·안전 (5)
      {
        id: 'us-pm-bm',
        cat: 'safety',
        catLabel: '보전·안전',
        kr: '예방보전 / 사후보전',
        en: 'PM (Preventive) / BM (Breakdown)',
        pron: '피엠(프리벤티브) / 비엠(브레이크다운)',
        desc: '정기 점검(고장 전 예방) / 고장 발생 후 수리'
      },
      {
        id: 'us-downtime',
        cat: 'safety',
        catLabel: '보전·안전',
        kr: '설비 정지 시간',
        en: 'Downtime',
        pron: '다운타임',
        desc: '생산 라인이 멈춰 있는 시간 (보전팀의 최우선 지표 = 최소화)'
      },
      {
        id: 'us-loto',
        cat: 'safety',
        catLabel: '보전·안전',
        kr: '잠금·표지판 안전조치',
        en: 'LOTO (Lock Out, Tag Out)',
        pron: '로토 (락아웃 태그아웃)',
        desc: '수리 전 에너지원 차단 후 작업자 개인 자물쇠·태그 부착 (Zero Energy 확인)'
      },
      {
        id: 'us-estop',
        cat: 'safety',
        catLabel: '보전·안전',
        kr: '비상정지 버튼',
        en: 'E-Stop (Emergency Stop)',
        pron: '이-스톱',
        desc: '위급 시 설비 즉시 정지 (안전 설계 원칙: b접점 / NC)'
      },
      {
        id: 'us-rootcause',
        cat: 'safety',
        catLabel: '보전·안전',
        kr: '근본 원인 / 고장 추적',
        en: 'Root Cause / Troubleshooting',
        pron: '루트 코즈 / 트러블슈팅',
        desc: '임시 복구가 아닌 진짜 고장 원인 파악 및 재발 방지 해결'
      },

      // 2. 전기·제어 (7)
      {
        id: 'us-breaker',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '차단기 (MCCB)',
        en: 'Circuit Breaker',
        pron: '서킷 브레이커',
        desc: '과전류·합선(단락) 발생 시 메인 전원을 자동 차단'
      },
      {
        id: 'us-contactor',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '마그네트 (MC)',
        en: 'Contactor',
        pron: '컨택터',
        desc: '작은 제어 신호(24V/120V)로 큰 동력(3상 480V)을 켜고 끄는 전자 개폐기'
      },
      {
        id: 'us-overload',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '과전류 계전기 (EOCR)',
        en: 'Overload Relay',
        pron: '오버로드 릴레이',
        desc: '모터 과전류·구속·결상 감지 시 제어선(95-96)을 끊어 모터 소손 보호'
      },
      {
        id: 'us-vfd',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '인버터',
        en: 'VFD (Variable Frequency Drive)',
        pron: '브이에프디',
        desc: '주파수(Hz)를 가변해 모터 속도를 제어하는 장치 (미국 현장에선 VFD로 통용)'
      },
      {
        id: 'us-3phase',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '삼상 전원',
        en: '3-Phase Power',
        pron: '쓰리 페이즈 파워',
        desc: '미국 공장 산업용 동력 표준 480V AC (한국 380V 대응)'
      },
      {
        id: 'us-short-open',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: '합선(쇼트) / 단선',
        en: 'Short Circuit / Open Circuit',
        pron: '쇼트 서킷 / 오픈 서킷',
        desc: '전선이 비정상 접촉(합선) / 전선·회로가 끊어짐(단선)'
      },
      {
        id: 'us-no-nc',
        cat: 'electric',
        catLabel: '전기·제어',
        kr: 'a접점 / b접점',
        en: 'NO (Normally Open) / NC (Normally Closed)',
        pron: '엔오 / 엔씨',
        desc: '평소 열림(누르면 닫힘) / 평소 닫힘(누르거나 단선 시 열림 — 안전회로 필수)'
      },

      // 3. 공압·로봇 (5)
      {
        id: 'us-solenoid',
        cat: 'pneumatic',
        catLabel: '공압·로봇',
        kr: '솔레노이드 밸브',
        en: 'Solenoid Valve',
        pron: '솔레노이드 밸브',
        desc: 'PLC 전기 신호(DC 24V)로 압축공기(에어) 유로 방향을 전환'
      },
      {
        id: 'us-sensor',
        cat: 'pneumatic',
        catLabel: '공압·로봇',
        kr: '근접 / 광전 센서',
        en: 'Proximity Sensor / Photo Sensor',
        pron: '프록시미티 / 포토 센서',
        desc: '금속 접근 감지(근접) / 빛 차단·반사 감지(광전)'
      },
      {
        id: 'us-reed',
        cat: 'pneumatic',
        catLabel: '공압·로봇',
        kr: '리드 스위치',
        en: 'Reed Switch',
        pron: '리드 스위치',
        desc: '공압 실린더 외벽에 부착해 피스톤 전진·후진 끝단 위치를 자석으로 감지'
      },
      {
        id: 'us-robot-home',
        cat: 'pneumatic',
        catLabel: '공압·로봇',
        kr: '로봇 원점 / 티칭',
        en: 'Home Position / Teaching',
        pron: '홈 포지션 / 티칭',
        desc: '로봇 안전 기준점 복귀 / 작업 경로·좌표(Pose) 입력'
      },
      {
        id: 'us-spot',
        cat: 'pneumatic',
        catLabel: '공압·로봇',
        kr: '스폿 용접',
        en: 'Spot Welding',
        pron: '스폿 웰딩',
        desc: '자동차 차체 철판을 대전류·가압으로 점접합하는 핵심 로봇 공정'
      },

      // 4. 필수 공구 (2)
      {
        id: 'us-meter',
        cat: 'tools',
        catLabel: '필수 공구',
        kr: '멀티미터 / 후크메타',
        en: 'Multimeter / Clamp Meter',
        pron: '멀티미터 / 클램프 미터',
        desc: '전압·저항·도통 측정(멀티) / 전선 1가닥 비접촉 전류 측정(클램프)'
      },
      {
        id: 'us-wrench',
        cat: 'tools',
        catLabel: '필수 공구',
        kr: '육각렌치 / 토크렌치',
        en: 'Allen Key (Hex Wrench) / Torque Wrench',
        pron: '앨런 키 / 토크 렌치',
        desc: '육각 볼트 체결(미국에선 Allen Key 통용) / 규정 조임 강도 정밀 체결'
      }
    ],

    quizzes: [
      {
        id: 'us-q1',
        level: 'US',
        symptom: '미국 공장 반장님이 "Check the VFD and the Contactor first, then reset the Overload Relay!"라고 지시했다. 순서대로 점검해야 할 한국 현장 기기 3가지는?',
        options: [
          { id: 'a', label: '인버터 → 마그네트(MC) → 과전류 계전기(EOCR)', sub: 'VFD · Contactor · Overload Relay' },
          { id: 'b', label: '차단기(MCCB) → 릴레이 → 파워서플라이(SMPS)', sub: 'Breaker · Relay · SMPS' },
          { id: 'c', label: '솔레노이드 밸브 → 리드 스위치 → 근접 센서', sub: '공압·센서류' },
          { id: 'd', label: '멀티미터 → 후크메타 → 토크렌치', sub: '공구류' }
        ],
        answerId: 'a',
        hint: '미국에서는 인버터를 VFD, 마그네트를 Contactor, EOCR을 Overload Relay라고 부릅니다.',
        explanation: '미국 현장 표준 용어로 VFD = 인버터, Contactor = 마그네트(MC), Overload Relay = 과전류 계전기(EOCR)입니다. 한국식 약어(MC/EOCR/인버터) 대신 미국 표준어로 바로 소통해야 합니다.'
      },
      {
        id: 'us-q2',
        level: 'US',
        symptom: '현장 라인이 갑자기 정지했다. 미국 보전 팀장이 "We need to reduce Downtime. Find the Root Cause, not just a quick BM fix!"라고 말했다. 여기서 BM과 반대되는 정기 예방 점검 용어는?',
        options: [
          { id: 'a', label: 'PM (Preventive Maintenance · 예방보전)', sub: '고장 전 주기적 점검·교체' },
          { id: 'b', label: 'LOTO (Lock Out, Tag Out)', sub: '정비 전 잠금·표지판 안전조치' },
          { id: 'c', label: 'E-Stop (Emergency Stop)', sub: '비상정지 버튼' },
          { id: 'd', label: 'NC (Normally Closed)', sub: 'b접점' }
        ],
        answerId: 'a',
        hint: 'BM(Breakdown Maintenance)은 고장 난 뒤 수리하는 사후보전입니다. 고장 나기 전 미리 막는 것은?',
        explanation: 'PM(Preventive Maintenance)은 예방보전, BM(Breakdown Maintenance)은 사후보전입니다. 보전팀의 핵심 목표는 PM 강화와 Root Cause(근본 원인) 해결로 Downtime(설비 정지 시간)을 줄이는 것입니다.'
      },
      {
        id: 'us-q3',
        level: 'US',
        symptom: '안전 회로 배선 점검 중 동료가 "E-Stop must be wired as NC, and I found an Open Circuit on the wire"라고 보고했다. 정확한 해석은?',
        options: [
          { id: 'a', label: '비상정지는 b접점(평소 닫힘)으로 배선해야 하며, 현재 전선에 단선(끊어짐)이 발견됐다', sub: 'NC = b접점 / Open Circuit = 단선' },
          { id: 'b', label: '비상정지는 a접점(평소 열림)으로 배선해야 하며, 전선이 합선(쇼트)됐다', sub: 'NO / Short Circuit과 혼동' },
          { id: 'c', label: '비상정지 전원이 3상 480V이며 과부하가 걸렸다', sub: '동력선과 혼동' },
          { id: 'd', label: '비상정지 릴레이가 정상 동작 중이다', sub: '오답' }
        ],
        answerId: 'a',
        hint: 'NC = Normally Closed(평소 닫힘 = b접점), Open Circuit = 회로가 열림(단선), Short Circuit = 합선(쇼트)!',
        explanation: 'E-Stop은 전선이 끊어져도(Open Circuit) 즉시 정지하도록 반드시 NC(b접점, 평소 닫힘)로 배선합니다. 반대로 전선끼리 붙어 과전류가 흐르는 합선은 Short Circuit입니다.'
      },
      {
        id: 'us-q4',
        level: 'US',
        symptom: '실린더가 끝까지 전진했는데 다음 공정이 안 넘어간다. 미국 엔지니어가 "Check the Solenoid Valve and the Reed Switch on the cylinder"라고 했다. 무엇을 점검해야 하는가?',
        options: [
          { id: 'a', label: '에어 방향을 바꾸는 솔레노이드 밸브와 실린더 전·후진 위치를 감지하는 리드 스위치', sub: '공압 구동기 + 실린더 위치 센서' },
          { id: 'b', label: '로봇 원점(Home Position)과 스폿 용접 건', sub: '로봇 티칭 영역' },
          { id: 'c', label: '메인 차단기(Circuit Breaker)와 3상 전원', sub: '동력 전원부' },
          { id: 'd', label: '육각렌치(Allen Key)와 토크렌치', sub: '체결 공구' }
        ],
        answerId: 'a',
        hint: '실린더 몸체에 붙어 피스톤 자석을 감지하는 센서가 Reed Switch입니다.',
        explanation: 'Solenoid Valve는 전기 신호로 공압(에어) 방향을 전환하고, Reed Switch는 실린더 외벽에 부착돼 전진/후진 완료 신호를 PLC로 보냅니다.'
      },
      {
        id: 'us-q5',
        level: 'US',
        symptom: '모터 운전 중 전류를 재려는데 미국 동료가 "Grab the Clamp Meter, and bring a metric Allen Key for the cover"라고 말했다. 챙겨야 할 한국 현장 공구 2가지는?',
        options: [
          { id: 'a', label: '후크메타(클램프 미터)와 밀리미터 규격 육각렌치', sub: 'Clamp Meter · Allen Key' },
          { id: 'b', label: '멀티미터와 토크렌치', sub: 'Multimeter · Torque Wrench' },
          { id: 'c', label: '메거(절연저항계)와 스패너', sub: 'Megger' },
          { id: 'd', label: '니퍼와 와이어 스트리퍼', sub: '배선 공구' }
        ],
        answerId: 'a',
        hint: '한국에서 "후크메타"라고 부르는 전류계는 미국에서 Clamp Meter, "육각렌치"는 Allen Key(Hex Wrench)라고 부릅니다!',
        explanation: '미국 현장에서는 후크메타를 Clamp Meter, 육각렌치를 Allen Key(또는 Hex Wrench)라고 부릅니다. 특히 미국 공장은 인치(SAE)와 밀리미터(Metric) 규격을 구분하므로 Metric Allen Key 확인이 중요합니다.'
      },
      {
        id: 'us-q6',
        level: 'US',
        symptom: '차체 철판 라인에서 금속 부품 유무를 감지하는 센서와, 빛을 이용해 통과 여부를 감지하는 센서의 미국 현장 영문 명칭 쌍은?',
        options: [
          { id: 'a', label: 'Proximity Sensor (근접 센서) / Photo Sensor (광전 센서)', sub: '금속 감지 / 빛 감지' },
          { id: 'b', label: 'Reed Switch / Limit Switch', sub: '실린더 자석 / 기계 접촉' },
          { id: 'c', label: 'Contactor / Circuit Breaker', sub: '전원 개폐·차단' },
          { id: 'd', label: 'Spot Welding / Home Position', sub: '용접·로봇 원점' }
        ],
        answerId: 'a',
        hint: '근접(가까움) = Proximity, 광전(빛) = Photo!',
        explanation: '금속을 비접촉 감지하는 근접 센서는 Proximity Sensor(현장 약어: Prox Sensor), 빛의 차단·반사를 감지하는 광전 센서는 Photo Sensor(Photoelectric Sensor)입니다.'
      }
    ],

    flashcards: [
      {
        id: 'fc-us-pm-downtime',
        level: 'US',
        category: 'US 용어 · 보전',
        question: '예방보전 / 사후보전 / 설비 정지 시간 / 근본 원인·고장 추적의 미국 공장 영문 용어는?',
        hint: 'PM · BM · Downtime · Root Cause · Troubleshooting',
        answer: '예방보전 = PM (Preventive Maintenance), 사후보전 = BM (Breakdown Maintenance), 설비 정지 시간 = Downtime, 근본 원인 / 고장 추적 = Root Cause / Troubleshooting.'
      },
      {
        id: 'fc-us-loto-estop',
        level: 'US',
        category: 'US 용어 · 안전',
        question: '잠금·표지판 안전조치와 비상정지 버튼의 미국 공장 영문 용어와 접점 원칙은?',
        hint: 'LOTO · E-Stop · NC (Normally Closed)',
        answer: '잠금·표지판 = LOTO (Lock Out, Tag Out), 비상정지 = E-Stop (Emergency Stop). E-Stop은 단선(Open Circuit) 시에도 즉시 정지되도록 반드시 b접점인 NC(Normally Closed)로 배선합니다.'
      },
      {
        id: 'fc-us-panel3',
        level: 'US',
        category: 'US 용어 · 전기',
        question: '한국 현장의 "차단기(MCCB) · 마그네트(MC) · EOCR"을 미국 공장에서는 무엇이라고 부르나요?',
        hint: 'Breaker · Contactor · Overload Relay',
        answer: '차단기(MCCB) = Circuit Breaker, 마그네트(MC) = Contactor, 과전류 계전기(EOCR) = Overload Relay. (미국에선 MC나 EOCR 약어보다 영문 원명칭을 그대로 씁니다.)'
      },
      {
        id: 'fc-us-vfd-3p',
        level: 'US',
        category: 'US 용어 · 전기',
        question: '한국의 "인버터"와 "삼상 전원"을 미국 공장에서는 어떻게 부르나요?',
        hint: 'VFD · 3-Phase Power (480V)',
        answer: '인버터 = VFD (Variable Frequency Drive), 삼상 전원 = 3-Phase Power (미국 공장 산업 동력 표준은 480V AC).'
      },
      {
        id: 'fc-us-short-no',
        level: 'US',
        category: 'US 용어 · 전기',
        question: '"합선(쇼트) / 단선"과 "a접점 / b접점"의 미국 공장 영문 용어는?',
        hint: 'Short / Open Circuit · NO / NC',
        answer: '합선 = Short Circuit, 단선 = Open Circuit. a접점(평소 열림) = NO (Normally Open), b접점(평소 닫힘) = NC (Normally Closed).'
      },
      {
        id: 'fc-us-pneumatic',
        level: 'US',
        category: 'US 용어 · 공압',
        question: '"솔레노이드 밸브 · 근접/광전 센서 · 리드 스위치"의 미국 공장 영문 용어와 역할은?',
        hint: 'Solenoid Valve · Proximity/Photo Sensor · Reed Switch',
        answer: 'Solenoid Valve(전기 신호로 에어 방향 전환), Proximity Sensor(금속 감지) / Photo Sensor(빛 감지), Reed Switch(실린더 전진·후진 위치 감지).'
      },
      {
        id: 'fc-us-robot',
        level: 'US',
        category: 'US 용어 · 로봇',
        question: '"로봇 원점 / 티칭"과 자동차 차체 "스폿 용접"의 영문 용어는?',
        hint: 'Home Position / Teaching · Spot Welding',
        answer: '로봇 원점 / 티칭 = Home Position / Teaching, 차체 철판 점용접 = Spot Welding.'
      },
      {
        id: 'fc-us-tools',
        level: 'US',
        category: 'US 용어 · 공구',
        question: '한국의 "멀티미터 / 후크메타"와 "육각렌치 / 토크렌치"를 미국 현장에서는 어떻게 부르나요?',
        hint: 'Multimeter / Clamp Meter · Allen Key / Torque Wrench',
        answer: '멀티미터 = Multimeter, 후크메타 = Clamp Meter(전선 1가닥 전류 측정), 육각렌치 = Allen Key (Hex Wrench), 토크렌치 = Torque Wrench.'
      }
    ]
  };

  global.CARTRIDGE_US_TERMS = CARTRIDGE_US_TERMS;
})(window);
