/**
 * Sandboxed Async Step-able Lua Interpreter for BRILS Cobot & AMR Simulation
 * Supports real Lua syntax: local, tables, if/elseif/else, for, while, function,
 * return, break, comments, string concat (..), math.*, and async robot APIs.
 */

export class LuaAbortError extends Error {
  constructor(message = 'Execution stopped') {
    super(message);
    this.name = 'LuaAbortError';
  }
}

class ReturnSignal {
  constructor(value) { this.value = value; }
}

class BreakSignal {}

class GotoSignal {
  constructor(label) { this.label = label; }
}

const KEYWORDS = new Set([
  'local', 'if', 'then', 'elseif', 'else', 'end',
  'for', 'do', 'while', 'repeat', 'until', 'function', 'return', 'break', 'goto',
  'true', 'false', 'nil', 'and', 'or', 'not'
]);

function tokenize(src) {
  const tokens = [];
  let i = 0;
  let line = 1;
  const n = src.length;

  while (i < n) {
    const ch = src[i];

    if (ch === '\n') { line++; i++; continue; }
    if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue; }

    // Comments: --[[ ... ]] or -- ...
    if (ch === '-' && src[i + 1] === '-') {
      if (src[i + 2] === '[' && src[i + 3] === '[') {
        i += 4;
        while (i < n && !(src[i] === ']' && src[i + 1] === ']')) {
          if (src[i] === '\n') line++;
          i++;
        }
        i += 2;
      } else {
        while (i < n && src[i] !== '\n') i++;
      }
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const startLine = line;
      i++;
      let val = '';
      while (i < n && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < n) {
          const nxt = src[i + 1];
          if (nxt === 'n') val += '\n';
          else if (nxt === 't') val += '\t';
          else val += nxt;
          i += 2;
        } else {
          if (src[i] === '\n') line++;
          val += src[i++];
        }
      }
      if (i >= n) throw new Error(`Line ${startLine}: 닫히지 않은 문자열입니다.`);
      i++;
      tokens.push({ type: 'STRING', value: val, line: startLine });
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const start = i;
      while (i < n && /[0-9.]/.test(src[i])) i++;
      const raw = src.slice(start, i);
      tokens.push({ type: 'NUMBER', value: Number(raw), line });
      continue;
    }

    // Identifiers & keywords
    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_]/.test(src[i])) i++;
      const word = src.slice(start, i);
      tokens.push({ type: KEYWORDS.has(word) ? 'KW' : 'IDENT', value: word, line });
      continue;
    }

    // Two-character operators
    const two = src.slice(i, i + 2);
    if (['==', '~=', '<=', '>=', '..', '//', '::'].includes(two)) {
      tokens.push({ type: 'OP', value: two, line });
      i += 2;
      continue;
    }

    // Single-character punctuation & operators
    if ('+-*/%^#=<>(){}[],.;:'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch, line });
      i++;
      continue;
    }

    throw new Error(`Line ${line}: 알 수 없는 문자 '${ch}'`);
  }

  tokens.push({ type: 'EOF', value: null, line });
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek(offset = 0) {
    return this.tokens[this.pos + offset] || this.tokens[this.tokens.length - 1];
  }

  match(type, value) {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.pos++;
      return t;
    }
    return null;
  }

  expect(type, value, msg) {
    const t = this.match(type, value);
    if (!t) {
      const cur = this.peek();
      throw new Error(`Line ${cur.line}: ${msg || `'${value || type}'가 필요합니다 (현재: '${cur.value}')`}`);
    }
    return t;
  }

  parseProgram() {
    const body = this.parseBlock(['EOF']);
    return { type: 'Program', body };
  }

  parseBlock(stopKeywords) {
    const stmts = [];
    while (true) {
      const t = this.peek();
      if (t.type === 'EOF') break;
      if (t.type === 'KW' && stopKeywords.includes(t.value)) break;
      if (this.match('OP', ';')) continue;
      stmts.push(this.parseStatement());
    }
    return stmts;
  }

  parseStatement() {
    const t = this.peek();

    if (this.match('KW', 'local')) {
      if (this.match('KW', 'function')) {
        const name = this.expect('IDENT').value;
        const params = this.parseParams();
        const body = this.parseBlock(['end']);
        this.expect('KW', 'end');
        return { type: 'FuncDecl', name, params, body, isLocal: true, line: t.line };
      }
      const names = [this.expect('IDENT').value];
      while (this.match('OP', ',')) {
        names.push(this.expect('IDENT').value);
      }
      const inits = [];
      if (this.match('OP', '=')) {
        do {
          inits.push(this.parseExpr());
        } while (this.match('OP', ','));
      }
      if (names.length === 1) {
        return { type: 'LocalVar', name: names[0], init: inits[0] || { type: 'Literal', value: null, line: t.line }, line: t.line };
      }
      return { type: 'LocalMultiVar', names, inits, line: t.line };
    }

    if (this.match('KW', 'function')) {
      const name = this.expect('IDENT').value;
      const params = this.parseParams();
      const body = this.parseBlock(['end']);
      this.expect('KW', 'end');
      return { type: 'FuncDecl', name, params, body, isLocal: false, line: t.line };
    }

    if (this.match('KW', 'if')) {
      const branches = [];
      const test = this.parseExpr();
      this.expect('KW', 'then');
      const body = this.parseBlock(['elseif', 'else', 'end']);
      branches.push({ test, body });

      while (this.match('KW', 'elseif')) {
        const eTest = this.parseExpr();
        this.expect('KW', 'then');
        const eBody = this.parseBlock(['elseif', 'else', 'end']);
        branches.push({ test: eTest, body: eBody });
      }
      let elseBody = null;
      if (this.match('KW', 'else')) {
        elseBody = this.parseBlock(['end']);
      }
      this.expect('KW', 'end');
      return { type: 'If', branches, elseBody, line: t.line };
    }

    if (this.match('KW', 'for')) {
      const varName = this.expect('IDENT').value;
      this.expect('OP', '=');
      const start = this.parseExpr();
      this.expect('OP', ',');
      const stop = this.parseExpr();
      let step = { type: 'Literal', value: 1, line: t.line };
      if (this.match('OP', ',')) step = this.parseExpr();
      this.expect('KW', 'do');
      const body = this.parseBlock(['end']);
      this.expect('KW', 'end');
      return { type: 'ForNum', varName, start, stop, step, body, line: t.line };
    }

    if (this.match('KW', 'while')) {
      const test = this.parseExpr();
      this.expect('KW', 'do');
      const body = this.parseBlock(['end']);
      this.expect('KW', 'end');
      return { type: 'While', test, body, line: t.line };
    }

    if (this.match('KW', 'return')) {
      const next = this.peek();
      let value = null;
      if (next.type !== 'EOF' && !(next.type === 'KW' && ['end', 'else', 'elseif'].includes(next.value)) && next.value !== ';') {
        value = this.parseExpr();
      }
      return { type: 'Return', value, line: t.line };
    }

    if (this.match('KW', 'break')) {
      return { type: 'Break', line: t.line };
    }

    if (this.match('KW', 'goto')) {
      const name = this.expect('IDENT', undefined, 'goto 대상 라벨 이름이 필요합니다.').value;
      return { type: 'Goto', name, line: t.line };
    }

    if (this.match('OP', '::')) {
      const name = this.expect('IDENT', undefined, '라벨 이름이 필요합니다.').value;
      this.expect('OP', '::', '라벨은 ::이름:: 형태로 닫혀야 합니다.');
      return { type: 'Label', name, line: t.line };
    }

    if (this.match('KW', 'repeat')) {
      const body = this.parseBlock(['until']);
      this.expect('KW', 'until');
      const test = this.parseExpr();
      return { type: 'Repeat', body, test, line: t.line };
    }

    // Assignment or Call expression
    const expr = this.parsePostfix();
    if (this.match('OP', '=')) {
      const right = this.parseExpr();
      return { type: 'Assign', target: expr, value: right, line: t.line };
    }
    return { type: 'ExprStmt', expr, line: t.line };
  }

  parseParams() {
    this.expect('OP', '(');
    const params = [];
    if (!this.match('OP', ')')) {
      do {
        params.push(this.expect('IDENT').value);
      } while (this.match('OP', ','));
      this.expect('OP', ')');
    }
    return params;
  }

  parseExpr() { return this.parseOr(); }

  parseOr() {
    let left = this.parseAnd();
    while (this.match('KW', 'or')) {
      left = { type: 'Logical', op: 'or', left, right: this.parseAnd(), line: left.line };
    }
    return left;
  }

  parseAnd() {
    let left = this.parseCompare();
    while (this.match('KW', 'and')) {
      left = { type: 'Logical', op: 'and', left, right: this.parseCompare(), line: left.line };
    }
    return left;
  }

  parseCompare() {
    let left = this.parseConcat();
    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && ['==', '~=', '<', '<=', '>', '>='].includes(t.value)) {
        this.pos++;
        left = { type: 'Binary', op: t.value, left, right: this.parseConcat(), line: t.line };
      } else break;
    }
    return left;
  }

  parseConcat() {
    let left = this.parseAdd();
    while (this.match('OP', '..')) {
      left = { type: 'Binary', op: '..', left, right: this.parseAdd(), line: left.line };
    }
    return left;
  }

  parseAdd() {
    let left = this.parseMul();
    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && (t.value === '+' || t.value === '-')) {
        this.pos++;
        left = { type: 'Binary', op: t.value, left, right: this.parseMul(), line: t.line };
      } else break;
    }
    return left;
  }

  parseMul() {
    let left = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && ['*', '/', '//', '%', '^'].includes(t.value)) {
        this.pos++;
        left = { type: 'Binary', op: t.value, left, right: this.parseUnary(), line: t.line };
      } else break;
    }
    return left;
  }

  parseUnary() {
    const t = this.peek();
    if (this.match('OP', '-')) return { type: 'Unary', op: '-', arg: this.parseUnary(), line: t.line };
    if (this.match('KW', 'not')) return { type: 'Unary', op: 'not', arg: this.parseUnary(), line: t.line };
    if (this.match('OP', '#')) return { type: 'Unary', op: '#', arg: this.parseUnary(), line: t.line };
    return this.parsePostfix();
  }

  parsePostfix() {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('OP', '.')) {
        const prop = this.expect('IDENT').value;
        expr = { type: 'Member', object: expr, prop, line: expr.line };
      } else if (this.match('OP', '[')) {
        const index = this.parseExpr();
        this.expect('OP', ']');
        expr = { type: 'Index', object: expr, index, line: expr.line };
      } else if (this.match('OP', '(')) {
        const args = [];
        if (!this.match('OP', ')')) {
          do {
            args.push(this.parseExpr());
          } while (this.match('OP', ','));
          this.expect('OP', ')');
        }
        expr = { type: 'Call', callee: expr, args, line: expr.line };
      } else break;
    }
    return expr;
  }

  parsePrimary() {
    const t = this.peek();
    if (this.match('NUMBER')) return { type: 'Literal', value: t.value, line: t.line };
    if (this.match('STRING')) return { type: 'Literal', value: t.value, line: t.line };
    if (this.match('KW', 'true')) return { type: 'Literal', value: true, line: t.line };
    if (this.match('KW', 'false')) return { type: 'Literal', value: false, line: t.line };
    if (this.match('KW', 'nil')) return { type: 'Literal', value: null, line: t.line };
    if (this.match('IDENT')) return { type: 'Ident', name: t.value, line: t.line };

    if (this.match('OP', '(')) {
      const e = this.parseExpr();
      this.expect('OP', ')');
      return e;
    }

    if (this.match('OP', '{')) {
      const entries = [];
      let arrayIdx = 1;
      if (!this.match('OP', '}')) {
        do {
          if (this.peek().type === 'OP' && this.peek().value === '}') break;
          if (this.peek().type === 'IDENT' && this.peek(1).type === 'OP' && this.peek(1).value === '=') {
            const key = this.expect('IDENT').value;
            this.expect('OP', '=');
            const val = this.parseExpr();
            entries.push({ key, val });
          } else {
            const val = this.parseExpr();
            entries.push({ key: arrayIdx++, val });
          }
        } while (this.match('OP', ',') || this.match('OP', ';'));
        this.expect('OP', '}');
      }
      return { type: 'Table', entries, line: t.line };
    }

    throw new Error(`Line ${t.line}: 예기치 않은 토큰 '${t.value}'`);
  }
}

class Env {
  constructor(parent = null) {
    this.parent = parent;
    this.vars = Object.create(null);
  }
  define(name, val) { this.vars[name] = val; }
  get(name) {
    if (name in this.vars) return this.vars[name];
    if (this.parent) return this.parent.get(name);
    return null;
  }
  set(name, val) {
    if (name in this.vars) { this.vars[name] = val; return; }
    if (this.parent && this.parent.has(name)) { this.parent.set(name, val); return; }
    this.vars[name] = val;
  }
  has(name) {
    if (name in this.vars) return true;
    return this.parent ? this.parent.has(name) : false;
  }
}

function isTruthy(val) {
  return val !== false && val !== null && val !== undefined;
}

export class LuaRunner {
  constructor() {
    this.status = 'idle'; // idle | running | paused
    this._aborted = false;
    this._paused = false;
    this._stepResolve = null;
  }

  pause() {
    if (this.status === 'running') {
      this._paused = true;
      this.status = 'paused';
    }
  }

  resume() {
    this._paused = false;
    if (this.status === 'paused') {
      this.status = 'running';
      if (this._stepResolve) {
        const r = this._stepResolve;
        this._stepResolve = null;
        r();
      }
    }
  }

  stepOnce() {
    if (this.status === 'paused' && this._stepResolve) {
      const r = this._stepResolve;
      this._stepResolve = null;
      r();
    }
  }

  stop() {
    this._aborted = true;
    this._paused = false;
    this.status = 'idle';
    if (this._stepResolve) {
      const r = this._stepResolve;
      this._stepResolve = null;
      r();
    }
  }

  async run(code, globals, hooks = {}) {
    this._aborted = false;
    this._paused = Boolean(hooks.startPaused);
    this.status = this._paused ? 'paused' : 'running';

    const tokens = tokenize(code);
    const ast = new Parser(tokens).parseProgram();
    const rootEnv = new Env();

    // Standard Lua helpers
    rootEnv.define('tostring', (v) => (v === null || v === undefined ? 'nil' : String(v)));
    rootEnv.define('tonumber', (v) => Number(v));
    rootEnv.define('math', {
      abs: Math.abs,
      sin: Math.sin,
      cos: Math.cos,
      sqrt: Math.sqrt,
      floor: Math.floor,
      ceil: Math.ceil,
      min: Math.min,
      max: Math.max,
      rad: (d) => (Number(d) * Math.PI) / 180,
      deg: (r) => (Number(r) * 180) / Math.PI,
      fmod: (a, b) => Number(a) % Number(b),
      pi: Math.PI
    });
    rootEnv.define('string', {
      format: (fmt, ...args) => {
        let idx = 0;
        return String(fmt).replace(/%(\.(\d+))?([dfs])/g, (_, __, dec, spec) => {
          const val = args[idx++];
          if (spec === 'd') return String(Math.trunc(Number(val)));
          if (spec === 'f') return Number(val).toFixed(dec ? Number(dec) : 2);
          return String(val);
        });
      }
    });

    // Inject user globals (Pose variables + Robot/AMR API)
    for (const [k, v] of Object.entries(globals || {})) {
      rootEnv.define(k, v);
    }

    const checkControl = async (line) => {
      if (this._aborted) throw new LuaAbortError('비상정지 또는 사용자 중단');
      if (hooks.onLine) hooks.onLine(line);
      if (this._paused) {
        this.status = 'paused';
        if (hooks.onStateChange) hooks.onStateChange('paused');
        await new Promise((resolve) => { this._stepResolve = resolve; });
        if (this._aborted) throw new LuaAbortError('비상정지 또는 사용자 중단');
      }
    };

    let gotoCount = 0;
    const evalBlock = async (stmts, env) => {
      const labels = Object.create(null);
      for (let i = 0; i < stmts.length; i++) {
        if (stmts[i].type === 'Label') labels[stmts[i].name] = i;
      }
      for (let i = 0; i < stmts.length; i++) {
        const stmt = stmts[i];
        if (stmt.type === 'Label') continue;
        const res = await evalStmt(stmt, env);
        if (res instanceof GotoSignal) {
          if (res.label in labels) {
            if (++gotoCount > 400) {
              throw new Error(`Line ${stmt.line}: goto 최대 점프 횟수(400회)를 초과했습니다.`);
            }
            i = labels[res.label];
            continue;
          }
          return res;
        }
        if (res instanceof ReturnSignal || res instanceof BreakSignal) return res;
      }
      return null;
    };

    const evalStmt = async (stmt, env) => {
      await checkControl(stmt.line);

      switch (stmt.type) {
        case 'LocalVar': {
          const val = await evalExpr(stmt.init, env);
          env.define(stmt.name, val);
          return null;
        }
        case 'LocalMultiVar': {
          const vals = [];
          for (const ex of stmt.inits) vals.push(await evalExpr(ex, env));
          stmt.names.forEach((n, idx) => env.define(n, vals[idx] ?? null));
          return null;
        }
        case 'FuncDecl': {
          const fn = async (...args) => {
            const fnEnv = new Env(env);
            stmt.params.forEach((p, idx) => fnEnv.define(p, args[idx] ?? null));
            const res = await evalBlock(stmt.body, fnEnv);
            return res instanceof ReturnSignal ? res.value : null;
          };
          if (stmt.isLocal) env.define(stmt.name, fn);
          else rootEnv.define(stmt.name, fn);
          return null;
        }
        case 'Assign': {
          const val = await evalExpr(stmt.value, env);
          if (stmt.target.type === 'Ident') {
            env.set(stmt.target.name, val);
          } else if (stmt.target.type === 'Member') {
            const obj = await evalExpr(stmt.target.object, env);
            if (!obj || typeof obj !== 'object') throw new Error(`Line ${stmt.line}: 테이블이 아닌 값에 프로퍼티를 쓸 수 없습니다.`);
            obj[stmt.target.prop] = val;
          } else if (stmt.target.type === 'Index') {
            const obj = await evalExpr(stmt.target.object, env);
            const idx = await evalExpr(stmt.target.index, env);
            if (!obj || typeof obj !== 'object') throw new Error(`Line ${stmt.line}: 인덱싱할 수 없는 대상입니다.`);
            obj[idx] = val;
          }
          return null;
        }
        case 'If': {
          for (const br of stmt.branches) {
            if (isTruthy(await evalExpr(br.test, env))) {
              return evalBlock(br.body, new Env(env));
            }
          }
          if (stmt.elseBody) return evalBlock(stmt.elseBody, new Env(env));
          return null;
        }
        case 'ForNum': {
          const start = Number(await evalExpr(stmt.start, env));
          const stop = Number(await evalExpr(stmt.stop, env));
          const step = Number(await evalExpr(stmt.step, env));
          if (step === 0) throw new Error(`Line ${stmt.line}: for 루프 step은 0일 수 없습니다.`);
          let guard = 0;
          for (let v = start; step > 0 ? v <= stop : v >= stop; v += step) {
            if (++guard > 1000) throw new Error(`Line ${stmt.line}: 루프 최대 반복 횟수(1000회)를 초과했습니다.`);
            const loopEnv = new Env(env);
            loopEnv.define(stmt.varName, v);
            const res = await evalBlock(stmt.body, loopEnv);
            if (res instanceof BreakSignal) break;
            if (res instanceof ReturnSignal || res instanceof GotoSignal) return res;
          }
          return null;
        }
        case 'While': {
          let guard = 0;
          while (isTruthy(await evalExpr(stmt.test, env))) {
            if (++guard > 1000) throw new Error(`Line ${stmt.line}: while 무한 루프 방지 한계(1000회)에 도달했습니다.`);
            const res = await evalBlock(stmt.body, new Env(env));
            if (res instanceof BreakSignal) break;
            if (res instanceof ReturnSignal || res instanceof GotoSignal) return res;
          }
          return null;
        }
        case 'Repeat': {
          let guard = 0;
          do {
            if (++guard > 1000) throw new Error(`Line ${stmt.line}: repeat 무한 루프 방지 한계(1000회)에 도달했습니다.`);
            const loopEnv = new Env(env);
            const res = await evalBlock(stmt.body, loopEnv);
            if (res instanceof BreakSignal) break;
            if (res instanceof ReturnSignal || res instanceof GotoSignal) return res;
            if (isTruthy(await evalExpr(stmt.test, loopEnv))) break;
          } while (true);
          return null;
        }
        case 'Return': {
          const val = stmt.value ? await evalExpr(stmt.value, env) : null;
          return new ReturnSignal(val);
        }
        case 'Break':
          return new BreakSignal();
        case 'Goto':
          return new GotoSignal(stmt.name);
        case 'Label':
          return null;
        case 'ExprStmt':
          await evalExpr(stmt.expr, env);
          return null;
        default:
          return null;
      }
    };

    const evalExpr = async (expr, env) => {
      switch (expr.type) {
        case 'Literal': return expr.value;
        case 'Ident': return env.get(expr.name);
        case 'Table': {
          const obj = {};
          for (const e of expr.entries) {
            obj[e.key] = await evalExpr(e.val, env);
          }
          return obj;
        }
        case 'Member': {
          const obj = await evalExpr(expr.object, env);
          if (obj === null || obj === undefined) return null;
          return obj[expr.prop] ?? null;
        }
        case 'Index': {
          const obj = await evalExpr(expr.object, env);
          const idx = await evalExpr(expr.index, env);
          if (obj === null || obj === undefined) return null;
          return obj[idx] ?? null;
        }
        case 'Unary': {
          const v = await evalExpr(expr.arg, env);
          if (expr.op === '-') return -Number(v);
          if (expr.op === 'not') return !isTruthy(v);
          if (expr.op === '#') {
            if (typeof v === 'string') return v.length;
            if (v && typeof v === 'object') return Object.keys(v).length;
            return 0;
          }
          return null;
        }
        case 'Logical': {
          const l = await evalExpr(expr.left, env);
          if (expr.op === 'and') return isTruthy(l) ? evalExpr(expr.right, env) : l;
          return isTruthy(l) ? l : evalExpr(expr.right, env);
        }
        case 'Binary': {
          const l = await evalExpr(expr.left, env);
          const r = await evalExpr(expr.right, env);
          switch (expr.op) {
            case '+': return Number(l) + Number(r);
            case '-': return Number(l) - Number(r);
            case '*': return Number(l) * Number(r);
            case '/': return Number(l) / Number(r);
            case '//': return Math.floor(Number(l) / Number(r));
            case '%': return Number(l) % Number(r);
            case '^': return Math.pow(Number(l), Number(r));
            case '..': return `${l ?? ''}${r ?? ''}`;
            case '==': return l === r;
            case '~=': return l !== r;
            case '<': return l < r;
            case '<=': return l <= r;
            case '>': return l > r;
            case '>=': return l >= r;
            default: return null;
          }
        }
        case 'Call': {
          const fn = await evalExpr(expr.callee, env);
          if (typeof fn !== 'function') {
            const name = expr.callee.name || expr.callee.prop || 'unknown';
            throw new Error(`Line ${expr.line}: 호출할 수 없는 함수 '${name}' 입니다.`);
          }
          const args = [];
          for (const a of expr.args) args.push(await evalExpr(a, env));
          const result = await fn(...args);
          if (this._aborted) throw new LuaAbortError('비상정지 또는 사용자 중단');
          return result;
        }
        default:
          return null;
      }
    };

    try {
      await evalBlock(ast.body, rootEnv);
    } finally {
      this.status = 'idle';
      this._paused = false;
    }
  }
}
