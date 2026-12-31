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
      red: v('--accent-red', '#e11d48'),
      amber: v('--accent-amber', '#d97706')
    };
  }

  function drawGrid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 20; gx < w; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 20; gy < h; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
  }

  function create3PhaseModule(rootEl, cartridge, getLearningMode) {
    let phaseMode = '3phase';
    let reversed = false;
    let connType = 'y';
    let animTime = 0;
    let rotorAngle = 0;

    rootEl.innerHTML =
      '<div class="lab-grid">' +
        /* LEFT PANE: 3-Phase Waveform + Power Stability + Rotating Field */
        '<article class="bento-card">' +
          '<div class="card-head">' +
            '<div><div class="card-eyebrow">PANE 01 · 3-PHASE &amp; REVERSAL</div><h2 class="card-title">3상 120° 파형 · 토크 안정성 &amp; 2선 역회전</h2></div>' +
            '<div class="seg-toggle">' +
              '<button type="button" class="seg-btn" data-p-mode="1phase">단상 (페달 1개)</button>' +
              '<button type="button" class="seg-btn is-active" data-p-mode="3phase">3상 (페달 3개)</button>' +
            '</div>' +
          '</div>' +
          '<div class="mod-canvas-box" style="height:360px;"><canvas id="p3-canvas"></canvas></div>' +
          '<div class="stage-action-bar" style="margin-top:12px;margin-bottom:8px;">' +
            '<button type="button" class="btn-trigger" id="p3-swap-btn">⇄ 상선 2가닥 교체 (S↔T 역회전 테스트)</button>' +
            '<span class="mono-badge" id="p3-order-badge">상순: R → S → T (CW 정회전)</span>' +
          '</div>' +
          '<p class="panel-tip"><strong>현장 핵심:</strong> 단상은 출력(녹색 점선)이 0으로 뚝뚝 떨어지지만, 3상은 120°마다 밀어줘 힘이 일정합니다. 모터가 반대로 돌면 <strong>3가닥 중 2가닥만 교체</strong>하세요!</p>' +
        '</article>' +

        /* RIGHT STACK: Photo Terminal <-> Internal 3-Coil Y/Delta Sync + Full 4-Part Inspector */
        '<div class="right-stack">' +
          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">PANE 02 · 6-PIN TERMINAL ↔ INTERNAL 3 COILS</div><h2 class="card-title">실물 6핀 동판 ↔ 내부 코일(Y·Δ) 동시 동기화</h2></div>' +
              '<div class="seg-toggle">' +
                '<button type="button" class="seg-btn is-active" data-yd="y">Y 결선 (가로 · 기동)</button>' +
                '<button type="button" class="seg-btn" data-yd="delta">Δ 결선 (세로 · 운전)</button>' +
              '</div>' +
            '</div>' +

            /* Side-by-side: Left real terminal photo + copper bars | Right internal Y/Delta 3-coil X-Ray! */
            '<div class="yd-dual-stage">' +
              '<div class="terminal-stage">' +
                '<img src="' + cartridge.motorTerminalPhoto + '" alt="3상 모터 6핀 단자함 실물" class="terminal-photo" />' +
                '<svg class="terminal-svg" viewBox="0 0 400 300" aria-label="Y/Δ 동판 결선 오버레이">' +
                  '<g id="yd-bars-y">' +
                    '<rect x="70" y="12" width="260" height="28" rx="14" fill="rgba(15,23,42,0.88)" />' +
                    '<text x="200" y="31" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="800">Y: 윗줄(W2-U2-V2) 가로 묶기</text>' +
                    '<rect x="142" y="116" width="116" height="16" rx="8" fill="#d97706" stroke="#ffffff" stroke-width="2.5" opacity="0.96" />' +
                    '<circle cx="152" cy="124" r="4" fill="#ffffff" /><circle cx="200" cy="124" r="4" fill="#ffffff" /><circle cx="248" cy="124" r="4" fill="#ffffff" />' +
                  '</g>' +
                  '<g id="yd-bars-delta" style="display:none;">' +
                    '<rect x="82" y="12" width="236" height="28" rx="14" fill="rgba(15,23,42,0.88)" />' +
                    '<text x="200" y="31" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="800">Δ: 위아래 세로 3줄 연결</text>' +
                    '<rect x="144" y="116" width="16" height="66" rx="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.5" opacity="0.96" />' +
                    '<rect x="192" y="116" width="16" height="66" rx="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.5" opacity="0.96" />' +
                    '<rect x="240" y="116" width="16" height="66" rx="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.5" opacity="0.96" />' +
                  '</g>' +
                '</svg>' +
              '</div>' +

              '<div class="mod-canvas-box" style="height:230px;"><canvas id="yd-coil-canvas"></canvas></div>' +
            '</div>' +

            '<div class="kpi-3grid" style="margin-top:10px;">' +
              '<div class="kpi-tile"><span class="kpi-lbl">코일 1개 상전압</span><strong id="yd-volt">480V ÷ √3 (277V)</strong></div>' +
              '<div class="kpi-tile"><span class="kpi-lbl">기동 전류 비교</span><strong id="yd-amp">1배 (1/3 억제)</strong></div>' +
              '<div class="kpi-tile"><span class="kpi-lbl">출력 토크 비교</span><strong id="yd-trq">1배 (부드러운 출발)</strong></div>' +
            '</div>' +
          '</article>' +

          /* Lv.1-Grade 4-Part Unified Inspector */
          '<article class="inspector-card">' +
            '<div>' +
              '<div class="insp-label"><span>1. 왜 이 모양이 될까? (단자함 → 내부 코일 → 특성)</span><span class="mode-tag-pill" id="yd-mode-tag">직관 모드</span></div>' +
              '<div class="wiring-flow">' +
                '<span class="wiring-node" id="yd-w1">가로 동판 (W2-U2-V2)</span>' +
                '<span class="wiring-arrow">→</span>' +
                '<span class="wiring-node is-self" id="yd-w2">Y 중성점 형성</span>' +
                '<span class="wiring-arrow">→</span>' +
                '<span class="wiring-node" id="yd-w3">전압 1/√3 · 기동전류 1/3</span>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="insp-label"><span>2. 현재 결선 모드별 해설 &amp; Y-Δ 기동 원리</span></div>' +
              '<p class="live-summary-text" id="yd-desc"></p>' +
              '<div class="cascade-box" id="yd-cascade"></div>' +
            '</div>' +
            '<div class="pitfall-box"><strong>현장 오결선 함정(Pitfall):</strong> <span id="yd-pitfall"></span></div>' +
            '<div>' +
              '<div class="insp-label"><span>3. 면접 15초 핵심 답변 (Q1: 3상 결선)</span></div>' +
              '<p class="interview-quote" id="yd-interview">"Y 결선은 코일 끝을 가로로 묶어 중성점을 만들며 기동전류와 토크가 Δ의 1/3로 억제되고, Δ 결선은 세로로 순환 연결해 코일에 100% 전압이 걸려 3배 강한 힘으로 운전합니다. 대형 모터는 Y로 출발 후 Δ로 전환해 기동전류를 줄입니다."</p>' +
            '</div>' +
          '</article>' +
        '</div>' +
      '</div>';

    function syncYD() {
      const c = cartridge.connections[connType];
      const mode = getLearningMode();
      rootEl.querySelectorAll('[data-yd]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.yd === connType);
      });
      document.getElementById('yd-bars-y').style.display = connType === 'y' ? '' : 'none';
      document.getElementById('yd-bars-delta').style.display = connType === 'delta' ? '' : 'none';
      document.getElementById('yd-volt').textContent = connType === 'y' ? '480V ÷ √3 (277V)' : '480V (100% 인가)';
      document.getElementById('yd-amp').textContent = c.currentRatio;
      document.getElementById('yd-trq').textContent = c.torqueRatio;
      document.getElementById('yd-mode-tag').textContent = mode === 'intuitive' ? '직관 모드' : (mode === 'field' ? '현장 480V' : '면접 15초');

      document.getElementById('yd-w1').textContent = connType === 'y' ? '가로 동판 (W2-U2-V2)' : '세로 동판 3줄 (W2-U1 등)';
      document.getElementById('yd-w2').textContent = connType === 'y' ? 'Y (별모양 중성점)' : 'Δ (삼각형 순환)';
      document.getElementById('yd-w3').textContent = connType === 'y' ? '상전압 1/√3 · 기동전류 1/3' : '선전류 √3배 · 토크 3배';

      document.getElementById('yd-desc').textContent = c.modes[mode] || c.modes.intuitive;
      document.getElementById('yd-cascade').textContent = connType === 'y'
        ? 'Y-Δ 기동 1단계(Y): 코일 2개가 480V를 나눠 받아(각 277V) 돌입전류를 1/3로 부드럽게 억제 → 타이머(T) 5초 후 Δ 전환!'
        : 'Y-Δ 기동 2단계(Δ): 코일마다 480V 100% 풀파워 인가 → Y 대비 3배 토크로 무거운 컨베이어 정상 운전!';
      document.getElementById('yd-pitfall').textContent = c.pitfall;
    }

    function syncPhaseControls() {
      rootEl.querySelectorAll('[data-p-mode]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.pMode === phaseMode);
      });
      const swapBtn = document.getElementById('p3-swap-btn');
      const badge = document.getElementById('p3-order-badge');
      swapBtn.disabled = phaseMode !== '3phase';
      swapBtn.classList.toggle('is-recover', reversed);
      badge.textContent = phaseMode === '1phase'
        ? '단상: 페달 1개 (출력이 0으로 출렁임)'
        : (reversed ? '상순: R → T → S (CCW 역회전!)' : '상순: R → S → T (CW 정회전)');
    }

    rootEl.querySelectorAll('[data-p-mode]').forEach(function (b) {
      b.addEventListener('click', function () { phaseMode = b.dataset.pMode; syncPhaseControls(); });
    });
    document.getElementById('p3-swap-btn').addEventListener('click', function () { reversed = !reversed; syncPhaseControls(); });
    rootEl.querySelectorAll('[data-yd]').forEach(function (b) {
      b.addEventListener('click', function () { connType = b.dataset.yd; syncYD(); });
    });

    function drawCoilSchematic() {
      const c = document.getElementById('yd-coil-canvas');
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth || 300;
      const h = c.clientHeight || 230;
      if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
      }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = getPal();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      const cx = w * 0.5;
      const cy = h * 0.56;
      const r = Math.min(w, h) * 0.34;

      ctx.fillStyle = connType === 'y' ? pal.amber : pal.blue;
      ctx.font = "800 10.5px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(connType === 'y' ? 'INTERNAL X-RAY · Y (별 모양 중성점)' : 'INTERNAL X-RAY · Δ (삼각형 순환)', cx, 20);

      if (connType === 'y') {
        // 3 legs radiating from center neutral N (W2=U2=V2)
        const ends = [
          { lbl: 'U1 (R)', ang: -Math.PI / 2, color: pal.red },
          { lbl: 'V1 (S)', ang: Math.PI / 6, color: pal.amber },
          { lbl: 'W1 (T)', ang: (5 * Math.PI) / 6, color: pal.blue }
        ];
        ends.forEach(function (e) {
          const ex = cx + Math.cos(e.ang) * r;
          const ey = cy + Math.sin(e.ang) * r;
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();

          // Coil glow mid
          const mx = cx + Math.cos(e.ang) * (r * 0.52);
          const my = cy + Math.sin(e.ang) * (r * 0.52);
          ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2);
          ctx.fillStyle = pal.card; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = e.color; ctx.stroke();

          // Outer terminal dot
          ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2);
          ctx.fillStyle = e.color; ctx.fill();
          ctx.fillStyle = pal.text;
          ctx.font = "800 10px 'JetBrains Mono', monospace";
          ctx.fillText(e.lbl, cx + Math.cos(e.ang) * (r + 22), cy + Math.sin(e.ang) * (r + 18));
        });

        // Neutral center node (the horizontal copper bar!)
        ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fillStyle = pal.amber; ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.textBaseline = 'middle';
        ctx.fillText('N', cx, cy + 0.5);
        ctx.textBaseline = 'alphabetic';

        ctx.fillStyle = pal.muted; ctx.font = "600 10px 'Pretendard', sans-serif";
        ctx.fillText('윗줄 가로 동판 = 가운데 중성점(N)으로 합침 → 각 코일 277V', cx, h - 10);
      } else {
        // Delta triangle vertices
        const pts = [
          { lbl: 'U1·W2 (R)', x: cx, y: cy - r * 0.92, color: pal.red },
          { lbl: 'V1·U2 (S)', x: cx + r * 0.9, y: cy + r * 0.62, color: pal.amber },
          { lbl: 'W1·V2 (T)', x: cx - r * 0.9, y: cy + r * 0.62, color: pal.blue }
        ];
        for (let i = 0; i < 3; i++) {
          const a = pts[i], b = pts[(i + 1) % 3];
          ctx.strokeStyle = pal.blue; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2);
          ctx.fillStyle = pal.card; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = pal.blue; ctx.stroke();
        }
        pts.forEach(function (pt, idx) {
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
          ctx.fillStyle = pt.color; ctx.fill();
          ctx.fillStyle = pal.text; ctx.font = "800 9.5px 'JetBrains Mono', monospace";
          const oy = idx === 0 ? -14 : 18;
          ctx.fillText(pt.lbl, pt.x, pt.y + oy);
        });
        ctx.fillStyle = pal.muted; ctx.font = "600 10px 'Pretendard', sans-serif";
        ctx.fillText('세로 동판 3줄 = 코일 3개 꼬리물기 삼각형 → 각 코일 480V 풀파워!', cx, h - 10);
      }
    }

    function render(dt) {
      animTime += dt;
      drawCoilSchematic();

      const canvas = document.getElementById('p3-canvas');
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 460;
      const h = canvas.clientHeight || 360;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = getPal();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, w, h);

      // Top section: Waveforms + Torque Stability Band
      const waveH = h * 0.48;
      const cy = waveH * 0.56;
      ctx.strokeStyle = pal.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16, cy); ctx.lineTo(w - 16, cy); ctx.stroke();

      const phases = phaseMode === '1phase'
        ? [{ label: '단상 AC', color: pal.blue, shift: 0 }]
        : [
            { label: 'R (0°)', color: pal.red, shift: 0 },
            { label: 'S (120°)', color: pal.amber, shift: reversed ? (4 * Math.PI) / 3 : (2 * Math.PI) / 3 },
            { label: 'T (240°)', color: pal.blue, shift: reversed ? (2 * Math.PI) / 3 : (4 * Math.PI) / 3 }
          ];

      phases.forEach(function (ph) {
        ctx.strokeStyle = ph.color; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let x = 18; x <= w - 18; x += 2) {
          const ang = (x - 18) * 0.032 - animTime * 4 + ph.shift;
          const y = cy - Math.sin(ang) * 44;
          if (x === 18) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Instantaneous Total Power / Torque Curve (dashed emerald!)
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = pal.green;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 18; x <= w - 18; x += 2) {
        const ang = (x - 18) * 0.032 - animTime * 4;
        const pwr = phaseMode === '1phase' ? Math.pow(Math.sin(ang), 2) : 0.85;
        const y = cy - pwr * 48;
        if (x === 18) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "700 10px 'JetBrains Mono', monospace"; ctx.textAlign = 'left';
      phases.forEach(function (ph, idx) {
        ctx.fillStyle = ph.color;
        ctx.fillText('● ' + ph.label, 18 + idx * 72, 20);
      });
      ctx.fillStyle = pal.green; ctx.textAlign = 'right';
      ctx.fillText('--- 합산 출력 힘(토크)', w - 18, 20);

      // Bottom section: Rotating Magnetic Field Motor X-Ray
      const mcX = w * 0.5;
      const mcY = waveH + (h - waveH) * 0.48;
      const r = Math.min(w, h - waveH) * 0.36;

      if (phaseMode === '3phase') rotorAngle += dt * (reversed ? -3.4 : 3.4);
      else rotorAngle = Math.sin(animTime * 4) * 0.55;

      // Outer motor stator housing
      ctx.beginPath(); ctx.arc(mcX, mcY, r + 16, 0, Math.PI * 2);
      ctx.fillStyle = pal.card; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = pal.border; ctx.stroke();

      // Rotating magnetic wave aura
      if (phaseMode === '3phase') {
        ctx.save();
        ctx.translate(mcX, mcY);
        ctx.rotate(rotorAngle);
        ctx.strokeStyle = reversed ? 'rgba(225, 29, 72, 0.45)' : 'rgba(37, 99, 235, 0.45)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 3 Stator poles R, S, T
      const poles = [
        { lbl: 'R', ang: -Math.PI / 2, color: pal.red },
        { lbl: reversed ? 'T' : 'S', ang: -Math.PI / 2 + (2 * Math.PI) / 3, color: reversed ? pal.blue : pal.amber },
        { lbl: reversed ? 'S' : 'T', ang: -Math.PI / 2 + (4 * Math.PI) / 3, color: reversed ? pal.amber : pal.blue }
      ];
      poles.forEach(function (ci) {
        const px = mcX + Math.cos(ci.ang) * (r + 16);
        const py = mcY + Math.sin(ci.ang) * (r + 16);
        ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fillStyle = ci.color; ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ci.lbl, px, py + 0.5);
      });

      // Rotor blades + Vector arrow
      ctx.save();
      ctx.translate(mcX, mcY);
      ctx.rotate(rotorAngle);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fillStyle = pal.bg; ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = phaseMode === '3phase' ? (reversed ? pal.red : pal.blue) : pal.muted;
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.55, 0);
        ctx.lineWidth = 3;
        ctx.strokeStyle = phaseMode === '3phase' ? (reversed ? pal.red : pal.blue) : pal.muted;
        ctx.stroke();
        ctx.rotate((Math.PI * 2) / 3);
      }
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = pal.text; ctx.fill();
      ctx.restore();

      ctx.fillStyle = pal.text;
      ctx.font = "800 11.5px 'Pretendard', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(
        phaseMode === '1phase' ? '단상: 힘의 맥동 발생 (보조 기동 콘덴서 필요)' : (reversed ? '↺ CCW 역회전 (S·T 2선 교체로 자계 반전!)' : '↻ CW 정회전 (R→S→T 120° 회전자계)'),
        mcX,
        h - 10
      );
    }

    syncPhaseControls();
    syncYD();

    return { render, onModeChange: syncYD };
  }

  global.create3PhaseModule = create3PhaseModule;
})(window);
