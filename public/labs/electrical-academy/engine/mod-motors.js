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
      amber: v('--accent-amber', '#d97706')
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
    for (let gx = 20; gx < w; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 20; gy < h; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
  }

  function drawCallout(ctx, px, py, lx, ly, text, color, align) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.font = "700 10.5px 'Pretendard', sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx + (align === 'right' ? -4 : 4), ly);
    ctx.restore();
  }

  function drawGear(ctx, cx, cy, r, teeth, angle, color, fill) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r : r - 5;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function createMotorsModule(rootEl, cartridge, getLearningMode) {
    let activeMotor = 'dc';
    let servoError = 0;
    let convVoltage = 480;
    let motorKw = 5.5;
    let loadPct = 85;
    let ocTripped = false;
    let ocStepsDone = {};
    let animTime = 0;
    let motorAngle = 0;
    let beltOffset = 0;

    const MOTOR_INTERVIEW = {
      dc: '"DC 모터는 정류자와 카본 브러시가 직접 닿아 회전하므로 제어가 단순하지만, 마모·스파크 때문에 주기적 교체가 필요해 연속 자동화 라인에서는 BLDC로 대체되는 추세입니다."',
      bldc: '"BLDC 모터는 브러시와 정류자를 제거하고 홀센서와 전자 드라이버로 코일을 스위칭하는 방식이라, 스파크와 마모가 없어 고효율·저소음·장수명 운전이 가능합니다."',
      induction: '"3상 유도모터는 3상 회전자계로 농형 회전자를 유도 구동하는 공장 표준 모터로 내구성이 뛰어나며, 인버터(VFD)로 주파수(Hz)를 조절해 컨베이어 속도를 제어합니다."',
      servo: '"서보모터는 모터 뒤에 부착된 엔코더가 현재 위치와 속도를 서보 드라이브에 실시간 피드백해 목표값과의 오차를 0으로 보정하는 폐루프 제어로, 로봇·정밀 이송에 사용됩니다."'
    };

    rootEl.innerHTML =
      /* ===== TOP SECTION: 4 MOTORS PRECISION X-RAY + 4-PART INSPECTOR ===== */
      '<div class="lab-grid" style="margin-bottom:16px;">' +
        '<article class="bento-card">' +
          '<div class="card-head">' +
            '<div><div class="card-eyebrow">PANE 01 · MOTOR 4-WAY X-RAY (Q3 · Q5)</div><h2 class="card-title">모터 4총사 내부 구조 정밀 X-Ray</h2></div>' +
            '<div class="seg-toggle" id="m4-tabs"></div>' +
          '</div>' +
          '<div class="mod-canvas-box" style="height:290px;"><canvas id="m4-canvas"></canvas></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;flex-wrap:wrap;">' +
            '<span class="mono-badge" id="m4-power-badge"></span>' +
            '<button type="button" class="btn-trigger" id="m4-servo-push" hidden>💥 외부 충격으로 축 밀어보기 (엔코더 보정!)</button>' +
          '</div>' +

          /* 4-Motor Quick Matrix Table */
          '<table class="motor-cmp-table">' +
            '<thead><tr><th>모터</th><th>브러시</th><th>제어 방식</th><th>현장 주력 용도</th></tr></thead>' +
            '<tbody>' +
              '<tr data-row="dc"><td><strong>DC</strong></td><td>있음(마모)</td><td>전압 크기</td><td>소형 배터리·단순 구동</td></tr>' +
              '<tr data-row="bldc"><td><strong>BLDC</strong></td><td>없음(전자)</td><td>전용 드라이버</td><td>AMR 휠 · 팬 · 정밀 이송</td></tr>' +
              '<tr data-row="induction"><td><strong>3상 유도</strong></td><td>없음(농형)</td><td>MC / VFD(Hz)</td><td>공장 컨베이어·펌프 90%</td></tr>' +
              '<tr data-row="servo"><td><strong>서보</strong></td><td>없음(엔코더)</td><td>폐루프 피드백</td><td>협동로봇 · CNC · 2축 위치</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</article>' +

        /* Lv.1-Grade 4-Part Inspector for Motors */
        '<article class="inspector-card">' +
          '<div>' +
            '<div class="insp-label"><span id="m4-us">Brushed DC Motor</span><span class="mode-tag-pill" id="m4-mode-tag">직관 모드</span></div>' +
            '<h3 id="m4-name" style="margin:2px 0 6px;font-size:18px;font-weight:800;"></h3>' +
            '<div class="wiring-flow">' +
              '<span class="wiring-node" id="m4-w1">전원/드라이브</span>' +
              '<span class="wiring-arrow">→</span>' +
              '<span class="wiring-node is-self" id="m4-w2">핵심 구동 메커니즘</span>' +
              '<span class="wiring-arrow">→</span>' +
              '<span class="wiring-node" id="m4-w3">출력 특성</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="insp-label"><span>2. 동작 원리 &amp; 장단점 비교</span></div>' +
            '<p class="live-summary-text" id="m4-desc"></p>' +
            '<div class="cmp-cols" style="margin-top:8px;">' +
              '<div class="cmp-col"><h4 style="color:var(--accent-green);">✓ 장점</h4><ul id="m4-pros"></ul></div>' +
              '<div class="cmp-col"><h4 style="color:var(--accent-red);">✗ 단점 · 보전 포인트</h4><ul id="m4-cons"></ul></div>' +
            '</div>' +
          '</div>' +
          '<div class="pitfall-box"><strong>실무·면접 함정(Pitfall):</strong> <span id="m4-pitfall"></span></div>' +
          '<div>' +
            '<div class="insp-label"><span>3. 면접 15초 핵심 답변</span></div>' +
            '<p class="interview-quote" id="m4-interview"></p>' +
          '</div>' +
        '</article>' +
      '</div>' +

      /* ===== BOTTOM SECTION: FULL CONVEYOR DRIVE CHAIN + VFD OC 5-STEP ===== */
      '<article class="bento-card">' +
        '<div class="card-head">' +
          '<div><div class="card-eyebrow">PANE 02 · CONVEYOR DRIVE CHAIN &amp; VFD OC (Q2 · Q4)</div><h2 class="card-title">VFD → 3상 모터 → 감속기 → 컨베이어 풀 체인 &amp; 전류 암산기</h2></div>' +
          '<div class="seg-toggle">' +
            '<button type="button" class="seg-btn is-active" data-cv="480">미국 480V (1kW≈1.5A)</button>' +
            '<button type="button" class="seg-btn" data-cv="380">한국 380V (1kW≈2.0A)</button>' +
          '</div>' +
        '</div>' +
        '<div class="mod-2col">' +
          '<div>' +
            '<div class="mod-canvas-box" style="height:260px;"><canvas id="conv-canvas"></canvas></div>' +
            '<div class="slider-card" style="margin-top:10px;">' +
              '<div class="slider-top"><label for="conv-kw">컨베이어 모터 용량 (kW)</label><span class="mono-pill" id="conv-kw-val">5.5 kW</span></div>' +
              '<input type="range" id="conv-kw" min="1" max="15" step="0.5" value="5.5" />' +
            '</div>' +
            '<div class="slider-card">' +
              '<div class="slider-top"><label for="conv-load">벨트 부하율 (150% 이상 시 이물질 끼임 → VFD OC 트립!)</label><span class="mono-pill" id="conv-load-val">85 %</span></div>' +
              '<input type="range" id="conv-load" min="40" max="180" step="5" value="85" />' +
            '</div>' +
            '<div class="kpi-3grid">' +
              '<div class="kpi-tile"><span class="kpi-lbl">현장 암산 정격</span><strong id="conv-rule">8.3 A</strong></div>' +
              '<div class="kpi-tile"><span class="kpi-lbl">현재 실측 전류</span><strong id="conv-live">7.0 A</strong></div>' +
              '<div class="kpi-tile"><span class="kpi-lbl">VFD 운전 상태</span><strong id="conv-state">RUN 정상</strong></div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            '<div>' +
              '<div class="insp-label"><span>VFD OC(과전류) 알람 발생 시 현장 조치 5단계 (순서대로 체크!)</span><span class="mono-badge" id="oc-progress">0 / 5</span></div>' +
              '<div class="oc-steps-list" id="oc-steps-list"></div>' +
              '<button type="button" class="btn-primary-full" id="oc-reset-btn" style="margin-top:9px;" disabled>5단계 점검 완료 후 VFD OC 알람 리셋</button>' +
            '</div>' +
            '<div>' +
              '<div class="insp-label"><span>면접 15초 답변 (Q2 인버터 OC &amp; Q4 컨베이어 전류)</span></div>' +
              '<p class="interview-quote">"컨베이어는 3상 480V 인버터가 유도모터를 돌리고 감속기로 토크를 키워 이송하며, 정상 전류는 미국 480V 기준 1kW당 약 1.5A로 암산합니다. OC 알람 시 LOTO·방전 후 알람코드 → 기구 끼임 → 모터 절연/저항 → 가감속 시간 순으로 조치합니다."</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';

    const tabsEl = document.getElementById('m4-tabs');
    cartridge.motorOrder.forEach(function (id) {
      const m = cartridge.motors[id];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn' + (id === activeMotor ? ' is-active' : '');
      b.dataset.motor = id;
      b.textContent = m.short;
      b.addEventListener('click', function () { activeMotor = id; syncMotorUI(); });
      tabsEl.appendChild(b);
    });

    const MOTOR_FLOW = {
      dc: ['DC 전원(±)', '정류자·카본 브러시 접촉', '단순 회전 (브러시 마모)'],
      bldc: ['DC + 전자 드라이버', '홀센서 전자 스위칭', '무스파크 · 장수명 고속'],
      induction: ['3상 480V (MC/VFD)', '회전자계 → 농형 유도', '강철 내구성 · 슬립 운전'],
      servo: ['PLC 지령 + 서보앰프', '후면 엔코더 폐루프', '0.01mm 초정밀 위치결정']
    };

    function syncMotorUI() {
      const m = cartridge.motors[activeMotor];
      const mode = getLearningMode();
      tabsEl.querySelectorAll('[data-motor]').forEach(function (b) { b.classList.toggle('is-active', b.dataset.motor === activeMotor); });
      rootEl.querySelectorAll('.motor-cmp-table tbody tr').forEach(function (tr) {
        tr.classList.toggle('is-active-row', tr.dataset.row === activeMotor);
      });

      document.getElementById('m4-name').textContent = m.name;
      document.getElementById('m4-us').textContent = m.usName + ' · ' + m.control;
      document.getElementById('m4-mode-tag').textContent = mode === 'intuitive' ? '직관 모드' : (mode === 'field' ? '현장 480V' : '면접 15초');
      document.getElementById('m4-power-badge').textContent = m.power;
      document.getElementById('m4-servo-push').hidden = activeMotor !== 'servo';

      const fl = MOTOR_FLOW[activeMotor];
      document.getElementById('m4-w1').textContent = fl[0];
      document.getElementById('m4-w2').textContent = fl[1];
      document.getElementById('m4-w3').textContent = fl[2];

      document.getElementById('m4-desc').textContent = m.modes[mode] || m.modes.intuitive;
      document.getElementById('m4-pros').innerHTML = m.pros.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      document.getElementById('m4-cons').innerHTML = m.cons.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      document.getElementById('m4-pitfall').textContent = m.pitfall;
      document.getElementById('m4-interview').textContent = MOTOR_INTERVIEW[activeMotor];
    }

    function syncConveyorUI() {
      rootEl.querySelectorAll('[data-cv]').forEach(function (b) { b.classList.toggle('is-active', Number(b.dataset.cv) === convVoltage); });
      document.getElementById('conv-kw-val').textContent = motorKw.toFixed(1) + ' kW';
      document.getElementById('conv-load-val').textContent = loadPct + ' %';
      if (loadPct >= 150 && !ocTripped) { ocTripped = true; ocStepsDone = {}; }

      const factor = convVoltage === 480 ? 1.5 : 2.0;
      const ratedRule = motorKw * factor;
      const liveAmp = ocTripped ? 0 : ratedRule * (loadPct / 100);
      document.getElementById('conv-rule').textContent = ratedRule.toFixed(1) + ' A';
      document.getElementById('conv-live').textContent = ocTripped ? 'OC TRIP!' : liveAmp.toFixed(1) + ' A';
      const stEl = document.getElementById('conv-state');
      stEl.textContent = ocTripped ? 'ALARM OC' : (loadPct >= 120 ? '과부하 주의' : 'RUN 정상');
      stEl.style.color = ocTripped ? 'var(--accent-red)' : (loadPct >= 120 ? 'var(--accent-amber)' : 'var(--accent-green)');
      renderOcSteps();
    }

    function renderOcSteps() {
      const listEl = document.getElementById('oc-steps-list');
      listEl.innerHTML = '';
      const doneCount = Object.keys(ocStepsDone).length;
      document.getElementById('oc-progress').textContent = doneCount + ' / 5';
      cartridge.vfdOcSteps.forEach(function (st) {
        const done = !!ocStepsDone[st.step];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'oc-step-btn' + (done ? ' is-done' : '');
        btn.innerHTML = '<span class="spot-num">' + (done ? '✓' : st.step) + '</span><span class="spot-text"><strong>' + st.title + '</strong> — ' + st.detail + '</span>';
        btn.addEventListener('click', function () { if (done) delete ocStepsDone[st.step]; else ocStepsDone[st.step] = true; renderOcSteps(); });
        listEl.appendChild(btn);
      });
      const resetBtn = document.getElementById('oc-reset-btn');
      resetBtn.disabled = !(ocTripped && doneCount === 5);
      resetBtn.textContent = !ocTripped
        ? '정상 운전 중 (부하 슬라이더를 150% 이상 올려 끼임 OC를 테스트하세요)'
        : (doneCount === 5 ? '✓ 5단계 완료! VFD OC 알람 리셋 & 정상 재기동' : '위 5단계를 모두 체크하면 OC 리셋이 활성화됩니다 (' + doneCount + '/5)');
    }

    document.getElementById('m4-servo-push').addEventListener('click', function () { servoError = 0.92; });
    rootEl.querySelectorAll('[data-cv]').forEach(function (b) { b.addEventListener('click', function () { convVoltage = Number(b.dataset.cv); syncConveyorUI(); }); });
    document.getElementById('conv-kw').addEventListener('input', function (e) { motorKw = Number(e.target.value); syncConveyorUI(); });
    document.getElementById('conv-load').addEventListener('input', function (e) { loadPct = Number(e.target.value); syncConveyorUI(); });
    document.getElementById('oc-reset-btn').addEventListener('click', function () {
      ocTripped = false; ocStepsDone = {}; loadPct = 85;
      document.getElementById('conv-load').value = '85';
      syncConveyorUI();
    });

    function drawMotorCanvas(dt) {
      const c = document.getElementById('m4-canvas');
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth || 460;
      const h = c.clientHeight || 290;
      if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
        c.width = Math.floor(w * dpr); c.height = Math.floor(h * dpr);
      }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = getPal();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      motorAngle += dt * 3.6;
      if (Math.abs(servoError) > 0.005) servoError *= Math.pow(0.06, dt);
      else servoError = 0;

      const cx = activeMotor === 'servo' ? w * 0.34 : w * 0.5;
      const cy = h * 0.5;
      const r = 68;

      // Motor outer frame
      ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
      ctx.fillStyle = pal.card; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = pal.border; ctx.stroke();

      if (activeMotor === 'dc') {
        // Curved N / S permanent stator magnets
        ctx.beginPath(); ctx.arc(cx, cy, r + 4, Math.PI * 0.72, Math.PI * 1.28);
        ctx.lineWidth = 14; ctx.strokeStyle = pal.red; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r + 4, -Math.PI * 0.28, Math.PI * 0.28);
        ctx.strokeStyle = pal.blue; ctx.stroke();

        // Spinning armature + copper windings
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(motorAngle);
        ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fillStyle = pal.bg; ctx.fill();
        ctx.lineWidth = 6; ctx.strokeStyle = pal.amber; ctx.stroke();
        // Commutator split ring
        ctx.beginPath(); ctx.arc(0, 0, 15, 0.15, Math.PI - 0.15);
        ctx.lineWidth = 5; ctx.strokeStyle = '#d97706'; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 15, Math.PI + 0.15, Math.PI * 2 - 0.15);
        ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.restore();

        // Carbon brushes pressing on commutator + sparks
        rrect(ctx, cx - 32, cy - 6, 15, 12, 3); ctx.fillStyle = '#334155'; ctx.fill();
        rrect(ctx, cx + 17, cy - 6, 15, 12, 3); ctx.fillStyle = '#334155'; ctx.fill();
        if (Math.sin(animTime * 22) > 0.15) {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(cx - 16, cy - 5, 4.5, 0, Math.PI * 2);
          ctx.arc(cx + 16, cy + 5, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCallout(ctx, cx - 24, cy - 6, cx - 96, cy - 62, '카본 브러시 (마모)', pal.red, 'right');
        drawCallout(ctx, cx + 16, cy + 5, cx + 96, cy + 56, '정류자 스파크 발생!', pal.amber, 'left');
        drawCallout(ctx, cx - r - 4, cy + 16, cx - 102, cy + 62, '고정자 영구자석(N/S)', pal.blue, 'right');
      } else if (activeMotor === 'bldc') {
        const activeCoil = Math.floor(animTime * 6) % 6;
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3;
          const px = cx + Math.cos(ang) * (r - 2);
          const py = cy + Math.sin(ang) * (r - 2);
          const lit = i === activeCoil || i === (activeCoil + 3) % 6;
          ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2);
          ctx.fillStyle = lit ? pal.blue : pal.surfaceSub; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = lit ? pal.blue : pal.border; ctx.stroke();
        }
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(motorAngle * 1.15);
        rrect(ctx, -30, -14, 30, 28, 6); ctx.fillStyle = pal.red; ctx.fill();
        rrect(ctx, 0, -14, 30, 28, 6); ctx.fillStyle = pal.blue; ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('N', -15, 0); ctx.fillText('S', 15, 0);
        ctx.restore();

        drawCallout(ctx, cx + 22, cy - 10, cx + 102, cy - 58, '영구자석 로터 (무접촉)', pal.green, 'left');
        drawCallout(ctx, cx - r, cy - 2, cx - 104, cy - 56, '전자 드라이버 코일 스위칭', pal.blue, 'right');
        drawCallout(ctx, cx, cy + 54, cx + 88, cy + 78, '브러시 없음 → 무스파크·장수명', pal.green, 'left');
      } else if (activeMotor === 'induction') {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(motorAngle * 1.14);
        ctx.strokeStyle = pal.blue; ctx.lineWidth = 4.5; ctx.setLineDash([14, 8]);
        ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();

        ctx.save(); ctx.translate(cx, cy); ctx.rotate(motorAngle);
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fillStyle = pal.bg; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = pal.text; ctx.stroke();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 31, Math.sin(a) * 31, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = pal.amber; ctx.fill();
        }
        ctx.restore();

        drawCallout(ctx, cx - r + 2, cy - 20, cx - 98, cy - 66, '3상 회전자계 (1800RPM)', pal.blue, 'right');
        drawCallout(ctx, cx + 32, cy + 12, cx + 98, cy + 52, '농형 알루미늄 바 (1750RPM)', pal.amber, 'left');
        drawCallout(ctx, cx, cy - 42, cx + 88, cy - 72, '슬립(차이)으로 토크 발생!', pal.green, 'left');
      } else {
        // Servo + Encoder wheel + Servo Drive
        const curAng = -Math.PI / 2 + servoError;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(curAng);
        // Encoder slotted disc
        ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fillStyle = pal.bg; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = Math.abs(servoError) > 0.05 ? pal.red : pal.green; ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
          ctx.lineWidth = 2; ctx.strokeStyle = pal.muted; ctx.stroke();
        }
        // Shaft pointer
        ctx.strokeStyle = Math.abs(servoError) > 0.05 ? pal.red : pal.blue; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(42, 0); ctx.stroke();
        ctx.restore();

        // Servo Drive rounded card on right
        const dx = w * 0.74;
        rrect(ctx, dx - 68, cy - 52, 136, 104, 14);
        ctx.fillStyle = '#0f172a'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = Math.abs(servoError) > 0.05 ? pal.red : pal.blue; ctx.stroke();
        ctx.fillStyle = '#93c5fd'; ctx.font = "800 10.5px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
        ctx.fillText('SERVO DRIVE (폐루프)', dx, cy - 28);
        ctx.fillStyle = Math.abs(servoError) > 0.05 ? '#fb7185' : '#34d399';
        ctx.font = "800 15px 'JetBrains Mono', monospace";
        ctx.fillText('오차 ' + (servoError * 57.3).toFixed(1) + '°', dx, cy + 2);
        ctx.fillStyle = '#cbd5e1'; ctx.font = "600 10.5px 'Pretendard', sans-serif";
        ctx.fillText(Math.abs(servoError) > 0.05 ? '즉시 역토크 복귀 중!' : '목표 90.0° 완벽 고정', dx, cy + 30);

        // Command & Encoder feedback arrows
        ctx.strokeStyle = pal.blue; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(dx - 68, cy - 24); ctx.lineTo(cx + r + 18, cy - 24); ctx.stroke();
        ctx.fillStyle = pal.blue; ctx.font = "700 10px 'Pretendard', sans-serif";
        ctx.fillText('지령 →', (dx - 68 + cx + r + 18) / 2, cy - 32);

        ctx.strokeStyle = pal.green; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(cx + r + 18, cy + 24); ctx.lineTo(dx - 68, cy + 24); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = pal.green;
        ctx.fillText('← 엔코더 피드백', (dx - 68 + cx + r + 18) / 2, cy + 38);

        drawCallout(ctx, cx - 34, cy - 34, cx - 10, cy - 96, '후면 엔코더 디스크', pal.green, 'center');
      }
    }

    function drawConveyorCanvas(dt) {
      const c = document.getElementById('conv-canvas');
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth || 460;
      const h = c.clientHeight || 260;
      if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
        c.width = Math.floor(w * dpr); c.height = Math.floor(h * dpr);
      }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = getPal();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      if (!ocTripped) beltOffset = (beltOffset + dt * 58) % 52;

      const factor = convVoltage === 480 ? 1.5 : 2.0;
      const liveAmp = ocTripped ? 0 : motorKw * factor * (loadPct / 100);
      const midY = h * 0.58;

      // 1. VFD Box (left)
      const vfdX = 16, vfdW = 76;
      rrect(ctx, vfdX, midY - 40, vfdW, 80, 10);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = ocTripped ? pal.red : pal.blue; ctx.stroke();
      ctx.fillStyle = ocTripped ? '#fb7185' : '#34d399';
      ctx.font = "800 12px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText(ocTripped ? 'OC ERR' : '60.0Hz', vfdX + vfdW / 2, midY - 12);
      ctx.fillStyle = '#f8fafc'; ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText(ocTripped ? 'TRIP!' : liveAmp.toFixed(1) + ' A', vfdX + vfdW / 2, midY + 8);
      ctx.fillStyle = '#94a3b8'; ctx.font = "600 9.5px 'Pretendard', sans-serif";
      ctx.fillText('VFD ' + convVoltage + 'V', vfdX + vfdW / 2, midY + 28);

      // Power cable VFD -> Motor
      ctx.strokeStyle = ocTripped ? pal.border : pal.blue; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(vfdX + vfdW, midY); ctx.lineTo(vfdX + vfdW + 24, midY); ctx.stroke();

      // 2. 3-Phase Induction Motor + Meshed Gearbox Gears!
      const motX = vfdX + vfdW + 46;
      drawGear(ctx, motX, midY - 10, 16, 8, ocTripped ? 0 : motorAngle * 1.8, ocTripped ? pal.muted : pal.blue, pal.card);
      drawGear(ctx, motX + 28, midY + 12, 24, 12, ocTripped ? 0 : -motorAngle * 1.2, ocTripped ? pal.muted : pal.amber, pal.card);
      ctx.fillStyle = pal.text; ctx.font = "700 10px 'Pretendard', sans-serif";
      ctx.fillText('모터+감속기', motX + 14, midY + 52);

      // 3. Conveyor Belt (Right Half)
      const bx1 = motX + 64, bx2 = w - 24;
      ctx.strokeStyle = ocTripped ? pal.red : pal.text; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx1, midY - 2); ctx.lineTo(bx2, midY - 2);
      ctx.moveTo(bx1, midY + 26); ctx.lineTo(bx2, midY + 26);
      ctx.stroke();

      [bx1, bx2].forEach(function (rx) {
        ctx.beginPath(); ctx.arc(rx, midY + 12, 14, 0, Math.PI * 2);
        ctx.fillStyle = pal.card; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = ocTripped ? pal.red : pal.blue; ctx.stroke();
      });

      const span = Math.max(80, bx2 - bx1 - 44);
      const boxCount = Math.max(2, Math.round(loadPct / 40));
      for (let i = 0; i < boxCount; i++) {
        const bx = bx1 + 8 + ((i * 56 + beltOffset) % span);
        rrect(ctx, bx, midY - 32, 32, 28, 5);
        ctx.fillStyle = ocTripped ? pal.red : (loadPct >= 120 ? pal.amber : pal.blue);
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
      }

      // Physical JAM obstacle when OC tripped!
      if (ocTripped) {
        const jx = (bx1 + bx2) * 0.5;
        rrect(ctx, jx - 24, midY - 46, 48, 22, 6);
        ctx.fillStyle = pal.red; ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = "800 10px 'Pretendard', sans-serif";
        ctx.fillText('⚠ 끼임!', jx, midY - 32);
      }

      // Top formula banner
      ctx.fillStyle = ocTripped ? pal.red : pal.text;
      ctx.font = "800 11.5px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
      ctx.fillText(
        ocTripped
          ? '🚨 VFD OC(과전류) 트립! — 우측 5단계 점검을 완료해야 리셋됩니다'
          : 'P = √3 × ' + convVoltage + 'V × I × cosθ  |  암산: ' + motorKw.toFixed(1) + 'kW × ' + factor + ' ≈ ' + (motorKw * factor).toFixed(1) + 'A',
        w * 0.5,
        24
      );
    }

    function render(dt) {
      animTime += dt;
      drawMotorCanvas(dt);
      drawConveyorCanvas(dt);
    }

    syncMotorUI();
    syncConveyorUI();

    return { render, onModeChange: syncMotorUI };
  }

  global.createMotorsModule = createMotorsModule;
})(window);
