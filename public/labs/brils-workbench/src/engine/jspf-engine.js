// BRILS / DUCO Workbench Core Engine
// 1) Verbatim br-studio.pages.dev .jspf & values.json serializer / parser
// 2) Real-time Lua + BRILS Hardware Pitfall Linter (with 1-click Auto-Fixes)
// 3) BR_Studio -> 3D Robotics Simulator Lab Auto-Translator Bridge

export const BRILS_ENGINE = {};

  // ---- 1. Exact br-studio.pages.dev Schema Engine ----
  function makeBlockId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_';
    let out = '';
    for (let i = 0; i < 12; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function cloneTaskWithIds(task) {
    const t = {
      id: task.id || makeBlockId(),
      tag: task.tag,
      expanded: task.expanded !== undefined ? task.expanded : task.tag !== 'Start',
      disabled: Boolean(task.disabled),
      params: JSON.parse(JSON.stringify(task.params || {}))
    };
    if (['If', 'Elsif', 'Else', 'While', 'Group', 'Pallet'].includes(task.tag)) {
      t.tasks = (task.tasks || []).map(cloneTaskWithIds);
    }
    return t;
  }

  BRILS_ENGINE.makeBlockId = makeBlockId;
  BRILS_ENGINE.cloneTaskWithIds = cloneTaskWithIds;

  BRILS_ENGINE.createEmptyTask = function (tag) {
    if (tag === 'Start') {
      return {
        id: makeBlockId(), tag: 'Start', expanded: false, disabled: true,
        params: { pose: { type: 'p', val: [0, 0, 0, 0, 0, 0], name: '' }, v: 30 }
      };
    }
    if (tag === 'Subprogram') {
      return {
        id: makeBlockId(), tag: 'Subprogram', expanded: true, disabled: false,
        params: { type: 'file', name: 'Sub_Program.jspf', inline: false, comment: '서브프로그램 호출' }
      };
    }
    if (tag === 'If' || tag === 'Elsif') {
      return {
        id: makeBlockId(), tag, expanded: true, disabled: false,
        params: { type: 'expr', var: '', val: 'get_value("start") == true', comment: tag === 'If' ? '조건 분기' : '추가 조건', expr: 'get_value("start") == true' },
        tasks: [BRILS_ENGINE.createEmptyTask('Script')]
      };
    }
    if (tag === 'Else') {
      return {
        id: makeBlockId(), tag: 'Else', expanded: true, disabled: false,
        params: { type: 'expr', var: '', val: '', comment: '그 외 예외·복귀 동작', expr: '' },
        tasks: [BRILS_ENGINE.createEmptyTask('Script')]
      };
    }
    if (tag === 'While') {
      return {
        id: makeBlockId(), tag: 'While', expanded: true, disabled: false,
        params: { type: 'expr', val: 'get_value("run_loop") == true', expr: 'get_value("run_loop") == true', comment: '반복 루프 (While)' },
        tasks: [BRILS_ENGINE.createEmptyTask('Script')]
      };
    }
    if (tag === 'Label') {
      return {
        id: makeBlockId(), tag: 'Label', expanded: false, disabled: false,
        params: { name: 'main', comment: '흐름 복귀 이정표 (Label main)' }
      };
    }
    if (tag === 'Goto') {
      return {
        id: makeBlockId(), tag: 'Goto', expanded: false, disabled: false,
        params: { name: 'main', comment: 'Label main으로 점프 (Goto)' }
      };
    }
    if (tag === 'Set') {
      return {
        id: makeBlockId(), tag: 'Set', expanded: false, disabled: false,
        params: { target: 'DO1', value: 'true', comment: 'DO / 변수 출력 설정 (Set)' }
      };
    }
    if (tag === 'Wait') {
      return {
        id: makeBlockId(), tag: 'Wait', expanded: false, disabled: false,
        params: { mode: 'time', value: '500', comment: '대기 500ms 또는 DI 대기 (Wait)' }
      };
    }
    if (tag === 'MoveJ' || tag === 'MoveL') {
      return {
        id: makeBlockId(), tag, expanded: false, disabled: false,
        params: { target: 'home', speed: '0.3', accel: '0.3', comment: tag === 'MoveJ' ? '관절 이동 (MoveJ)' : '직선 이동 (MoveL)' }
      };
    }
    if (tag === 'SetLoad') {
      return {
        id: makeBlockId(), tag: 'SetLoad', expanded: false, disabled: false,
        params: { mass: '1.2', cog: '{0, 0, 0.05}', comment: '그리퍼·워크피스 페이로드 등록' }
      };
    }
    if (tag === 'CollisionDetect') {
      return {
        id: makeBlockId(), tag: 'CollisionDetect', expanded: false, disabled: false,
        params: { level: '3', comment: '충돌 민감도 L3 설정' }
      };
    }
    if (tag === 'Pallet') {
      return {
        id: makeBlockId(), tag: 'Pallet', expanded: true, disabled: false,
        params: { mode: 'pallet', rows: 2, cols: 2, layers: 2, comment: '팔레트화/디팔레트화 블록' },
        tasks: [BRILS_ENGINE.createEmptyTask('Script')]
      };
    }
    if (tag === 'SocketOpen' || tag === 'SocketSend' || tag === 'SocketRecv') {
      return {
        id: makeBlockId(), tag, expanded: false, disabled: false,
        params: {
          ip: '192.168.2.55', port: '5000', name: 'sock1', timeout: '3000', payload: '2',
          comment: tag === 'SocketOpen' ? 'TCP 소켓 연결 열기' : tag === 'SocketSend' ? '소켓 문자열 송신' : '소켓 문자열 수신'
        }
      };
    }
    if (tag === 'Group') {
      return {
        id: makeBlockId(), tag: 'Group', expanded: true, disabled: false,
        params: { comment: '블록 그룹 정리' },
        tasks: [BRILS_ENGINE.createEmptyTask('Script')]
      };
    }
    return {
      id: makeBlockId(), tag: 'Script', expanded: true, disabled: false,
      params: { type: 'block', val: '-- 새 스크립트\n', comment: '새 스크립트', expr: '' }
    };
  };

  BRILS_ENGINE.TYPE_LABELS = { 0: 'Boolean', 1: 'Number', 4: 'Pose', 5: 'Joint' };

  BRILS_ENGINE.defaultInitString = function (type) {
    if (type === 0) return 'false';
    if (type === 1) return '0';
    return '{0,0,0,0,0,0}';
  };

  BRILS_ENGINE.parseNativeValue = function (type, raw) {
    if (type === 0) return raw === true || String(raw).trim().toLowerCase() === 'true';
    if (type === 1) {
      const n = Number(raw);
      return Number.isFinite(n) ? n : 0;
    }
    if (Array.isArray(raw)) return raw.slice(0, 6).map(v => Number(v) || 0);
    const nums = String(raw || '').replace(/[{}\[\]]/g, '').split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
    while (nums.length < 6) nums.push(0);
    return nums.slice(0, 6);
  };

  BRILS_ENGINE.formatLocalInit = function (type, raw) {
    if (type === 0) return String(BRILS_ENGINE.parseNativeValue(0, raw));
    if (type === 1) return String(BRILS_ENGINE.parseNativeValue(1, raw));
    const arr = BRILS_ENGINE.parseNativeValue(type, raw);
    return `{${arr.join(',')}}`;
  };

  // Exact verbatim br-studio.pages.dev .jspf JSON format
  BRILS_ENGINE.buildJspfObject = function (project) {
    const fileName = (project.fileName || 'New_Program.jspf').endsWith('.jspf')
      ? project.fileName
      : `${project.fileName}.jspf`;
    return {
      name: fileName,
      modules: [
        {
          tag: 'Main',
          name: 'Main',
          repeat: project.repeat !== false,
          tasks: (project.tasks || []).map(cloneTaskWithIds),
          expanded: true
        }
      ],
      variables: (project.localVars || []).map(v => ({
        name: v.name,
        type: Number(v.type),
        valueInit: BRILS_ENGINE.formatLocalInit(Number(v.type), v.valueInit)
      }))
    };
  };

  // Exact verbatim br-studio.pages.dev values.json format (native JSON values!)
  BRILS_ENGINE.buildValuesObject = function (globalVars) {
    return {
      values: (globalVars || []).map(v => {
        const nativeVal = BRILS_ENGINE.parseNativeValue(Number(v.type), v.value !== undefined ? v.value : v.valueInit);
        const nativeInit = BRILS_ENGINE.parseNativeValue(Number(v.type), v.valueInit !== undefined ? v.valueInit : v.value);
        return {
          name: v.name,
          type: Number(v.type),
          persistent: Boolean(v.persistent),
          value: nativeVal,
          valueInit: nativeInit,
          desc: v.desc || ''
        };
      })
    };
  };

  BRILS_ENGINE.parseJspfJson = function (jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.modules) || !parsed.modules[0]) {
      throw new Error('유효한 BR_Studio .jspf 파일이 아닙니다 (modules 배열 누락).');
    }
    const mainMod = parsed.modules[0];
    return {
      fileName: parsed.name || 'Imported_Program.jspf',
      repeat: mainMod.repeat !== false,
      tasks: (mainMod.tasks || []).map(cloneTaskWithIds),
      localVars: (parsed.variables || []).map(v => ({
        name: v.name,
        type: Number(v.type),
        valueInit: BRILS_ENGINE.formatLocalInit(Number(v.type), v.valueInit)
      }))
    };
  };

  BRILS_ENGINE.parseValuesJson = function (jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.values)) {
      throw new Error('유효한 values.json 파일이 아닙니다 (values 배열 누락).');
    }
    return parsed.values.map(v => ({
      name: v.name,
      type: Number(v.type),
      persistent: Boolean(v.persistent),
      value: BRILS_ENGINE.parseNativeValue(Number(v.type), v.value),
      valueInit: BRILS_ENGINE.parseNativeValue(Number(v.type), v.valueInit),
      desc: v.desc || ''
    }));
  };

  // Collect all Script/Condition code fragments with paths
  BRILS_ENGINE.flattenTasks = function (tasks, out = [], depth = 0) {
    (tasks || []).forEach((t, idx) => {
      out.push({ task: t, depth, index: idx });
      if (Array.isArray(t.tasks)) {
        BRILS_ENGINE.flattenTasks(t.tasks, out, depth + 1);
      }
    });
    return out;
  };

  // Dynamic Custom user function extractor (mirrors BR_Studio's dynamic Custom API detection)
  BRILS_ENGINE.extractCustomFunctions = function (tasks) {
    const flat = BRILS_ENGINE.flattenTasks(tasks);
    const funcs = [];
    const seen = new Set();
    const re = /\bfunction\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/g;
    for (const { task } of flat) {
      if (task.tag === 'Script' && task.params && task.params.val) {
        let m;
        while ((m = re.exec(task.params.val)) !== null) {
          if (!seen.has(m[1])) {
            seen.add(m[1]);
            funcs.push({ name: m[1], sig: `${m[1]}(${m[2].trim()})`, blockId: task.id });
          }
        }
      }
    }
    return funcs;
  };

  // ---- 2. Real-time Lua + BRILS Hardware Pitfall Linter ----
  const LUA_BUILTINS = new Set([
    'print', 'tonumber', 'tostring', 'type', 'pairs', 'ipairs', 'next', 'select',
    'unpack', 'pcall', 'xpcall', 'error', 'assert', 'rawget', 'rawset', 'setmetatable',
    'getmetatable', 'math', 'string', 'table', 'os', 'io', 'coroutine'
  ]);
  const LUA_KEYWORDS = new Set([
    'and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for', 'function',
    'goto', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat', 'return', 'then',
    'true', 'until', 'while'
  ]);
  const SIM3D_ONLY_FUNCS = new Set([
    'MoveJ', 'MoveL', 'get_di', 'set_do', 'wait_di', 'set_gripper',
    'amr_move_to', 'amr_set_keepout', 'amr_dock', 'amr_battery'
  ]);

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  function stripLuaStringsAndComments(line) {
    let out = '';
    let inStr = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (!inStr && ch === '-' && line[i + 1] === '-') break;
      if (inStr) {
        if (ch === '\\') { i++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inStr = ch;
        out += '""';
        continue;
      }
      out += ch;
    }
    return out;
  }

  BRILS_ENGINE.lintProject = function (project, apiList) {
    const issues = [];
    const knownApis = new Set((apiList || []).map(a => a.name));
    // Verified real BRILS controller APIs observed on teach pendant (192.168.3.6:7000)
    ['str_split', 'list2str', 'socket_open', 'socket_close', 'socket_write', 'socket_read_string', 'socket_read_str_num', 'modbus_read', 'modbus_write', 'log', 'message', 'sleep', 'deg2rad', 'rad2deg', 'collision_detect', 'set_load_data', 'set_global_speed'].forEach(fn => knownApis.add(fn));
    const customFuncs = BRILS_ENGINE.extractCustomFunctions(project.tasks || []);
    customFuncs.forEach(f => knownApis.add(f.name));

    const declaredVars = new Set([
      ...(project.localVars || []).map(v => v.name),
      ...(project.globalVars || []).map(v => v.name)
    ]);

    const flat = BRILS_ENGINE.flattenTasks(project.tasks || []);
    const blockLabels = new Set(flat.filter(x => x.task.tag === 'Label' && !x.task.disabled).map(x => String(x.task.params?.name || '').trim()).filter(Boolean));
    const allApiNames = Array.from(knownApis);

    for (const { task } of flat) {
      if (task.disabled) continue;
      const blockLabel = `${task.tag}${task.params && task.params.comment ? ` (${task.params.comment})` : ''}`;

      // Check Goto -> Label block matching
      if (task.tag === 'Goto') {
        const targetName = String(task.params?.name || '').trim();
        if (!targetName) {
          issues.push({ severity: 'error', blockId: task.id, blockLabel, line: 1, code: 'EMPTY_GOTO', msg: `Goto 대상 라벨 이름이 비어 있습니다.` });
        } else if (!blockLabels.has(targetName)) {
          issues.push({ severity: 'error', blockId: task.id, blockLabel, line: 1, code: 'MISSING_BLOCK_LABEL', msg: `Goto "${targetName}"의 대상이 되는 파랑 [Label ${targetName}] 블록이 트리에 없습니다.` });
        }
        continue;
      }

      // Check If/Elsif/While condition expressions
      if (task.tag === 'If' || task.tag === 'Elsif' || task.tag === 'While') {
        const expr = (task.params && (task.params.expr || task.params.val) || '').trim();
        if (!expr) {
          issues.push({ severity: 'error', blockId: task.id, blockLabel, line: 1, code: 'EMPTY_COND', msg: `${task.tag} 조건식이 비어 있습니다.` });
        } else if (/[^=!<>~]=[^=]/.test(expr)) {
          issues.push({ severity: 'error', blockId: task.id, blockLabel, line: 1, code: 'ASSIGN_IN_COND', msg: `조건식에 대입 연산자 '='가 들어 있습니다. 비교는 '=='를 사용하세요.` });
        }
        // Check get_value refs inside condition
        let m;
        const gvRe = /get_value\s*\(\s*["']([^"']+)["']\s*\)/g;
        while ((m = gvRe.exec(expr)) !== null) {
          if (!declaredVars.has(m[1])) {
            issues.push({
              severity: 'warn', blockId: task.id, blockLabel, line: 1, code: 'UNDECLARED_VAR', varName: m[1],
              msg: `조건식의 변수 "${m[1]}"가 지역/글로벌 변수 목록에 등록되지 않았습니다.`,
              fix: { type: 'add_global_var', varName: m[1] }
            });
          }
        }
        continue;
      }

      if (task.tag !== 'Script') continue;
      const rawCode = (task.params && task.params.val) || '';
      const lines = rawCode.split(/\r?\n/);

      // Track labels & gotos
      const labels = new Set();
      const gotos = [];
      let blockDepth = 0;
      let repeatDepth = 0;
      let parenBalance = 0;
      let braceBalance = 0;

      lines.forEach((rawLine, idx) => {
        const ln = idx + 1;
        const clean = stripLuaStringsAndComments(rawLine);

        // 1) Collect ::LABEL:: & goto
        const lblMatch = clean.match(/::([A-Za-z_]\w*)::/g);
        if (lblMatch) lblMatch.forEach(s => labels.add(s.slice(2, -2)));
        const gotoMatch = clean.match(/\bgoto\s+([A-Za-z_]\w*)/);
        if (gotoMatch) gotos.push({ label: gotoMatch[1], line: ln });

        // 2) Elsif typo in Lua script
        if (/\belsif\b/.test(clean)) {
          issues.push({
            severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'ELSIF_TYPO',
            msg: `Lua 스크립트 안에서는 'elsif'가 아니라 'elseif'를 써야 합니다 (블록 트리 태그만 Elsif).`
          });
        }

        // 3) Single '=' inside if ... then
        const ifCond = clean.match(/\b(?:if|elseif)\b(.*)\bthen\b/);
        if (ifCond && /[^=!<>~]=[^=]/.test(ifCond[1])) {
          issues.push({
            severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'ASSIGN_IN_IF',
            msg: `if 조건문에 '='가 사용되었습니다. 비교는 '=='를 써야 합니다.`
          });
        }

        // 4) Block openers & closers
        const openers = (clean.match(/\b(if|for|while|function)\b/g) || []).length;
        const closers = (clean.match(/\bend\b/g) || []).length;
        const repeats = (clean.match(/\brepeat\b/g) || []).length;
        const untils = (clean.match(/\buntil\b/g) || []).length;
        blockDepth += openers - closers;
        repeatDepth += repeats - untils;

        // 5) Parentheses & braces
        for (const ch of clean) {
          if (ch === '(') parenBalance++;
          else if (ch === ')') parenBalance--;
          else if (ch === '{') braceBalance++;
          else if (ch === '}') braceBalance--;
        }

        // 6) BRILS Unit Mistake Check: movel/movej_pose2 speed > 3.0 (likely % or mm/s instead of m/s)
        const moveSpd = clean.match(/\b(movel|movej_pose2|movej2|movec|tcp_move|wobj_move)\s*\([^,]+,\s*([0-9]+(?:\.[0-9]+)?)/);
        if (moveSpd && Number(moveSpd[2]) > 3.0) {
          issues.push({
            severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'UNIT_SPEED',
            msg: `⚠️ 단위 오류 위험: ${moveSpd[1]} 속도(${moveSpd[2]})가 너무 큽니다! BR_Studio는 m/s(또는 rad/s) 기준이므로 0.1~1.0 범위로 입력하세요 (예: 50% → 0.5).`
          });
        }

        // 7) BRILS Unit Mistake Check: pose_trans offset >= 1.5m (supports BOTH Tool post-mul & User Frame pre-mul!)
        const ptPreMatch = clean.match(/pose_trans\s*\(\s*\{([^}]+)\}\s*,\s*[^)]+\)/);
        const ptPostMatch = !ptPreMatch ? clean.match(/pose_trans\s*\([^,{]+,\s*\{([^}]+)\}\s*\)/) : null;
        const ptVecStr = ptPreMatch ? ptPreMatch[1] : (ptPostMatch ? ptPostMatch[1] : null);
        if (ptVecStr) {
          const rawParts = ptVecStr.split(',').slice(0, 3).map(s => s.trim());
          // Only flag plain numeric literals (ignore expressions like "11.5 / 1000" or "x_offs")
          const numericLiterals = rawParts
            .filter(s => /^-?\d+(?:\.\d+)?$/.test(s))
            .map(s => Number(s));
          const bigVal = numericLiterals.find(v => Math.abs(v) >= 2);
          if (bigVal !== undefined) {
            issues.push({
              severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'UNIT_METER',
              msg: `⚠️ 미터(m) 단위 오류 의심: pose_trans에 '${bigVal}'이 들어 있습니다! 50mm는 0.05(또는 50/1000), 100mm는 0.1(m)로 입력해야 충돌을 막습니다.`
            });
          }
          // Tool Z-axis sign tip applies ONLY to Tool post-multiplication (User Frame pre-multiplication uses +Z upward!)
          if (ptPostMatch) {
            const thirdStr = rawParts[2] || '';
            const third = /^-?\d+(?:\.\d+)?$/.test(thirdStr) ? Number(thirdStr) : NaN;
            if (!Number.isNaN(third) && third > 0 && /apr|safe_up|approach/i.test(clean)) {
              issues.push({
                severity: 'info', blockId: task.id, blockLabel, line: ln, code: 'TOOL_Z_SIGN',
                msg: `💡 Tool 후곱 Z축 방향 확인: 어프로치 Z가 양수(+${third})입니다. Tool 기준 하향 그리퍼는 보통 -Z(-${third}), User Frame(uf1) 전곱은 +Z를 사용합니다.`
              });
            }
          }
        }

        // 8) 0-based I/O Mistake Check
        const ioZero = clean.match(/\b(get_standard_digital_in|set_standard_digital_out|get_standard_digital_out|get_tool_digital_in|set_tool_digital_out|read_reg|write_reg)\s*\(\s*0\b/);
        if (ioZero) {
          issues.push({
            severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'IO_ZERO_BASED',
            msg: `🔴 1-based 채널 오류: ${ioZero[1]}(0) 불가! DUCO DIO/BOOL/WORD/FLOAT 채널은 1번부터 시작합니다.`
          });
        }

        // 9) 3D Simulator Syntax Leak Check
        const callRe = /\b([A-Za-z_]\w*)\s*\(/g;
        let cm;
        while ((cm = callRe.exec(clean)) !== null) {
          const fn = cm[1];
          if (LUA_KEYWORDS.has(fn) || LUA_BUILTINS.has(fn)) continue;
          // Skip method calls like math.abs
          const prevChar = clean[cm.index - 1];
          if (prevChar === '.' || prevChar === ':') continue;
          // Skip function definition itself
          if (clean.slice(0, cm.index).match(/\bfunction\s*$/)) continue;

          if (SIM3D_ONLY_FUNCS.has(fn) && !customFuncs.some(f => f.name === fn)) {
            issues.push({
              severity: 'error', blockId: task.id, blockLabel, line: ln, code: 'SIM3D_SYNTAX_LEAK', fn,
              msg: `⚠️ 3D 시뮬레이터 약식 명령 '${fn}()'이 실장비 스크립트에 섞여 있습니다! BR_Studio 공식 API로 변환하세요.`,
              fix: { type: 'fix_sim3d_syntax', blockId: task.id }
            });
          } else if (!knownApis.has(fn)) {
            // Find closest official API suggestion
            let best = null, bestDist = 4;
            for (const cand of allApiNames) {
              const d = levenshtein(fn.toLowerCase(), cand.toLowerCase());
              if (d < bestDist) { bestDist = d; best = cand; }
            }
            issues.push({
              severity: 'warn', blockId: task.id, blockLabel, line: ln, code: 'UNKNOWN_FUNC',
              msg: best
                ? `미등록 함수 '${fn}()' — 혹시 공식 API '${best}()'의 오타인가요?`
                : `미등록 함수 '${fn}()' — BR_Studio 204 API 및 사용자 함수 목록에 없습니다.`
            });
          }
        }

        // 10) Undeclared get_value / set_value check
        const varRe = /\b(?:get_value|set_value)\s*\(\s*["']([^"']+)["']/g;
        let vm;
        while ((vm = varRe.exec(rawLine)) !== null) {
          if (!declaredVars.has(vm[1])) {
            issues.push({
              severity: 'warn', blockId: task.id, blockLabel, line: ln, code: 'UNDECLARED_VAR', varName: vm[1],
              msg: `변수 "${vm[1]}"가 변수 목록(지역/글로벌)에 등록되어 있지 않습니다.`,
              fix: { type: 'add_global_var', varName: vm[1] }
            });
          }
        }
      });

      // Unclosed blocks / brackets
      if (blockDepth !== 0) {
        issues.push({
          severity: 'error', blockId: task.id, blockLabel, line: lines.length, code: 'UNBALANCED_END',
          msg: blockDepth > 0
            ? `if / for / while / function 블록에 'end'가 ${blockDepth}개 부족합니다.`
            : `'end'가 ${Math.abs(blockDepth)}개 너무 많습니다.`
        });
      }
      if (repeatDepth !== 0) {
        issues.push({ severity: 'error', blockId: task.id, blockLabel, line: lines.length, code: 'UNBALANCED_REPEAT', msg: `repeat ~ until 짝이 맞지 않습니다.` });
      }
      if (parenBalance !== 0) {
        issues.push({ severity: 'error', blockId: task.id, blockLabel, line: lines.length, code: 'UNBALANCED_PAREN', msg: `소괄호 '( )' 짝이 맞지 않습니다 (차이: ${parenBalance}).` });
      }
      if (braceBalance !== 0) {
        issues.push({ severity: 'error', blockId: task.id, blockLabel, line: lines.length, code: 'UNBALANCED_BRACE', msg: `중괄호 '{ }' 짝이 맞지 않습니다 (차이: ${braceBalance}).` });
      }

      // Check goto missing label + busy wait without sleep
      gotos.forEach(g => {
        if (!labels.has(g.label)) {
          issues.push({
            severity: 'error', blockId: task.id, blockLabel, line: g.line, code: 'MISSING_LABEL',
            msg: `goto ${g.label}의 이동 대상 '::${g.label}::' 라벨이 이 블록에 없습니다.`
          });
        }
      });
      if (/::WAIT_[A-Za-z0-9_]*::/.test(rawCode) && !/\bsleep\s*\(/.test(rawCode)) {
        issues.push({
          severity: 'info', blockId: task.id, blockLabel, line: 1, code: 'BUSY_WAIT',
          msg: `💡 대기 루프(::WAIT_*::) 안에 sleep(100)이 없습니다. 제어기 CPU 부하 방지를 위해 50~100ms 대기를 넣는 것을 권장합니다.`
        });
      }
    }

    return issues;
  };

  // Auto-fix helper for 3D simulator syntax accidentally pasted into real BR_Studio script
  BRILS_ENGINE.autoFixSim3dSyntax = function (code) {
    return code
      .replace(/\bMoveJ\s*\(\s*([^,]+),\s*(\d+)\s*\)/g, (_, p, pct) => `movej_pose2(${p.trim()}, ${Number((Number(pct) / 100).toFixed(2))}, ${Number((Number(pct) / 100).toFixed(2))})`)
      .replace(/\bMoveL\s*\(\s*([^,]+),\s*(\d+)\s*\)/g, (_, p, pct) => `movel(${p.trim()}, ${Number((Number(pct) / 100).toFixed(2))}, ${Number((Number(pct) / 100).toFixed(2))})`)
      .replace(/\bset_gripper\s*\(\s*(true|false)\s*\)/g, 'set_standard_digital_out(1, $1)')
      .replace(/\bget_di\s*\(\s*(\d+)\s*\)/g, (_, n) => `get_standard_digital_in(${Number(n) + 1})`)
      .replace(/\bset_do\s*\(\s*(\d+)\s*,\s*(true|false)\s*\)/g, (_, n, v) => `set_standard_digital_out(${Number(n) + 1}, ${v})`);
  };

  // ---- 3. BR_Studio -> 3D Robotics Simulator Lab Auto-Translator Bridge ----
  const REAL_ONLY_PREFIXES = [
    'fc_', 'socket_', 'modbus_', 'read_reg', 'write_reg', 'combine_motion',
    'read_data_485', 'write_data_485', 'tool_read_', 'tool_write_', 'read_data_can', 'write_data_can',
    'collision_detect', 'get_collision_state', 'set_load_data', 'movec', 'move_circle', 'move_spiral',
    'spline', 'enable_', 'disable_', 'set_blend_ahead', 'set_global_speed', 'sub_program',
    'start_record_track', 'stop_record_track', 'replay', 'hand_teach'
  ];

  function isRealOnlyCall(line) {
    const clean = stripLuaStringsAndComments(line).trim();
    if (!clean) return false;
    return REAL_ONLY_PREFIXES.some(pref => new RegExp(`\\b${pref}\\w*\\s*\\(`).test(clean));
  }

  function convertMeterExprToMm(expr, flipZ = false) {
    const trimmed = expr.trim();
    const num = Number(trimmed);
    if (!Number.isNaN(num)) {
      const mm = Math.round(num * 1000 * (flipZ ? -1 : 1));
      return String(mm);
    }
    // Symbolic expression (e.g., "col * x_distance" or "apr_z")
    return flipZ ? `-(${trimmed}) * 1000` : `(${trimmed}) * 1000`;
  }

  function convertSingleLineTo3D(rawLine, report) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('--')) return rawLine;

    // Comment out real-equipment-only calls cleanly
    if (isRealOnlyCall(rawLine)) {
      report.omitted.push(trimmed);
      return `-- [실장비 전용 생략] ${trimmed}`;
    }

    let line = rawLine;

    // Pose variable name mapping to 3D Lab's 6 built-in poses
    const poseMap = [
      [/\bhome_3\b/g, 'P_HOME'],
      [/\bST_pose\b/g, 'P_PICK'],
      [/\bplace_ST\b/g, 'P_PALLET_0']
    ];
    for (const [re, rep] of poseMap) {
      if (re.test(line)) {
        line = line.replace(re, rep);
        report.changes.add(`포즈 매핑: ${re.source.replace(/\\b/g, '')} → ${rep}`);
      }
    }

    // get_tcp_pose() -> P_HOME fallback in 3D lab
    if (/\bget_tcp_pose\s*\(\s*\)/.test(line)) {
      line = line.replace(/\bget_tcp_pose\s*\(\s*\)/g, 'P_HOME');
      report.changes.add('get_tcp_pose() → P_HOME (3D 랩 현재 포즈 대입)');
    }

    // User Frame pre-mul: pose_trans({dx, dy, dz, ...}, base) -> pose_trans(base, {x=mm, y=mm, z=mm}) (+Z stays +Z!)
    line = line.replace(/pose_trans\s*\(\s*\{([^}]+)\}\s*,\s*([^)]+)\)/g, (full, arrStr, base) => {
      if (/=/.test(arrStr)) return full;
      const parts = arrStr.split(',').map(s => s.trim());
      const fields = [];
      if (parts[0] && parts[0] !== '0') fields.push(`x = ${convertMeterExprToMm(parts[0], false)}`);
      if (parts[1] && parts[1] !== '0') fields.push(`y = ${convertMeterExprToMm(parts[1], false)}`);
      if (parts[2] && parts[2] !== '0') fields.push(`z = ${convertMeterExprToMm(parts[2], false)}`);
      report.changes.add('pose_trans(전곱 {m}, 기준점) → 3D 랩 Base {x,y,z mm} (+Z 유지)');
      return `pose_trans(${base.trim()}, {${fields.join(', ') || 'z = 0'}})`;
    });

    // Tool post-mul: pose_trans(base, {dx, dy, dz, ...}) -> pose_trans(base, {x=mm, y=mm, z=mm})
    line = line.replace(/pose_trans\s*\(\s*([^,{]+),\s*\{([^}]+)\}\s*\)/g, (full, base, arrStr) => {
      if (/=/.test(arrStr)) return full; // already named table
      const parts = arrStr.split(',').map(s => s.trim());
      const fields = [];
      if (parts[0] && parts[0] !== '0') fields.push(`x = ${convertMeterExprToMm(parts[0], false)}`);
      if (parts[1] && parts[1] !== '0') fields.push(`y = ${convertMeterExprToMm(parts[1], false)}`);
      if (parts[2] && parts[2] !== '0') fields.push(`z = ${convertMeterExprToMm(parts[2], true)}`);
      report.changes.add('pose_trans({m}) → pose_trans({x,y,z mm}) & Tool -Z → Base +Z 반전');
      return `pose_trans(${base.trim()}, {${fields.join(', ') || 'z = 0'}})`;
    });

    // movel(p, v, a, ...) -> MoveL(p, pct)
    line = line.replace(/\bmovel\s*\(\s*([^,]+),\s*([0-9.]+)[^)]*\)/g, (_, p, v) => {
      const pct = Math.min(100, Math.max(15, Math.round(Number(v) * 100)));
      report.changes.add(`movel(m/s) → MoveL(%)`);
      return `MoveL(${p.trim()}, ${pct})`;
    });

    // movej_pose2(p, v, a, ...) -> MoveJ(p, pct)
    line = line.replace(/\bmovej_pose2\s*\(\s*([^,]+),\s*([0-9.]+)[^)]*\)/g, (_, p, v) => {
      const pct = Math.min(100, Math.max(20, Math.round(Number(v) * 100)));
      report.changes.add(`movej_pose2(m/s) → MoveJ(%)`);
      return `MoveJ(${p.trim()}, ${pct})`;
    });

    // set_standard_digital_out(1, bool) -> set_gripper(bool) OR set_do(n-1, bool)
    line = line.replace(/\bset_standard_digital_out\s*\(\s*(\d+)\s*,\s*(true|false)\s*\)/g, (_, pinStr, val) => {
      const pin = Number(pinStr);
      if (pin === 1) {
        report.changes.add('set_standard_digital_out(1, ...) → set_gripper(...) (그리퍼 매핑)');
        return `set_gripper(${val})`;
      }
      const zeroIdx = Math.max(0, Math.min(3, pin - 1));
      report.changes.add(`set_standard_digital_out(${pin}) → set_do(${zeroIdx}) (1-based → 0-based)`);
      return `set_do(${zeroIdx}, ${val})`;
    });

    // get_standard_digital_in(n) -> get_di(n-1)
    line = line.replace(/\bget_standard_digital_in\s*\(\s*(\d+)\s*\)/g, (_, pinStr) => {
      const pin = Number(pinStr);
      const zeroIdx = Math.max(0, Math.min(4, pin - 1));
      report.changes.add(`get_standard_digital_in(${pin}) → get_di(${zeroIdx}) (1-based → 0-based)`);
      return `get_di(${zeroIdx})`;
    });

    // message(...) / log(...) -> print(...)
    line = line.replace(/\bmessage\s*\(([^)]+)\)/g, 'print($1)');
    line = line.replace(/\blog\s*\(\s*([^,]+),\s*([^)]+)\)/g, 'print($1 .. ": " .. tostring($2))');

    // abort() -> return
    line = line.replace(/\babort\s*\(\s*\)/g, 'return');

    // get_value / set_value -> local state comment helper
    if (/\b(?:get_value|set_value)\s*\(/.test(line)) {
      report.usesGlobalVars = true;
    }

    return line;
  }

  BRILS_ENGINE.translateTo3DLab = function (project) {
    const report = { changes: new Set(), omitted: [], usesGlobalVars: false, warnings: [] };
    const outLines = [
      `-- [자동 변환됨] BR_Studio(${project.fileName || 'Program.jspf'}) -> BRILS 3D Robotics Lab`,
      `-- 단위(m->mm), Z축(Tool -Z -> Base +Z), 채널(1-based -> 0-based) 자동 변환 완료`
    ];

    // Emit global variable shim if get_value / set_value are used
    const allTasks = project.tasks || [];
    const globalShimLines = [];
    if ((project.globalVars || []).length > 0) {
      globalShimLines.push('local __G = {');
      (project.globalVars || []).forEach(v => {
        const val = v.type === 0 ? String(Boolean(v.valueInit)) : v.type === 1 ? String(Number(v.valueInit) || 0) : 'P_HOME';
        globalShimLines.push(`  ["${v.name}"] = ${val},`);
      });
      globalShimLines.push('}');
      globalShimLines.push('local function get_value(k) return __G[k] end');
      globalShimLines.push('local function set_value(k, v) __G[k] = v end');
    }

    // Walk with proper If/Elsif/Else end-closing
    function walkStructured(tasks, indent = '') {
      for (let i = 0; i < tasks.length; i++) {
        const t = tasks[i];
        if (t.disabled || t.tag === 'Start') continue;
        if (t.tag === 'Script') {
          if (t.params && t.params.comment) outLines.push(`${indent}-- [${t.params.comment}]`);
          const lines = ((t.params && t.params.val) || '').split(/\r?\n/);
          for (const l of lines) {
            outLines.push(`${indent}${convertSingleLineTo3D(l, report)}`);
          }
        } else if (t.tag === 'If' || t.tag === 'Elsif' || t.tag === 'Else') {
          const cond = convertSingleLineTo3D((t.params && (t.params.expr || t.params.val)) || 'true', report);
          if (t.tag === 'If') outLines.push(`${indent}if ${cond} then`);
          else if (t.tag === 'Elsif') outLines.push(`${indent}elseif ${cond} then`);
          else outLines.push(`${indent}else`);
          walkStructured(t.tasks || [], indent + '  ');
          const next = tasks[i + 1];
          if (!next || (next.tag !== 'Elsif' && next.tag !== 'Else')) {
            outLines.push(`${indent}end`);
          }
        } else if (t.tag === 'Subprogram') {
          report.omitted.push(`Subprogram: ${t.params && t.params.name}`);
          outLines.push(`${indent}-- [서브프로그램 생략] ${t.params && t.params.name}`);
        }
      }
    }

    walkStructured(allTasks, '');

    if (report.usesGlobalVars && globalShimLines.length > 0) {
      outLines.splice(2, 0, '', '-- [글로벌 변수 에뮬레이션]', ...globalShimLines, '');
      report.changes.add('get_value/set_value → 3D 랩용 로컬 테이블(__G) 에뮬레이션 추가');
    }

    const joinedPre = outLines.join('\n');
    const helperShims = [];
    if (/\bdeg2rad\s*\(/.test(joinedPre)) {
      helperShims.push('local function deg2rad(d) return d * 3.14159265 / 180 end');
      report.changes.add('deg2rad() 3D 랩 호환 헬퍼 자동 주입');
    }
    if (/\btimer_start\s*\(/.test(joinedPre)) {
      helperShims.push('local __t = 0; local function timer_start() __t = 0; return 1 end; local function timer_end() __t = __t + 0.05; return __t end');
      report.changes.add('timer_start/timer_end() 3D 랩 호환 타이머 에뮬레이션 주입');
    }
    if (helperShims.length > 0) {
      outLines.splice(2, 0, '', '-- [3D 랩 호환 헬퍼]', ...helperShims, '');
    }

    if (/\bgoto\b/.test(outLines.join('\n'))) {
      report.warnings.push('3D 랩 경량 Lua 실행기는 goto/라벨 무한 루프 대신 1사이클 또는 for 루프 실행에 최적화되어 있습니다. 필요시 3D 랩에서 1회 실행으로 확인하세요.');
    }
    if (report.omitted.length > 0) {
      report.warnings.push(`실장비 전용 명령 ${report.omitted.length}건(Force/Socket/Modbus/PROFINET 등)은 3D 랩에서 에러가 나지 않도록 주석 처리했습니다.`);
    }

    const code = outLines.join('\n');
    const encoded = typeof btoa === 'function'
      ? btoa(unescape(encodeURIComponent(code)))
      : Buffer.from(code, 'utf8').toString('base64');

    return {
      code,
      changes: Array.from(report.changes),
      omitted: report.omitted,
      warnings: report.warnings,
      sim3dScore: report.omitted.length === 0 ? 'full' : (report.changes.size > 0 ? 'partial' : 'real_only'),
      hashPayload: `#import=${encodeURIComponent(encoded)}`
    };
  };

  export default BRILS_ENGINE;
