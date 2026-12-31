(function (global) {
  'use strict';

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    const v = (name, fb) => cs.getPropertyValue(name).trim() || fb;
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
      orange: '#f97316'
    };
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawBadge(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = "700 11px 'JetBrains Mono', ui-monospace, monospace";
    const tw = ctx.measureText(text).width;
    const pw = tw + 18;
    const ph = 22;
    roundedRect(ctx, x - pw / 2, y - ph / 2, pw, ph, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawParticles(ctx, x1, x2, y, count, speed, animTime, color, radius) {
    const span = x2 - x1;
    if (span <= 0) return;
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const t = (((animTime * speed + i / count) % 1) + 1) % 1;
      const px = x1 + t * span;
      ctx.beginPath();
      ctx.arc(px, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMiniMotor(ctx, cx, cy, r, angle, running, pal, label) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = pal.card;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = running ? pal.green : pal.border;
    ctx.stroke();

    ctx.rotate(angle);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos((i * Math.PI) / 2) * (r - 6), Math.sin((i * Math.PI) / 2) * (r - 6));
      ctx.lineWidth = 3;
      ctx.strokeStyle = running ? pal.blue : pal.muted;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.text;
    ctx.fill();
    ctx.restore();

    ctx.font = "600 10.5px 'Pretendard', system-ui, sans-serif";
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label, cx, cy + r + 5);
  }

  function createXrayRenderer(canvas, panelState) {
    const ctx = canvas.getContext('2d');
    let animTime = 0;
    let motorAngle = 0;

    function drawMCCB(w, h, pal, s) {
      const cx = w * 0.5;
      const cy = h * 0.54;
      const tripped = s.mccbTripped;
      const ys = [cy - 30, cy, cy + 30];
      const phases = ['R', 'S', 'T'];

      ys.forEach((y, i) => {
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(32, y);
        ctx.lineTo(cx - 50, y);
        ctx.strokeStyle = tripped ? pal.red : pal.blue;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + 50, y);
        ctx.lineTo(w - 28, y);
        ctx.strokeStyle = tripped ? pal.border : pal.blue;
        ctx.stroke();

        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.fillStyle = pal.muted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(phases[i], 18, y);

        if (!tripped) {
          drawParticles(ctx, 36, w - 32, y, 5, 0.55, animTime, pal.blue, 3.2);
        }
      });

      roundedRect(ctx, cx - 54, cy - 50, 108, 100, 14);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = tripped ? pal.red : pal.border;
      ctx.stroke();

      ys.forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(cx - 34, y);
        if (tripped) ctx.lineTo(cx + 8, y - 16);
        else ctx.lineTo(cx + 34, y);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = tripped ? pal.red : pal.text;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx - 34, y, 3.5, 0, Math.PI * 2);
        ctx.arc(cx + 34, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.text;
        ctx.fill();
      });

      drawBadge(
        ctx,
        cx,
        24,
        tripped ? 'TRIP! 3상 주접점 강제 개방' : '3상 480V 정상 통전 (ON)',
        tripped ? pal.red : pal.blueSoft,
        tripped ? '#ffffff' : pal.blue
      );
      ctx.font = "600 11px 'Pretendard', system-ui, sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'center';
      ctx.fillText(tripped ? '합선·대형 과전류 감지 → 전 판넬 전원 차단' : '전선 화재 방지용 메인 스위치 (TEST 버튼 없음)', cx, h - 14);
    }

    function drawELB(w, h, pal, s, d) {
      const cx = w * 0.44;
      const cy = h * 0.52;
      const leaked = s.elbTripped;
      const live = d.outletSafeLive;
      const yTop = cy - 22;
      const yBot = cy + 22;

      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(28, yTop);
      ctx.lineTo(w - 80, yTop);
      ctx.strokeStyle = live ? pal.blue : pal.border;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(28, yBot);
      ctx.lineTo(w - 80, yBot);
      ctx.strokeStyle = live ? pal.green : pal.border;
      ctx.stroke();

      if (live) {
        drawParticles(ctx, 32, w - 84, yTop, 4, 0.55, animTime, pal.blue, 3.5);
        drawParticles(ctx, 32, w - 84, yBot, 4, -0.55, animTime, pal.green, 3.5);
      }

      // ZCT ring
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 42, 0, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = leaked ? pal.red : pal.amber;
      ctx.stroke();

      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = pal.text;
      ctx.textAlign = 'center';
      ctx.fillText('ZCT 링', cx, cy + 54);

      // Load box
      roundedRect(ctx, w - 80, cy - 34, 54, 68, 10);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = live ? pal.green : pal.border;
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.font = "600 11px 'Pretendard', system-ui, sans-serif";
      ctx.fillText('콘센트', w - 53, cy + 4);

      if (leaked) {
        ctx.beginPath();
        ctx.moveTo(w - 53, cy + 34);
        ctx.lineTo(w - 53, h - 22);
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.red;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = pal.red;
        ctx.font = "700 10.5px 'Pretendard', system-ui, sans-serif";
        ctx.fillText('35mA 누설 (감전 경로)', w - 108, h - 14);
      } else {
        ctx.fillStyle = pal.muted;
        ctx.font = "600 11px 'Pretendard', system-ui, sans-serif";
        ctx.fillText('나가는 전류 10A = 돌아오는 전류 10A (차이 0mA)', w * 0.5, h - 14);
      }

      drawBadge(
        ctx,
        w * 0.5,
        24,
        leaked ? 'Δ 35mA 감지 · 0.03초 단독 차단!' : (d.powerLive ? 'ZCT 누설 감시 정상 (0mA)' : '메인 전원(MCCB) 차단됨'),
        leaked ? pal.red : (live ? pal.greenSoft : pal.surfaceSub),
        leaked ? '#ffffff' : (live ? pal.green : pal.muted)
      );
    }

    function drawEOCR(w, h, pal, s, d) {
      const eocrX = w * 0.34;
      const mcX = w * 0.74;
      const cy = h * 0.54;
      const overload = s.eocrOverload;

      // 3 CT wires & donut rings
      const xs = [eocrX - 30, eocrX, eocrX + 30];
      xs.forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, 42);
        ctx.lineTo(x, h - 28);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = d.motor1Running ? pal.blue : (overload ? pal.red : pal.border);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, cy - 18, 9, 0, Math.PI * 2);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = pal.text;
        ctx.stroke();

        if (overload) {
          const pulse = 12 + Math.sin(animTime * 8) * 2.5;
          ctx.beginPath();
          ctx.arc(x, cy - 18, pulse, 0, Math.PI * 2);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = pal.red;
          ctx.stroke();
        }
      });

      // Digital current readout box
      roundedRect(ctx, eocrX - 46, cy + 4, 92, 34, 8);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = overload ? pal.red : pal.border;
      ctx.stroke();
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillStyle = overload ? pal.red : (d.motor1Running ? pal.green : pal.muted);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(overload ? '15.2 A!' : (d.motor1Running ? '10.0 A' : '0.0 A'), eocrX, cy + 21);

      // Control wire 95-96 to MC
      const boxW = 128;
      const boxX = Math.min(mcX, w - boxW * 0.5 - 14);
      ctx.beginPath();
      ctx.moveTo(eocrX + 46, cy + 10);
      ctx.lineTo(boxX - boxW * 0.5, cy + 10);
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = overload ? pal.red : (d.mcCoilOn ? pal.green : pal.border);
      ctx.stroke();
      ctx.setLineDash([]);

      // 95-96 switch box
      roundedRect(ctx, boxX - boxW * 0.5, cy - 36, boxW, 82, 12);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = overload ? pal.red : (d.mcCoilOn ? pal.green : pal.border);
      ctx.stroke();

      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = pal.text;
      ctx.fillText('95-96 접점 → MC', boxX, cy - 18);

      // Switch blade
      const p1 = boxX - 24;
      const p2 = boxX + 24;
      const sy = cy + 6;
      ctx.lineWidth = 3;
      ctx.strokeStyle = overload ? pal.red : (d.mcCoilOn ? pal.green : pal.muted);
      ctx.beginPath();
      ctx.moveTo(p1 - 12, sy);
      ctx.lineTo(p1, sy);
      ctx.moveTo(p2, sy);
      ctx.lineTo(p2 + 12, sy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p1, sy);
      if (overload) ctx.lineTo(p2 - 4, sy - 18);
      else ctx.lineTo(p2, sy);
      ctx.stroke();

      ctx.font = "700 10.5px 'Pretendard', system-ui, sans-serif";
      ctx.fillStyle = overload ? pal.red : (d.mcCoilOn ? pal.green : pal.muted);
      ctx.fillText(overload ? '개방됨 (MC 코일 차단)' : '닫힘 (MC 유지)', boxX, cy + 28);

      drawBadge(
        ctx,
        w * 0.5,
        22,
        overload ? '과부하 감지 → 95-96 제어선 차단 → MC OFF!' : 'CT 도넛 3개 전류 감시 중 (직접 동력선 차단 안 함)',
        overload ? pal.red : pal.blueSoft,
        overload ? '#ffffff' : pal.blue
      );
      ctx.font = "600 10.5px 'Pretendard', system-ui, sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.fillText('CT 도넛 센서 3개 (상단)', eocrX, h - 12);
    }

    function drawSMPS(w, h, pal, s, d) {
      const cx = w * 0.5;
      const cy = h * 0.55;
      const on = d.smps24vLive;

      // Left AC sine wave
      ctx.beginPath();
      for (let x = 24; x <= cx - 64; x += 2) {
        const y = cy + Math.sin((x - 24) * 0.1 - animTime * 5.5) * (d.powerLive ? 22 : 2);
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = d.powerLive ? pal.amber : pal.border;
      ctx.stroke();

      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'center';
      ctx.fillText('AC 120V/220V', (24 + cx - 64) / 2, cy + 38);

      // Center SMPS box
      roundedRect(ctx, cx - 54, cy - 42, 108, 84, 14);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = on ? pal.green : pal.red;
      ctx.stroke();

      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillStyle = pal.text;
      ctx.fillText('SMPS', cx, cy - 14);
      ctx.font = "600 10.5px 'Pretendard', system-ui, sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.fillText('정류 · 평활 필터', cx, cy + 4);

      // DC OK LED
      ctx.beginPath();
      ctx.arc(cx - 22, cy + 24, 5, 0, Math.PI * 2);
      ctx.fillStyle = on ? pal.green : pal.red;
      ctx.fill();
      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = on ? pal.green : pal.red;
      ctx.fillText(on ? 'DC OK' : 'NO 24V', cx + 10, cy + 24);

      // Right flat DC 24V line
      const dcY = on ? cy - 14 : cy + 12;
      ctx.beginPath();
      ctx.moveTo(cx + 54, dcY);
      ctx.lineTo(w - 24, dcY);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = on ? pal.green : pal.red;
      ctx.stroke();

      if (on) {
        drawParticles(ctx, cx + 58, w - 28, dcY, 4, 0.6, animTime, pal.green, 3.5);
      }
      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = on ? pal.green : pal.red;
      ctx.fillText(on ? 'DC 24V (PLC·센서)' : 'DC 0V (제어 마비)', (cx + 54 + w - 24) / 2, cy + 38);

      drawBadge(
        ctx,
        cx,
        24,
        on ? '출렁이는 AC → 깔끔한 DC 24V 변환 중' : 'DC 24V 출력 상실 → 릴레이·MC 연쇄 정지!',
        on ? pal.greenSoft : pal.red,
        on ? pal.green : '#ffffff'
      );
    }

    function drawRelay(w, h, pal, s, d) {
      const cx = w * 0.5;
      const cy = h * 0.55;
      const on = d.relayCoilOn;

      // Galvanic isolation dashed line
      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.moveTo(cx, 44);
      ctx.lineTo(cx, h - 22);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = pal.border;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "600 10px 'Pretendard', system-ui, sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.textAlign = 'center';
      ctx.fillText('전기적 절연 (PLC 보호)', cx, h - 10);

      // Left copper electromagnet coil
      const coilX = cx - 76;
      roundedRect(ctx, coilX - 28, cy - 34, 56, 68, 10);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = on ? pal.amber : pal.border;
      ctx.stroke();

      for (let i = -20; i <= 20; i += 10) {
        ctx.beginPath();
        ctx.moveTo(coilX - 20, cy + i);
        ctx.lineTo(coilX + 20, cy + i);
        ctx.lineWidth = 2;
        ctx.strokeStyle = on ? pal.amber : pal.muted;
        ctx.stroke();
      }

      if (on) {
        const pulse = (animTime * 2) % 1;
        ctx.beginPath();
        ctx.arc(coilX + 26, cy, 14 + pulse * 24, -Math.PI / 3, Math.PI / 3);
        ctx.lineWidth = 2;
        ctx.strokeStyle = pal.blue;
        ctx.stroke();
      }

      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = pal.text;
      ctx.fillText(on ? 'PLC 24V ON' : 'PLC 0V OFF', coilX, cy + 48);

      // Right switch contact
      const swX = cx + 52;
      ctx.beginPath();
      ctx.moveTo(swX, cy - 42);
      ctx.lineTo(swX, cy - 16);
      ctx.moveTo(swX, cy + 16);
      ctx.lineTo(swX, cy + 42);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = on ? pal.green : pal.border;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(swX, cy + 16);
      if (on) ctx.lineTo(swX, cy - 16);
      else ctx.lineTo(swX + 22, cy - 14);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = pal.text;
      ctx.stroke();

      // Output badge
      ctx.beginPath();
      ctx.arc(swX + 54, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = on ? pal.green : pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = on ? pal.green : pal.border;
      ctx.stroke();
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = on ? '#ffffff' : pal.muted;
      ctx.fillText('MC로', swX + 54, cy + 3);

      drawBadge(
        ctx,
        cx,
        24,
        on ? '구리 코일 전자석 ON → NO 접점 흡착 (딸깍!)' : 'PLC 신호 OFF → 전자석 해제 (MC 코일 차단)',
        on ? pal.greenSoft : pal.surfaceSub,
        on ? pal.green : pal.muted
      );
    }

    function drawMC(w, h, pal, s, d) {
      const cx = w * 0.44;
      const cy = h * 0.55;
      const on = d.mcCoilOn;
      const ys = [cy - 28, cy, cy + 28];

      ys.forEach((y) => {
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(26, y);
        ctx.lineTo(cx - 42, y);
        ctx.strokeStyle = d.powerLive ? pal.blue : pal.border;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + 42, y);
        ctx.lineTo(w - 92, y);
        ctx.strokeStyle = d.motor1Running ? pal.green : pal.border;
        ctx.stroke();

        if (d.motor1Running) {
          drawParticles(ctx, 30, w - 96, y, 4, 0.7, animTime, pal.green, 3.3);
        }
      });

      // MC body
      roundedRect(ctx, cx - 44, cy - 46, 88, 92, 12);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = on ? pal.green : pal.border;
      ctx.stroke();

      // 3 main contact bridges
      ys.forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(cx - 26, y);
        if (on) ctx.lineTo(cx + 26, y);
        else ctx.lineTo(cx + 12, y - 12);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = on ? pal.green : pal.muted;
        ctx.stroke();
      });

      // Orange center mechanical plunger indicator
      roundedRect(ctx, cx - 12, cy - 10, 24, 20, 4);
      ctx.fillStyle = pal.orange;
      ctx.fill();
      ctx.font = "700 9px 'JetBrains Mono', monospace";
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(on ? 'IN' : 'OUT', cx, cy + 0.5);

      // Motor 1 on right
      drawMiniMotor(ctx, w - 50, cy, 24, motorAngle, d.motor1Running, pal, '모터 1');

      drawBadge(
        ctx,
        w * 0.5,
        24,
        on ? '철컥! 중앙 주황핀 들어감 · 3상 480V 동시 흡착' : '코일 소자 · 중앙 주황핀 돌출 (3상 개방)',
        on ? pal.greenSoft : pal.surfaceSub,
        on ? pal.green : pal.muted
      );
    }

    function drawVFD(w, h, pal, s, d) {
      const cx = w * 0.44;
      const cy = h * 0.56;
      const tripped = s.vfdOcTripped;
      const hz = s.vfdFrequencyHz;
      const running = d.motor2Running;

      // Left fixed 60Hz AC wave
      ctx.beginPath();
      for (let x = 20; x <= cx - 64; x += 2) {
        const y = cy + Math.sin((x - 20) * 0.14 - animTime * 6) * (d.powerLive ? 18 : 2);
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = d.powerLive ? pal.blue : pal.border;
      ctx.stroke();

      // VFD housing + 7-segment display
      roundedRect(ctx, cx - 54, cy - 44, 108, 88, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = tripped ? pal.red : pal.blue;
      ctx.stroke();

      roundedRect(ctx, cx - 38, cy - 30, 76, 30, 6);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillStyle = tripped ? '#fb7185' : (running ? '#34d399' : '#94a3b8');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tripped ? 'OC ERR' : hz + '.0 Hz', cx, cy - 15);

      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('AC → DC → 가변 AC', cx, cy + 20);

      // Right variable frequency wave
      const waveFreq = 0.04 + (hz / 60) * 0.14;
      const waveSpeed = 2 + (hz / 60) * 7;
      ctx.beginPath();
      for (let x = cx + 60; x <= w - 92; x += 2) {
        const amp = running ? 20 : 2;
        const y = cy + Math.sin((x - (cx + 60)) * waveFreq - animTime * waveSpeed) * amp;
        if (x === cx + 60) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = tripped ? pal.red : (running ? pal.green : pal.border);
      ctx.stroke();

      // Motor 2
      drawMiniMotor(ctx, w - 48, cy, 24, motorAngle, running, pal, '모터 2');

      drawBadge(
        ctx,
        w * 0.5,
        24,
        tripped ? 'OC 과전류 트립 · 자체 출력 즉시 차단!' : '주파수 ' + hz + ' Hz 가변 제어 (Soft Start/Stop)',
        tripped ? pal.red : pal.blueSoft,
        tripped ? '#ffffff' : pal.blue
      );
    }

    function render(dt) {
      animTime += dt;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 420;
      const h = canvas.clientHeight || 220;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pal = getPalette();
      const snap = panelState.getSnapshot();
      const s = snap.state;
      const d = snap.derived;

      if (s.selectedDevice === 'vfd' && d.motor2Running) {
        motorAngle += dt * (s.vfdFrequencyHz / 8);
      } else if (s.selectedDevice === 'mc' && d.motor1Running) {
        motorAngle += dt * 5.2;
      }

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle grid background for engineering look
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 20; gx < w; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 20; gy < h; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      switch (s.selectedDevice) {
        case 'mccb': drawMCCB(w, h, pal, s); break;
        case 'elb': drawELB(w, h, pal, s, d); break;
        case 'eocr': drawEOCR(w, h, pal, s, d); break;
        case 'smps': drawSMPS(w, h, pal, s, d); break;
        case 'relay': drawRelay(w, h, pal, s, d); break;
        case 'mc': drawMC(w, h, pal, s, d); break;
        case 'vfd': drawVFD(w, h, pal, s, d); break;
        default: drawEOCR(w, h, pal, s, d); break;
      }
    }

    return { render };
  }

  global.createXrayRenderer = createXrayRenderer;
})(window);
