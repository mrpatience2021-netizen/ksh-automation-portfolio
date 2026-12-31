(function (global) {
  'use strict';

  const CARTRIDGE_PANEL7 = {
    id: 'panel-7-core',
    version: '1.0.0',
    title: '제어판넬 7대 핵심 기기',
    subtitle: '보호 3인방(MCCB·ELB·EOCR) + 구동·제어 4인방(SMPS·릴레이·MC·VFD)',
    panelPhoto: 'assets/photos/panel-full.jpg',
    panelPhotoZones: [
      { id: 'mccb', label: 'MCCB', x: 21, y: 31 },
      { id: 'mc', label: 'MC', x: 20, y: 57 },
      { id: 'eocr', label: 'EOCR', x: 20, y: 74 },
      { id: 'vfd', label: 'VFD', x: 40, y: 56 },
      { id: 'elb', label: 'ELB', x: 39, y: 76 },
      { id: 'smps', label: 'SMPS', x: 70, y: 33 },
      { id: 'relay', label: '릴레이', x: 70, y: 55 }
    ],
    deviceOrder: ['mccb', 'elb', 'eocr', 'smps', 'relay', 'mc', 'vfd'],
    devices: {
      mccb: {
        id: 'mccb',
        group: 'protection',
        groupLabel: '보호 3인방',
        shortLabel: 'MCCB',
        nameKr: '메인 배선용 차단기 (MCCB)',
        usName: 'Circuit Breaker (MCCB)',
        panelZone: '동력 구역 3Φ 480V',
        nickname: '전선 화재 막는 판넬 현관문',
        photo: 'assets/photos/mccb.jpg',
        hotspots: [
          { x: 50, y: 18, title: '굵은 3상 나사 단자 (R·S·T)', detail: '공장 메인 3상 480V(한국 380V) 대전류 인입선이 볼트로 단단히 체결되는 상단 입력부입니다.' },
          { x: 50, y: 50, title: '중앙 대형 검은 ON/OFF 레버', detail: '합선이나 대형 과전류 시 내부 트립 기구가 작동해 레버가 중간(TRIP) 위치로 강제 차단됩니다.' },
          { x: 66, y: 50, title: '누전 TEST 버튼이 없는 전면부', detail: '노란/빨간 누전 TEST 버튼이 없는 것이 누전차단기(ELB)와 1초 만에 구분하는 핵심 포인트입니다.' }
        ],
        upstream: '공장 메인 3상 480V 인입선',
        downstream: 'MC · VFD · ELB · SMPS 판넬 전체 분배',
        actionLabel: '메인 합선(쇼트) 발생!',
        resetLabel: 'MCCB 레버 ON 복구',
        modes: {
          intuitive: {
            normal: '집 현관의 메인 두꺼비집처럼 판넬 대문이 활짝 열려 3상 전기가 모든 구역으로 안정 공급되고 있어요.',
            event: '합선이다! 전선이 녹아 불이 나기 전에 메인 레버가 뚝 떨어져 판넬 전체 전기를 한 번에 끊었어요.',
            tag: '비유: 전선과 판넬 화재를 막는 현관 두꺼비집'
          },
          field: {
            normal: '3Φ 480V 메인 전원이 MCCB를 거쳐 동력 분기(MC·VFD·ELB) 및 제어 전원(SMPS)으로 정상 분배 중입니다.',
            event: '단락(Short Circuit) 전류 감지 → MCCB 3상 주접점 물리 개방(TRIP). 재투입 전 반드시 레버를 OFF로 완전히 내렸다가 ON 해야 합니다.',
            tag: '현장 체크: 트립 시 레버가 중간에 멈춤 → OFF 후 ON 복구'
          },
          interview: {
            normal: '합선·대형 과전류로부터 배선과 제어반 화재를 막는 1차 물리 차단기입니다. (사람 감전 보호는 ELB, 모터 미세 과부하는 EOCR 담당)',
            event: 'MCCB가 트립되면 판넬 전체(480V 동력 + 24V 제어)가 무전압이 됩니다. 무조건 올리지 말고 합선 원인을 절연저항계(메거) 등으로 먼저 점검해야 합니다.',
            tag: '핵심 키워드: Short Circuit · 배선 화재 예방 · 물리적 차단'
          }
        },
        normalCascade: '정상 분배: MCCB(ON) → 동력(MC·VFD·ELB) 및 제어(SMPS) 전체 전원 통전',
        eventCascade: '연쇄 차단: 메인 합선 → MCCB 트립 → 480V 소멸 → SMPS·릴레이·MC·모터1·모터2·콘센트 전체 즉시 정지!',
        pitfall: 'MCCB가 떨어졌을 때 원인을 찾지 않고 레버를 바로 다시 올리면 2차 아크 폭발이나 설비 소손 위험이 큽니다. 또 MCCB는 30mA 미세 누전(감전)은 잡지 못합니다.',
        interviewAnswer: '합선이나 대형 과전류 발생 시 전선 과열과 제어반 화재를 막기 위해 물리적으로 주전원을 차단하는 1차 보호 기기입니다.',
        quickId: '굵은 3상 단자 + 대형 검은 레버 + 누전 TEST 버튼 없음'
      },
      elb: {
        id: 'elb',
        group: 'protection',
        groupLabel: '보호 3인방',
        shortLabel: 'ELB',
        nameKr: '누전차단기 (ELB)',
        usName: 'GFCI / ELCB',
        panelZone: '동력 분기 · 정비 콘센트',
        nickname: '사람 살리는 0.03초 감시관',
        photo: 'assets/photos/elb.jpg',
        hotspots: [
          { x: 53, y: 49, title: '정면 노란/빨간 TEST(누전 시험) 버튼', detail: '누르면 인위적 누전을 만들어 차단기가 정상 작동하는지 점검합니다. MCCB와 구분하는 1순위 특징입니다.' },
          { x: 61, y: 55, title: '주황색 누전 표시 버튼 (TRIP)', detail: '일반 과전류가 아니라 "누전" 때문에 떨어졌을 때만 톡 튀어나와 고장 원인을 바로 알려줍니다.' },
          { x: 43, y: 63, title: '정격 감도 전류 30mA 표기', detail: '사람 심장에 치명적이기 전인 30mA 이상 누설 전류가 감지되면 0.03초 이내 즉시 차단합니다.' }
        ],
        upstream: 'MCCB 메인 분기 전원',
        downstream: '현장 정비 콘센트 · 습기 구역 전동공구',
        actionLabel: '작업자 감전(35mA 누전) 발생!',
        resetLabel: 'ELB 누전 복구 (ON)',
        modes: {
          intuitive: {
            normal: '나가는 전기 10A와 돌아오는 전기 10A가 똑같아서 안전해요. 0.03초마다 "새는 전기 없나?" 감시 중!',
            event: '어? 35mA가 사람 몸 쪽으로 샜다! 0.03초 만에 콘센트 전기만 바로 끊어서 작업자를 살렸어요!',
            tag: '비유: 새는 전기를 0.03초 만에 잡는 인체 보호 감시관'
          },
          field: {
            normal: 'ZCT(영상변류기) 링 내부 왕복 전류 벡터 합 = 0mA. 현장 정비 콘센트에 안전하게 전원 공급 중입니다.',
            event: '35mA 지락/누설 전류 감지 → 0.03초 내 ELB 단독 트립. 누전 표시 버튼 돌출 확인 후 누설 기기 분리 뒤 복구합니다.',
            tag: '현장 체크: 미국 공장에서는 GFCI(Ground Fault Circuit Interrupter)로 호칭'
          },
          interview: {
            normal: 'MCCB 기능에 ZCT 누설 전류 감지를 더한 인체 보호용 차단기입니다. 정비 콘센트나 습기 있는 구역에 필수 배치됩니다.',
            event: 'ELB가 단독 트립되면 정비 콘센트만 차단되어 작업자를 살리고, 다른 모터 생산 라인은 영향을 받지 않고 유지됩니다.',
            tag: '핵심 키워드: ZCT · 왕복 전류 차이 30mA · 0.03초 인체 보호'
          }
        },
        normalCascade: '정상 공급: MCCB → ELB(왕복 차이 0mA) → 현장 정비 콘센트 안전 사용 가능',
        eventCascade: '단독 차단: 35mA 누전 → ELB 0.03초 트립 → 콘센트만 차단 (모터 1·2 및 제어 라인은 정상 가동 유지)',
        pitfall: '인버터(VFD)나 대용량 모터 주회로에 고감도(30mA) ELB를 무작정 달면 고주파 누설 전류 때문에 정상 운전 중에도 오동작(불필요 트립)이 날 수 있습니다.',
        interviewAnswer: '왕복 전류의 미세한 차이(30mA 이상 누설 전류)를 ZCT로 감지해 0.03초 만에 차단함으로써 감전 사고로부터 작업자를 보호합니다.',
        quickId: '정면 노랑/빨강 TEST 버튼 + 누전 표시 버튼 + 30mA 표기'
      },
      eocr: {
        id: 'eocr',
        group: 'protection',
        groupLabel: '보호 3인방',
        shortLabel: 'EOCR',
        nameKr: '전자식 과전류 계전기 (EOCR)',
        usName: 'Overload Relay (EOCR)',
        panelZone: '동력 + 제어 경계',
        nickname: '모터 과식 감시하는 전담 무전기',
        photo: 'assets/photos/eocr.jpg',
        hotspots: [
          { x: 50, y: 31, title: '상단 검은 CT 도넛 구멍 3개 (L1·L2·L3)', detail: '3상 모터 동력선이 이 구멍을 통과하며 자기장으로 전류를 정밀 측정합니다. 직접 동력선을 자르지 않습니다.' },
          { x: 44, y: 56, title: '전류(LOAD) · 시간(TIME) 설정 다이얼', detail: '모터 정격 전류에 맞춰 LOAD 값을 세팅하고, 초기 기동 돌입전류를 무시할 지연시간(D-TIME)을 설정합니다.' },
          { x: 35, y: 80, title: '하단 95-96 보조접점 (MC 코일 차단선)', detail: '평소 닫혀(NC/b접점) 있다가 과부하 트립 시 열리면서 옆에 있는 MC 조작 코일 전원을 끊어 모터를 세웁니다.' }
        ],
        upstream: 'MC 아래 3상 모터 동력선',
        downstream: '모터 1 동력선 + MC 코일 제어선(95-96)',
        actionLabel: '모터 1 끼임(과부하 15.2A) 발생!',
        resetLabel: 'EOCR 트립 리셋',
        modes: {
          intuitive: {
            normal: '모터로 가는 굵은 전선이 내 도넛 구멍 3개를 지나가고 있어요. 지금 10A, 아주 건강하게 숨 쉬는 중!',
            event: '모터가 꽉 껴서 과식(15.2A) 중이야! 내가 직접 굵은 선을 못 자르니까 95-96 무전선을 끊어 옆의 MC한테 "당장 꺼!" 신호를 보냈어!',
            tag: '비유: 모터 맥박을 재다가 MC에게 정지 무전을 치는 주치의'
          },
          field: {
            normal: '3상 CT 센서로 모터 1 부하 전류(10.0A) 및 결상 여부를 상시 감시하며, 95-96 NC 접점이 닫혀 MC 코일을 유지 중입니다.',
            event: '15.2A 과전류 지속 감지 → TRIP LED 점등 → 95-96 b접점 개방 → MC 코일 소자 → 모터 1 정지. 원인(기구 끼임·결상) 해소 후 RESET 버튼을 누릅니다.',
            tag: '현장 체크: EOCR은 동력 차단기가 아니라 "제어 접점(95-96) 개방기"'
          },
          interview: {
            normal: 'MCCB가 잡지 못하는 모터의 지속적 과부하·결상·구속을 정밀 감시하여 모터 권선 소손을 예방하는 계전기입니다.',
            event: 'EOCR 트립 시 좌측 판넬의 95-96 제어선이 끊어져 MC가 떨어지는 연쇄 구조를 이해하면 트러블슈팅 속도가 압도적으로 빨라집니다.',
            tag: '핵심 키워드: CT 관통 · 95-96 NC 인터록 · 모터 권선 보호'
          }
        },
        normalCascade: '정상 감시: MC(ON) → EOCR CT 통과 → 모터 1 회전 | 95-96 접점 닫힘(MC 코일 유지)',
        eventCascade: '연쇄 차단: 모터 1 과부하 → EOCR CT 감지 → 95-96 제어선 개방 → MC 코일 소자 → MC 떨어짐 → 모터 1 정지! (모터 2·SMPS 정상 유지)',
        pitfall: '"EOCR이 직접 굵은 3상 모터 전선을 끊는다"고 답하면 면접에서 즉시 감점! EOCR은 감지만 하고, 실제 480V 동력 차단은 95-96 신호를 받은 MC가 수행합니다.',
        interviewAnswer: 'MCCB가 못 잡는 모터의 미세 과부하나 결상을 CT로 정밀 감시해, 직접 동력선을 자르는 대신 95-96 제어 회로를 끊어 MC를 떨어뜨려 모터 소손을 막습니다.',
        quickId: '상단 검은 CT 도넛 구멍 3개 + LOAD/TIME 다이얼 + 하단 95-96 단자'
      },
      smps: {
        id: 'smps',
        group: 'control',
        groupLabel: '구동·제어 4인방',
        shortLabel: 'SMPS',
        nameKr: '직류 전원공급장치 (SMPS)',
        usName: '24V DC Power Supply',
        panelZone: '제어 구역 DC 24V',
        nickname: '교류 파도를 펴주는 산업용 충전기',
        photo: 'assets/photos/smps.jpg',
        hotspots: [
          { x: 50, y: 18, title: '상단 DC 24V 출력 단자 (+V · -V)', detail: 'PLC, 근접·포토 센서, 릴레이 코일 등 판넬 두뇌(제어 구역)에 공급되는 직류 24V 출력부입니다.' },
          { x: 42, y: 40, title: '전면 녹색 DC OK 상태 LED & Vout ADJ', detail: '센서나 PLC 전원이 먹통일 때 판넬을 열고 가장 먼저 눈으로 확인하는 생존 램프입니다.' },
          { x: 50, y: 84, title: '하단 AC 입력 단자 (L · N · 접지)', detail: '판넬 내부 교류 제어 전원(미국 120V / 한국 220V)이 들어오는 하단 입력 단자대입니다.' }
        ],
        upstream: '판넬 내부 AC 제어 전원 (120V / 220V)',
        downstream: 'PLC · 센서 · 릴레이 코일 DC 24V 레일',
        actionLabel: 'SMPS 고장(24V 출력 끊김) 테스트',
        resetLabel: 'SMPS 24V 전원 복구',
        modes: {
          intuitive: {
            normal: '벽에서 들어오는 출렁이는 교류(AC) 파도를 쫙 펴서 PLC와 센서가 먹는 깨끗한 DC 24V로 바꿔주고 있어요.',
            event: '제어 구역의 밥줄(24V)이 끊겼어요! 두뇌 전원이 나가니 릴레이와 MC가 연쇄로 꺼져 모터 1이 멈췄습니다.',
            tag: '비유: 판넬 안에 들어간 산업용 스마트폰 고속 충전 어댑터'
          },
          field: {
            normal: 'AC 입력 → 정류·스위칭·평활 → 안정된 DC 24V 출력 (DC OK 녹색 LED 점등). 제어 레일 정상 가압 중입니다.',
            event: 'DC 24V 출력 0V (DC OK 소등) → 릴레이 코일 소자 → MC 코일 차단 → 모터 1 정지. 멀티미터 DC 모드로 출력단 24V 여부와 하단 AC 입력을 순차 계측합니다.',
            tag: '현장 체크: 센서·PLC 전체 먹통 시 1순위 확인 = SMPS 녹색 LED'
          },
          interview: {
            normal: '교류(AC 120V/220V)를 PLC·센서·릴레이가 사용하는 안정적인 직류 DC 24V로 변환하는 전원장치입니다.',
            event: 'SMPS가 죽으면 제어 24V 계통 전체가 마비되지만, 메인 480V로 독립 운전 중인 인버터(VFD) 등 동력 전원은 여전히 살아있어 감전 주의가 필요합니다.',
            tag: '핵심 키워드: AC→DC 24V 변환 · DC OK LED · PLC/센서 전원'
          }
        },
        normalCascade: '정상 변환: AC 입력 → SMPS(DC 24V OK) → 릴레이 코일 공급 → MC 여자 → 모터 1 회전',
        eventCascade: '연쇄 정지: SMPS 고장 → DC 24V 레일 소등 → 릴레이 OFF → MC 코일 차단 → 모터 1 정지 (독립 구동 VFD 모터 2는 유지)',
        pitfall: 'SMPS 녹색 LED가 꺼져 제어반 램프가 전부 안 들어온다고 해서 "판넬 전기가 다 죽었다"고 착각하면 절대 안 됩니다! 좌측 480V 동력선은 여전히 살아있을 수 있습니다.',
        interviewAnswer: '공장 교류 전원을 PLC·센서·릴레이 등 제어 기기가 사용하는 안정적인 직류 DC 24V로 변환해 공급하는 산업용 전원공급장치입니다.',
        quickId: '은색 타공 케이스 + 상단 DC 24V(+/-) · 하단 AC(L/N) + 녹색 DC OK LED'
      },
      relay: {
        id: 'relay',
        group: 'control',
        groupLabel: '구동·제어 4인방',
        shortLabel: '릴레이',
        nameKr: '제어용 투명 릴레이 (Relay)',
        usName: 'Control Relay (8-Pin)',
        panelZone: '제어 구역 DC 24V',
        nickname: 'PLC 대신 스위치 눌러주는 대리인',
        photo: 'assets/photos/relay.jpg',
        hotspots: [
          { x: 58, y: 20, title: '투명 플라스틱 케이스 & 내부 동작 LED', detail: '케이스가 투명해 뚜껑을 열지 않고도 내부 접점이 붙었는지, LED가 켜졌는지 눈으로 바로 확인합니다.' },
          { x: 52, y: 38, title: '내부 구리색 전자석 코일', detail: 'PLC에서 온 약한 DC 24V 신호가 코일에 흐르면 자력이 생겨 철편(접점)을 딸깍 당겨줍니다.' },
          { x: 38, y: 74, title: '검은 8핀 소켓 (교체형 베이스)', detail: '릴레이는 소모품이라 접점이 마모되면 배선을 풀지 않고 위 투명 본체만 쏙 뽑아 5초 만에 교체합니다.' }
        ],
        upstream: 'SMPS DC 24V + PLC 출력 신호',
        downstream: 'MC 조작 코일 구동 신호 (EOCR 95-96 경유)',
        actionLabel: 'PLC 기동 신호 OFF 테스트',
        resetLabel: 'PLC 기동 신호 ON 복구',
        modes: {
          intuitive: {
            normal: 'PLC가 보낸 약한 24V 신호를 받아 구리 전자석이 철편을 딱 당겨서, MC한테 가는 스위치를 대신 눌러주고 있어요.',
            event: 'PLC 신호가 꺼져서 전자석 힘이 풀렸어요. 접점이 열리면서 MC 코일 전기가 끊기고 모터 1이 안전하게 멈췄습니다.',
            tag: '비유: 약한 손가락(PLC) 대신 다른 스위치를 눌러주는 경량 리모컨'
          },
          field: {
            normal: 'PLC 출력(24V) → 릴레이 코일 여자(LED 점등) → NO(a접점) 닫힘 → EOCR 95-96 경유 → MC 코일 여자.',
            event: 'PLC 출력 OFF(0V) → 릴레이 코일 소자 → NO 접점 개방 → MC 코일 차단 → 모터 1 정지. 접점 융착/불량 시 소켓에서 본체만 뽑아 예비품으로 즉시 교체합니다.',
            tag: '현장 체크: 투명창 LED 점등 여부로 PLC 출력 vs 릴레이 접점 불량 즉시 분리'
          },
          interview: {
            normal: 'PLC의 미약한 출력 신호로 전자석을 구동해 외부 부하(MC 코일, 솔레노이드 밸브, 램프)를 대신 개폐하고 전기적 절연으로 PLC를 보호합니다.',
            event: 'PLC에 MC나 밸브를 직접 연결하지 않고 릴레이를 끼우는 이유 = 전류 증폭 + 역기전력/노이즈로부터 고가의 PLC 출력 모듈 보호.',
            tag: '핵심 키워드: 전기적 절연 · PLC 보호 · 소모품 8핀 소켓 교체'
          }
        },
        normalCascade: '정상 중계: SMPS(24V) + PLC(ON) → 릴레이 전자석 흡착 → EOCR(95-96) → MC 코일 여자 → 모터 1 회전',
        eventCascade: '연쇄 정지: PLC 신호 OFF → 릴레이 접점 개방 → MC 코일 전원 차단 → MC 떨어짐 → 모터 1 정지',
        pitfall: '릴레이 LED가 켜졌는데도 뒤의 MC가 안 붙는다면? 코일은 정상이지만 내부 금속 접점이 타서 접촉 불량이거나, 중간의 EOCR 95-96 접점이 열려 있을 가능성이 높습니다.',
        interviewAnswer: '약한 PLC 출력 신호로 전자석을 작동시켜 MC 코일 등 외부 제어 회로를 대신 개폐하고, 전기적 절연으로 고가의 PLC를 보호하는 중계 부품입니다.',
        quickId: '투명 플라스틱 케이스 + 내부 구리 코일 + 뽑아 쓰는 검은 8핀 소켓'
      },
      mc: {
        id: 'mc',
        group: 'control',
        groupLabel: '구동·제어 4인방',
        shortLabel: 'MC',
        nameKr: '전자접촉기 (MC)',
        usName: 'Magnetic Contactor',
        panelZone: '동력 + 제어 경계',
        nickname: '굵은 3상 동력선 철컥 스위치',
        photo: 'assets/photos/mc.jpg',
        hotspots: [
          { x: 50, y: 25, title: '상단 R·S·T / 하단 U·V·W 굵은 3상 주단자', detail: '3상 480V 모터 대전류가 직접 통과하는 굵은 볼트 단자 3쌍입니다. 릴레이보다 훨씬 큰 아크를 견딥니다.' },
          { x: 49, y: 50, title: '중앙 주황색 동작 확인핀 (들어가면 ON)', detail: '코일에 전기가 들어가면 철컥 소리와 함께 이 주황색 핀이 안으로 쏙 들어가며, 육안으로 ON/OFF를 바로 알 수 있습니다.' },
          { x: 68, y: 37, title: '측면 보조접점 블록 (13-14 NO / 21-22 NC)', detail: '자기유지 회로(a접점)나 운전/정지 램프, 인터록(b접점) 구성에 쓰는 소형 제어 접점입니다.' }
        ],
        upstream: 'MCCB 3상 동력선 + 릴레이/EOCR 제어선',
        downstream: 'EOCR을 거쳐 모터 1로 가는 3상 동력선',
        actionLabel: 'MC 강제 정지 (코일 차단)',
        resetLabel: 'MC 제어 코일 복구',
        modes: {
          intuitive: {
            normal: '제어 코일에 자력이 생겨 중앙 주황핀이 쏙 들어갔어요! 480V 굵은 모터 전선 3가닥을 한 번에 철컥 붙여 모터를 돌리는 중!',
            event: '제어 코일 전기가 끊겨 중앙 주황핀이 톡 튀어나왔어요. 3상 동력 접점 3개가 동시에 열리며 모터 1이 멈췄습니다.',
            tag: '비유: 릴레이의 헤비급 형님 (480V 3상 대전류 담당)'
          },
          field: {
            normal: 'A1-A2 코일 여자 → 3상 주접점(L1-T1, L2-T2, L3-T3) 동시 폐로 → 중앙 주황핀 인입 → 모터 1 직입 운전 중.',
            event: '코일 소자 → 주접점 개방(아크 소호) → 중앙 주황핀 돌출 → 모터 1 정지. 판넬 문을 열었을 때 중앙 핀 위치로 1초 만에 흡착 상태를 판별합니다.',
            tag: '현장 체크: 중앙 주황핀이 들어가 있으면 ON, 튀어나와 있으면 OFF'
          },
          interview: {
            normal: '릴레이와 같은 전자석 원리지만, 대전류·아크 소호 구조를 갖춰 3상 480V 모터 동력선을 원격 개폐하는 전자접촉기입니다.',
            event: 'MC는 직입 기동(100% ON 또는 0% OFF)만 가능하며, 속도 제어와 부드러운 가감속이 필요하면 인버터(VFD)를 사용합니다.',
            tag: '핵심 키워드: 3상 대전류 개폐 · 아크 소호 · 보조접점 NO/NC 자기유지'
          }
        },
        normalCascade: '정상 흡착: 제어 코일 여자 → 중앙 주황핀 인입 & 3상 주접점 닫힘 → EOCR 통과 → 모터 1 회전',
        eventCascade: '동력 차단: MC 코일 차단 → 중앙 주황핀 돌출 & 3상 접점 개방 → 모터 1 즉시 정지',
        pitfall: 'MC 자체에는 과부하 감시 기능이 없습니다! 그래서 반드시 MC 아래에 EOCR(과전류 계전기)을 짝꿍으로 붙여 95-96 제어선을 연결해야 모터를 보호할 수 있습니다.',
        interviewAnswer: '조작 코일 신호로 3상 480V 고전압 모터 동력선을 원격 개폐하고, 아크 소호와 보조접점(NO/NC)을 통한 자기유지·인터록을 담당하는 대전류용 전자접촉기입니다.',
        quickId: '상·하단 굵은 3상 단자 + 중앙 주황색 확인핀 + 측면 NO/NC 보조접점'
      },
      vfd: {
        id: 'vfd',
        group: 'control',
        groupLabel: '구동·제어 4인방',
        shortLabel: '인버터',
        nameKr: '인버터 (VFD)',
        usName: 'VFD (Variable Frequency Drive)',
        panelZone: '동력 구역 3Φ 480V',
        nickname: '모터 속도 자유자재 가속페달',
        photo: 'assets/photos/vfd.jpg',
        hotspots: [
          { x: 50, y: 28, title: '전면 주파수(Hz) 디지털 7-세그먼트 창', detail: '현재 출력 주파수(예: 60.0Hz)나 고장 시 OC(과전류), OL(과부하) 같은 알람 코드를 실시간 표시합니다.' },
          { x: 56, y: 45, title: 'RUN/STOP 버튼 & 속도 조절 다이얼', detail: '현장 시운전 시 로컬(PU) 모드로 전환해 직접 운전·정지하거나 다이얼로 주파수(모터 속도)를 테스트합니다.' },
          { x: 50, y: 84, title: '하단 알루미늄 방열판 & 냉각 통풍구', detail: '고속 스위칭 반도체(IGBT) 열을 식히는 핵심 부위입니다. 먼지 막힘이나 팬 고장 시 과열(OH) 알람이 뜹니다.' }
        ],
        upstream: 'MCCB 3상 480V 동력선',
        downstream: '컨베이어 모터 2 (가변 주파수 3상 출력)',
        actionLabel: '컨베이어 끼임(OC 과전류) 발생!',
        resetLabel: '인버터 OC 알람 리셋',
        modes: {
          intuitive: {
            normal: '들어온 60Hz 전기를 직류로 바꾼 뒤 원하는 주파수(Hz)로 다시 만들어 모터 2 속도를 자유자재로 조절 중이에요!',
            event: '컨베이어가 꽉 껴서 과전류(OC) 알람이 떴어요! 인버터 스스로 똑똑하게 출력을 즉시 끊어 모터 2를 지켰습니다.',
            tag: '비유: 모터에 부드러운 출발과 변속을 주는 자동차 가속페달'
          },
          field: {
            normal: '3Φ 480V 60Hz 입력 → AC-DC 정류 → IGBT 인버팅 → 가변 Hz 출력. 아래 슬라이더로 주파수(15~60Hz)를 바꿔 모터 2 속도를 직접 조절해보세요.',
            event: 'OC(Over Current) 알람 트립 → 출력 즉시 차단. 조치 순서: ① LOTO/안전 확보 → ② 알람코드 기록 → ③ 컨베이어 끼임·기구 부하 점검 → ④ 모터 절연/배선 계측 → ⑤ 가감속 시간 확인 후 리셋.',
            tag: '현장 체크: 인버터 구동 모터는 자체 전류 감시로 별도 EOCR을 생략하는 경우가 많음'
          },
          interview: {
            normal: '주파수(Hz)를 가변해 3상 유도모터의 속도와 Soft Start/Stop을 제어하며, 기동 돌입전류를 줄이고 에너지를 절감합니다.',
            event: 'OC 알람 발생 시 무작정 리셋하지 않고 알람 코드 확인 → 기구 끼임/감속기 점검 → 모터 절연·상간 저항 계측 → 가감속 시간 점검 순서로 조치합니다.',
            tag: '핵심 키워드: Hz 가변 속도 제어 · Soft Start · OC 알람 5단계 조치'
          }
        },
        normalCascade: '가변속 운전: MCCB(480V) → VFD 주파수 변환 → 컨베이어 모터 2 부드러운 속도 제어 중',
        eventCascade: '자체 보호: 컨베이어 끼임 → VFD OC(과전류) 알람 트립 → 모터 2 즉시 정지 (모터 1·제어 구역 영향 없음)',
        pitfall: '인버터 전원을 껐더라도 내부 대용량 직류(DC Bus) 콘덴서에 고전압이 수 분간 남아 있습니다! 전원을 내린 뒤 Charge LED가 완전히 꺼지고 멀티미터로 0V를 확인하기 전에는 절대 단자를 만지면 안 됩니다.',
        interviewAnswer: '입력 교류를 직류로 바꾼 뒤 주파수(Hz)를 가변해 3상 모터의 속도와 부드러운 가감속(Soft Start/Stop)을 제어하고, 과전류(OC) 시 자체 트립과 알람 코드로 설비를 보호하는 구동 장치입니다.',
        quickId: '빨간 디지털 주파수(Hz) 표시창 + RUN/STOP·다이얼 + 하단 방열판'
      }
    },
    comparisons: [
      {
        id: 'cmp-mccb-elb',
        pair: 'MCCB vs ELB',
        question: 'MCCB와 ELB는 겉모습과 역할이 어떻게 다른가요?',
        leftName: 'MCCB (배선용 차단기)',
        rightName: 'ELB (누전차단기 / GFCI)',
        leftPoints: ['전선 화재 · 합선 · 대형 과전류 차단', '정면에 누전 TEST 버튼 없음', '판넬 메인 인입 / 동력 분기 담당'],
        rightPoints: ['MCCB 기능 + 30mA 누설 전류 0.03초 차단', '정면에 노란/빨간 TEST 버튼 & 누전 표시핀', '작업자 감전 예방 (정비 콘센트·습기 구역)'],
        oneLiner: 'MCCB는 설비·전선 화재를 막고, ELB는 30mA 누전을 잡아 사람을 살립니다.'
      },
      {
        id: 'cmp-mccb-eocr',
        pair: 'MCCB vs EOCR',
        question: 'MCCB가 있는데 왜 모터 앞에 EOCR을 또 다나요?',
        leftName: 'MCCB (메인 차단기)',
        rightName: 'EOCR (과전류 계전기)',
        leftPoints: ['단락(합선) 같은 수백 A 이상 대형 사고 차단', '직접 굵은 3상 주접점을 물리적으로 끊음', '모터의 완만한 과부하(1.2~1.5배)엔 안 떨어짐'],
        rightPoints: ['모터 끼임·결상 등 미세 과부하 정밀 감시', '직접 동력선을 자르지 않고 95-96 제어선으로 MC 차단', '모터 권선 과열 소손 예방 전담'],
        oneLiner: 'MCCB는 대형 합선·화재 방어, EOCR은 모터 과부하 정밀 감시 후 MC 제어선 차단입니다.'
      },
      {
        id: 'cmp-relay-mc',
        pair: '릴레이 vs MC',
        question: '릴레이와 MC는 둘 다 전자석인데 뭐가 다른가요?',
        leftName: '릴레이 (Control Relay)',
        rightName: 'MC (전자접촉기)',
        leftPoints: ['제어 신호용 소전류 (DC 24V / 수 A 이하)', '투명 케이스 + 8핀 소켓으로 간편 교체', '약한 PLC 출력 증폭 및 전기적 절연(보호)'],
        rightPoints: ['모터 동력용 대전류 (3상 480V / 수십~수백 A)', '아크 소호 구조 + 중앙 주황색 동작 확인핀', '3상 동력선 원격 개폐 + NO/NC 보조접점'],
        oneLiner: '원리는 같은 전자석이지만, 릴레이는 제어 신호·PLC 보호용, MC는 3상 480V 모터 대전류 개폐용입니다.'
      },
      {
        id: 'cmp-mc-vfd',
        pair: 'MC vs 인버터(VFD)',
        question: '모터를 MC로 돌릴 때와 인버터(VFD)로 돌릴 때 가장 큰 차이는?',
        leftName: 'MC (직입 기동)',
        rightName: '인버터 (VFD 가변속)',
        leftPoints: ['100% ON 또는 0% OFF 고정 속도 운전', '기동 시 정격의 5~7배 돌입전류 발생', '별도 EOCR이 반드시 짝으로 필요'],
        rightPoints: ['주파수(Hz) 조절로 속도 자유 제어 + Soft Start/Stop', '기동 충격·돌입전류 최소화 & 에너지 절감', '자체 전류 감시 + OC/OL 알람 코드 표시'],
        oneLiner: 'MC는 단순 ON/OFF 직입 기동, VFD는 주파수 가변 속도 제어와 부드러운 가감속·자체 알람 진단을 제공합니다.'
      }
    ],
    voltageTiers: [
      {
        tier: 'TIER 1 · 동력 (Power)',
        us: '3상 AC 480V (60Hz)',
        kr: '한국: 3상 380V',
        devices: 'MCCB · MC · EOCR · VFD · 3상 모터',
        tone: 'blue'
      },
      {
        tier: 'TIER 2 · 제어 AC (Control AC)',
        us: '단상 AC 120V',
        kr: '한국: 단상 220V',
        devices: '변압기(CPT) · SMPS 입력 · 정비 콘센트(GFCI/ELB)',
        tone: 'amber'
      },
      {
        tier: 'TIER 3 · 제어 DC (Logic DC)',
        us: '직류 DC 24V',
        kr: '한국: 직류 DC 24V 동일',
        devices: 'SMPS 출력 · PLC I/O · 근접/포토 센서 · 릴레이 코일',
        tone: 'green'
      }
    ],
    quizzes: [
      {
        id: 'q1',
        symptom: '모터 1이 갑자기 멈췄고 MC 중앙 주황핀이 튀어나와 있다. 그런데 제어 구역의 SMPS 녹색 LED와 옆의 컨베이어(모터 2)는 정상 가동 중이다. 가장 먼저 확인할 기기는?',
        answerId: 'eocr',
        hint: '480V 메인과 24V 제어는 모두 살아있고, 모터 1의 MC 코일만 끊어진 상황입니다.',
        explanation: '모터 1 과부하/끼임으로 EOCR이 트립되어 95-96 제어선을 열었기 때문에 MC만 떨어지고 모터 2와 SMPS는 정상 유지됩니다. EOCR의 TRIP LED 확인 후 모터 1 기계적 끼임을 먼저 점검하세요.',
        faultPreset: { selectedDevice: 'eocr', eocrOverload: true }
      },
      {
        id: 'q2',
        symptom: '판넬 문을 열었더니 모터 1·2, 릴레이, SMPS 녹색 LED, 정비 콘센트까지 판넬 안의 모든 전원이 완전히 먹통이 되어 멈췄다. 가장 먼저 원인을 찾아야 할 기기는?',
        answerId: 'mccb',
        hint: '동력 구역(480V)과 제어 구역(24V)이 동시에 전부 죽었습니다.',
        explanation: '판넬 전체의 대문 역할을 하는 메인 MCCB가 합선이나 대형 과전류로 트립된 상태입니다. 무조건 레버를 올리지 말고 합선 부위를 먼저 계측 점검한 뒤 OFF → ON 순서로 복구합니다.',
        faultPreset: { selectedDevice: 'mccb', mccbTripped: true }
      },
      {
        id: 'q3',
        symptom: '현장에서 전동 드릴을 꽂아 쓰던 정비 콘센트 전원만 0.03초 만에 뚝 끊겼다. 하지만 생산 라인의 모터 1과 모터 2는 아무 문제 없이 계속 돌아가고 있다. 작동한 기기는?',
        answerId: 'elb',
        hint: '사람 감전 방지를 위해 정비 콘센트 분기만 단독 차단하는 30mA 기기입니다.',
        explanation: '전동 드릴이나 습기 구역에서 30mA 이상 누설 전류가 발생해 ELB(GFCI)가 단독 트립되었습니다. 정면의 주황색 누전 표시 버튼이 튀어나와 있는지 확인하고 누설 공구를 분리하세요.',
        faultPreset: { selectedDevice: 'elb', elbTripped: true }
      },
      {
        id: 'q4',
        symptom: '인버터로 돌던 컨베이어(모터 2)는 계속 도는데, 제어 구역의 모든 센서와 릴레이 LED가 한꺼번에 꺼지면서 모터 1이 멈췄다. 가장 먼저 확인할 기기는?',
        answerId: 'smps',
        hint: '동력 480V는 살아있지만, 제어 구역 DC 24V 레일이 통째로 죽었습니다.',
        explanation: '제어 구역에 DC 24V를 공급하는 SMPS 출력이 끊긴 상태입니다. SMPS 전면의 녹색 DC OK LED 점등 여부와 하단 AC 입력, 상단 DC 24V 출력을 멀티미터로 점검하세요.',
        faultPreset: { selectedDevice: 'smps', smpsOn: false }
      },
      {
        id: 'q5',
        symptom: '컨베이어(모터 2)에 무거운 제품이 걸리며 갑자기 멈췄고, 구동 장치 전면 빨간 디지털 창에 "OC" 코드가 깜빡이고 있다. 모터 1은 정상이다. 트립된 기기는?',
        answerId: 'vfd',
        hint: '주파수(Hz) 표시창에 과전류 알람 코드(OC)를 띄우고 자체 차단하는 기기입니다.',
        explanation: '인버터(VFD)가 과전류(OC)를 감지해 자체 출력을 즉시 차단했습니다. 안전 확보 후 알람 코드 확인 → 컨베이어 끼임 제거 → 모터 절연/배선 점검 → 가감속 시간 확인 후 리셋합니다.',
        faultPreset: { selectedDevice: 'vfd', vfdOcTripped: true }
      },
      {
        id: 'q6',
        symptom: 'SMPS 녹색 LED도 정상이고 EOCR도 정상인데, PLC에서 기동 출력을 안 보내고 있어서 투명 케이스 안의 LED가 꺼져 있고 MC도 안 붙는다. 이 중계 기기는?',
        answerId: 'relay',
        hint: 'PLC의 약한 24V 신호를 받아 MC 코일로 넘겨주는 투명 8핀 부품입니다.',
        explanation: 'PLC 출력과 MC 코일 사이를 연결하는 제어용 투명 릴레이입니다. 투명창 LED로 PLC 신호 인가 여부를 1초 만에 판별할 수 있고, 접점 불량 시 8핀 소켓에서 본체만 뽑아 교체합니다.',
        faultPreset: { selectedDevice: 'relay', plcSignalOn: false }
      },
      {
        id: 'q7',
        symptom: '판넬 문을 열고 모터 1이 지금 실제로 480V 동력을 받고 있는지 육안으로 1초 만에 확인하려 한다. 중앙의 주황색 확인핀이 안으로 들어가 있는지 봐야 하는 기기는?',
        answerId: 'mc',
        hint: '3상 동력선을 철컥 붙이고 떼며 중앙에 주황색 기계적 표시핀이 있습니다.',
        explanation: '전자접촉기(MC)는 코일이 여자되어 3상 주접점이 닫히면 중앙 주황색 확인핀이 안으로 쏙 들어가므로, 계측기를 대기 전에도 육안으로 기동 상태를 빠르게 파악할 수 있습니다.',
        faultPreset: { selectedDevice: 'mc', plcSignalOn: true }
      },
      {
        id: 'q8',
        symptom: '면접관이 "판넬에서 MCCB와 ELB가 나란히 있을 때 1초 만에 ELB를 구별하는 방법"을 물었다. 정면에 노란/빨간 TEST 버튼과 30mA 표기가 있는 기기는?',
        answerId: 'elb',
        hint: '정기적으로 눌러서 누전 차단 동작을 테스트하는 버튼이 정면에 있습니다.',
        explanation: 'ELB(GFCI)는 정면에 노란/빨간 TEST 버튼과 누전 표시 버튼, 30mA 감도 전류 표기가 있어, 깔끔한 검은 레버만 있는 MCCB와 눈으로 즉시 구분할 수 있습니다.',
        faultPreset: { selectedDevice: 'elb', elbTripped: false }
      }
    ],
    flashcards: [
      {
        id: 'fc-mccb',
        category: '보호 3인방',
        question: 'MCCB(배선용 차단기)의 핵심 역할은 무엇인가요?',
        hint: 'Circuit Breaker · Short Circuit · 배선 화재',
        answer: '합선(단락)이나 대형 과전류 발생 시 전선 과열과 제어반 화재를 막기 위해 물리적으로 주전원을 차단하는 1차 보호 기기입니다.'
      },
      {
        id: 'fc-elb',
        category: '보호 3인방',
        question: 'ELB(누전차단기 / 미국 GFCI)는 어떤 원리로 작동하나요?',
        hint: 'ZCT · 왕복 전류 차이 · 30mA · 0.03초',
        answer: 'ZCT로 나가는 전류와 돌아오는 전류의 미세한 차이(30mA 이상 누설 전류)를 감지해 0.03초 만에 차단하여 감전 사고로부터 작업자를 보호합니다.'
      },
      {
        id: 'fc-eocr',
        category: '보호 3인방',
        question: 'EOCR(전자식 과전류 계전기)은 어떻게 모터를 보호하나요?',
        hint: 'CT 도넛 3개 · 95-96 NC 접점 · MC 코일 차단',
        answer: '3상 전류가 통과하는 CT로 모터 과부하나 결상을 정밀 감시해, 직접 동력선을 자르는 대신 95-96 제어 회로를 끊어 MC를 떨어뜨려 모터 소손을 막습니다.'
      },
      {
        id: 'fc-smps',
        category: '구동·제어 4인방',
        question: '제어판넬에서 SMPS의 역할과 고장 시 1순위 확인 포인트는?',
        hint: 'AC 120V/220V → DC 24V · DC OK 녹색 LED',
        answer: '교류 전원을 PLC·센서·릴레이가 사용하는 안정적인 직류 DC 24V로 변환하는 전원공급장치이며, 제어 계통 먹통 시 전면 녹색 DC OK LED와 출력 24V를 1순위로 확인합니다.'
      },
      {
        id: 'fc-relay',
        category: '구동·제어 4인방',
        question: 'PLC 출력을 바로 쓰지 않고 제어용 릴레이를 거치는 이유는?',
        hint: 'Control Relay · 전기적 절연 · PLC 보호 · 8핀 소켓',
        answer: '약한 PLC 출력 신호로 전자석을 작동시켜 MC 코일이나 밸브 등 더 큰 부하의 제어 회로를 대신 개폐하고, 전기적 절연으로 고가의 PLC를 보호하기 위해서입니다.'
      },
      {
        id: 'fc-mc',
        category: '구동·제어 4인방',
        question: 'MC(전자접촉기)의 역할과 육안 동작 확인 방법은?',
        hint: 'Magnetic Contactor · 3상 480V · 중앙 주황핀 · NO/NC',
        answer: '조작 코일 신호로 3상 480V 고전압 모터 동력선을 원격 개폐하는 대전류용 전자접촉기이며, 중앙 주황색 확인핀이 안으로 들어가 있으면 흡착(ON) 상태입니다.'
      },
      {
        id: 'fc-vfd',
        category: '구동·제어 4인방',
        question: '인버터(VFD)의 핵심 기능과 OC(과전류) 알람 시 조치 순서는?',
        hint: 'Variable Frequency Drive · Hz 가변 · Soft Start · LOTO→코드→기구→계측',
        answer: '주파수(Hz)를 가변해 3상 모터 속도와 부드러운 가감속을 제어합니다. OC 알람 시 안전(LOTO) 확보 후 알람코드 확인 → 컨베이어 끼임·기구 점검 → 모터 절연/전류 계측 → 가감속 시간 확인 후 리셋합니다.'
      },
      {
        id: 'fc-cmp-1',
        category: '면접 단골 비교',
        question: 'MCCB가 있는데 왜 모터 앞에 EOCR을 별도로 설치하나요?',
        hint: '대형 합선/화재 vs 미세 과부하/권선 소손',
        answer: 'MCCB는 합선 같은 대형 사고로부터 전선 화재를 막는 용도라 모터의 완만한 과부하엔 반응하지 않습니다. EOCR이 정밀 감시 후 MC 제어선을 끊어야 모터 소손을 막을 수 있습니다.'
      },
      {
        id: 'fc-cmp-2',
        category: '면접 단골 비교',
        question: '릴레이와 MC의 가장 큰 차이점은 무엇인가요?',
        hint: '제어 신호 소전류 vs 3상 480V 대전류 · 아크 소호',
        answer: '전자석 원리는 같지만 릴레이는 24V 제어 신호와 PLC 보호용 소전류 부품이고, MC는 3상 480V 모터 대전류를 안전하게 개폐할 수 있는 아크 소호 구조를 갖춘 동력용 접촉기입니다.'
      },
      {
        id: 'fc-cmp-3',
        category: '면접 단골 비교',
        question: '모터를 MC로 직입 구동할 때와 인버터(VFD)로 구동할 때의 차이는?',
        hint: '고정속도/돌입전류 vs 가변속/Soft Start/자체보호',
        answer: 'MC 직입은 100% ON/OFF 고정 속도라 기동 돌입전류가 크고 별도 EOCR이 필요하지만, VFD는 주파수 가변으로 속도 제어와 Soft Start/Stop을 구현하며 자체 OC 알람으로 진단이 용이합니다.'
      },
      {
        id: 'fc-us-volt',
        category: '미국 현장 기초',
        question: '미국 공장 제어판넬의 3단 전압 계층은 한국과 어떻게 다른가요?',
        hint: '480V 3Φ · 120V 1Φ · DC 24V',
        answer: '한국은 동력 380V / 제어 220V를 쓰지만, 미국 공장은 동력 3상 480V(60Hz) / 제어 단상 120V를 사용하며, PLC와 센서용 직류 제어 전원 DC 24V는 동일합니다.'
      }
    ]
  };

  global.PANEL_CARTRIDGES = global.PANEL_CARTRIDGES || [];
  global.PANEL_CARTRIDGES.push(CARTRIDGE_PANEL7);
  global.ACTIVE_CARTRIDGE = CARTRIDGE_PANEL7;
})(window);
