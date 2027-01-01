(function (global) {
  'use strict';

  const THEME_STORAGE_KEY = 'electrical_panel_lab_theme';

  function initApp() {
    const cartridge = global.ACTIVE_CARTRIDGE;
    if (!cartridge) return;

    const panelState = global.createPanelState();
    let activePillar = 'lab';
    let activeModule = 'lv1'; // 'lv0' | 'lv1' | 'lv2' | 'lv3' | 'lv4'
    let learningMode = 'intuitive'; // 'intuitive' | 'field' | 'interview'
    let mapView = 'wiring'; // 'wiring' | 'photo'
    let stageView = 'photo'; // 'photo' | 'xray'
    let lastRenderedDevice = null;

    // Elements
    const deviceStrip = document.getElementById('device-strip');
    const panelCanvas = document.getElementById('panelCanvas');
    const panelPhotoView = document.getElementById('panel-photo-view');
    const xrayCanvas = document.getElementById('xrayCanvas');
    const photoStageWrap = document.getElementById('photo-stage-wrap');
    const spotsListEl = document.getElementById('spots-list');
    const vfdSliderBox = document.getElementById('vfd-slider-box');
    const vfdSlider = document.getElementById('vfd-freq-slider');
    const vfdFreqVal = document.getElementById('vfd-freq-val');
    const triggerBtn = document.getElementById('btn-trigger-event');
    const resetAllBtn = document.getElementById('btn-reset-all');
    const photoToXrayBtn = document.getElementById('btn-photo-to-xray');

    const getMode = () => learningMode;

    // Theme Init
    function applyTheme(theme) {
      const dark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      const icon = document.getElementById('theme-icon');
      const label = document.getElementById('theme-label');
      if (icon) icon.textContent = dark ? '☀' : '☾';
      if (label) label.textContent = dark ? '라이트 Bento' : '다크 HMI';
      try { localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light'); } catch (_) {}
    }

    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
    } catch (_) {
      applyTheme('light');
    }

    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const cur = document.documentElement.getAttribute('data-theme');
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }

    // Build Lv.1 Device Selector Strip
    function buildDeviceStrip() {
      if (!deviceStrip) return;
      deviceStrip.innerHTML = '';
      const groups = [
        { key: 'protection', label: '보호 3인방' },
        { key: 'control', label: '구동·제어 4인방' }
      ];
      groups.forEach(function (grp) {
        const box = document.createElement('div');
        box.className = 'device-group-box';
        const tag = document.createElement('span');
        tag.className = 'group-tag';
        tag.textContent = grp.label;
        box.appendChild(tag);

        cartridge.deviceOrder.forEach(function (id) {
          const dev = cartridge.devices[id];
          if (dev.group !== grp.key) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dev-pill';
          btn.dataset.device = id;
          btn.setAttribute('role', 'tab');
          btn.innerHTML = '<span class="pill-dot"></span><span>' + dev.shortLabel + '</span>';
          btn.addEventListener('click', function () {
            panelState.selectDevice(id);
          });
          box.appendChild(btn);
        });
        deviceStrip.appendChild(box);
      });
    }

    // Lv.1 Controllers
    const panelMapCtrl = global.createPanelMapController(panelCanvas, panelPhotoView, panelState, cartridge, function (devId) {
      panelState.selectDevice(devId);
    });
    const xrayRenderer = global.createXrayRenderer(xrayCanvas, panelState);
    const photoViewer = global.createPhotoHotspotViewer(photoStageWrap, spotsListEl);

    // New v2 Modules (Lv.0, Lv.2, Lv.3, Lv.4)
    const modBasics = global.createBasicsModule(document.getElementById('module-lv0'), global.CARTRIDGE_BASICS, getMode);
    const mod3Phase = global.create3PhaseModule(document.getElementById('module-lv2'), global.CARTRIDGE_3PHASE, getMode);
    const modMotors = global.createMotorsModule(document.getElementById('module-lv3'), global.CARTRIDGE_MOTORS, getMode);
    const modToolsLoto = global.createToolsLotoModule(document.getElementById('module-lv4'), global.CARTRIDGE_TOOLS_LOTO, getMode);

    // View Switching Helpers
    function setPillar(pillarId) {
      activePillar = pillarId;
      document.querySelectorAll('.pillar-btn').forEach(function (btn) {
        const active = btn.dataset.pillar === pillarId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      document.querySelectorAll('.pillar-section').forEach(function (sec) {
        sec.hidden = sec.id !== 'pillar-' + pillarId;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function setActiveModule(modId) {
      activeModule = modId;
      document.querySelectorAll('#course-rail [data-module]').forEach(function (btn) {
        const active = btn.dataset.module === modId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      ['lv0', 'lv1', 'lv2', 'lv3', 'lv4'].forEach(function (id) {
        const el = document.getElementById('module-' + id);
        if (el) el.hidden = id !== modId;
      });
    }

    function setMapView(view) {
      mapView = view;
      document.querySelectorAll('[data-map-view]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.dataset.mapView === view);
      });
      if (panelCanvas) panelCanvas.hidden = view !== 'wiring';
      if (panelPhotoView) panelPhotoView.hidden = view !== 'photo';
    }

    function setStageView(view) {
      stageView = view;
      document.querySelectorAll('[data-stage-view]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.dataset.stageView === view);
      });
      if (photoStageWrap) photoStageWrap.hidden = view !== 'photo';
      if (xrayCanvas) xrayCanvas.hidden = view !== 'xray';
      const calloutEl = document.getElementById('hotspot-callout');
      if (calloutEl) calloutEl.hidden = view !== 'photo';
    }

    function setLearningMode(mode) {
      learningMode = mode;
      document.querySelectorAll('[data-mode]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.dataset.mode === mode);
      });
      syncUI(panelState.getSnapshot());
      modBasics.onModeChange();
      mod3Phase.onModeChange();
      modMotors.onModeChange();
      modToolsLoto.onModeChange();
    }

    // Main Lv.1 UI Sync
    function syncUI(snap) {
      const s = snap.state;
      const d = snap.derived;
      const dev = cartridge.devices[s.selectedDevice];
      if (!dev) return;

      document.querySelectorAll('#device-strip .dev-pill').forEach(function (btn) {
        const id = btn.dataset.device;
        const badge = panelState.getDeviceStatusBadge(id);
        const sel = id === s.selectedDevice;
        btn.classList.toggle('is-selected', sel);
        btn.classList.toggle('is-alert', badge.tone === 'alert');
        btn.classList.toggle('is-off', badge.tone === 'off');
        btn.setAttribute('aria-selected', sel ? 'true' : 'false');
      });

      document.getElementById('dev-name').textContent = dev.nameKr;
      document.getElementById('dev-us-name').textContent = dev.usName;
      document.getElementById('dev-zone').textContent = dev.panelZone;

      const statusBadge = document.getElementById('dev-status-badge');
      const statusText = document.getElementById('dev-status-text');
      const statusCode = document.getElementById('dev-status-code');
      statusBadge.classList.remove('is-alert', 'is-off');
      if (snap.statusBadge.tone === 'alert') statusBadge.classList.add('is-alert');
      else if (snap.statusBadge.tone === 'off') statusBadge.classList.add('is-off');
      statusText.textContent = snap.statusBadge.text;
      statusCode.textContent = snap.statusBadge.code;

      const eventOn = snap.isEventActive;
      triggerBtn.textContent = eventOn ? '↺ ' + dev.resetLabel : '⚡ ' + dev.actionLabel;
      triggerBtn.classList.toggle('is-recover', eventOn);

      if (photoToXrayBtn) photoToXrayBtn.hidden = !eventOn;

      vfdSliderBox.classList.toggle('is-visible', dev.id === 'vfd');
      vfdSlider.value = String(s.vfdFrequencyHz);
      vfdFreqVal.textContent = s.vfdFrequencyHz + ' Hz';

      if (lastRenderedDevice !== dev.id) {
        photoViewer.renderDevice(dev);
        lastRenderedDevice = dev.id;
      }

      document.getElementById('wire-up').textContent = dev.upstream;
      document.getElementById('wire-self').textContent = dev.shortLabel;
      document.getElementById('wire-down').textContent = dev.downstream;

      const modeCopy = dev.modes[learningMode] || dev.modes.intuitive;
      document.getElementById('mode-tag-pill').textContent = modeCopy.tag;

      let summaryText = eventOn ? modeCopy.event : modeCopy.normal;
      let cascadeText = eventOn ? dev.eventCascade : dev.normalCascade;
      if (!d.powerLive && dev.id !== 'mccb') {
        summaryText = '메인 차단기(MCCB)가 떨어져 판넬 전체 480V 동력과 24V 제어 전원이 모두 차단된 상태입니다. 좌측에서 MCCB를 먼저 복구하세요.';
        cascadeText = '전원 상실: MCCB(TRIP) → 동력 480V 및 제어 DC 24V 전체 무전압 상태';
      }

      document.getElementById('live-summary').textContent = summaryText;
      const cascadeEl = document.getElementById('cascade-trace');
      cascadeEl.textContent = cascadeText;
      cascadeEl.classList.toggle('is-alert', eventOn || !d.powerLive);

      document.getElementById('pitfall-text').textContent = dev.pitfall;
      document.getElementById('interview-answer').textContent = '"' + dev.interviewAnswer + '"';
    }

    // Build Pillar 02 Reference Sections
    function buildReferenceSection() {
      const vGrid = document.getElementById('voltage-grid');
      if (vGrid) {
        vGrid.innerHTML = '';
        cartridge.voltageTiers.forEach(function (vt) {
          const card = document.createElement('div');
          card.className = 'voltage-card tone-' + vt.tone;
          card.innerHTML =
            '<div class="v-tier">' + vt.tier + '</div>' +
            '<div class="v-us">' + vt.us + '</div>' +
            '<div class="v-kr">' + vt.kr + '</div>' +
            '<div class="v-dev">' + vt.devices + '</div>';
          vGrid.appendChild(card);
        });
      }

      const gallery = document.getElementById('ref-gallery');
      if (gallery) {
        gallery.innerHTML = '';
        cartridge.deviceOrder.forEach(function (id) {
          const dev = cartridge.devices[id];
          const card = document.createElement('article');
          card.className = 'ref-device-card';
          card.innerHTML =
            '<div class="ref-photo-box">' +
            '<span class="ref-group-pill">' + dev.groupLabel + '</span>' +
            '<img src="' + dev.photo + '" alt="' + dev.nameKr + '" loading="lazy" />' +
            '</div>' +
            '<div class="ref-body">' +
            '<span class="ref-us">' + dev.usName + '</span>' +
            '<h3>' + dev.nameKr + '</h3>' +
            '<div class="ref-nick">"' + dev.nickname + '"</div>' +
            '<div class="ref-id-tip"><strong>1초 구분:</strong> ' + dev.quickId + '</div>' +
            '<button type="button" class="btn-ref-jump" data-jump-device="' + id + '">LAB에서 흐름·X-Ray 체험 →</button>' +
            '</div>';
          gallery.appendChild(card);
        });

        gallery.querySelectorAll('[data-jump-device]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            panelState.selectDevice(btn.dataset.jumpDevice);
            setActiveModule('lv1');
            setPillar('lab');
          });
        });
      }

      const cmpGrid = document.getElementById('compare-grid');
      if (cmpGrid) {
        cmpGrid.innerHTML = '';
        cartridge.comparisons.forEach(function (cmp) {
          const card = document.createElement('article');
          card.className = 'compare-card';
          const leftLi = cmp.leftPoints.map(function (p) { return '<li>' + p + '</li>'; }).join('');
          const rightLi = cmp.rightPoints.map(function (p) { return '<li>' + p + '</li>'; }).join('');
          card.innerHTML =
            '<div><div class="cmp-pair">' + cmp.pair + '</div><h4 class="cmp-q">' + cmp.question + '</h4></div>' +
            '<div class="cmp-cols">' +
            '<div class="cmp-col"><h4>' + cmp.leftName + '</h4><ul>' + leftLi + '</ul></div>' +
            '<div class="cmp-col"><h4>' + cmp.rightName + '</h4><ul>' + rightLi + '</ul></div>' +
            '</div>' +
            '<div class="cmp-oneliner">핵심 1줄 정리: ' + cmp.oneLiner + '</div>';
          cmpGrid.appendChild(card);
        });
      }

      // Build US Factory Maintenance English Glossary (19 terms)
      const usData = global.CARTRIDGE_US_TERMS;
      const usCatWrap = document.getElementById('us-terms-cat-pills');
      const usGrid = document.getElementById('us-terms-grid');
      const usSearch = document.getElementById('us-terms-search');
      const usHideBtn = document.getElementById('us-terms-hide-btn');
      if (usData && usCatWrap && usGrid) {
        let activeCat = 'ALL';
        let query = '';
        let hideEnglish = false;

        function renderUsTerms() {
          const q = query.trim().toLowerCase();
          const list = usData.terms.filter(function (t) {
            if (activeCat !== 'ALL' && t.cat !== activeCat) return false;
            if (!q) return true;
            return (
              t.kr.toLowerCase().indexOf(q) !== -1 ||
              t.en.toLowerCase().indexOf(q) !== -1 ||
              t.pron.toLowerCase().indexOf(q) !== -1 ||
              t.desc.toLowerCase().indexOf(q) !== -1 ||
              t.catLabel.toLowerCase().indexOf(q) !== -1
            );
          });

          usGrid.innerHTML = '';
          if (!list.length) {
            usGrid.innerHTML = '<div class="us-terms-empty">검색 결과가 없습니다. 다른 키워드(예: VFD, 컨택터, LOTO)를 입력해 보세요.</div>';
            return;
          }

          list.forEach(function (t) {
            const card = document.createElement('article');
            card.className = 'us-term-card' + (hideEnglish ? ' is-masked' : '');
            card.innerHTML =
              '<div class="us-term-top">' +
              '<span class="us-term-cat cat-' + t.cat + '">' + t.catLabel + '</span>' +
              '<span class="us-term-kr">' + t.kr + '</span>' +
              '</div>' +
              '<button type="button" class="us-term-en-box" title="클릭하여 영문 용어 확인/가리기">' +
              '<span class="us-term-en">' + t.en + '</span>' +
              '<span class="us-term-pron">' + t.pron + '</span>' +
              '<span class="us-term-cover">클릭하여 미국 영문 확인</span>' +
              '</button>' +
              '<p class="us-term-desc">' + t.desc + '</p>';

            const enBtn = card.querySelector('.us-term-en-box');
            if (enBtn) {
              enBtn.addEventListener('click', function () {
                if (!hideEnglish) return;
                card.classList.toggle('is-revealed');
              });
            }
            usGrid.appendChild(card);
          });
        }

        usCatWrap.innerHTML = '';
        usData.categories.forEach(function (cat) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'seg-btn' + (cat.id === 'ALL' ? ' is-active' : '');
          btn.textContent = cat.label;
          btn.addEventListener('click', function () {
            activeCat = cat.id;
            usCatWrap.querySelectorAll('.seg-btn').forEach(function (b) {
              b.classList.toggle('is-active', b === btn);
            });
            renderUsTerms();
          });
          usCatWrap.appendChild(btn);
        });

        if (usSearch) {
          usSearch.addEventListener('input', function (ev) {
            query = ev.target.value || '';
            renderUsTerms();
          });
        }

        if (usHideBtn) {
          usHideBtn.addEventListener('click', function () {
            hideEnglish = !hideEnglish;
            usHideBtn.setAttribute('aria-pressed', hideEnglish ? 'true' : 'false');
            usHideBtn.classList.toggle('is-active-toggle', hideEnglish);
            usHideBtn.textContent = hideEnglish ? '👁 영문 모두 보이기' : '🙈 영문 가리기 (암기 테스트)';
            renderUsTerms();
          });
        }

        renderUsTerms();
      }
    }

    // Merge all 5 levels + US terms quizzes & flashcards for Unified Field Drill
    const lv1Quizzes = cartridge.quizzes.map(function (q) { return Object.assign({ level: 'Lv.1' }, q); });
    const lv1Flashcards = cartridge.flashcards.map(function (c) { return Object.assign({ level: 'Lv.1' }, c); });
    const usQuizzes = (global.CARTRIDGE_US_TERMS && global.CARTRIDGE_US_TERMS.quizzes) || [];
    const usFlashcards = (global.CARTRIDGE_US_TERMS && global.CARTRIDGE_US_TERMS.flashcards) || [];

    const allQuizzes = []
      .concat(global.CARTRIDGE_BASICS.quizzes)
      .concat(lv1Quizzes)
      .concat(global.CARTRIDGE_3PHASE.quizzes)
      .concat(global.CARTRIDGE_MOTORS.quizzes)
      .concat(global.CARTRIDGE_TOOLS_LOTO.quizzes)
      .concat(usQuizzes);

    const allFlashcards = []
      .concat(global.CARTRIDGE_BASICS.flashcards)
      .concat(lv1Flashcards)
      .concat(global.CARTRIDGE_3PHASE.flashcards)
      .concat(global.CARTRIDGE_MOTORS.flashcards)
      .concat(global.CARTRIDGE_TOOLS_LOTO.flashcards)
      .concat(usFlashcards);

    // Bind Global & Course Rail Controls
    document.querySelectorAll('.pillar-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setPillar(btn.dataset.pillar); });
    });

    document.querySelectorAll('#course-rail [data-module]').forEach(function (btn) {
      btn.addEventListener('click', function () { setActiveModule(btn.dataset.module); });
    });

    document.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setLearningMode(btn.dataset.mode); });
    });

    document.querySelectorAll('[data-map-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { setMapView(btn.dataset.mapView); });
    });

    document.querySelectorAll('[data-stage-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { setStageView(btn.dataset.stageView); });
    });

    if (photoToXrayBtn) {
      photoToXrayBtn.addEventListener('click', function () { setStageView('xray'); });
    }
    if (triggerBtn) {
      triggerBtn.addEventListener('click', function () { panelState.toggleDeviceEvent(); });
    }
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', function () { panelState.resetAll(false); });
    }
    if (vfdSlider) {
      vfdSlider.addEventListener('input', function (ev) { panelState.setVfdFrequency(ev.target.value); });
    }

    document.addEventListener('keydown', function (ev) {
      if (activePillar !== 'drill' || ev.code !== 'Space') return;
      const tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      ev.preventDefault();
      const revealBtn = document.getElementById('fc-reveal-btn');
      if (revealBtn) revealBtn.click();
    });

    // Init Unified Drill Controller (Pillar 03)
    const levelToMod = { 'Lv.0': 'lv0', 'Lv.1': 'lv1', 'Lv.2': 'lv2', 'Lv.3': 'lv3', 'Lv.4': 'lv4' };
    global.createDrillController(cartridge, allQuizzes, allFlashcards, function (jumpInfo) {
      const modId = levelToMod[jumpInfo.level] || 'lv1';
      setActiveModule(modId);
      setPillar('lab');
      if (jumpInfo.faultPreset) {
        panelState.applyFaultPreset(jumpInfo.faultPreset);
        setStageView('xray');
      }
    });

    // Initial build & subscription
    buildDeviceStrip();
    buildReferenceSection();
    panelState.subscribe(syncUI);
    syncUI(panelState.getSnapshot());
    setActiveModule('lv1');

    // Lightweight 60fps loop — ONLY draws the currently visible module's canvas!
    let lastTs = performance.now();
    function frame(now) {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      panelState.tick(dt);

      if (activePillar === 'lab') {
        if (activeModule === 'lv0') {
          modBasics.render(dt);
        } else if (activeModule === 'lv1') {
          if (mapView === 'wiring') panelMapCtrl.render(dt);
          if (stageView === 'xray') xrayRenderer.render(dt);
        } else if (activeModule === 'lv2') {
          mod3Phase.render(dt);
        } else if (activeModule === 'lv3') {
          modMotors.render(dt);
        } else if (activeModule === 'lv4') {
          modToolsLoto.render(dt);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
