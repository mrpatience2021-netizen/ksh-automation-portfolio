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

  function createToolsLotoModule(rootEl, cartridge, getLearningMode) {
    let activeTool = 'clamp'; // Start with Clamp Meter so 1-wire vs 2-wire killer visual shines immediately!
    let activeScenarioIdx = 0;
    let toolStageView = 'photo'; // 'photo' | 'xray'
    let activeSpotIdx = 0;
    let lotoCurrentStep = 0;
    let lotoWarning = '';
    let animTime = 0;

    const lotoDisplayOrder = [3, 1, 5, 2, 6, 4];

    rootEl.innerHTML =
      '<div class="lab-grid">' +
        /* ===== LEFT PANE: 4 TOOLS PHOTO HOTSPOT <-> MEASUREMENT X-RAY ===== */
        '<div class="right-stack">' +
          '<article class="bento-card">' +
            '<div class="device-header-row">' +
              '<div class="device-title-wrap">' +
                '<div class="card-eyebrow">PANE 01 · TOOLS PHOTO HOTSPOT ↔ MEASUREMENT X-RAY (Q9)</div>' +
                '<h2 id="t4-name">클램프미터 (후크메타)</h2>' +
                '<div class="device-meta-badges">' +
                  '<span class="mono-badge" id="t4-us-name">Clamp Meter</span>' +
                  '<span class="status-badge" id="t4-lcd-pill"><span class="s-dot"></span><span id="t4-lcd-val">10.2 A AC</span></span>' +
                '</div>' +
              '</div>' +
              '<div class="seg-toggle">' +
                '<button type="button" class="seg-btn is-active" data-t-view="photo">실물 사진 · 핀</button>' +
                '<button type="button" class="seg-btn" data-t-view="xray">측정 원리 X-Ray</button>' +
              '</div>' +
            '</div>' +

            '<div class="scenario-pills" id="t4-tabs" style="margin-top:0;margin-bottom:10px;"></div>' +

            /* Scenario action chips */
            '<div class="scenario-pills" id="t4-scenarios" style="margin-top:0;margin-bottom:10px;"></div>' +

            /* Dual Viewport: Photo with 1-2-3 Pins OR Live Measurement X-Ray Canvas */
            '<div class="stage-viewport" style="height:260px;">' +
              '<div class="photo-stage-wrap" id="t4-photo-wrap">' +
                '<div class="photo-inner-frame">' +
                  '<img id="t4-img" class="device-photo-img" src="' + cartridge.tools.clamp.photo + '" alt="계측기 실물" />' +
                  '<div class="hotspot-pins-layer" id="t4-pins"></div>' +
                '</div>' +
              '</div>' +
              '<canvas id="t4-xray-canvas" hidden></canvas>' +
            '</div>' +

            '<div class="hotspot-callout" id="t4-callout"></div>' +
            '<div class="spots-list" id="t4-spots"></div>' +
          '</article>' +

          /* Lv.1-Grade 4-Part Inspector for Tools */
          '<article class="inspector-card">' +
            '<div>' +
              '<div class="insp-label"><span>1. 현재 시나리오 측정 결과 해석</span><span class="mode-tag-pill" id="t4-mode-tag">직관 모드</span></div>' +
              '<p class="live-summary-text" id="t4-scen-note"></p>' +
              '<div class="cascade-box" id="t4-mode-desc"></div>' +
            '</div>' +
            '<div class="pitfall-box"><strong>현장 절대 금지·함정(Pitfall):</strong> <span id="t4-pitfall"></span></div>' +
            '<div>' +
              '<div class="insp-label"><span>2. 면접 15초 핵심 답변</span></div>' +
              '<p class="interview-quote" id="t4-interview"></p>' +
            '</div>' +
          '</article>' +
        '</div>' +

        /* ===== RIGHT PANE: LOTO 6-STEP INTERLOCK + SAFETY DOCS + 8 HAND TOOLS ===== */
        '<div class="right-stack">' +
          '<article class="bento-card">' +
            '<div class="card-head">' +
              '<div><div class="card-eyebrow">PANE 02 · LOTO ZERO-ENERGY GATE (Q8)</div><h2 class="card-title">LOTO 6단계 순서 인터록 훈련</h2></div>' +
              '<button type="button" class="btn-subtle" id="loto-reset-btn">↺ 순서 초기화</button>' +
            '</div>' +
            '<p class="panel-tip" style="margin:0 0 10px;">섞여 있는 6단계 카드를 <strong>올바른 안전 순서(1단계 → 6단계)</strong>대로 클릭해 <strong>Zero Energy(0V)</strong>를 검증하세요!</p>' +
            '<div class="loto-progress-banner" id="loto-banner"></div>' +
            '<div class="loto-cards-grid" id="loto-cards"></div>' +
          '</article>' +

          '<article class="inspector-card">' +
            '<div class="insp-label"><span>현장 안전문서 3종 1초 구분 (면접 Q8: 안전지침서 vs 확인서)</span></div>' +
            '<div class="docs-3list" id="safety-docs-list"></div>' +
            '<div style="margin-top:4px;">' +
              '<div class="insp-label"><span>보전 필수 수공구 8종 치트시트 (면접 Q9)</span></div>' +
              '<div class="handtool-grid" id="t4-handtools"></div>' +
            '</div>' +
          '</article>' +
        '</div>' +
      '</div>';

    // Build tool selector pills
    const tabsEl = document.getElementById('t4-tabs');
    cartridge.toolOrder.forEach(function (id) {
      const t = cartridge.tools[id];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-subtle' + (id === activeTool ? ' is-selected-pill' : '');
      b.dataset.tool = id;
      b.textContent = t.short;
      b.addEventListener('click', function () {
        activeTool = id;
        activeScenarioIdx = 0;
        activeSpotIdx = 0;
        syncToolUI();
      });
      tabsEl.appendChild(b);
    });

    // Build 8 hand tools & 3 safety docs
    const htEl = document.getElementById('t4-handtools');
    cartridge.handTools.forEach(function (ht) {
      const item = document.createElement('div');
      item.className = 'handtool-chip';
      item.innerHTML = '<strong>' + ht.name + '</strong><span>' + ht.role + '</span>';
      htEl.appendChild(item);
    });

    const docsEl = document.getElementById('safety-docs-list');
    cartridge.safetyDocs.forEach(function (doc) {
      const card = document.createElement('div');
      card.className = 'doc-item-card';
      card.innerHTML =
        '<div class="doc-head"><span class="mono-badge">' + doc.code + '</span><strong>' + doc.name + '</strong><span class="doc-en">' + doc.en + '</span></div>' +
        '<p>' + doc.role + '</p>' +
        '<div class="doc-when">사용 시점: ' + doc.when + '</div>';
      docsEl.appendChild(card);
    });

    function selectSpot(idx) {
      activeSpotIdx = idx;
      const t = cartridge.tools[activeTool];
      const hs = t.hotspots[idx] || t.hotspots[0];
      document.querySelectorAll('#t4-pins .hotspot-pin').forEach(function (p, i) {
        p.classList.toggle('is-active', i === idx);
        p.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
      document.querySelectorAll('#t4-spots .spot-item').forEach(function (row, i) {
        row.classList.toggle('is-active', i === idx);
      });
      const callout = document.getElementById('t4-callout');
      if (callout && hs) {
        callout.innerHTML =
          '<span class="callout-num">' + (idx + 1) + '</span>' +
          '<div class="callout-body"><strong>' + hs.title + '</strong><span>' + hs.detail + '</span></div>';
      }
    }

    function setToolView(view) {
      toolStageView = view;
      rootEl.querySelectorAll('[data-t-view]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.tView === view);
      });
      document.getElementById('t4-photo-wrap').hidden = view !== 'photo';
      document.getElementById('t4-xray-canvas').hidden = view !== 'xray';
      document.getElementById('t4-callout').hidden = view !== 'photo';
    }

    function syncToolUI() {
      const t = cartridge.tools[activeTool];
      const sc = t.scenarios[activeScenarioIdx] || t.scenarios[0];
      const mode = getLearningMode();

      tabsEl.querySelectorAll('[data-tool]').forEach(function (b) {
        b.classList.toggle('is-selected-pill', b.dataset.tool === activeTool);
      });

      document.getElementById('t4-name').textContent = t.name;
      document.getElementById('t4-us-name').textContent = t.usName;
      document.getElementById('t4-img').src = t.photo;
      document.getElementById('t4-img').alt = t.name + ' 실물 사진';

      const pill = document.getElementById('t4-lcd-pill');
      pill.classList.remove('is-alert', 'is-off');
      if (sc.tone === 'alert') pill.classList.add('is-alert');
      document.getElementById('t4-lcd-val').textContent = sc.reading;

      // Render scenario buttons (clicking switches scenario & jumps to X-Ray if user wants to see the magnetic/probe effect!)
      const scWrap = document.getElementById('t4-scenarios');
      scWrap.innerHTML = '';
      t.scenarios.forEach(function (sItem, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-subtle' + (idx === activeScenarioIdx ? ' is-selected-pill' : '');
        btn.textContent = sItem.label;
        btn.addEventListener('click', function () {
          activeScenarioIdx = idx;
          setToolView('xray');
          syncToolUI();
        });
        scWrap.appendChild(btn);
      });

      // Render pins & checkpoint rows
      const pinsLayer = document.getElementById('t4-pins');
      const spotsEl = document.getElementById('t4-spots');
      pinsLayer.innerHTML = '';
      spotsEl.innerHTML = '';
      t.hotspots.forEach(function (hs, idx) {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'hotspot-pin' + (idx === activeSpotIdx ? ' is-active' : '');
        pin.style.left = hs.x + '%';
        pin.style.top = hs.y + '%';
        pin.textContent = String(idx + 1);
        pin.addEventListener('click', function () { setToolView('photo'); selectSpot(idx); });
        pinsLayer.appendChild(pin);

        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'spot-item' + (idx === activeSpotIdx ? ' is-active' : '');
        row.innerHTML = '<span class="spot-num">' + (idx + 1) + '</span><span class="spot-text"><strong>' + hs.title + '</strong> — ' + hs.detail + '</span>';
        row.addEventListener('click', function () { setToolView('photo'); selectSpot(idx); });
        spotsEl.appendChild(row);
      });
      selectSpot(activeSpotIdx);

      // 4-Part Inspector
      document.getElementById('t4-mode-tag').textContent = mode === 'intuitive' ? '직관 모드' : (mode === 'field' ? '현장 480V' : '면접 15초');
      document.getElementById('t4-scen-note').textContent = sc.note;
      const descBox = document.getElementById('t4-mode-desc');
      descBox.textContent = t.modes[mode] || t.modes.intuitive;
      descBox.classList.toggle('is-alert', sc.tone === 'alert');
      document.getElementById('t4-pitfall').textContent = t.pitfall;
      document.getElementById('t4-interview').textContent = '"' + t.interviewAnswer + '"';
    }

    function drawToolXray() {
      const c = document.getElementById('t4-xray-canvas');
      if (!c || c.hidden) return;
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

      const t = cartridge.tools[activeTool];
      const sc = t.scenarios[activeScenarioIdx] || t.scenarios[0];
      const cx = w * 0.5, cy = h * 0.54;

      if (activeTool === 'clamp') {
        const twoWire = sc.id === 'two-wire';
        // Clamp jaw circle
        ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2);
        ctx.lineWidth = 10; ctx.strokeStyle = '#334155'; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 56, -0.3, 0.3);
        ctx.lineWidth = 10; ctx.strokeStyle = pal.amber; ctx.stroke();

        if (!twoWire) {
          // Single wire in center with glowing animated magnetic field ring!
          const pulseR = 24 + Math.sin(animTime * 6) * 5;
          ctx.beginPath(); ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = pal.green; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);

          ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2);
          ctx.fillStyle = pal.blue; ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = "800 10px 'JetBrains Mono', monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('R', cx, cy + 0.5);

          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = pal.green; ctx.font = "800 12.5px 'JetBrains Mono', monospace";
          ctx.fillText('✓ 1가닥만 물기 → 자기장 정상 감지 → LCD: 10.2 A', cx, 26);
          ctx.fillStyle = pal.muted; ctx.font = "600 11px 'Pretendard', sans-serif";
          ctx.fillText('전선 1가닥 주변의 순수 자기장이 집게 코어에 완벽히 전달됨', cx, h - 14);
        } else {
          // Two wires (+10A & -10A) with opposing arrows cancelling out!
          ctx.beginPath(); ctx.arc(cx - 18, cy, 10, 0, Math.PI * 2); ctx.fillStyle = pal.blue; ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 18, cy, 10, 0, Math.PI * 2); ctx.fillStyle = pal.red; ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = "800 11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('+', cx - 18, cy); ctx.fillText('−', cx + 18, cy);

          // Opposing red X
          ctx.strokeStyle = pal.red; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx - 18, cy, 22, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + 18, cy, 22, 0, Math.PI * 2); ctx.stroke();

          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = pal.red; ctx.font = "800 12.5px 'JetBrains Mono', monospace";
          ctx.fillText('✗ 2가닥 통째로 물기 → +10A와 -10A 자기장 상쇄 → 0.0 A!', cx, 26);
          ctx.fillStyle = pal.red; ctx.font = "700 11px 'Pretendard', sans-serif";
          ctx.fillText('현장 초보자 1위 실수! 반드시 1가닥씩 벌려서 측정하세요.', cx, h - 14);
        }
      } else if (activeTool === 'megger') {
        const bad = sc.id === 'bad';
        const vfdX = Math.round(w * 0.04);
        const vfdW = Math.round(w * 0.2);
        const motX = Math.round(w * 0.34);
        const motW = Math.round(w * 0.27);
        const megW = Math.round(w * 0.24);
        const megX = Math.round(w * 0.96 - megW);

        // Left: Disconnected VFD
        rrect(ctx, vfdX, cy - 34, vfdW, 68, 10);
        ctx.fillStyle = '#0f172a'; ctx.fill();
        ctx.fillStyle = '#94a3b8'; ctx.font = "800 11px 'JetBrains Mono', monospace"; ctx.textAlign = 'center';
        ctx.fillText('VFD 분리됨', vfdX + vfdW / 2, cy - 5);
        ctx.fillStyle = pal.green; ctx.font = "700 9.5px 'Pretendard', sans-serif";
        ctx.fillText('(500V 보호 ✓)', vfdX + vfdW / 2, cy + 15);

        // Broken cable gap X
        const gapX = Math.round((vfdX + vfdW + motX) / 2);
        ctx.strokeStyle = pal.red; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(gapX - 7, cy - 8); ctx.lineTo(gapX + 7, cy + 8); ctx.moveTo(gapX + 7, cy - 8); ctx.lineTo(gapX - 7, cy + 8); ctx.stroke();

        // Center: Motor Winding & Metal Frame
        rrect(ctx, motX, cy - 44, motW, 88, 12);
        ctx.fillStyle = pal.card; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = bad ? pal.red : pal.green; ctx.stroke();
        ctx.fillStyle = pal.text; ctx.font = "800 11.5px 'Pretendard', sans-serif";
        ctx.fillText('모터 코일 (U상)', motX + motW / 2, cy - 18);
        ctx.fillStyle = bad ? pal.red : pal.green; ctx.font = "800 10px 'JetBrains Mono', monospace";
        ctx.fillText(bad ? '⚡ 절연 파괴 (누전!)' : '↕ 절연 피복 양호 ↕', motX + motW / 2, cy + 3);
        ctx.fillStyle = pal.text; ctx.font = "700 10px 'JetBrains Mono', monospace";
        ctx.fillText('금속 외함 (PE)', motX + motW / 2, cy + 25);

        // Right: Megger 500V Box
        rrect(ctx, megX, cy - 40, megW, 80, 10);
        ctx.fillStyle = '#0f172a'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = bad ? pal.red : pal.green; ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.font = "800 11px 'JetBrains Mono', monospace";
        ctx.fillText('MEGGER 500V', megX + megW / 2, cy - 13);
        ctx.fillStyle = bad ? '#fb7185' : '#34d399'; ctx.font = "800 14px 'JetBrains Mono', monospace";
        ctx.fillText(bad ? '0.08 MΩ!' : '120 MΩ', megX + megW / 2, cy + 14);

        // Probes cleanly between motor right edge and megger left edge
        ctx.strokeStyle = pal.red; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(motX + motW, cy - 18); ctx.lineTo(megX, cy - 18); ctx.stroke();
        ctx.strokeStyle = '#475569';
        ctx.beginPath(); ctx.moveTo(motX + motW, cy + 22); ctx.lineTo(megX, cy + 22); ctx.stroke();

        ctx.fillStyle = bad ? pal.red : pal.green; ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.fillText(bad ? '✗ 절연 파괴 (0.08 MΩ < 1MΩ) — 누전 위험!' : '✓ 절연 완벽 (120 MΩ ≥ 1MΩ) — 전원 투입 안전', cx, 26);
        ctx.fillStyle = pal.muted; ctx.font = "600 10.5px 'Pretendard', sans-serif";
        ctx.fillText('필수 수칙: 전원 OFF(LOTO) + VFD/PLC 선 완전 분리 후 500V 측정!', cx, h - 14);
      } else if (activeTool === 'multimeter') {
        const isCont = sc.id === 'cont';
        // Left Target (SMPS or Wire)
        rrect(ctx, 34, cy - 42, 146, 84, 12);
        ctx.fillStyle = pal.card; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = isCont ? pal.green : pal.blue; ctx.stroke();
        ctx.fillStyle = pal.text; ctx.font = "800 12px 'Pretendard', sans-serif"; ctx.textAlign = 'center';
        ctx.fillText(isCont ? '전원 OFF 배선/접점' : (sc.id === 'ac480' ? '3상 480V R-S 단자' : 'SMPS +V / -V 단자'), 107, cy - 6);
        ctx.fillStyle = isCont ? pal.green : pal.amber; ctx.font = "700 10.5px 'JetBrains Mono', monospace";
        ctx.fillText(isCont ? '★ 무전압 상태 필수' : '활선 병렬 프로브 접촉', 107, cy + 18);

        // Right DMM screen
        rrect(ctx, w - 160, cy - 42, 134, 84, 12);
        ctx.fillStyle = '#0f172a'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = pal.amber; ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.font = "800 15px 'JetBrains Mono', monospace";
        ctx.fillText(sc.reading, w - 93, cy + 4);

        // Red & Black probes
        ctx.strokeStyle = pal.red; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(w - 160, cy - 16); ctx.lineTo(180, cy - 16); ctx.stroke();
        ctx.strokeStyle = '#334155';
        ctx.beginPath(); ctx.moveTo(w - 160, cy + 16); ctx.lineTo(180, cy + 16); ctx.stroke();

        ctx.fillStyle = pal.blue; ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.fillText(sc.label + ' → ' + sc.reading, cx, 26);
        ctx.fillStyle = pal.muted; ctx.font = "600 10.5px 'Pretendard', sans-serif";
        ctx.fillText('Live-Dead-Live 원칙: 살아있는 전원에 먼저 찍어 멀티미터 정상 여부 확인!', cx, h - 14);
      } else {
        // LOTO 4-Step Zero-Energy Flow X-Ray
        const boxes = ['① MCCB OFF', '② 자물쇠·태그', '③ 콘덴서 방전', '④ 0.0V 검증'];
        const bw = (w - 64) / 4;
        boxes.forEach(function (lbl, idx) {
          const bx = 20 + idx * (bw + 8);
          rrect(ctx, bx, cy - 30, bw, 60, 10);
          ctx.fillStyle = idx === 3 ? pal.greenSoft : pal.card; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = idx === 3 ? pal.green : pal.blue; ctx.stroke();
          ctx.fillStyle = pal.text; ctx.font = "800 10.5px 'Pretendard', sans-serif"; ctx.textAlign = 'center';
          ctx.fillText(lbl, bx + bw / 2, cy + 4);
        });
        ctx.fillStyle = pal.green; ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.fillText('ZERO ENERGY VERIFICATION PIPELINE (OSHA 1910.147)', cx, 26);
        ctx.fillStyle = pal.muted; ctx.font = "600 11px 'Pretendard', sans-serif";
        ctx.fillText('자물쇠만 걸고 끝이 아닙니다! Try-Start + 멀티미터 0V 확인까지가 LOTO 완성!', cx, h - 14);
      }
    }

    function renderLoto() {
      const banner = document.getElementById('loto-banner');
      if (lotoCurrentStep === 6) {
        banner.className = 'loto-progress-banner is-pass';
        banner.textContent = '✓ ZERO ENERGY VERIFIED (6 / 6 완료) — 안전하게 정비 진입이 허가되었습니다!';
      } else if (lotoWarning) {
        banner.className = 'loto-progress-banner is-warn';
        banner.textContent = lotoWarning;
      } else {
        banner.className = 'loto-progress-banner';
        banner.textContent = '진행: ' + lotoCurrentStep + ' / 6 단계 — 다음 올바른 순서(' + (lotoCurrentStep + 1) + '단계)를 클릭하세요.';
      }

      const grid = document.getElementById('loto-cards');
      grid.innerHTML = '';
      lotoDisplayOrder.forEach(function (stepNum) {
        const item = cartridge.lotoSteps.find(function (x) { return x.step === stepNum; });
        const done = stepNum <= lotoCurrentStep;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'loto-step-card' + (done ? ' is-done' : '');
        btn.disabled = done;
        btn.innerHTML =
          '<div class="loto-step-head"><strong>' + item.title.replace(/^[①-⑥]\s*/, '') + '</strong>' +
          '<span class="mono-badge">' + (done ? '✓ ' + stepNum + '단계 완료' : '클릭 선택') + '</span></div>' +
          '<p>' + item.desc + '</p>';
        btn.addEventListener('click', function () {
          if (stepNum === lotoCurrentStep + 1) { lotoCurrentStep = stepNum; lotoWarning = ''; }
          else { lotoWarning = '⚠️ 순서 위반 위험! 지금 먼저 해야 할 단계는 "' + cartridge.lotoSteps[lotoCurrentStep].title + '"입니다.'; }
          renderLoto();
        });
        grid.appendChild(btn);
      });
    }

    rootEl.querySelectorAll('[data-t-view]').forEach(function (b) {
      b.addEventListener('click', function () { setToolView(b.dataset.tView); });
    });
    document.getElementById('loto-reset-btn').addEventListener('click', function () { lotoCurrentStep = 0; lotoWarning = ''; renderLoto(); });

    syncToolUI();
    renderLoto();

    return {
      render: function (dt) {
        animTime += dt;
        if (toolStageView === 'xray') drawToolXray();
      },
      onModeChange: syncToolUI
    };
  }

  global.createToolsLotoModule = createToolsLotoModule;
})(window);
