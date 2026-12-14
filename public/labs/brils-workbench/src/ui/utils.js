import { APIS } from '../data/apis-204.js';
import { BRILS_ENGINE } from '../engine/jspf-engine.js';

export const LIVE_3D_LAB_URL = 'https://ksh-automation-portfolio.vercel.app/labs/robotics-3d/index.html';

export function safeStorageGet(k, fallback = '') {
  try { return localStorage.getItem(k) || fallback; } catch { return fallback; }
}
export function safeStorageSet(k, v) {
  try { localStorage.setItem(k, v); } catch {}
}
export function safeStorageDel(k) {
  try { localStorage.removeItem(k); } catch {}
}

let toastTimer = null;
export function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const OFFICIAL_API_SET = new Set(APIS.map(a => a.name));
const SIM3D_API_SET = new Set(['MoveJ', 'MoveL', 'set_gripper', 'get_di', 'set_do', 'wait_di', 'print']);
const LUA_KW_SET = new Set([
  'if', 'then', 'elseif', 'else', 'end', 'for', 'do', 'while', 'repeat', 'until',
  'function', 'return', 'local', 'goto', 'break', 'and', 'or', 'not', 'true', 'false', 'nil'
]);

export function highlightLua(code) {
  return String(code || '').split('\n').map(line => {
    const commentIdx = (() => {
      let inS = null;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inS) { if (ch === '\\') i++; else if (ch === inS) inS = null; continue; }
        if (ch === '"' || ch === "'") { inS = ch; continue; }
        if (ch === '-' && line[i + 1] === '-') return i;
      }
      return -1;
    })();
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

    const tokRe = /(::[A-Za-z_]\w*::)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;
    let html = '';
    let last = 0;
    let m;
    while ((m = tokRe.exec(codePart)) !== null) {
      if (m.index > last) html += escapeHtml(codePart.slice(last, m.index));
      const [, lbl, str, num, ident] = m;
      if (lbl) html += `<span class="hl-label">${escapeHtml(lbl)}</span>`;
      else if (str) html += `<span class="hl-string">${escapeHtml(str)}</span>`;
      else if (num) html += `<span class="hl-number">${escapeHtml(num)}</span>`;
      else if (ident) {
        if (LUA_KW_SET.has(ident)) html += `<span class="hl-keyword">${escapeHtml(ident)}</span>`;
        else if (OFFICIAL_API_SET.has(ident) || SIM3D_API_SET.has(ident)) html += `<span class="hl-api">${escapeHtml(ident)}</span>`;
        else html += escapeHtml(ident);
      }
      last = tokRe.lastIndex;
    }
    if (last < codePart.length) html += escapeHtml(codePart.slice(last));
    if (commentPart) html += `<span class="hl-comment">${escapeHtml(commentPart)}</span>`;
    return html;
  }).join('\n');
}

export async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(okMsg || '클립보드에 복사했습니다.');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(okMsg || '클립보드에 복사했습니다.');
  }
}

export function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportProjectBundle(projectObj) {
  const jspf = BRILS_ENGINE.buildJspfObject(projectObj);
  downloadFile(jspf.name, JSON.stringify(jspf));
  if ((projectObj.globalVars || []).length > 0) {
    downloadFile('values.json', JSON.stringify(BRILS_ENGINE.buildValuesObject(projectObj.globalVars)));
    showToast(`${jspf.name} + values.json 다운로드 완료!`);
  } else {
    showToast(`${jspf.name} 다운로드 완료!`);
  }
}

export function resolve3DLabBaseUrl() {
  if (typeof location !== 'undefined' && location.pathname.includes('/labs/brils-workbench')) {
    return '../robotics-3d/index.html';
  }
  return LIVE_3D_LAB_URL;
}

export function launchIn3DLab(projectObj, recipePresetId = null) {
  const result = BRILS_ENGINE.translateTo3DLab(projectObj);
  const hashPayload = recipePresetId ? `#preset=${encodeURIComponent(recipePresetId)}` : result.hashPayload;
  // 포트폴리오 FullscreenLabModal(iframe) 내부에서 실행 중이면 모달 안에서 즉시 3D 랩으로 전환!
  if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
    try {
      copyText(result.code, '3D 시뮬레이터로 전송했습니다! 해당 3D 워크셀과 Lua가 자동 로드됩니다.');
      window.parent.postMessage(
        {
          type: 'BRILS_LAUNCH_3D',
          hashPayload,
          code: result.code
        },
        window.location.origin
      );
      return;
    } catch {
      // Fall through to standalone window.open
    }
  }
  copyText(result.code, '3D 랩용 Lua 코드를 자동 변환해 3D 랩으로 보냈습니다!');
  window.open(resolve3DLabBaseUrl() + hashPayload, '_blank', 'noopener');
}

export function tagCss(tag) {
  const map = {
    Start: 'tag-start',
    Script: 'tag-code',
    Set: 'tag-basic',
    Wait: 'tag-basic',
    SetLoad: 'tag-basic',
    Group: 'tag-basic',
    If: 'tag-if',
    Elsif: 'tag-elif',
    Else: 'tag-else',
    While: 'tag-flow',
    Label: 'tag-flow',
    Goto: 'tag-flow',
    MoveJ: 'tag-move',
    MoveL: 'tag-move',
    SocketOpen: 'tag-comm',
    SocketSend: 'tag-comm',
    SocketRecv: 'tag-comm',
    Subprogram: 'tag-call',
    Pallet: 'tag-adv',
    CollisionDetect: 'tag-adv',
    Conveyor: 'tag-ext'
  };
  return map[tag] || 'tag-code';
}

export function tagShort(tag) {
  const map = {
    Start: 'START',
    Script: 'SCRIPT',
    Set: 'SET',
    Wait: 'WAIT',
    SetLoad: 'LOAD',
    Group: 'GROUP',
    If: 'IF',
    Elsif: 'ELSIF',
    Else: 'ELSE',
    While: 'WHILE',
    Label: 'LABEL',
    Goto: 'GOTO',
    MoveJ: 'MOVEJ',
    MoveL: 'MOVEL',
    SocketOpen: 'SOCK+',
    SocketSend: 'SEND',
    SocketRecv: 'RECV',
    Subprogram: 'SUB',
    Pallet: 'PALLET',
    CollisionDetect: 'COLL',
    Conveyor: 'CONV'
  };
  return map[tag] || tag;
}
