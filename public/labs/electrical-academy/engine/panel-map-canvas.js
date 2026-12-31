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
      red: v('--accent-red', '#e11d48'),
      redSoft: v('--accent-red-soft', '#ffe4e6')
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawAnimatedWire(ctx, pts, live, isControl, colorLive, colorDead, phase) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = isControl ? 2 : 3.4;
    ctx.strokeStyle = live ? colorLive : colorDead;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (isControl) ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (live) {
      let totalLen = 0;
      const segs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1][0] - pts[i][0];
        const dy = pts[i + 1][1] - pts[i][1];
        const len = Math.hypot(dx, dy);
        segs.push({ x1: pts[i][0], y1: pts[i][1], dx, dy, len });
        totalLen += len;
      }
      const spacing = isControl ? 26 : 30;
      const speed = isControl ? 38 : 52;
      const offset = (phase * speed) % spacing;
      ctx.fillStyle = colorLive;
      for (let dist = offset; dist < totalLen; dist += spacing) {
        let rem = dist;
        for (let k = 0; k < segs.length; k++) {
          const s = segs[k];
          if (rem <= s.len) {
            const t = s.len > 0 ? rem / s.len : 0;
            ctx.beginPath();
            ctx.arc(s.x1 + s.dx * t, s.y1 + s.dy * t, isControl ? 2.5 : 3.4, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          rem -= s.len;
        }
      }
    }
    ctx.restore();
  }

  function drawMotorIcon(ctx, cx, cy, r, angle, running, label, pal) {
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = running ? pal.blue : pal.border;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = running ? pal.blue : pal.muted;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.68, 0);
      ctx.stroke();
      ctx.rotate((Math.PI * 2) / 3);
    }
    ctx.fillStyle = running ? pal.blue : pal.muted;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = pal.text;
    ctx.font = "600 10.5px 'Pretendard', system-ui, sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + r + 14);
  }

  function createPanelMapController(canvas, overlayContainer, panelState, cartridge, onSelectCallback) {
    const ctx = canvas.getContext('2d');
    let animTime = 0;
    let motor1Angle = 0;
    let motor2Angle = 0;
    let hitboxes = [];
    let hoveredId = null;

    function getPointerPos(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top
      };
    }

    function findHit(x, y) {
      for (let i = 0; i < hitboxes.length; i++) {
        const b = hitboxes[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          return b.id;
        }
      }
      return null;
    }

    canvas.addEventListener('mousemove', function (ev) {
      const p = getPointerPos(ev);
      hoveredId = findHit(p.x, p.y);
      canvas.style.cursor = hoveredId ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', function () {
      hoveredId = null;
      canvas.style.cursor = 'default';
    });

    canvas.addEventListener('click', function (ev) {
      const p = getPointerPos(ev);
      const hit = findHit(p.x, p.y);
      if (hit) {
        if (typeof onSelectCallback === 'function') onSelectCallback(hit);
        else panelState.selectDevice(hit);
      }
    });

    function buildPhotoOverlayPins() {
      if (!overlayContainer || !cartridge || !cartridge.panelPhotoZones) return;
      const pinsLayer = overlayContainer.querySelector('.panel-photo-pins');
      if (!pinsLayer) return;
      pinsLayer.innerHTML = '';

      cartridge.panelPhotoZones.forEach(function (zone) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'panel-overlay-pin';
        btn.dataset.device = zone.id;
        btn.style.left = zone.x + '%';
        btn.style.top = zone.y + '%';
        btn.innerHTML = '<span class="pin-dot"></span><span class="pin-label">' + zone.label + '</span>';
        btn.addEventListener('click', function () {
          if (typeof onSelectCallback === 'function') onSelectCallback(zone.id);
          else panelState.selectDevice(zone.id);
        });
        pinsLayer.appendChild(btn);
      });
    }

    function syncPhotoOverlayState() {
      if (!overlayContainer) return;
      const snap = panelState.getSnapshot();
      const pins = overlayContainer.querySelectorAll('.panel-overlay-pin');
      pins.forEach(function (btn) {
        const id = btn.dataset.device;
        const badge = panelState.getDeviceStatusBadge(id);
        btn.classList.toggle('is-selected', snap.state.selectedDevice === id);
        btn.classList.toggle('is-alert', badge.tone === 'alert');
        btn.classList.toggle('is-off', badge.tone === 'off');
      });
    }

    function render(dt) {
      animTime += dt;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 470;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pal = getPalette();
      const snap = panelState.getSnapshot();
      const s = snap.state;
      const d = snap.derived;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const pad = 10;
      const splitX = Math.floor(w * 0.64);

      // Power & Control zones
      drawRoundedRect(ctx, pad, pad, splitX - pad - 4, h - pad * 2, 16);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = pal.border;
      ctx.stroke();

      drawRoundedRect(ctx, splitX + 4, pad, w - splitX - pad - 4, h - pad * 2, 16);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.stroke();

      // Zone labels
      ctx.fillStyle = pal.muted;
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.textAlign = 'left';
      ctx.fillText('POWER ZONE · 3Φ 480V', pad + 12, pad + 18);
      ctx.fillText('CONTROL · 24V', splitX + 12, pad + 18);

      const colA = pad + (splitX - pad - 4) * 0.27;
      const colB = pad + (splitX - pad - 4) * 0.74;
      const colC = splitX + 4 + (w - splitX - pad - 4) * 0.5;
      const scaleY = h / 470;
      const sy = (v) => Math.round(v * scaleY);

      const nodes = {
        mccb:  { x: (colA + colB) * 0.5, y: sy(72),  w: 88, h: 46, label: 'MCCB', sub: '메인 차단기', status: s.mccbTripped ? 'alert' : 'on' },
        mc:    { x: colA,                y: sy(172), w: 72, h: 46, label: 'MC',   sub: '전자접촉기', status: !d.powerLive ? 'off' : (d.mcCoilOn ? 'on' : 'off') },
        eocr:  { x: colA,                y: sy(274), w: 72, h: 46, label: 'EOCR', sub: '과전류 계전', status: !d.powerLive ? 'off' : (s.eocrOverload ? 'alert' : 'on') },
        vfd:   { x: colB,                y: sy(168), w: 76, h: 52, label: 'VFD',  sub: s.vfdOcTripped ? 'OC 트립' : s.vfdFrequencyHz + ' Hz', status: !d.powerLive ? 'off' : (s.vfdOcTripped ? 'alert' : 'on') },
        elb:   { x: colB,                y: sy(324), w: 72, h: 44, label: 'ELB',  sub: '누전차단기', status: !d.powerLive ? 'off' : (s.elbTripped ? 'alert' : 'on') },
        smps:  { x: colC,                y: sy(136), w: 78, h: 46, label: 'SMPS', sub: 'DC 24V', status: !d.powerLive ? 'off' : (s.smpsOn ? 'on' : 'alert') },
        relay: { x: colC,                y: sy(242), w: 78, h: 46, label: '릴레이', sub: 'PLC 출력', status: !d.smps24vLive ? 'off' : (s.plcSignalOn ? 'on' : 'off') }
      };

      const motor1Pos = { x: colA, y: sy(398) };
      const motor2Pos = { x: colB, y: sy(248) };
      const outletPos = { x: colB, y: sy(404) };
      const busY = sy(114);

      // Power wires (thick solid blue)
      drawAnimatedWire(ctx, [[nodes.mccb.x, sy(34)], [nodes.mccb.x, nodes.mccb.y - 23]], true, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[nodes.mccb.x, nodes.mccb.y + 23], [nodes.mccb.x, busY]], d.powerLive, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[nodes.mccb.x, busY], [colA, busY], [colA, nodes.mc.y - 23]], d.powerLive, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[colA, nodes.mc.y + 23], [colA, nodes.eocr.y - 23]], d.motor1Running, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[colA, nodes.eocr.y + 23], [colA, motor1Pos.y - 19]], d.motor1Running, false, pal.blue, pal.border, animTime);

      drawAnimatedWire(ctx, [[nodes.mccb.x, busY], [colB, busY], [colB, nodes.vfd.y - 26]], d.powerLive, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[colB, nodes.vfd.y + 26], [colB, motor2Pos.y - 19]], d.motor2Running, false, pal.blue, pal.border, animTime);

      const elbTapX = splitX - 14;
      drawAnimatedWire(ctx, [[colB, busY], [elbTapX, busY], [elbTapX, nodes.elb.y - 32], [colB, nodes.elb.y - 32], [colB, nodes.elb.y - 22]], d.powerLive, false, pal.blue, pal.border, animTime);
      drawAnimatedWire(ctx, [[colB, nodes.elb.y + 22], [colB, outletPos.y - 14]], d.outletSafeLive, false, pal.blue, pal.border, animTime);

      // Control wires (dashed green)
      drawAnimatedWire(ctx, [[nodes.mccb.x + 44, nodes.mccb.y], [colC, nodes.mccb.y], [colC, nodes.smps.y - 23]], d.powerLive, true, pal.green, pal.border, animTime);
      drawAnimatedWire(ctx, [[colC, nodes.smps.y + 23], [colC, nodes.relay.y - 23]], d.smps24vLive, true, pal.green, pal.border, animTime);
      drawAnimatedWire(ctx, [[colC, nodes.relay.y + 23], [colC, sy(286)], [splitX, sy(286)], [nodes.eocr.x + 36, nodes.eocr.y + 8]], d.relayCoilOn, true, pal.green, pal.border, animTime);
      // EOCR (95-96) -> MC coil (interlock return — highlights red when EOCR trips!)
      const eocrCutColor = s.eocrOverload ? pal.red : pal.border;
      drawAnimatedWire(ctx, [[nodes.eocr.x + 36, nodes.eocr.y - 8], [nodes.eocr.x + 48, nodes.eocr.y - 8], [nodes.eocr.x + 48, nodes.mc.y], [nodes.mc.x + 36, nodes.mc.y]], d.mcCoilOn, true, pal.green, eocrCutColor, animTime);
      if (s.eocrOverload && d.powerLive) {
        const bx = nodes.eocr.x + 48;
        const by = (nodes.eocr.y + nodes.mc.y) * 0.5;
        ctx.fillStyle = pal.red;
        ctx.font = "800 9px 'JetBrains Mono', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('95-96', bx, by - 5);
        ctx.fillText('OPEN', bx, by + 6);
      }

      // Motor animations
      if (d.motor1Running) motor1Angle += dt * 5.2;
      if (d.motor2Running) motor2Angle += dt * (s.vfdFrequencyHz / 9.5);

      drawMotorIcon(ctx, motor1Pos.x, motor1Pos.y, 18, motor1Angle, d.motor1Running, '모터 1 (직입)', pal);
      drawMotorIcon(ctx, motor2Pos.x, motor2Pos.y, 18, motor2Angle, d.motor2Running, '모터 2 (가변)', pal);

      // Outlet icon
      drawRoundedRect(ctx, outletPos.x - 24, outletPos.y - 14, 48, 28, 8);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.strokeStyle = d.outletSafeLive ? pal.green : pal.border;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = d.outletSafeLive ? pal.green : pal.muted;
      ctx.beginPath();
      ctx.arc(outletPos.x - 7, outletPos.y, 2.8, 0, Math.PI * 2);
      ctx.arc(outletPos.x + 7, outletPos.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.text;
      ctx.font = "600 10.5px 'Pretendard', system-ui, sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('정비 콘센트', outletPos.x, outletPos.y + 26);

      // 7 Device blocks
      hitboxes = [];
      Object.keys(nodes).forEach(function (key) {
        const n = nodes[key];
        const rx = n.x - n.w / 2;
        const ry = n.y - n.h / 2;
        const selected = s.selectedDevice === key;
        const hovered = hoveredId === key;
        hitboxes.push({ id: key, x: rx, y: ry, w: n.w, h: n.h });

        // Alert pulse aura
        if (n.status === 'alert') {
          const expand = 2 + Math.sin(animTime * 7) * 2.5;
          drawRoundedRect(ctx, rx - expand, ry - expand, n.w + expand * 2, n.h + expand * 2, 12);
          ctx.strokeStyle = 'rgba(225, 29, 72, 0.45)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        drawRoundedRect(ctx, rx, ry, n.w, n.h, 10);
        if (n.status === 'alert') {
          ctx.fillStyle = pal.redSoft;
        } else if (selected) {
          ctx.fillStyle = pal.blueSoft;
        } else {
          ctx.fillStyle = hovered ? pal.surfaceSub : pal.bg;
        }
        ctx.fill();

        ctx.lineWidth = selected ? 2.4 : 1.2;
        ctx.strokeStyle = n.status === 'alert' ? pal.red : (selected ? pal.blue : pal.border);
        ctx.stroke();

        // Status LED
        const dotColor = n.status === 'alert' ? pal.red : (n.status === 'on' ? pal.green : pal.muted);
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(rx + n.w - 9, ry + 9, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.text;
        ctx.font = "700 11.5px 'JetBrains Mono', 'Pretendard', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y - 1);

        ctx.fillStyle = n.status === 'alert' ? pal.red : pal.muted;
        ctx.font = "500 9.5px 'Pretendard', system-ui, sans-serif";
        ctx.fillText(n.sub, n.x, n.y + 13);
      });
    }

    buildPhotoOverlayPins();
    syncPhotoOverlayState();
    panelState.subscribe(syncPhotoOverlayState);

    return { render, syncPhotoOverlayState };
  }

  global.createPanelMapController = createPanelMapController;
})(window);
