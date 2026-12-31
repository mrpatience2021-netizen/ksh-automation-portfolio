(function (global) {
  'use strict';

  function getPal() {
    const cs = getComputedStyle(document.documentElement);
    const v = (k, fb) => cs.getPropertyValue(k).trim() || fb;
    return {
      bg: v('--canvas-bg', '#f1f5f9'),
      card: v('--surface-card', '#ffffff'),
      surfaceSub: v('--surface-sub', '#e2e8f0'),
      text: v('--text-primary', '#0f172a'),
      muted: v('--text-muted', '#64748b'),
      border: v('--border-subtle', '#cbd5e1'),
      blue: v('--accent-blue', '#2563eb'),
      blueSoft: v('--accent-blue-soft', '#dbeafe'),
      green: v('--accent-green', '#059669'),
      greenSoft: v('--accent-green-soft', '#d1fae5'),
      red: v('--accent-red', '#e11d48'),
      redSoft: v('--accent-red-soft', '#ffe4e6'),
      amber: v('--accent-amber', '#d97706'),
      cyan: '#0284c7'
    };
  }

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawGrid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 20; gx < w; gx += 24) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 20; gy < h; gy += 24) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
  }

  function drawBadge(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = "700 10.5px 'JetBrains Mono', monospace";
    const tw = ctx.measureText(text).width;
    const pw = tw + 16;
    const ph = 22;
    rrect(ctx, x - pw / 2, y - ph / 2, pw, ph, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawEarthSymbol(ctx, x, y, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + 10);
    ctx.moveTo(x - 13, y + 10); ctx.lineTo(x + 13, y + 10);
    ctx.moveTo(x - 8, y + 15); ctx.lineTo(x + 8, y + 15);
    ctx.moveTo(x - 4, y + 20); ctx.lineTo(x + 4, y + 20);
    ctx.stroke();
    ctx.restore();
  }

  function createBasicsModule(rootEl, cartridge, getLearningMode) {
    let subTab = 'ohm'; // 'ohm' | 'faults' | 'acdc'
    let voltage = 24;
    let resistance = 24;
    let activeFault = 'normal';
    let circuitMode = 'parallel';
    let lamp1Broken = false;
    let acFreq = 60;
    let animTime = 0;
    let wheelAngle = 0;

    rootEl.innerHTML =
      '<div class="mod-subtabs">' +
        '<button type="button" class="mod-subtab is-active" data-b-tab="ohm">1. 물 파이프 ↔ 전선 현미경 (V·A·Ω·W)</button>' +
        '<button type="button" class="mod-subtab" data-b-tab="faults">2. 4대 전기사고 &amp; PE 접지 X-Ray</button>' +
        '<button type="button" class="mod-subtab" data-b-tab="acdc">3. 직렬 vs 병렬 &amp; DC vs AC 파형</button>' +
      '</div>' +

      /* ===== SUB-TAB 1: DUAL WATER-PIPE <-> ELECTRON MICROSCOPE ===== */
      '<div class="mod-panel" id="b-panel-ohm">' +
        '<div class="lab-grid">' +
          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">PANE 01 · ANALOGY ↔ PHYSICS SYNC</div><h2 class="card-title">물 파이프 비유 ↔ 실제 전선 현미경 동시 연동</h2></div>' +
              '<span class="status-badge" id="b-ohm-status"><span class="s-dot"></span><span id="b-ohm-status-txt">안전 통전</span></span>' +
            '</div>' +
            '<div class="mod-canvas-box" style="height:350px;"><canvas id="b-ohm-canvas"></canvas></div>' +
            '<div class="preset-row" id="b-presets"></div>' +
            '<p class="panel-tip">왼쪽 <strong>물탱크 높이(V)·밸브(Ω)·물레방아(W)</strong>와 오른쪽 <strong>전선 속 전자(e⁻)·발열·MCCB</strong>가 슬라이더 하나로 동시에 움직입니다.</p>' +
          '</article>' +

          '<div class="right-stack">' +
            '<article class="bento-card">' +
              '<div class="card-head" style="margin-bottom:10px;">' +
                '<div><div class="card-eyebrow">PANE 02 · LIVE OHM\'S LAW CONTROLS</div><h3 class="card-title">전압(수압)과 저항(밸브) 직접 조절</h3></div>' +
                '<span class="mono-badge" id="b-ohm-eq">I = 24V ÷ 24Ω = 1.0A</span>' +
              '</div>' +
              '<div class="slider-card">' +
                '<div class="slider-top"><label for="b-volt-slider">전압 V (물탱크 수압 · 미는 힘)</label><span class="mono-pill" id="b-volt-val">24 V</span></div>' +
                '<input type="range" id="b-volt-slider" min="0" max="480" step="1" value="24" />' +
              '</div>' +
              '<div class="slider-card">' +
                '<div class="slider-top"><label for="b-res-slider">저항 R (밸브 좁기 · 방해꾼 Ω)</label><span class="mono-pill" id="b-res-val">24 Ω</span></div>' +
                '<input type="range" id="b-res-slider" min="2" max="100" step="1" value="24" />' +
              '</div>' +
              '<div class="kpi-4grid" style="margin-bottom:0;">' +
                '<div class="kpi-tile"><span class="kpi-lbl">전류 I = V/R</span><strong id="b-kpi-amp">1.0 A</strong></div>' +
                '<div class="kpi-tile"><span class="kpi-lbl">전력 P = V×I</span><strong id="b-kpi-watt">24 W</strong></div>' +
                '<div class="kpi-tile"><span class="kpi-lbl">전하량 Q = I·t</span><strong id="b-kpi-charge">1.0 C/s</strong></div>' +
                '<div class="kpi-tile"><span class="kpi-lbl">전선 발열 (I²R)</span><strong id="b-kpi-heat">안전</strong></div>' +
              '</div>' +
            '</article>' +

            /* Lv.1-Grade 4-Part Unified Inspector */
            '<article class="inspector-card">' +
              '<div>' +
                '<div class="insp-label"><span>1. 제어판넬 실무 연결 (어디에 쓰이나?)</span><span class="mode-tag-pill" id="b-ohm-mode-tag">직관 모드</span></div>' +
                '<div class="wiring-flow">' +
                  '<span class="wiring-node" id="b-ohm-w1">전압 V (수압)</span>' +
                  '<span class="wiring-arrow">÷</span>' +
                  '<span class="wiring-node is-self" id="b-ohm-w2">저항 R (부하)</span>' +
                  '<span class="wiring-arrow">=</span>' +
                  '<span class="wiring-node" id="b-ohm-w3">전류 A → MCCB·EOCR 감시</span>' +
                '</div>' +
              '</div>' +
              '<div>' +
                '<div class="insp-label"><span>2. 현재 상태 모드별 해설 &amp; 물리 인과</span></div>' +
                '<p class="live-summary-text" id="b-ohm-explain"></p>' +
                '<div class="cascade-box" id="b-ohm-cascade"></div>' +
              '</div>' +
              '<div class="pitfall-box"><strong>실무·기능사 함정(Pitfall):</strong> <span id="b-ohm-pitfall">전압이 높다고 무조건 전선이 타는 게 아니라, 저항이 급감해 치솟는 "과전류(I)"의 제곱(I²R, 줄의 법칙)이 전선 화재와 차단기 트립의 진짜 범인입니다.</span></div>' +
              '<div>' +
                '<div class="insp-label"><span>3. 면접 15초 핵심 답변</span></div>' +
                '<p class="interview-quote">"전압(V)은 전기를 미는 힘, 저항(Ω)은 흐름을 방해하는 정도이며, 실제 흐르는 전류는 옴의 법칙(I=V/R)으로 결정됩니다. 전압과 전류의 곱(P=V×I)이 설비 전력(W)이고, 과전류(I²R)가 발열과 차단기 트립을 일으킵니다."</p>' +
              '</div>' +
            '</article>' +
          '</div>' +
        '</div>' +

        '<h3 class="sub-heading" style="margin-top:18px;">⚡ 전기 기초 6대 개념 도감 (전기기능사 1과목 전기이론 뼈대)</h3>' +
        '<div class="concept-6grid" id="b-concepts-grid"></div>' +
      '</div>' +

      /* ===== SUB-TAB 2: 4 ELECTRICAL FAULTS + PE GROUND X-RAY ===== */
      '<div class="mod-panel" id="b-panel-faults" hidden>' +
        '<div class="lab-grid">' +
          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">PANE 01 · FAULT X-RAY LAB</div><h2 class="card-title">단선 · 합선 · 누전 · PE 접지 내부 X-Ray</h2></div>' +
              '<span class="status-badge" id="b-fault-badge"><span class="s-dot"></span><span id="b-fault-badge-txt">NORMAL · 10A</span></span>' +
            '</div>' +
            '<div class="scenario-pills" id="b-fault-pills" style="margin-top:0;margin-bottom:10px;"></div>' +
            '<div class="mod-canvas-box" style="height:340px;"><canvas id="b-fault-canvas"></canvas></div>' +
            '<p class="panel-tip">팁: <strong>합선(MCCB)</strong>과 <strong>누전(ELB)</strong>의 차이를 눈으로 비교하면 Lv.1 제어판넬 차단기 3인방이 완벽하게 연결됩니다.</p>' +
          '</article>' +

          '<article class="inspector-card">' +
            '<div>' +
              '<div class="insp-label"><span>1. 전기적 변화 &amp; Lv.1 보호기기 연결</span><span class="mode-tag-pill" id="b-fault-mode-tag">직관 모드</span></div>' +
              '<div class="wiring-flow">' +
                '<span class="wiring-node" id="b-f-ohm"></span>' +
                '<span class="wiring-arrow">→</span>' +
                '<span class="wiring-node is-self" id="b-f-amp"></span>' +
                '<span class="wiring-arrow">→</span>' +
                '<span class="wiring-node" id="b-f-lv1"></span>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="insp-label"><span>2. 사고 메커니즘 &amp; 모드별 해설</span></div>' +
              '<p class="live-summary-text" id="b-f-desc"></p>' +
              '<div class="cascade-box" id="b-f-cascade"></div>' +
            '</div>' +
            '<div class="pitfall-box"><strong>실무·면접 함정(Pitfall):</strong> <span id="b-f-pitfall"></span></div>' +
            '<div>' +
              '<div class="insp-label"><span>3. 면접 15초 핵심 답변</span></div>' +
              '<p class="interview-quote" id="b-f-interview"></p>' +
            '</div>' +
          '</article>' +
        '</div>' +
      '</div>' +

      /* ===== SUB-TAB 3: SERIES/PARALLEL & DC/AC ===== */
      '<div class="mod-panel" id="b-panel-acdc" hidden>' +
        '<div class="mod-2col">' +
          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">SERIES VS PARALLEL</div><h2 class="card-title">직렬 vs 병렬 (공장 분전반 &amp; 비상정지 원리)</h2></div>' +
              '<div class="seg-toggle">' +
                '<button type="button" class="seg-btn" data-cir="series">직렬 (비상정지)</button>' +
                '<button type="button" class="seg-btn is-active" data-cir="parallel">병렬 (분전반 표준)</button>' +
              '</div>' +
            '</div>' +
            '<div class="mod-canvas-box" style="height:260px;"><canvas id="b-sp-canvas"></canvas></div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;flex-wrap:wrap;">' +
              '<button type="button" class="btn-trigger" id="b-break-lamp">⚡ 1번 램프 단선(고장) 시키기!</button>' +
              '<span class="mono-badge" id="b-sp-readout">병렬: 각 24V 동일 인가</span>' +
            '</div>' +
            '<div class="inspector-mini" style="margin-top:10px;" id="b-sp-note"></div>' +
          '</article>' +

          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">DC VS AC WAVEFORM</div><h2 class="card-title">직류(DC 24V) vs 교류(AC 60Hz) &amp; 실효값</h2></div>' +
              '<span class="vfd-hz-pill" id="b-ac-hz-pill">60 Hz</span>' +
            '</div>' +
            '<div class="mod-canvas-box" style="height:260px;"><canvas id="b-acdc-canvas"></canvas></div>' +
            '<div class="slider-card" style="margin-top:10px;">' +
              '<div class="slider-top"><label for="b-ac-freq">교류 주파수 f (1초당 방향 전환 횟수)</label><span class="mono-pill" id="b-ac-period">주기 T = 16.7 ms</span></div>' +
              '<input type="range" id="b-ac-freq" min="15" max="60" step="1" value="60" />' +
            '</div>' +
            '<div class="inspector-mini"><strong>전기기능사 핵심 공식:</strong> 교류 계측기(멀티미터)가 보여주는 전압은 최댓값이 아닌 <strong>실효값(V = Vm ÷ √2 ≈ Vm × 0.707)</strong>입니다. 공장에선 변압·동력에 AC 480V를, PLC·센서 정밀 제어엔 SMPS로 변환한 DC 24V를 씁니다.</div>' +
          '</article>' +
        '</div>' +
      '</div>';

    // Presets
    const presetsEl = document.getElementById('b-presets');
    cartridge.presets.forEach(function (p) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-subtle';
      btn.textContent = p.label;
      btn.title = p.desc;
      btn.addEventListener('click', function () {
        voltage = p.v;
        resistance = p.r;
        syncOhmUI();
      });
      presetsEl.appendChild(btn);
    });

    // 6 concepts grid
    const conceptsEl = document.getElementById('b-concepts-grid');
    cartridge.concepts.forEach(function (c) {
      const div = document.createElement('div');
      div.className = 'concept-card';
      div.innerHTML =
        '<div class="c-sym">' + c.symbol + '</div>' +
        '<h4>' + c.name + '</h4>' +
        '<div class="c-analogy">비유: ' + c.analogy + '</div>' +
        '<div class="c-formula">' + c.formula + '</div>' +
        '<p>' + c.field + '</p>';
      conceptsEl.appendChild(div);
    });

    // Fault pills
    const faultPillsEl = document.getElementById('b-fault-pills');
    Object.keys(cartridge.faults).forEach(function (key) {
      const f = cartridge.faults[key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-subtle' + (key === activeFault ? ' is-selected-pill' : '');
      btn.dataset.fault = key;
      btn.textContent = f.label;
      btn.addEventListener('click', function () {
        activeFault = key;
        syncFaultUI();
      });
      faultPillsEl.appendChild(btn);
    });

    const FAULT_META = {
      normal: { lv1: 'Lv.1 정상 통전 상태', cascade: '정상 폐회로: 전원(+) → 부하(저항 R) → 전원(-) | 왕복 전류 동일 (누설 0mA)', interview: '"정상 회로는 전압과 부하 저항에 맞는 정격 전류가 닫힌 경로로 흐르며, 왕복 전류가 같아 누설 전류가 0mA인 상태입니다."' },
      open: { lv1: '차단기 안 떨어짐 · 멀티미터 도통 점검', cascade: '단선 발생: 전선/접점 끊김 → R = ∞ → 전류 0A → 설비 무동작 (단, 전원측은 여전히 활선!)', interview: '"단선은 회로가 끊어져 저항이 무한대, 전류가 0A가 되는 고장입니다. 차단기가 안 떨어지므로 멀티미터 전압·도통 체크로 끊긴 구간을 찾습니다."' },
      short: { lv1: 'Lv.1 MCCB 즉시 트립 (배선 화재 방어)', cascade: '합선 사고: 부하 우회 직접 접촉 → R ≈ 0Ω → 단락 전류 폭증 → 아크/화재 직전 MCCB 강제 차단!', interview: '"합선(단락)은 전원선끼리 직접 닿아 저항이 0에 가까워지며 수백~수천 A가 흐르는 사고로, 배선 화재를 막기 위해 MCCB가 물리적으로 즉시 차단합니다."' },
      leak: { lv1: 'Lv.1 ELB(GFCI) 0.03초 트립 (감전 방어)', cascade: '누전 사고: 피복 손상 → 모터 외함 대전 → 작업자 접촉 시 35mA 통과 → ELB ZCT가 0.03초 내 단독 차단!', interview: '"누전은 절연 불량으로 전류가 외함이나 대지로 새는 현상이며, 30mA 이상 누설 시 0.03초 만에 차단하는 ELB(GFCI)로 작업자 감전을 막습니다."' },
      ground: { lv1: '녹황색 PE 접지선 + ELB 이중 방어', cascade: '접지 보호: 외함 누전 발생 → 인체(수천Ω) 대신 저항이 낮은 녹황색 PE선(수Ω)으로 전류 방류 → 접촉전압 급감 & 차단기 즉시 작동!', interview: '"접지(PE)는 누전 시 사람 몸보다 훨씬 저항이 낮은 경로로 누설 전류를 땅에 흘려보내 감전을 예방하고 누전차단기 동작을 확실히 돕는 안전장치입니다."' }
    };

    function syncOhmUI() {
      document.getElementById('b-volt-slider').value = String(voltage);
      document.getElementById('b-res-slider').value = String(resistance);
      document.getElementById('b-volt-val').textContent = voltage + ' V';
      document.getElementById('b-res-val').textContent = resistance + ' Ω';

      const current = resistance > 0 ? voltage / resistance : 0;
      const tripped = current > 25;
      const power = voltage * current;
      const mode = getLearningMode();

      document.getElementById('b-ohm-eq').textContent = 'I = ' + voltage + 'V ÷ ' + resistance + 'Ω = ' + current.toFixed(1) + 'A';
      document.getElementById('b-kpi-amp').textContent = tripped ? 'TRIP! (' + current.toFixed(1) + 'A)' : current.toFixed(1) + ' A';
      document.getElementById('b-kpi-watt').textContent = power >= 1000 ? (power / 1000).toFixed(2) + ' kW' : Math.round(power) + ' W';
      document.getElementById('b-kpi-charge').textContent = tripped ? '0 C/s' : current.toFixed(1) + ' C/s';
      document.getElementById('b-kpi-heat').textContent = tripped ? '과열 차단!' : (current > 15 ? '고온 주의' : '안전');

      const badge = document.getElementById('b-ohm-status');
      const badgeTxt = document.getElementById('b-ohm-status-txt');
      badge.classList.remove('is-alert', 'is-off');
      if (tripped) { badge.classList.add('is-alert'); badgeTxt.textContent = '과전류 >25A · MCCB 트립!'; }
      else if (voltage === 0) { badge.classList.add('is-off'); badgeTxt.textContent = '무전압 (0V)'; }
      else { badgeTxt.textContent = current > 15 ? '고전류 발열 주의' : '안전 통전'; }

      document.getElementById('b-ohm-mode-tag').textContent = mode === 'intuitive' ? '직관 모드 (물 파이프)' : (mode === 'field' ? '현장 480V 계산' : '면접 15초');

      const expEl = document.getElementById('b-ohm-explain');
      const casEl = document.getElementById('b-ohm-cascade');
      casEl.classList.toggle('is-alert', tripped || current > 15);

      if (tripped) {
        expEl.textContent = '저항(' + resistance + 'Ω)에 비해 전압(' + voltage + 'V)이 너무 높아 전류가 ' + current.toFixed(1) + 'A까지 폭증했습니다! 물 파이프가 터지기 직전이라 메인 차단기(MCCB 25A)가 전기를 즉시 끊었습니다.';
        casEl.textContent = '과전류 차단: ' + voltage + 'V ÷ ' + resistance + 'Ω = ' + current.toFixed(1) + 'A (>25A 한계) → 전선 급속 과열(I²R) → MCCB 자동 TRIP!';
      } else if (mode === 'intuitive') {
        expEl.textContent = '물탱크 수압 ' + voltage + 'V가 밸브 좁기 ' + resistance + 'Ω을 밀어내니, 초당 물방울(전자) ' + current.toFixed(1) + 'A가 지나가며 물레방아를 ' + Math.round(power) + 'W 힘으로 돌리고 있어요.';
        casEl.textContent = '직관 공식: 수압(V ↑) 올리면 물살(A ↑) 빨라짐 | 밸브 조이면(Ω ↑) 물살(A ↓) 느려짐 | 일하는 힘(W) = V × A';
      } else if (mode === 'field') {
        expEl.textContent = '실무 계측: I = V/R = ' + current.toFixed(2) + 'A, 소비전력 P = V×I = ' + (power >= 1000 ? (power / 1000).toFixed(2) + 'kW' : Math.round(power) + 'W') + '. 전선 굵기가 허용 전류보다 가늘면 줄열(I²R)로 피복이 녹습니다.';
        casEl.textContent = '현장 기준: DC 24V(PLC·센서) · AC 120V(미국 제어) · AC 480V(미국 3상 동력) | 저항 R = ρ(l/A)';
      } else {
        expEl.textContent = '면접관에게 "전압·전류·저항·전력의 관계"를 물으면 물 파이프 비유로 5초 만에 핵심을 짚고 I=V/R, P=VI 공식을 붙이면 비전공자도 프로처럼 보입니다.';
        casEl.textContent = '핵심 키워드: 옴의 법칙(V=IR) · 전력(P=VI) · 줄열 발열(I²R) · 과전류가 차단기 트립의 직접 원인';
      }
    }

    function syncFaultUI() {
      const f = cartridge.faults[activeFault];
      const meta = FAULT_META[activeFault];
      const mode = getLearningMode();
      faultPillsEl.querySelectorAll('[data-fault]').forEach(function (b) {
        b.classList.toggle('is-selected-pill', b.dataset.fault === activeFault);
      });
      const badge = document.getElementById('b-fault-badge');
      badge.classList.remove('is-alert', 'is-off');
      if (f.tone === 'alert') badge.classList.add('is-alert');
      else if (f.tone === 'off') badge.classList.add('is-off');
      document.getElementById('b-fault-badge-txt').textContent = f.badge;
      document.getElementById('b-f-ohm').textContent = f.ohmText;
      document.getElementById('b-f-amp').textContent = f.ampText;
      document.getElementById('b-f-lv1').textContent = meta.lv1;
      document.getElementById('b-f-desc').textContent = f.modes[mode] || f.modes.intuitive;
      const cas = document.getElementById('b-f-cascade');
      cas.textContent = meta.cascade;
      cas.classList.toggle('is-alert', f.tone === 'alert');
      document.getElementById('b-f-pitfall').textContent = f.pitfall;
      document.getElementById('b-f-interview').textContent = meta.interview;
      document.getElementById('b-fault-mode-tag').textContent = mode === 'intuitive' ? '직관 모드' : (mode === 'field' ? '현장 480V' : '면접 15초');
    }

    function syncSpUI() {
      rootEl.querySelectorAll('[data-cir]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.cir === circuitMode);
      });
      const btn = document.getElementById('b-break-lamp');
      btn.textContent = lamp1Broken ? '↺ 1번 램프 정상 복구' : '⚡ 1번 램프 단선(고장) 시키기!';
      btn.classList.toggle('is-recover', lamp1Broken);
      const readout = document.getElementById('b-sp-readout');
      const note = document.getElementById('b-sp-note');
      if (circuitMode === 'series') {
        readout.textContent = lamp1Broken ? '직렬: 1번 끊김 → 전체 3개 다 소등 (0A)!' : '직렬: 24V ÷ 3 = 각 8V 전압 분배 · 전류 동일';
        note.innerHTML = '<strong>직렬(Series) 실무 활용:</strong> 길 하나에 줄줄이 연결돼 하나만 끊어져도 전체가 멈춥니다. 그래서 공장 <strong>비상정지(EMG) 버튼과 안전도어 스위치(b접점)</strong>는 어느 하나라도 눌리면 설비가 즉시 서도록 반드시 직렬로 묶습니다!';
      } else {
        readout.textContent = lamp1Broken ? '병렬: 1번만 소등 · 2·3번 24V 정상 점등!' : '병렬: 1·2·3번 모두 24V 동일 인가 · 전류 합산';
        note.innerHTML = '<strong>병렬(Parallel) 실무 활용:</strong> 각 기기에 똑같은 전압이 독립 공급되어 모터 1이 고장 나도 모터 2는 계속 돕니다. <strong>공장 분전반·판넬 동력 분기·가정 콘센트</strong>의 100% 표준 방식입니다!';
      }
    }

    rootEl.querySelectorAll('[data-b-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        subTab = btn.dataset.bTab;
        rootEl.querySelectorAll('[data-b-tab]').forEach(function (b) {
          b.classList.toggle('is-active', b.dataset.bTab === subTab);
        });
        ['ohm', 'faults', 'acdc'].forEach(function (id) {
          document.getElementById('b-panel-' + id).hidden = id !== subTab;
        });
      });
    });

    document.getElementById('b-volt-slider').addEventListener('input', function (e) { voltage = Number(e.target.value); syncOhmUI(); });
    document.getElementById('b-res-slider').addEventListener('input', function (e) { resistance = Number(e.target.value); syncOhmUI(); });
    rootEl.querySelectorAll('[data-cir]').forEach(function (b) { b.addEventListener('click', function () { circuitMode = b.dataset.cir; syncSpUI(); }); });
    document.getElementById('b-break-lamp').addEventListener('click', function () { lamp1Broken = !lamp1Broken; syncSpUI(); });
    document.getElementById('b-ac-freq').addEventListener('input', function (e) {
      acFreq = Number(e.target.value);
      document.getElementById('b-ac-hz-pill').textContent = acFreq + ' Hz';
      document.getElementById('b-ac-period').textContent = '주기 T = ' + (1000 / acFreq).toFixed(1) + ' ms';
    });

    function prepCanvas(id) {
      const c = document.getElementById(id);
      if (!c) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth || 460;
      const h = c.clientHeight || 320;
      if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
      }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    }

    function drawOhmCanvas(dt) {
      const p = prepCanvas('b-ohm-canvas');
      if (!p) return;
      const { ctx, w, h } = p;
      const pal = getPal();
      const current = resistance > 0 ? voltage / resistance : 0;
      const tripped = current > 25;
      const hot = current > 15;
      if (!tripped && current > 0) wheelAngle += dt * Math.min(current * 0.55, 10);

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      const midX = Math.floor(w * 0.48);

      // Left Card: Water Pipe Analogy
      rrect(ctx, 10, 10, midX - 14, h - 20, 14);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = pal.border;
      ctx.stroke();

      ctx.fillStyle = pal.cyan;
      ctx.font = "800 10.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText('ANALOGY · 물 파이프 비유', 22, 28);

      // Water Tank (height proportional to Voltage)
      const tx = 26, ty = 52, tw = 56, th = 160;
      rrect(ctx, tx, ty, tw, th, 8);
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = pal.border;
      ctx.stroke();
      const fillH = Math.max(4, (voltage / 480) * (th - 8));
      rrect(ctx, tx + 3, ty + th - fillH - 3, tw - 6, fillH, 5);
      ctx.fillStyle = 'rgba(2, 132, 199, 0.72)';
      ctx.fill();

      ctx.fillStyle = pal.text;
      ctx.font = "800 11px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(voltage + 'V', tx + tw / 2, ty + th + 18);
      ctx.font = "600 10px 'Pretendard', sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.fillText('수압(전압)', tx + tw / 2, ty + th + 32);

      // Pipe with Valve constriction (Resistance)
      const pipeY = ty + th - 30;
      const pipeX1 = tx + tw;
      const pipeX2 = midX - 24;
      const pipeMid = (pipeX1 + pipeX2) * 0.5;
      const valveNarrow = Math.min(11, (resistance / 100) * 11);

      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 22;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(pipeX1, pipeY);
      ctx.lineTo(pipeX2, pipeY);
      ctx.stroke();

      // Inner water stream
      ctx.strokeStyle = tripped ? pal.red : 'rgba(2, 132, 199, 0.35)';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(pipeX1, pipeY);
      ctx.lineTo(pipeX2, pipeY);
      ctx.stroke();

      // Valve pinch jaws
      ctx.fillStyle = pal.amber;
      ctx.fillRect(pipeMid - 14, pipeY - 11, 28, valveNarrow);
      ctx.fillRect(pipeMid - 14, pipeY + 11 - valveNarrow, 28, valveNarrow);
      ctx.fillStyle = pal.amber;
      ctx.font = "700 10px 'Pretendard', sans-serif";
      ctx.fillText('밸브 ' + resistance + 'Ω', pipeMid, pipeY - 20);

      // Moving water droplets
      if (!tripped && current > 0.1) {
        ctx.fillStyle = '#0284c7';
        const spd = Math.min(current * 10, 140);
        for (let i = 0; i < 6; i++) {
          const t = ((animTime * spd * 0.01 + i / 6) % 1);
          const dx = pipeX1 + 6 + t * (pipeX2 - pipeX1 - 16);
          ctx.beginPath();
          ctx.arc(dx, pipeY, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Waterwheel (Power W)
      const wx = pipeX2 - 22;
      const wy = pipeY - 76;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = tripped ? pal.red : pal.cyan;
      ctx.stroke();
      ctx.rotate(wheelAngle);
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(22, 0);
        ctx.lineWidth = 3;
        ctx.strokeStyle = tripped ? pal.muted : pal.cyan;
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
      ctx.fillStyle = pal.text;
      ctx.font = "700 10px 'Pretendard', sans-serif";
      ctx.fillText('물레방아(전력 W)', wx, wy + 40);

      ctx.fillStyle = pal.muted;
      ctx.font = "600 10px 'Pretendard', sans-serif";
      ctx.fillText('물방울 속도 = 전류(' + (tripped ? '차단' : current.toFixed(1) + 'A') + ')', midX * 0.5, h - 22);

      // Right Card: Real Electric Wire Microscope
      const rx = midX + 4;
      const rw = w - rx - 10;
      rrect(ctx, rx, 10, rw, h - 20, 14);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = pal.border;
      ctx.stroke();

      ctx.fillStyle = pal.blue;
      ctx.font = "800 10.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText('PHYSICS · 전선 속 전자 현미경', rx + 12, 28);

      const lx1 = rx + 36, lx2 = rx + rw - 36, ly1 = 76, ly2 = h - 62;

      // Heat glow if high current
      if (hot && !tripped) {
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.25)';
        ctx.lineWidth = 15;
        ctx.strokeRect(lx1, ly1, lx2 - lx1, ly2 - ly1);
      }

      // Wire loop
      ctx.lineWidth = hot && !tripped ? 6 : 4.2;
      ctx.strokeStyle = tripped ? pal.border : (hot ? pal.red : (voltage > 0 ? pal.blue : pal.border));
      ctx.strokeRect(lx1, ly1, lx2 - lx1, ly2 - ly1);

      // Electrons e-
      if (!tripped && current > 0.05) {
        const speed = Math.min(current * 13, 210);
        const perim = (lx2 - lx1) * 2 + (ly2 - ly1) * 2;
        const count = Math.min(22, Math.max(8, Math.round(current * 1.3)));
        ctx.fillStyle = hot ? pal.red : pal.blue;
        for (let i = 0; i < count; i++) {
          let dist = ((animTime * speed + (i / count) * perim) % perim + perim) % perim;
          let px = lx1, py = ly1;
          const s1 = lx2 - lx1, s2 = ly2 - ly1;
          if (dist < s1) { px = lx1 + dist; py = ly1; }
          else if (dist < s1 + s2) { px = lx2; py = ly1 + (dist - s1); }
          else if (dist < s1 * 2 + s2) { px = lx2 - (dist - s1 - s2); py = ly2; }
          else { px = lx1; py = ly2 - (dist - s1 * 2 - s2); }
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Source box
      rrect(ctx, lx1 - 24, (ly1 + ly2) / 2 - 28, 48, 56, 9);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = pal.blue;
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.font = "800 11px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(voltage + 'V', lx1, (ly1 + ly2) / 2 + 4);

      // Load resistor zigzag box
      rrect(ctx, lx2 - 24, (ly1 + ly2) / 2 - 28, 48, 56, 9);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.fillText(resistance + 'Ω', lx2, (ly1 + ly2) / 2 + 4);

      // MCCB badge top
      drawBadge(
        ctx,
        (lx1 + lx2) / 2,
        ly1,
        tripped ? 'MCCB 25A TRIP!' : (hot ? '⚠ 전선 발열 주의' : 'MCCB 25A ON'),
        tripped ? pal.red : (hot ? pal.amber : pal.greenSoft),
        tripped || hot ? '#ffffff' : pal.green
      );

      ctx.fillStyle = pal.muted;
      ctx.font = "600 10px 'Pretendard', sans-serif";
      ctx.fillText(tripped ? '25A 초과 차단! 저항↑ 또는 전압↓ 조절' : '전자(e⁻) 이동량 = ' + current.toFixed(1) + ' C/s (= ' + current.toFixed(1) + 'A)', rx + rw / 2, h - 22);
    }

    function drawFaultCanvas() {
      const p = prepCanvas('b-fault-canvas');
      if (!p) return;
      const { ctx, w, h } = p;
      const pal = getPal();
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      const isShort = activeFault === 'short';
      const isOpen = activeFault === 'open';
      const isLeak = activeFault === 'leak';
      const isGround = activeFault === 'ground';

      const yTop = 86, yBot = 196, xL = 56, xR = w - 120;

      // Top badge
      const badgeTitle = isShort ? '합선(Short): R ≈ 0Ω → MCCB 즉시 차단!' :
        isOpen ? '단선(Open): R = ∞ → 전류 0A (차단기 안 떨어짐)' :
        isLeak ? '누전(Leak): 35mA 인체 감전 → ELB 0.03초 차단!' :
        isGround ? '접지(PE): 녹황색 PE선으로 대지 안전 방류!' :
        '정상 폐회로: 왕복 전류 10.0A 동일 (누전 0mA)';
      drawBadge(ctx, w * 0.5, 26, badgeTitle, (isShort || isLeak) ? pal.red : (isOpen ? pal.surfaceSub : pal.greenSoft), (isShort || isLeak) ? '#ffffff' : (isOpen ? pal.muted : pal.green));

      // Top power wire
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = isShort ? pal.red : pal.blue;
      ctx.beginPath();
      if (isOpen) {
        ctx.moveTo(xL, yTop); ctx.lineTo(w * 0.44, yTop);
        ctx.moveTo(w * 0.54, yTop); ctx.lineTo(xR, yTop);
      } else {
        ctx.moveTo(xL, yTop); ctx.lineTo(xR, yTop);
      }
      ctx.stroke();

      // Return wire
      ctx.strokeStyle = isOpen ? pal.border : (isShort ? pal.red : pal.green);
      ctx.beginPath();
      ctx.moveTo(xL, yBot); ctx.lineTo(xR, yBot);
      ctx.stroke();

      // MCCB / ELB Breaker Box on left
      rrect(ctx, xL - 28, yTop - 16, 62, yBot - yTop + 32, 12);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = (isShort || isLeak) ? pal.red : pal.blue;
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.font = "800 11px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(isLeak || isGround ? 'ELB' : 'MCCB', xL + 3, (yTop + yBot) / 2 - 6);
      ctx.fillStyle = (isShort || isLeak) ? pal.red : pal.green;
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.fillText((isShort || isLeak) ? 'TRIP!' : 'ON', xL + 3, (yTop + yBot) / 2 + 12);

      // ZCT Ring for ELB modes
      if (isLeak || isGround) {
        ctx.beginPath();
        ctx.ellipse(xL + 66, (yTop + yBot) / 2, 14, 68, 0, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = isLeak ? pal.red : pal.amber;
        ctx.stroke();
        ctx.fillStyle = pal.text;
        ctx.font = "700 10px 'JetBrains Mono', monospace";
        ctx.fillText('ZCT', xL + 66, yBot + 24);
      }

      // Motor metal chassis box
      rrect(ctx, xR - 42, yTop - 18, 92, yBot - yTop + 36, 14);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = isLeak ? pal.red : (isGround ? pal.green : pal.border);
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.font = "800 12px 'Pretendard', sans-serif";
      ctx.fillText('모터 금속 외함', xR + 4, (yTop + yBot) / 2 - 6);
      ctx.fillStyle = pal.muted;
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillText(isLeak ? '외함 대전 위험!' : (isGround ? 'PE 접지 연결됨' : '부하 R = 24Ω'), xR + 4, (yTop + yBot) / 2 + 12);

      // Scenario-specific visuals
      if (isOpen) {
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.44, yTop); ctx.lineTo(w * 0.49, yTop - 22);
        ctx.stroke();
        ctx.fillStyle = pal.red;
        ctx.font = "800 11.5px 'Pretendard', sans-serif";
        ctx.fillText('✗ 선 끊어짐 (R = ∞ · 0A)', w * 0.49, yTop - 28);
      } else if (isShort) {
        const sx = w * 0.48;
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(sx, yTop); ctx.lineTo(sx, yBot); ctx.stroke();
        const sr = 16 + Math.sin(animTime * 16) * 6;
        ctx.beginPath(); ctx.arc(sx, (yTop + yBot) / 2, sr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(225, 29, 72, 0.32)'; ctx.fill();
        ctx.fillStyle = pal.red;
        ctx.font = "800 12px 'Pretendard', sans-serif";
        ctx.fillText('🔥 R≈0Ω 지름길 합선 · 아크 폭발!', sx, yTop - 16);
      } else if (isLeak) {
        // Human silhouette touching motor chassis!
        const hx = xR + 78;
        const hy = (yTop + yBot) / 2 - 20;
        ctx.fillStyle = pal.red;
        ctx.beginPath(); ctx.arc(hx, hy - 18, 10, 0, Math.PI * 2); ctx.fill(); // head
        ctx.strokeStyle = pal.red; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx, hy - 8); ctx.lineTo(hx, hy + 34); // body
        ctx.moveTo(hx, hy + 4); ctx.lineTo(xR + 50, hy + 4); // arm touching chassis
        ctx.moveTo(hx, hy + 34); ctx.lineTo(hx - 12, hy + 68); // leg 1
        ctx.moveTo(hx, hy + 34); ctx.lineTo(hx + 12, hy + 68); // leg 2
        ctx.stroke();
        drawEarthSymbol(ctx, hx, hy + 72, pal.red);
        ctx.fillStyle = pal.red;
        ctx.font = "800 11px 'Pretendard', sans-serif";
        ctx.fillText('35mA 인체 통과!', hx - 6, hy + 108);
      } else if (isGround) {
        // Green-yellow PE wire escaping safely to earth
        const gx = xR + 4;
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(gx, yBot + 18); ctx.lineTo(gx, h - 54); ctx.stroke();
        ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(gx, yBot + 18); ctx.lineTo(gx, h - 54); ctx.stroke();
        ctx.setLineDash([]);
        drawEarthSymbol(ctx, gx, h - 54, '#16a34a');
        ctx.fillStyle = pal.green;
        ctx.font = "800 11px 'Pretendard', sans-serif";
        ctx.fillText('PE 접지선 (수 Ω) → 대지 안전 방류', gx - 26, h - 14);
      } else {
        // Normal particles
        ctx.fillStyle = pal.blue;
        for (let i = 0; i < 6; i++) {
          const t = (animTime * 0.5 + i / 6) % 1;
          ctx.beginPath(); ctx.arc(xL + 36 + t * (xR - xL - 82), yTop, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = pal.green;
        for (let i = 0; i < 6; i++) {
          const t = (animTime * 0.5 + i / 6) % 1;
          ctx.beginPath(); ctx.arc(xR - 46 - t * (xR - xL - 82), yBot, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    function drawSpCanvas() {
      const p = prepCanvas('b-sp-canvas');
      if (!p) return;
      const { ctx, w, h } = p;
      const pal = getPal();
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      const isSer = circuitMode === 'series';
      const xs = [w * 0.34, w * 0.58, w * 0.82];
      const cy = h * 0.52;

      // Left 24V source
      rrect(ctx, 18, cy - 34, 54, 68, 10);
      ctx.fillStyle = pal.card; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = pal.blue; ctx.stroke();
      ctx.fillStyle = pal.text; ctx.font = "800 11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText('24V', 45, cy - 2);
      ctx.fillStyle = pal.muted; ctx.font = "600 9.5px 'Pretendard', sans-serif";
      ctx.fillText('SMPS', 45, cy + 14);

      if (isSer) {
        const allOn = !lamp1Broken;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = allOn ? pal.blue : pal.border;
        ctx.beginPath();
        ctx.moveTo(72, cy - 18); ctx.lineTo(w - 28, cy - 18);
        ctx.lineTo(w - 28, cy + 44); ctx.lineTo(72, cy + 44);
        ctx.stroke();

        xs.forEach(function (x, i) {
          const broken = i === 0 && lamp1Broken;
          ctx.beginPath(); ctx.arc(x, cy - 18, 22, 0, Math.PI * 2);
          ctx.fillStyle = allOn ? '#fef08a' : pal.card; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = broken ? pal.red : (allOn ? pal.amber : pal.border); ctx.stroke();
          ctx.fillStyle = pal.text; ctx.font = "800 10.5px 'JetBrains Mono', monospace";
          ctx.fillText(broken ? '✗단선' : '8V', x, cy - 14);
          ctx.fillStyle = pal.muted; ctx.font = "600 10px 'Pretendard', sans-serif";
          ctx.fillText('램프 ' + (i + 1), x, cy + 18);
        });
      } else {
        const top = 54, bot = h - 50;
        ctx.lineWidth = 3.5; ctx.strokeStyle = pal.blue;
        ctx.beginPath();
        ctx.moveTo(72, top); ctx.lineTo(w - 30, top);
        ctx.moveTo(72, bot); ctx.lineTo(w - 30, bot);
        ctx.stroke();

        xs.forEach(function (x, i) {
          const broken = i === 0 && lamp1Broken;
          ctx.strokeStyle = broken ? pal.border : pal.green; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bot); ctx.stroke();

          ctx.beginPath(); ctx.arc(x, cy, 22, 0, Math.PI * 2);
          ctx.fillStyle = broken ? pal.card : '#fef08a'; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = broken ? pal.red : pal.amber; ctx.stroke();
          ctx.fillStyle = pal.text; ctx.font = "800 10.5px 'JetBrains Mono', monospace";
          ctx.fillText(broken ? '✗단선' : '24V', x, cy + 4);
          ctx.fillStyle = pal.muted; ctx.font = "600 10px 'Pretendard', sans-serif";
          ctx.fillText('램프 ' + (i + 1), x, bot + 18);
        });
      }
    }

    function drawAcDcCanvas() {
      const p = prepCanvas('b-acdc-canvas');
      if (!p) return;
      const { ctx, w, h } = p;
      const pal = getPal();
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      const topMid = h * 0.28, botMid = h * 0.72;
      ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, topMid + 14); ctx.lineTo(w - 20, topMid + 14);
      ctx.moveTo(20, botMid); ctx.lineTo(w - 20, botMid);
      ctx.stroke();

      // DC flat line
      ctx.strokeStyle = pal.green; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(24, topMid - 14); ctx.lineTo(w - 24, topMid - 14); ctx.stroke();
      ctx.fillStyle = pal.green; ctx.font = "800 11px 'JetBrains Mono', monospace"; ctx.textAlign = 'left';
      ctx.fillText('DC 24V (방향·크기 일정 — PLC · 센서 · 릴레이)', 24, topMid - 24);

      // AC RMS reference line (0.707)
      ctx.setLineDash([4, 4]); ctx.strokeStyle = pal.amber; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(24, botMid - 24); ctx.lineTo(w - 24, botMid - 24); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = pal.amber; ctx.font = "700 10px 'JetBrains Mono', monospace"; ctx.textAlign = 'right';
      ctx.fillText('실효값 RMS (0.707×Vm)', w - 24, botMid - 28);

      // AC sine wave
      const freqScale = (acFreq / 60) * 0.085;
      const speed = (acFreq / 60) * 5.5;
      ctx.strokeStyle = pal.blue; ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let x = 24; x <= w - 24; x += 2) {
        const y = botMid + Math.sin((x - 24) * freqScale - animTime * speed) * 34;
        if (x === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = pal.blue; ctx.font = "800 11px 'JetBrains Mono', monospace"; ctx.textAlign = 'left';
      ctx.fillText('AC ' + acFreq + 'Hz (초당 ' + acFreq + '회 반전 — 480V 동력 · VFD)', 24, botMid - 42);
    }

    function render(dt) {
      animTime += dt;
      if (subTab === 'ohm') drawOhmCanvas(dt);
      else if (subTab === 'faults') drawFaultCanvas();
      else { drawSpCanvas(); drawAcDcCanvas(); }
    }

    function onModeChange() { syncOhmUI(); syncFaultUI(); }
    syncOhmUI(); syncFaultUI(); syncSpUI();

    return { render, onModeChange };
  }

  global.createBasicsModule = createBasicsModule;
})(window);
