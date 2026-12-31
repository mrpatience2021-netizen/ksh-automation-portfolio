(function (global) {
  'use strict';

  const STORAGE_KEY = 'electrical_panel_lab_v2_mastery';

  function loadMastery() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('electrical_panel_lab_v1_mastery');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveMastery(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function createDrillController(panelCartridge, allQuizzes, allFlashcards, onJumpToLab) {
    let levelFilter = 'ALL'; // 'ALL' | 'Lv.0' | 'Lv.1' | 'Lv.2' | 'Lv.3' | 'Lv.4'
    let quizIndex = 0;
    let answeredMap = {};
    let fcIndex = 0;
    let fcFlipped = false;
    let fcShowHint = false;
    let fcFilter = 'all'; // 'all' | 'review'
    let mastery = loadMastery();

    const els = {
      levelPillsWrap: document.getElementById('drill-level-pills'),
      quizTotalBadge: document.getElementById('quiz-total-eyebrow'),
      quizCounter: document.getElementById('quiz-counter'),
      quizScoreBadge: document.getElementById('quiz-score-badge'),
      quizSymptom: document.getElementById('quiz-symptom'),
      quizHintBtn: document.getElementById('quiz-hint-btn'),
      quizHintBox: document.getElementById('quiz-hint-box'),
      quizDeviceGrid: document.getElementById('quiz-device-grid'),
      quizFeedback: document.getElementById('quiz-feedback'),
      quizPrevBtn: document.getElementById('quiz-prev-btn'),
      quizNextBtn: document.getElementById('quiz-next-btn'),
      quizResetBtn: document.getElementById('quiz-reset-btn'),

      fcTotalEyebrow: document.getElementById('fc-total-eyebrow'),
      fcProgressText: document.getElementById('fc-progress-text'),
      fcProgressBar: document.getElementById('fc-progress-bar'),
      fcFilterAll: document.getElementById('fc-filter-all'),
      fcFilterReview: document.getElementById('fc-filter-review'),
      fcCategory: document.getElementById('fc-category'),
      fcCounter: document.getElementById('fc-counter'),
      fcQuestion: document.getElementById('fc-question'),
      fcHintBtn: document.getElementById('fc-hint-btn'),
      fcHintText: document.getElementById('fc-hint-text'),
      fcAnswerWrap: document.getElementById('fc-answer-wrap'),
      fcAnswer: document.getElementById('fc-answer'),
      fcRevealBtn: document.getElementById('fc-reveal-btn'),
      fcMarkKnownBtn: document.getElementById('fc-mark-known'),
      fcMarkReviewBtn: document.getElementById('fc-mark-review'),
      fcPrevBtn: document.getElementById('fc-prev-btn'),
      fcNextBtn: document.getElementById('fc-next-btn')
    };

    function getQuizzes() {
      if (levelFilter === 'ALL') return allQuizzes;
      return allQuizzes.filter(function (q) { return q.level === levelFilter; });
    }

    function getFilteredFlashcards() {
      const byLevel = levelFilter === 'ALL'
        ? allFlashcards
        : allFlashcards.filter(function (c) { return c.level === levelFilter; });
      if (fcFilter === 'review') {
        const list = byLevel.filter(function (c) { return mastery[c.id] !== 'known'; });
        return list.length ? list : byLevel;
      }
      return byLevel;
    }

    function renderQuiz() {
      const quizzes = getQuizzes();
      if (!quizzes.length) return;
      if (quizIndex >= quizzes.length) quizIndex = 0;
      if (quizIndex < 0) quizIndex = quizzes.length - 1;
      const q = quizzes[quizIndex];
      const answered = answeredMap[q.id];

      if (els.quizTotalBadge) {
        els.quizTotalBadge.textContent = 'TROUBLESHOOTING QUIZ · ' + quizzes.length + ' MISSIONS (' + (levelFilter === 'ALL' ? '전 레벨' : levelFilter) + ')';
      }
      if (els.quizCounter) els.quizCounter.textContent = '[' + q.level + '] MISSION ' + (quizIndex + 1) + ' / ' + quizzes.length;
      if (els.quizScoreBadge) {
        let solved = 0;
        let correctCnt = 0;
        quizzes.forEach(function (item) {
          if (answeredMap[item.id]) {
            solved += 1;
            if (answeredMap[item.id].correct) correctCnt += 1;
          }
        });
        els.quizScoreBadge.textContent = '정답 ' + correctCnt + ' / ' + solved + ' 완료';
      }
      if (els.quizSymptom) els.quizSymptom.textContent = q.symptom;
      if (els.quizHintBox) {
        els.quizHintBox.textContent = q.hint;
        els.quizHintBox.hidden = true;
      }

      if (els.quizDeviceGrid) {
        els.quizDeviceGrid.innerHTML = '';
        if (q.options && Array.isArray(q.options)) {
          // 4-Choice Concept / Scenario Cards (Lv.0, Lv.2, Lv.3, Lv.4)
          els.quizDeviceGrid.className = 'quiz-options-grid';
          q.options.forEach(function (opt, idx) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-opt-btn';
            if (answered) {
              btn.disabled = true;
              if (opt.id === q.answerId) btn.classList.add('is-correct');
              else if (opt.id === answered.pickedId) btn.classList.add('is-wrong');
            }
            btn.innerHTML =
              '<span class="qopt-letter">' + String.fromCharCode(65 + idx) + '</span>' +
              '<div class="qopt-body"><strong>' + opt.label + '</strong><span>' + (opt.sub || '') + '</span></div>';
            btn.addEventListener('click', function () {
              if (answeredMap[q.id]) return;
              answeredMap[q.id] = { pickedId: opt.id, correct: opt.id === q.answerId };
              renderQuiz();
            });
            els.quizDeviceGrid.appendChild(btn);
          });
        } else {
          // 7-Device Photo Selector Grid (Lv.1)
          els.quizDeviceGrid.className = 'quiz-device-grid';
          panelCartridge.deviceOrder.forEach(function (devId) {
            const dev = panelCartridge.devices[devId];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-device-btn';
            btn.dataset.device = devId;

            if (answered) {
              btn.disabled = true;
              if (devId === q.answerId) btn.classList.add('is-correct');
              else if (devId === answered.pickedId) btn.classList.add('is-wrong');
            }

            btn.innerHTML =
              '<img src="' + dev.photo + '" alt="' + dev.shortLabel + '" loading="lazy" />' +
              '<span class="qdev-code">' + dev.shortLabel + '</span>' +
              '<span class="qdev-sub">' + dev.usName.split(' ')[0] + '</span>';

            btn.addEventListener('click', function () {
              if (answeredMap[q.id]) return;
              answeredMap[q.id] = { pickedId: devId, correct: devId === q.answerId };
              renderQuiz();
            });

            els.quizDeviceGrid.appendChild(btn);
          });
        }
      }

      if (els.quizFeedback) {
        if (!answered) {
          els.quizFeedback.hidden = true;
          els.quizFeedback.innerHTML = '';
        } else {
          els.quizFeedback.hidden = false;
          els.quizFeedback.className = 'quiz-feedback ' + (answered.correct ? 'is-correct' : 'is-wrong');
          let answerName = '';
          if (q.options) {
            const ansOpt = q.options.find(function (o) { return o.id === q.answerId; });
            answerName = ansOpt ? ansOpt.label : '';
          } else {
            const ansDev = panelCartridge.devices[q.answerId];
            answerName = ansDev ? ansDev.nameKr : '';
          }

          const jumpHtml = q.faultPreset
            ? '<button type="button" class="btn-inline-lab" id="qf-jump-lab">LAB에서 이 고장 직접 재현하기 →</button>'
            : '<button type="button" class="btn-inline-lab" id="qf-jump-level">' + q.level + ' 시뮬레이터로 이동 →</button>';

          els.quizFeedback.innerHTML =
            '<div class="qf-head">' +
            '<strong>' + (answered.correct ? '✓ 정답입니다!' : '✗ 아쉽습니다! 정답: ' + answerName) + '</strong>' +
            jumpHtml +
            '</div>' +
            '<p>' + q.explanation + '</p>';

          const jumpLabBtn = document.getElementById('qf-jump-lab');
          if (jumpLabBtn) {
            jumpLabBtn.addEventListener('click', function () {
              if (typeof onJumpToLab === 'function') onJumpToLab({ level: 'Lv.1', faultPreset: q.faultPreset });
            });
          }
          const jumpLevelBtn = document.getElementById('qf-jump-level');
          if (jumpLevelBtn) {
            jumpLevelBtn.addEventListener('click', function () {
              if (typeof onJumpToLab === 'function') onJumpToLab({ level: q.level });
            });
          }
        }
      }
    }

    function renderFlashcard() {
      const levelCards = levelFilter === 'ALL'
        ? allFlashcards
        : allFlashcards.filter(function (c) { return c.level === levelFilter; });
      const knownCount = levelCards.filter(function (c) { return mastery[c.id] === 'known'; }).length;
      const pct = levelCards.length ? Math.round((knownCount / levelCards.length) * 100) : 0;

      if (els.fcTotalEyebrow) {
        els.fcTotalEyebrow.textContent = 'INTERVIEW FLASHCARDS · ' + levelCards.length + ' CARDS (' + (levelFilter === 'ALL' ? '전 레벨' : levelFilter) + ')';
      }
      if (els.fcProgressText) els.fcProgressText.textContent = '암기 완료 ' + knownCount + ' / ' + levelCards.length + ' (' + pct + '%)';
      if (els.fcProgressBar) els.fcProgressBar.style.width = pct + '%';

      const list = getFilteredFlashcards();
      if (!list.length) return;
      if (fcIndex >= list.length) fcIndex = 0;
      if (fcIndex < 0) fcIndex = list.length - 1;
      const card = list[fcIndex];

      const status = mastery[card.id] || 'unseen';
      if (els.fcFilterAll) els.fcFilterAll.classList.toggle('is-active', fcFilter === 'all');
      if (els.fcFilterReview) els.fcFilterReview.classList.toggle('is-active', fcFilter === 'review');

      if (els.fcCategory) els.fcCategory.textContent = card.category;
      if (els.fcCounter) els.fcCounter.textContent = (fcIndex + 1) + ' / ' + list.length + (status === 'known' ? ' · 암기 완료' : (status === 'review' ? ' · 복습 표시' : ''));
      if (els.fcQuestion) els.fcQuestion.textContent = card.question;
      if (els.fcHintText) {
        els.fcHintText.textContent = '키워드 힌트: ' + card.hint;
        els.fcHintText.hidden = !fcShowHint;
      }
      if (els.fcAnswer) els.fcAnswer.textContent = card.answer;
      if (els.fcAnswerWrap) els.fcAnswerWrap.hidden = !fcFlipped;
      if (els.fcRevealBtn) els.fcRevealBtn.textContent = fcFlipped ? '모범 답변 숨기기' : '15초 모범 답변 보기 (Space)';

      if (els.fcMarkKnownBtn) els.fcMarkKnownBtn.classList.toggle('is-active', status === 'known');
      if (els.fcMarkReviewBtn) els.fcMarkReviewBtn.classList.toggle('is-active', status === 'review');
    }

    // Bind Level Filter Pills
    if (els.levelPillsWrap) {
      els.levelPillsWrap.querySelectorAll('[data-drill-level]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          levelFilter = btn.dataset.drillLevel;
          els.levelPillsWrap.querySelectorAll('[data-drill-level]').forEach(function (b) {
            b.classList.toggle('is-active', b.dataset.drillLevel === levelFilter);
          });
          quizIndex = 0;
          fcIndex = 0;
          fcFlipped = false;
          fcShowHint = false;
          renderQuiz();
          renderFlashcard();
        });
      });
    }

    // Bind Quiz controls
    if (els.quizHintBtn) {
      els.quizHintBtn.addEventListener('click', function () {
        if (els.quizHintBox) els.quizHintBox.hidden = !els.quizHintBox.hidden;
      });
    }
    if (els.quizPrevBtn) {
      els.quizPrevBtn.addEventListener('click', function () {
        const list = getQuizzes();
        quizIndex = (quizIndex - 1 + list.length) % list.length;
        renderQuiz();
      });
    }
    if (els.quizNextBtn) {
      els.quizNextBtn.addEventListener('click', function () {
        const list = getQuizzes();
        quizIndex = (quizIndex + 1) % list.length;
        renderQuiz();
      });
    }
    if (els.quizResetBtn) {
      els.quizResetBtn.addEventListener('click', function () {
        quizIndex = 0;
        answeredMap = {};
        renderQuiz();
      });
    }

    // Bind Flashcard controls
    if (els.fcFilterAll) {
      els.fcFilterAll.addEventListener('click', function () {
        fcFilter = 'all';
        fcIndex = 0;
        fcFlipped = false;
        fcShowHint = false;
        renderFlashcard();
      });
    }
    if (els.fcFilterReview) {
      els.fcFilterReview.addEventListener('click', function () {
        fcFilter = 'review';
        fcIndex = 0;
        fcFlipped = false;
        fcShowHint = false;
        renderFlashcard();
      });
    }
    if (els.fcHintBtn) {
      els.fcHintBtn.addEventListener('click', function () {
        fcShowHint = !fcShowHint;
        renderFlashcard();
      });
    }
    if (els.fcRevealBtn) {
      els.fcRevealBtn.addEventListener('click', function () {
        fcFlipped = !fcFlipped;
        renderFlashcard();
      });
    }
    if (els.fcMarkKnownBtn) {
      els.fcMarkKnownBtn.addEventListener('click', function () {
        const list = getFilteredFlashcards();
        const card = list[fcIndex];
        if (!card) return;
        mastery[card.id] = 'known';
        saveMastery(mastery);
        fcFlipped = false;
        fcShowHint = false;
        const nextList = getFilteredFlashcards();
        fcIndex = nextList.length ? (fcIndex + 1) % nextList.length : 0;
        renderFlashcard();
      });
    }
    if (els.fcMarkReviewBtn) {
      els.fcMarkReviewBtn.addEventListener('click', function () {
        const list = getFilteredFlashcards();
        const card = list[fcIndex];
        if (!card) return;
        mastery[card.id] = 'review';
        saveMastery(mastery);
        fcFlipped = false;
        fcShowHint = false;
        const nextList = getFilteredFlashcards();
        fcIndex = nextList.length ? (fcIndex + 1) % nextList.length : 0;
        renderFlashcard();
      });
    }
    if (els.fcPrevBtn) {
      els.fcPrevBtn.addEventListener('click', function () {
        const list = getFilteredFlashcards();
        fcIndex = (fcIndex - 1 + list.length) % list.length;
        fcFlipped = false;
        fcShowHint = false;
        renderFlashcard();
      });
    }
    if (els.fcNextBtn) {
      els.fcNextBtn.addEventListener('click', function () {
        const list = getFilteredFlashcards();
        fcIndex = (fcIndex + 1) % list.length;
        fcFlipped = false;
        fcShowHint = false;
        renderFlashcard();
      });
    }

    renderQuiz();
    renderFlashcard();

    return { renderQuiz, renderFlashcard };
  }

  global.createDrillController = createDrillController;
})(window);
