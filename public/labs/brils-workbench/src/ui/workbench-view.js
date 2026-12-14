// .jspf Block Tree Workbench + Real-Time Hardware Linter + 3D Lab Bridge View

import { APIS, IO_REFERENCE } from '../data/apis-204.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';
import { escapeHtml, highlightLua, copyText, downloadFile, launchIn3DLab, showToast, tagCss, tagShort } from './utils.js';

const QUICK_CHIPS = [
  { label: 'movel', code: 'movel(target_pose, 0.25, 0.25)' },
  { label: 'movej_pose2', code: 'movej_pose2(home_3, 0.5, 0.5)' },
  { label: 'pose_trans(Tool -Z)', code: 'apr = pose_trans(target_pose, {0, 0, -0.05, 0, 0, 0})' },
  { label: 'pose_trans(uf1 +Z)', code: 'apr = pose_trans({x_offs, y_offs, 0.05 + z_offs, 0, 0, 0}, p1000)' },
  { label: 'sleep(ms)', code: 'sleep(1000)' },
  { label: 'RG2 Modbus', code: 'modbus_write("RG2_CMD", 1)' },
  { label: 'MG10 Modbus', code: 'modbus_write("MG10_CMD", 1)' },
  { label: 'socket_open', code: 'socket_open("192.168.2.55", 5000, "sock1", 3000)' },
  { label: 'socket_read', code: 'cmd = socket_read_string(200, "(", ")", "sock1", 3000)' },
  { label: 'str_split', code: 'data = str_split(cmd, ",")' },
  { label: 'DIO OUT', code: 'set_standard_digital_out(1, true)' },
  { label: 'get_value', code: 'get_value("start")' }
];

export function findTaskLocation(tasks, id, parent = null) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) return { list: tasks, index: i, task: tasks[i], parent };
    if (Array.isArray(tasks[i].tasks)) {
      const found = findTaskLocation(tasks[i].tasks, id, tasks[i]);
      if (found) return found;
    }
  }
  return null;
}

export function renderWorkbenchView(rootEl, state, actions) {
  if (!state.project) return;
  const p = state.project;
  const flat = BRILS_ENGINE.flattenTasks(p.tasks);

  rootEl.innerHTML = `
    <div class="workbench-layout">
      <!-- Left: Block Tree + Variables + Quick I/O -->
      <aside class="wb-left">
        <div class="wb-project-bar">
          <input id="wb-filename" class="input-inline" value="${escapeHtml(p.fileName)}" aria-label="JSPF 파일명" />
          <label class="check-inline" title="Main 모듈 반복 실행 (repeat)">
            <input id="wb-repeat" type="checkbox" ${p.repeat ? 'checked' : ''} />
            <span>반복</span>
          </label>
        </div>

        <div class="subtab-bar">
          <button class="subtab-btn ${state.wbLeftTab === 'blocks' ? 'active' : ''}" data-wbleft="blocks">블록 <span id="cnt-blocks" class="mini-badge">${flat.length}</span></button>
          <button class="subtab-btn ${state.wbLeftTab === 'vars' ? 'active' : ''}" data-wbleft="vars">변수 <span id="cnt-vars" class="mini-badge">${p.localVars.length + p.globalVars.length}</span></button>
          <button class="subtab-btn ${state.wbLeftTab === 'saved' ? 'active' : ''}" data-wbleft="saved">보관함 <span id="cnt-saved" class="mini-badge">${(state.savedFlows || []).length}</span></button>
          <button class="subtab-btn ${state.wbLeftTab === 'io' ? 'active' : ''}" data-wbleft="io">I/O</button>
        </div>

        <div id="wbleft-blocks" class="wb-subpane ${state.wbLeftTab === 'blocks' ? 'active' : ''}">
          <div class="add-block-bar">
            <select id="new-block-tag" class="select-sm" aria-label="추가할 블록 타입">
              <optgroup label="초록 · 기본 (Basic)">
                <option value="Script">Script · Lua 스크립트</option>
                <option value="Set">Set · DO/변수 출력</option>
                <option value="Wait">Wait · 시간/DI 대기</option>
                <option value="SetLoad">SetLoad · 페이로드</option>
                <option value="Group">Group · 블록 그룹</option>
              </optgroup>
              <optgroup label="파랑 · 기본(흐름)">
                <option value="Label">Label · 점프 이정표</option>
                <option value="Goto">Goto · 레이블 점프</option>
                <option value="If">If · 조건 분기</option>
                <option value="Elsif">Elsif · 추가 조건</option>
                <option value="Else">Else · 그 외</option>
                <option value="While">While · 반복 루프</option>
              </optgroup>
              <optgroup label="청록 · 이동 (Motion)">
                <option value="MoveL">MoveL · 직선 이동</option>
                <option value="MoveJ">MoveJ · 관절 이동</option>
              </optgroup>
              <optgroup label="보라 · 뉴스레터(통신)">
                <option value="SocketOpen">SocketOpen · 소켓 열기</option>
                <option value="SocketSend">SocketSend · 소켓 송신</option>
                <option value="SocketRecv">SocketRecv · 소켓 수신</option>
              </optgroup>
              <optgroup label="주황 · 고급 (Advanced)">
                <option value="Pallet">Pallet · 팔레트/디팔레트</option>
                <option value="CollisionDetect">CollisionDetect · 충돌 감지</option>
                <option value="Subprogram">Subprogram · 하위 프로그램</option>
              </optgroup>
            </select>
            <button id="btn-add-block" class="btn btn-primary btn-sm">추가</button>
          </div>
          <div id="block-tree" class="block-tree"></div>
        </div>

        <div id="wbleft-saved" class="wb-subpane ${state.wbLeftTab === 'saved' ? 'active' : ''}">
          <div class="wb-saved-head">
            <button id="btn-save-current-flow" class="btn btn-primary btn-sm" style="width:100%;">현재 플로우 보관함에 저장</button>
          </div>
          <div id="wb-saved-list" class="wb-saved-list"></div>
        </div>

        <div id="wbleft-vars" class="wb-subpane ${state.wbLeftTab === 'vars' ? 'active' : ''}">
          <div class="var-scope-switch">
            <button class="scope-btn ${state.varScope === 'local' ? 'active' : ''}" data-scope="local">지역 (.jspf)</button>
            <button class="scope-btn ${state.varScope === 'global' ? 'active' : ''}" data-scope="global">글로벌 (values.json)</button>
          </div>
          <div class="var-add-form">
            <input id="new-var-name" class="input-sm" placeholder="변수명 (예: wk_cnt)" />
            <select id="new-var-type" class="select-sm">
              <option value="0">Boolean</option>
              <option value="1">Number</option>
              <option value="4">Pose</option>
              <option value="5">Joint</option>
            </select>
            <button id="btn-add-var" class="btn btn-primary btn-sm">추가</button>
          </div>
          <div id="var-list" class="var-list"></div>
        </div>

        <div id="wbleft-io" class="wb-subpane ${state.wbLeftTab === 'io' ? 'active' : ''}">
          <div id="quick-io-summary" class="quick-io-box"></div>
        </div>
      </aside>

      <!-- Center: Active Block Editor + JSON Preview -->
      <section class="wb-center">
        <div class="editor-head">
          <div class="editor-head-left">
            <span id="ed-block-badge" class="tag-badge tag-code">CODE</span>
            <input id="ed-block-comment" class="input-comment" placeholder="블록 설명 입력..." />
          </div>
          <div class="editor-mode-toggle">
            <button class="mode-btn ${state.edMode === 'code' ? 'active' : ''}" data-edmode="code">Lua 편집</button>
            <button class="mode-btn ${state.edMode === 'jspf' ? 'active' : ''}" data-edmode="jspf">.jspf JSON</button>
            <button class="mode-btn ${state.edMode === 'values' ? 'active' : ''}" data-edmode="values">values.json</button>
          </div>
        </div>

        <div id="ed-view-code" class="ed-view ${state.edMode === 'code' ? 'active' : ''}">
          <div id="ed-special-controls" class="special-controls"></div>
          <div class="quick-insert-bar" id="quick-insert-chips">
            ${QUICK_CHIPS.map((c, idx) => `<button class="snip-chip" data-qidx="${idx}">+ ${escapeHtml(c.label)}</button>`).join('')}
          </div>
          <div class="code-editor-wrap">
            <pre id="code-gutter" class="code-gutter" aria-hidden="true">1</pre>
            <textarea id="code-textarea" class="code-textarea" spellcheck="false" placeholder="-- 여기에 BRILS Lua 스크립트를 입력하세요..."></textarea>
          </div>
          <div class="editor-foot">
            <span id="ed-cursor-pos" class="mono-num">Ln 1, Col 1</span>
            <span class="ed-hint">규격: m · m/s · rad · 1-based I/O · <span id="custom-fn-count">사용자 함수 0개</span></span>
          </div>
        </div>

        <div id="ed-view-jspf" class="ed-view ${state.edMode === 'jspf' ? 'active' : ''}">
          <div class="json-toolbar">
            <span><strong>br-studio.pages.dev</strong> 100% 호환 <code>.jspf</code> JSON 스키마</span>
            <div class="btn-row">
              <button id="btn-copy-jspf" class="btn btn-ghost btn-sm">JSON 복사</button>
              <button id="btn-dl-jspf-only" class="btn btn-primary btn-sm">.jspf 다운로드</button>
            </div>
          </div>
          <pre id="json-jspf-preview" class="json-preview"></pre>
        </div>

        <div id="ed-view-values" class="ed-view ${state.edMode === 'values' ? 'active' : ''}">
          <div class="json-toolbar">
            <span>글로벌 변수 파일 <code>values.json</code> (네이티브 JSON 타입)</span>
            <div class="btn-row">
              <button id="btn-copy-values" class="btn btn-ghost btn-sm">JSON 복사</button>
              <button id="btn-dl-values-only" class="btn btn-primary btn-sm">values.json 다운로드</button>
            </div>
          </div>
          <pre id="json-values-preview" class="json-preview"></pre>
        </div>
      </section>

      <!-- Right: Live Linter + 3D Bridge -->
      <aside class="wb-right">
        <div class="subtab-bar">
          <button class="subtab-btn ${state.wbRightTab === 'lint' ? 'active' : ''}" data-wbright="lint">실시간 린터 <span id="cnt-lint-right" class="mini-badge">0</span></button>
          <button class="subtab-btn ${state.wbRightTab === 'bridge3d' ? 'active' : ''}" data-wbright="bridge3d">3D 랩 브리지</button>
        </div>

        <div id="wbright-lint" class="wb-subpane ${state.wbRightTab === 'lint' ? 'active' : ''}">
          <div id="lint-summary" class="lint-summary"></div>
          <div id="lint-list" class="lint-list"></div>
        </div>

        <div id="wbright-bridge3d" class="wb-subpane ${state.wbRightTab === 'bridge3d' ? 'active' : ''}">
          <div id="bridge-status" class="bridge-status"></div>
          <div class="bridge-actions">
            <button id="btn-copy-3d" class="btn btn-ghost btn-sm">3D 코드 복사</button>
            <button id="btn-launch-3d" class="btn btn-emerald btn-sm">3D 랩에서 실행</button>
          </div>
          <div id="bridge-diff" class="bridge-diff"></div>
          <pre id="bridge-code-preview" class="bridge-code"></pre>
        </div>
      </aside>
    </div>
  `;

  // Wire project meta
  rootEl.querySelector('#wb-filename').addEventListener('input', (e) => {
    state.project.fileName = e.target.value;
    updateJsonPreviews(rootEl, state);
  });
  rootEl.querySelector('#wb-repeat').addEventListener('change', (e) => {
    state.project.repeat = e.target.checked;
    updateJsonPreviews(rootEl, state);
  });

  // Left/Right subtabs
  rootEl.querySelectorAll('[data-wbleft]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.wbLeftTab = btn.dataset.wbleft;
      renderWorkbenchView(rootEl, state, actions);
    });
  });
  rootEl.querySelectorAll('[data-wbright]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.wbRightTab = btn.dataset.wbright;
      renderWorkbenchView(rootEl, state, actions);
    });
  });
  rootEl.querySelectorAll('[data-edmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.edMode = btn.dataset.edmode;
      renderWorkbenchView(rootEl, state, actions);
    });
  });
  rootEl.querySelectorAll('[data-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.varScope = btn.dataset.scope;
      renderWorkbenchView(rootEl, state, actions);
    });
  });

  // Add block
  rootEl.querySelector('#btn-add-block').addEventListener('click', () => {
    const tag = rootEl.querySelector('#new-block-tag').value;
    const newTask = BRILS_ENGINE.createEmptyTask(tag);
    const loc = state.selectedBlockId ? findTaskLocation(state.project.tasks, state.selectedBlockId) : null;
    if (loc && ['If', 'Elsif', 'Else', 'While', 'Group', 'Pallet'].includes(loc.task.tag) && ['Script', 'Set', 'Wait', 'MoveJ', 'MoveL', 'If'].includes(tag)) {
      loc.task.tasks = loc.task.tasks || [];
      loc.task.tasks.push(newTask);
    } else if (loc) {
      loc.list.splice(loc.index + 1, 0, newTask);
    } else {
      state.project.tasks.push(newTask);
    }
    state.selectedBlockId = newTask.id;
    renderWorkbenchView(rootEl, state, actions);
    showToast(`${tagShort(tag)} 블록을 추가했습니다.`);
  });

  // Add var
  rootEl.querySelector('#btn-add-var').addEventListener('click', () => {
    const nameInp = rootEl.querySelector('#new-var-name');
    const name = nameInp.value.trim();
    const type = Number(rootEl.querySelector('#new-var-type').value);
    if (!/^[A-Za-z_]\w*$/.test(name)) {
      showToast('변수명은 영문/밑줄로 시작해야 합니다 (예: wk_cnt).');
      return;
    }
    if (state.varScope === 'local') {
      state.project.localVars.push({ name, type, valueInit: BRILS_ENGINE.defaultInitString(type) });
    } else {
      const native = BRILS_ENGINE.parseNativeValue(type, BRILS_ENGINE.defaultInitString(type));
      state.project.globalVars.push({ name, type, persistent: false, value: native, valueInit: native, desc: '' });
    }
    nameInp.value = '';
    renderWorkbenchView(rootEl, state, actions);
  });

  // Quick insert chips
  rootEl.querySelectorAll('.snip-chip').forEach(btn => {
    btn.addEventListener('click', () => insertTextIntoActiveEditor(rootEl, QUICK_CHIPS[Number(btn.dataset.qidx)].code));
  });

  // Editor comment & textarea
  const commentEl = rootEl.querySelector('#ed-block-comment');
  commentEl.addEventListener('input', (e) => {
    const loc = findTaskLocation(state.project.tasks, state.selectedBlockId);
    if (loc && loc.task.params) {
      loc.task.params.comment = e.target.value;
      renderBlockTreeList(rootEl, state, actions);
      updateJsonPreviews(rootEl, state);
    }
  });

  const ta = rootEl.querySelector('#code-textarea');
  ta.addEventListener('input', () => {
    const loc = findTaskLocation(state.project.tasks, state.selectedBlockId);
    if (!loc) return;
    const t = loc.task;
    if (t.tag === 'Script') t.params.val = ta.value;
    else if (t.tag === 'If' || t.tag === 'Elsif' || t.tag === 'While') { t.params.expr = ta.value.trim(); t.params.val = ta.value.trim(); }
    else if (t.tag === 'Start') { try { t.params = JSON.parse(ta.value); } catch {} }
    syncGutter(rootEl);
    renderBlockTreeList(rootEl, state, actions);
    updateLinterAndBridge(rootEl, state, actions);
    updateJsonPreviews(rootEl, state);
  });
  ta.addEventListener('scroll', () => {
    rootEl.querySelector('#code-gutter').scrollTop = ta.scrollTop;
  });
  const updateCursor = () => {
    const before = ta.value.slice(0, ta.selectionStart || 0);
    const lines = before.split('\n');
    rootEl.querySelector('#ed-cursor-pos').textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
  };
  ta.addEventListener('keyup', updateCursor);
  ta.addEventListener('click', updateCursor);

  // JSON preview buttons
  rootEl.querySelector('#btn-copy-jspf').addEventListener('click', () => {
    copyText(JSON.stringify(BRILS_ENGINE.buildJspfObject(state.project), null, 2), '.jspf JSON을 복사했습니다.');
  });
  rootEl.querySelector('#btn-dl-jspf-only').addEventListener('click', () => {
    const obj = BRILS_ENGINE.buildJspfObject(state.project);
    downloadFile(obj.name, JSON.stringify(obj));
    showToast(`${obj.name} 다운로드 완료!`);
  });
  rootEl.querySelector('#btn-copy-values').addEventListener('click', () => {
    copyText(JSON.stringify(BRILS_ENGINE.buildValuesObject(state.project.globalVars), null, 2), 'values.json을 복사했습니다.');
  });
  rootEl.querySelector('#btn-dl-values-only').addEventListener('click', () => {
    downloadFile('values.json', JSON.stringify(BRILS_ENGINE.buildValuesObject(state.project.globalVars)));
    showToast('values.json 다운로드 완료!');
  });

  // 3D Bridge buttons
  rootEl.querySelector('#btn-copy-3d').addEventListener('click', () => {
    const tr = BRILS_ENGINE.translateTo3DLab(state.project);
    copyText(tr.code, '3D 랩용 변환 Lua 코드를 복사했습니다.');
  });
  rootEl.querySelector('#btn-launch-3d').addEventListener('click', () => launchIn3DLab(state.project));

  // Initial inner renders
  renderBlockTreeList(rootEl, state, actions);
  renderVarItems(rootEl, state, actions);
  renderSavedFlowsList(rootEl, state, actions);
  renderQuickIo(rootEl, actions);
  syncActiveEditor(rootEl, state, actions);
  updateLinterAndBridge(rootEl, state, actions);
  updateJsonPreviews(rootEl, state);

  const saveCurBtn = rootEl.querySelector('#btn-save-current-flow');
  if (saveCurBtn) {
    saveCurBtn.addEventListener('click', () => {
      actions.saveFlowToLibrary(state.project);
      renderSavedFlowsList(rootEl, state, actions);
    });
  }
}

function renderSavedFlowsList(rootEl, state, actions) {
  const listEl = rootEl.querySelector('#wb-saved-list');
  const cntEl = rootEl.querySelector('#cnt-saved');
  const items = state.savedFlows || [];
  if (cntEl) cntEl.textContent = items.length;
  if (!listEl) return;

  if (!items.length) {
    listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--fg-muted);font-size:12px;line-height:1.5;">
      아직 저장된 플로우가 없습니다.<br/>[1. 상황별 플로우 빌더]나 위 버튼에서<br/>자주 쓰는 현장 조합을 쌓아 두세요.
    </div>`;
    return;
  }

  listEl.innerHTML = items.map(item => `
    <div class="wb-saved-item">
      <div class="wb-saved-top">
        <strong>${escapeHtml(item.title)}</strong>
        <button class="icon-btn" data-sfdel="${item.id}" title="삭제">×</button>
      </div>
      <div class="wb-saved-meta">${escapeHtml(item.fileName)} · ${escapeHtml(item.savedAt)}</div>
      <button class="btn btn-ghost btn-xs" data-sfload="${item.id}" style="width:100%;margin-top:6px;">불러와서 편집</button>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-sfload]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = (state.savedFlows || []).find(x => x.id === btn.dataset.sfload);
      if (!found) return;
      actions.loadProjectIntoWorkbench(found.project, false);
      state.wbLeftTab = 'blocks';
      renderWorkbenchView(rootEl, state, actions);
      showToast(`"${found.title}" 플로우를 불러왔습니다.`);
    });
  });

  listEl.querySelectorAll('[data-sfdel]').forEach(btn => {
    btn.addEventListener('click', () => {
      actions.deleteSavedFlow(btn.dataset.sfdel);
      renderSavedFlowsList(rootEl, state, actions);
    });
  });
}

export function insertTextIntoActiveEditor(rootEl, snippet) {
  const ta = rootEl.querySelector('#code-textarea');
  if (!ta || ta.disabled) {
    showToast('CODE 또는 IF 블록을 선택한 상태에서 삽입할 수 있습니다.');
    return;
  }
  const start = ta.selectionStart || 0;
  const end = ta.selectionEnd || 0;
  ta.value = ta.value.slice(0, start) + snippet + ta.value.slice(end);
  ta.focus();
  ta.selectionStart = ta.selectionEnd = start + snippet.length;
  ta.dispatchEvent(new Event('input'));
  showToast(`삽입됨: ${snippet.trim().slice(0, 32)}`);
}

function syncGutter(rootEl) {
  const ta = rootEl.querySelector('#code-textarea');
  const lines = (ta.value || '').split('\n').length;
  let out = '';
  for (let i = 1; i <= Math.max(1, lines); i++) out += i + '\n';
  rootEl.querySelector('#code-gutter').textContent = out;
}

function renderBlockTreeList(rootEl, state, actions) {
  const flat = BRILS_ENGINE.flattenTasks(state.project.tasks);
  const cntEl = rootEl.querySelector('#cnt-blocks');
  if (cntEl) cntEl.textContent = flat.length;

  const el = rootEl.querySelector('#block-tree');
  el.innerHTML = flat.map(({ task, depth }) => {
    const active = task.id === state.selectedBlockId;
    const title = task.tag === 'Start'
      ? '시작 (Start)'
      : task.tag === 'Subprogram'
        ? (task.params.name || 'Sub_Program.jspf')
        : (task.params.comment || task.tag);
    const sub = task.tag === 'If' || task.tag === 'Elsif'
      ? (task.params.expr || task.params.val || '')
      : task.tag === 'Script'
        ? ((task.params.val || '').split(/\r?\n/).find(l => l.trim()) || '')
        : '';
    return `
      <div class="block-node ${active ? 'active' : ''} ${task.disabled ? 'disabled' : ''} ${depth > 0 ? 'child' : ''}" data-bid="${task.id}">
        <div class="block-row-top">
          <div class="block-row-left">
            <span class="tag-badge ${tagCss(task.tag)}">${tagShort(task.tag)}</span>
            <span class="block-title">${escapeHtml(title)}</span>
          </div>
          <div class="block-actions">
            <button class="icon-btn" data-act="up" data-bid="${task.id}" title="위로 이동">▲</button>
            <button class="icon-btn" data-act="down" data-bid="${task.id}" title="아래로 이동">▼</button>
            <button class="icon-btn" data-act="dup" data-bid="${task.id}" title="블록 복제">⧉</button>
            <button class="icon-btn" data-act="toggle" data-bid="${task.id}" title="활성/비활성">${task.disabled ? 'OFF' : 'ON'}</button>
            ${task.tag !== 'Start' ? `<button class="icon-btn" data-act="del" data-bid="${task.id}" title="삭제">×</button>` : ''}
          </div>
        </div>
        ${sub ? `<div class="block-sub">${escapeHtml(sub)}</div>` : ''}
      </div>
    `;
  }).join('');

  el.querySelectorAll('.block-node').forEach(node => {
    node.addEventListener('click', (e) => {
      if (e.target.closest('.icon-btn')) return;
      state.selectedBlockId = node.dataset.bid;
      renderWorkbenchView(rootEl, state, actions);
    });
  });

  el.querySelectorAll('.icon-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bid = btn.dataset.bid;
      const act = btn.dataset.act;
      const loc = findTaskLocation(state.project.tasks, bid);
      if (!loc) return;
      if (act === 'up' && loc.index > 0) {
        [loc.list[loc.index - 1], loc.list[loc.index]] = [loc.list[loc.index], loc.list[loc.index - 1]];
      } else if (act === 'down' && loc.index < loc.list.length - 1) {
        [loc.list[loc.index + 1], loc.list[loc.index]] = [loc.list[loc.index], loc.list[loc.index + 1]];
      } else if (act === 'dup') {
        const copy = JSON.parse(JSON.stringify(loc.task));
        delete copy.id;
        if (copy.tasks) copy.tasks.forEach(c => delete c.id);
        const cloned = BRILS_ENGINE.cloneTaskWithIds(copy);
        loc.list.splice(loc.index + 1, 0, cloned);
        state.selectedBlockId = cloned.id;
        showToast('블록을 복제했습니다.');
      } else if (act === 'toggle') {
        loc.task.disabled = !loc.task.disabled;
      } else if (act === 'del') {
        loc.list.splice(loc.index, 1);
        if (state.selectedBlockId === bid) {
          const first = BRILS_ENGINE.flattenTasks(state.project.tasks)[0];
          state.selectedBlockId = first ? first.task.id : null;
        }
      }
      renderWorkbenchView(rootEl, state, actions);
    });
  });
}

function renderVarItems(rootEl, state, actions) {
  const list = state.varScope === 'local' ? state.project.localVars : state.project.globalVars;
  const el = rootEl.querySelector('#var-list');
  if (!list.length) {
    el.innerHTML = `<div style="padding:18px;text-align:center;color:var(--fg-muted);font-size:12px;">
      등록된 ${state.varScope === 'local' ? '지역' : '글로벌'} 변수가 없습니다.<br/>위 입력창에서 추가하거나 린터 자동 등록을 누르세요.
    </div>`;
    return;
  }

  el.innerHTML = list.map((v, idx) => {
    const displayVal = state.varScope === 'local'
      ? v.valueInit
      : (v.type === 4 || v.type === 5 ? `{${(Array.isArray(v.valueInit) ? v.valueInit : [0, 0, 0, 0, 0, 0]).join(',')}}` : String(v.valueInit));
    return `
      <div class="var-item">
        <div class="var-item-head">
          <span class="var-name">${escapeHtml(v.name)}</span>
          <div class="btn-row">
            <span class="badge badge-diff">${BRILS_ENGINE.TYPE_LABELS[v.type] || v.type}</span>
            ${state.varScope === 'global' ? `
              <label class="check-inline" title="재부팅 후에도 값 유지 (persistent)">
                <input type="checkbox" data-vpersist="${idx}" ${v.persistent ? 'checked' : ''} />
                <span>유지</span>
              </label>` : ''}
            <button class="icon-btn" data-vdel="${idx}" title="변수 삭제">×</button>
          </div>
        </div>
        <div class="var-val-row">
          <input class="input-sm" data-vval="${idx}" value="${escapeHtml(displayVal)}" />
          <button class="btn btn-ghost btn-xs" data-vinsert="${escapeHtml(v.name)}">삽입</button>
        </div>
      </div>
    `;
  }).join('');

  el.querySelectorAll('[data-vval]').forEach(inp => {
    inp.addEventListener('change', () => {
      const idx = Number(inp.dataset.vval);
      const v = list[idx];
      if (state.varScope === 'local') v.valueInit = BRILS_ENGINE.formatLocalInit(v.type, inp.value);
      else { const native = BRILS_ENGINE.parseNativeValue(v.type, inp.value); v.value = native; v.valueInit = native; }
      updateJsonPreviews(rootEl, state);
      updateLinterAndBridge(rootEl, state, actions);
    });
  });
  el.querySelectorAll('[data-vpersist]').forEach(chk => {
    chk.addEventListener('change', () => { list[Number(chk.dataset.vpersist)].persistent = chk.checked; updateJsonPreviews(rootEl, state); });
  });
  el.querySelectorAll('[data-vdel]').forEach(btn => {
    btn.addEventListener('click', () => { list.splice(Number(btn.dataset.vdel), 1); renderWorkbenchView(rootEl, state, actions); });
  });
  el.querySelectorAll('[data-vinsert]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.vinsert;
      insertTextIntoActiveEditor(rootEl, state.varScope === 'global' ? `get_value("${name}")` : name);
    });
  });
}

function renderQuickIo(rootEl, actions) {
  const el = rootEl.querySelector('#quick-io-summary');
  el.innerHTML = IO_REFERENCE.channels.map(c => `
    <div class="io-mini-card">
      <h4>${c.tab} · IN ${c.inRange} / OUT ${c.outRange}</h4>
      <div style="color:var(--fg-secondary);font-size:11.5px;">${escapeHtml(c.note)}</div>
      <code>${escapeHtml(c.apis[0])}</code>
    </div>
  `).join('') + `<button class="btn btn-ghost btn-sm" id="btn-go-full-io">CIO 기능코드 전체표 보기 →</button>`;
  el.querySelector('#btn-go-full-io').addEventListener('click', () => actions.openIoDictionary());
}

function syncActiveEditor(rootEl, state, actions) {
  const loc = state.selectedBlockId ? findTaskLocation(state.project.tasks, state.selectedBlockId) : null;
  const badgeEl = rootEl.querySelector('#ed-block-badge');
  const commentEl = rootEl.querySelector('#ed-block-comment');
  const specialEl = rootEl.querySelector('#ed-special-controls');
  const ta = rootEl.querySelector('#code-textarea');

  if (!loc) {
    badgeEl.className = 'tag-badge tag-start'; badgeEl.textContent = 'NONE';
    commentEl.value = ''; ta.value = ''; syncGutter(rootEl); return;
  }

  const t = loc.task;
  badgeEl.className = `tag-badge ${tagCss(t.tag)}`;
  badgeEl.textContent = tagShort(t.tag);
  commentEl.value = t.tag === 'Start' ? 'Start 블록 (기본 시작점)' : (t.params.comment || '');
  commentEl.disabled = t.tag === 'Start';
  specialEl.classList.remove('visible');
  specialEl.innerHTML = '';

  if (t.tag === 'Start') {
    ta.disabled = false;
    ta.value = JSON.stringify(t.params, null, 2);
    specialEl.classList.add('visible');
    specialEl.innerHTML = `<span>Start 블록은 BR_Studio 기본 비활성(OFF) 시작 파라미터(JSON)입니다.</span>`;
  } else if (t.tag === 'Subprogram') {
    ta.disabled = true;
    ta.value = `-- Subprogram 블록은 외부 .jspf 파일을 호출합니다.\n-- 호출 대상: ${t.params.name || ''}`;
    specialEl.classList.add('visible');
    specialEl.innerHTML = `
      <label>호출할 .jspf 파일명:</label>
      <input id="sub-name-inp" class="input-sm" style="width:240px;font-family:var(--font-mono);" value="${escapeHtml(t.params.name || '')}" />
    `;
    specialEl.querySelector('#sub-name-inp').addEventListener('input', (e) => {
      t.params.name = e.target.value;
      renderBlockTreeList(rootEl, state, actions);
      updateJsonPreviews(rootEl, state);
    });
  } else if (t.tag === 'Label' || t.tag === 'Goto') {
    ta.disabled = true;
    ta.value = `-- ${t.tag} 블록 (파랑 기본·흐름)\n-- 레이블 이름: ${t.params.name || 'main'}`;
    specialEl.classList.add('visible');
    specialEl.innerHTML = `
      <label>${t.tag === 'Label' ? '이정표(Label) 이름:' : '점프 대상(Goto) 이름:'}</label>
      <input id="lbl-name-inp" class="input-sm" style="width:180px;font-family:var(--font-mono);" value="${escapeHtml(t.params.name || 'main')}" />
    `;
    specialEl.querySelector('#lbl-name-inp').addEventListener('input', (e) => {
      t.params.name = e.target.value.trim();
      renderBlockTreeList(rootEl, state, actions);
      updateLinterAndBridge(rootEl, state, actions);
      updateJsonPreviews(rootEl, state);
    });
  } else if (t.tag === 'SetLoad' || t.tag === 'CollisionDetect' || t.tag === 'Set' || t.tag === 'Wait' || t.tag === 'MoveJ' || t.tag === 'MoveL' || t.tag === 'Pallet' || t.tag === 'SocketOpen' || t.tag === 'SocketSend' || t.tag === 'SocketRecv') {
    ta.disabled = true;
    ta.value = `-- BR_Studio 전용 파라미터 블록 (${t.tag})\n${JSON.stringify(t.params, null, 2)}`;
    specialEl.classList.add('visible');
    specialEl.innerHTML = `<span>${t.tag} 블록 파라미터는 위 블록 설명 또는 .jspf JSON 모드에서 세부 조정할 수 있습니다.</span>`;
  } else if (t.tag === 'If' || t.tag === 'Elsif' || t.tag === 'While') {
    ta.disabled = false;
    ta.value = t.params.expr || t.params.val || '';
    specialEl.classList.add('visible');
    specialEl.innerHTML = `<span>${t.tag} 조건식 편집 — 예: <code>get_value("start") == true</code> 또는 <code>get_value("seq_cmd") == 1</code></span>`;
  } else if (t.tag === 'Else' || t.tag === 'Group') {
    ta.disabled = true;
    ta.value = `-- ${t.tag} 블록은 조건식이 없습니다. 왼쪽 트리에서 하위 블록을 선택해 편집하세요.`;
  } else {
    ta.disabled = false;
    ta.value = t.params.val || '';
  }

  syncGutter(rootEl);
  const customFns = BRILS_ENGINE.extractCustomFunctions(state.project.tasks);
  rootEl.querySelector('#custom-fn-count').textContent = `사용자 함수 ${customFns.length}개`;
}

function updateLinterAndBridge(rootEl, state, actions) {
  const issues = BRILS_ENGINE.lintProject(state.project, APIS);
  const errs = issues.filter(i => i.severity === 'error').length;
  const warns = issues.filter(i => i.severity === 'warn').length;
  const infos = issues.filter(i => i.severity === 'info').length;

  actions.updateTopLintBadge(errs, warns);
  const cntRight = rootEl.querySelector('#cnt-lint-right');
  if (cntRight) cntRight.textContent = issues.length;

  rootEl.querySelector('#lint-summary').innerHTML = `
    <span class="pill-count ${errs ? 'err' : 'ok'}">에러 ${errs}</span>
    <span class="pill-count ${warns ? 'warn' : 'ok'}">경고 ${warns}</span>
    <span class="pill-count ok">팁 ${infos}</span>
  `;

  const listEl = rootEl.querySelector('#lint-list');
  if (issues.length === 0) {
    listEl.innerHTML = `<div class="lint-empty">문법 · 단위(m) · 1-based I/O · 전곱/후곱 검증 통과<br/><span style="font-size:12px;color:var(--fg-muted);font-weight:500;">BR_Studio에 바로 올려 실행해도 안전한 상태입니다.</span></div>`;
  } else {
    listEl.innerHTML = issues.map((iss, idx) => `
      <div class="lint-item ${iss.severity}">
        <div class="lint-item-head">
          <span>${escapeHtml(iss.blockLabel)} · Ln ${iss.line}</span>
          <button class="btn btn-ghost btn-xs" data-jump-block="${iss.blockId}">이동</button>
        </div>
        <div class="lint-msg">${escapeHtml(iss.msg)}</div>
        ${iss.fix ? `<div><button class="btn btn-primary btn-xs" data-fix-idx="${idx}">1클릭 자동 수정</button></div>` : ''}
      </div>
    `).join('');

    listEl.querySelectorAll('[data-jump-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedBlockId = btn.dataset.jumpBlock;
        renderWorkbenchView(rootEl, state, actions);
      });
    });

    listEl.querySelectorAll('[data-fix-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const iss = issues[Number(btn.dataset.fixIdx)];
        if (!iss || !iss.fix) return;
        if (iss.fix.type === 'add_global_var') {
          state.project.globalVars.push({
            name: iss.fix.varName, type: 0, persistent: false, value: false, valueInit: false, desc: '린터 자동 등록'
          });
          showToast(`글로벌 변수 "${iss.fix.varName}"를 자동 등록했습니다.`);
        } else if (iss.fix.type === 'fix_sim3d_syntax') {
          const loc = findTaskLocation(state.project.tasks, iss.fix.blockId);
          if (loc && loc.task.params) {
            loc.task.params.val = BRILS_ENGINE.autoFixSim3dSyntax(loc.task.params.val);
            showToast('3D 시뮬레이터 약식 명령을 BR_Studio 공식 API로 변환했습니다.');
          }
        }
        renderWorkbenchView(rootEl, state, actions);
      });
    });
  }

  // 3D Bridge preview
  const tr = BRILS_ENGINE.translateTo3DLab(state.project);
  const statusBadge = tr.sim3dScore === 'full'
    ? '<span class="badge badge-3d">3D 시뮬레이터 100% 호환</span>'
    : tr.sim3dScore === 'partial'
      ? '<span class="badge badge-core">부분 호환 (실장비 전용 자동 주석)</span>'
      : '<span class="badge badge-real">실장비 전용 코드 중심</span>';

  rootEl.querySelector('#bridge-status').innerHTML = `
    ${statusBadge}
    <div style="margin-top:6px;color:var(--fg-muted);font-size:12px;">
      BR_Studio 코드(<code>m</code>, 1-based)를 3D 랩 문법(<code>mm</code>, 0-based)으로 자동 변환합니다.
    </div>
  `;
  rootEl.querySelector('#bridge-diff').innerHTML = [
    ...tr.changes.map(c => `<div class="diff-pill">✓ ${escapeHtml(c)}</div>`),
    ...tr.warnings.map(w => `<div class="diff-warn">! ${escapeHtml(w)}</div>`)
  ].join('') || '<div style="color:var(--fg-muted);">변환 항목 없음</div>';
  rootEl.querySelector('#bridge-code-preview').innerHTML = highlightLua(tr.code);
}

function updateJsonPreviews(rootEl, state) {
  const jspfEl = rootEl.querySelector('#json-jspf-preview');
  const valEl = rootEl.querySelector('#json-values-preview');
  if (jspfEl) jspfEl.textContent = JSON.stringify(BRILS_ENGINE.buildJspfObject(state.project), null, 2);
  if (valEl) valEl.textContent = JSON.stringify(BRILS_ENGINE.buildValuesObject(state.project.globalVars), null, 2);
}
