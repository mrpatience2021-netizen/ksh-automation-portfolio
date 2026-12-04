import { RECIPES } from '../data/recipes-16.js';

// BRILS Studio AI Copilot Engine
// - Closed-Knowledge System Prompt (204 APIs + Tool/uf1 Rules + Machine Tending DI Maps)
// - 3 Engine Modes: Gemini API (2.5 Flash/Pro) | Antigravity Chat Bridge (Zero Key) | Local AI (OpenAI Compatible)
// - 4 Built-in Offline 3-Tier Demo Bundles (for instant preview & Vercel portfolio demos without API key)
// - Self-Healing Auto-Linter Prompt Builder + Robust JSON Recovery Parser

export const BRILS_COPILOT = {};
const COPILOT = BRILS_COPILOT;

  COPILOT.EXAMPLE_PROMPTS = [
    {
      id: 'demo_pallet_3x3',
      label: '3×3 팔레트 + 그리퍼 센서 대기',
      prompt: '3x3 팔레트 + 그리퍼 센서(g_pick_s, g_place_s) 대기'
    },
    {
      id: 'demo_uf1_5x4x2',
      label: '5×4 2단(40개) uf1 팔레타이징',
      prompt: '5x4 2단(40개) 팔레타이징, uf1 좌표계, X/Y 11.5mm, Z 100mm'
    },
    {
      id: 'demo_dual_op10_op20',
      label: '듀얼 가공기 OP10/OP20 머신텐딩',
      prompt: '듀얼 가공기 OP10/OP20 순차 머신텐딩 (DI1~DI12 인터락)'
    },
    {
      id: 'demo_double_gripper',
      label: '더블 그리퍼(1·2번) 교대 텐딩',
      prompt: '더블 그리퍼(1·2번) 교대 머신텐딩 + 배출 컨베이어 미감지(DI9)'
    }
  ];

  // ---- 1. Closed-Knowledge System Prompt Builder ----
  COPILOT.buildSystemPrompt = function (apis) {
    const grouped = {};
    (apis || []).forEach(a => {
      if (!grouped[a.cat]) grouped[a.cat] = [];
      grouped[a.cat].push(a.sig);
    });
    const apiBlock = Object.entries(grouped)
      .map(([cat, list]) => `[${cat} (${list.length})]: ${list.join(', ')}`)
      .join('\n');

    return `당신은 BRILS(DUCO 호환) 협동로봇 실전 프로그래밍 수석 엔지니어입니다.
아래 [닫힌 지식]에 포함된 공식 204개 API와 BRILS 절대 규칙만 사용하여 환각 없이 실행 가능한 .jspf JSON을 설계하세요.

=== [1. BRILS 절대 규칙] ===
1) 단위: 거리 미터(m) (예: 11.5/1000, 100/1000, 0.05), 속도 m/s (0.1~1.0), 가속도 m/s² (0.1~1.0), 각도 라디안(deg2rad()), 시간 초(s).
2) I/O 채널: 1-based (1~16, 0번 절대 금지!). get_standard_digital_in(1..16), set_standard_digital_out(1..16, true/false).
3) 좌표계 2가지 패턴 엄격 구분:
   - Tool 기준(후곱): pose_trans(기준점, {dx, dy, -0.05, 0, 0, 0}) -> 하향 그리퍼 위로 상승 시 -Z 사용.
   - User Frame("uf1") 기준(전곱): pose_trans({x_offs, y_offs, 0.05 + z_offs, 0, 0, 0}, p1000) + movel(apr, 0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false) -> 위로 상승 시 +Z 사용! (q_near는 6축 배열 {0,0,0,0,0,0})
4) 문법: Lua 코드 내부는 'elseif', .jspf 블록 트리 tag만 'Elsif'. 대기 루프(::WAIT_*:: 또는 while) 안에는 반드시 sleep(0.05) 포함.
5) 금지: 3D 시뮬레이터 약식 명령(MoveJ, MoveL, get_di, set_do, wait_di, set_gripper) 절대 사용 금지.
6) 변수: get_value("이름") / set_value("이름", 값)에 쓴 모든 변수는 반드시 globalVars 또는 localVars에 선언할 것.

=== [2. 머신텐딩 표준 DI 신호표] ===
- 기본 1:1 (단일 가공기 + 컨베이어): DI1(핸드 클램프), DI2(핸드 언클램프), DI3(투입 컨베이어 위치완료), DI5(가공기 Door Open), DI6(Door Close), DI7(Chuck), DI8(Unchuck), DI9(배출 컨베이어 미감지)
- 듀얼 가공기 OP10/OP20: DI1~2(핸드 클램프/언클램프), DI3(투입 컨베이어), DI4(배출 컨베이어 미감지), DI5~8(OP10 Door Open/Close, Chuck/Unchuck), DI9~12(OP20 Door Open/Close, Chuck/Unchuck)
- 더블 그리퍼 교대 텐딩: DI1~2(1번 Clamp/Unclamp), DI11~12(2번 Clamp/Unclamp), DI3(투입 컨베이어), DI5~8(가공기 Door Open/Close, Chuck/Unchuck), DI9(배출 컨베이어 미감지)

=== [3. BR_Studio 공식 204개 Lua API 목록] ===
${apiBlock}

=== [4. 출력 JSON 스키마 (반드시 순수 JSON 객체 1개만 응답)] ===
{
  "explanation": "전체 설계 의도와 3가지 모델의 차이점 요약 (한국어 2~3줄)",
  "intuitive": {
    "summary": "직관 모델: 핵심 흐름만 빠르게 검증하는 최소 코드(for 또는 wk_cnt 단일 루프)",
    "fileName": "01_Intuitive.jspf",
    "repeat": false,
    "localVars": [{ "name": "p1000", "type": 4, "valueInit": "{0.35,-0.16,0.07,3.1416,0,3.1416}" }],
    "globalVars": [{ "name": "wk_cnt", "type": 1, "persistent": true, "value": 0, "valueInit": 0, "desc": "설명" }],
    "tasks": [
      { "tag": "Start", "disabled": true, "params": { "pose": { "type": "p", "val": [0,0,0,0,0,0], "name": "" }, "v": 30 } },
      { "tag": "Script", "disabled": false, "params": { "type": "block", "comment": "핵심 동작", "expr": "", "val": "-- Lua 코드" } }
    ]
  },
  "simple": {
    "summary": "단순 모델: safe_up 안전 상승 + 센서 대기(::WAIT_*::) + 상태 분기 실전형",
    "fileName": "02_Simple.jspf",
    "repeat": true,
    "localVars": [],
    "globalVars": [],
    "tasks": []
  },
  "expert": {
    "summary": "전문가 모델: If/Elsif 블록 트리 + set_value 스텝 바통 터치 + Z축 안전/인터락·타임아웃 알람 완비",
    "fileName": "03_Expert.jspf",
    "repeat": true,
    "localVars": [],
    "globalVars": [],
    "tasks": [
      { "tag": "Start", "disabled": true, "params": { "pose": { "type": "p", "val": [0,0,0,0,0,0], "name": "" }, "v": 30 } },
      { "tag": "If", "disabled": false, "params": { "type": "expr", "var": "", "val": "get_value(\"step\") == 1", "expr": "get_value(\"step\") == 1", "comment": "STEP 1" }, "tasks": [
        { "tag": "Script", "disabled": false, "params": { "type": "block", "comment": "동작", "expr": "", "val": "-- Lua" } }
      ]}
    ]
  }
}
주의: variable type은 0=Boolean, 1=Number, 4=Pose, 5=Joint 입니다. localVars.valueInit은 문자열("0", "false", "{0,0,0,0,0,0}"), globalVars.value/valueInit은 네이티브 JSON 값(0, false, [0,0,0,0,0,0])으로 출력하세요.`;
  };

  // ---- 2. Robust JSON Parser & Tier Normalizer ----
  function extractJsonBlock(rawText) {
    const trimmed = String(rawText || '').trim();
    try { return JSON.parse(trimmed); } catch {}
    const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) {
      try { return JSON.parse(fence[1].trim()); } catch {}
    }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('응답에서 유효한 JSON 객체를 찾지 못했습니다.');
  }

  function normalizeTier(tierObj, fallbackName, ENGINE) {
    const t = tierObj && typeof tierObj === 'object' ? tierObj : {};
    const rawTasks = Array.isArray(t.tasks) && t.tasks.length > 0
      ? t.tasks
      : [
          ENGINE.createEmptyTask('Start'),
          { tag: 'Script', disabled: false, params: { type: 'block', comment: '생성된 스크립트', expr: '', val: '-- 코드 없음' } }
        ];
    const hasStart = rawTasks.some(x => x.tag === 'Start');
    const tasks = (hasStart ? rawTasks : [ENGINE.createEmptyTask('Start'), ...rawTasks]).map(ENGINE.cloneTaskWithIds);

    const localVars = (Array.isArray(t.localVars) ? t.localVars : []).map(v => ({
      name: String(v.name || 'var_1'),
      type: Number(v.type ?? 1),
      valueInit: ENGINE.formatLocalInit(Number(v.type ?? 1), v.valueInit)
    }));

    const globalVars = (Array.isArray(t.globalVars) ? t.globalVars : []).map(v => {
      const typ = Number(v.type ?? 0);
      const native = ENGINE.parseNativeValue(typ, v.valueInit !== undefined ? v.valueInit : v.value);
      return {
        name: String(v.name || 'g_flag'),
        type: typ,
        persistent: Boolean(v.persistent),
        value: native,
        valueInit: native,
        desc: String(v.desc || '')
      };
    });

    return {
      summary: String(t.summary || ''),
      fileName: String(t.fileName || fallbackName).endsWith('.jspf') ? String(t.fileName || fallbackName) : `${t.fileName || fallbackName}.jspf`,
      repeat: Boolean(t.repeat),
      localVars,
      globalVars,
      tasks
    };
  }

  COPILOT.parseResponse = function (rawText, ENGINE) {
    const obj = extractJsonBlock(rawText);
    if (!obj.intuitive && !obj.simple && !obj.expert) {
      throw new Error('3-Tier 키(intuitive / simple / expert)가 누락된 JSON입니다.');
    }
    return {
      explanation: String(obj.explanation || '3가지 설계 모델(직관 · 단순 · 전문가)이 생성되었습니다.'),
      intuitive: normalizeTier(obj.intuitive, '01_Intuitive.jspf', ENGINE),
      simple: normalizeTier(obj.simple, '02_Simple.jspf', ENGINE),
      expert: normalizeTier(obj.expert, '03_Expert.jspf', ENGINE)
    };
  };

  // ---- 3. API Callers (Gemini API & OpenAI-compatible Local AI) ----
  COPILOT.callGemini = async function ({ apiKey, model, systemPrompt, userPrompt, history }) {
    if (!apiKey || !apiKey.trim()) {
      throw new Error('Gemini API Key를 입력하거나, 키 없이 쓰려면 [Antigravity 브리지] 모드 또는 예시 데모 칩을 사용하세요.');
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const contents = [];
    (history || []).slice(-4).forEach(h => {
      contents.push({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.text }] });
    });
    contents.push({ role: 'user', parts: [{ text: userPrompt }] });

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
          maxOutputTokens: 8192
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data.error && data.error.message) || `Gemini API 오류 (HTTP ${res.status})`);
    }
    const text = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(p => p.text || '').join('')
      : '';
    if (!text) throw new Error('Gemini API가 빈 응답을 반환했습니다.');
    return text;
  };

  COPILOT.callLocalAI = async function ({ endpoint, model, systemPrompt, userPrompt, history }) {
    const url = (endpoint || 'http://localhost:1234/v1/chat/completions').trim();
    const messages = [{ role: 'system', content: systemPrompt }];
    (history || []).slice(-4).forEach(h => {
      messages.push({ role: h.role === 'assistant' ? 'assistant' : 'user', content: h.text });
    });
    messages.push({ role: 'user', content: userPrompt });

    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: (model || 'local-model').trim(),
          temperature: 0.2,
          messages
        })
      });
    } catch (err) {
      throw new Error(`Local AI 연결 실패 (${url}) — LM Studio/Ollama 실행 여부와 CORS 허용 설정을 확인하세요.`);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && data.error.message) || `Local AI 오류 (HTTP ${res.status})`);
    const text = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
    if (!text) throw new Error('Local AI가 빈 응답을 반환했습니다.');
    return text;
  };

  // Build copy-ready prompt for Antigravity Chat Bridge (Zero API key!)
  COPILOT.buildAntigravityBridgePrompt = function (apis, userPrompt, healContext) {
    const sys = COPILOT.buildSystemPrompt(apis);
    const body = healContext
      ? `[Self-Healing 린터 에러 자동 수정 요청]\n원래 요구사항: ${userPrompt}\n\n발견된 린터 에러:\n${healContext}\n\n위 에러를 모두 해결한 3-Tier JSON(intuitive / simple / expert)을 순수 JSON 코드블록으로만 답해줘.`
      : `[BRILS AI 코파일럿 3-Tier 설계 요청]\n요구사항: ${userPrompt}\n\n위 닫힌 지식과 스키마에 맞춰 3-Tier JSON(intuitive / simple / expert)을 순수 JSON 코드블록으로만 답해줘.`;
    return `${sys}\n\n---\n${body}`;
  };

  // ---- 4. Offline 3-Tier Demo Bundles (Instant zero-key demo for the 4 example chips) ----
  function startBlk() {
    return { tag: 'Start', disabled: true, params: { pose: { type: 'p', val: [0,0,0,0,0,0], name: '' }, v: 30 } };
  }

  COPILOT.getOfflineDemo = function (userText, ENGINE) {
    const q = String(userText || '').toLowerCase();
    let key = null;
    if (q.includes('uf1') || q.includes('11.5') || q.includes('40개') || q.includes('5x4')) key = 'demo_uf1_5x4x2';
    else if (q.includes('op10') || q.includes('op20') || q.includes('듀얼')) key = 'demo_dual_op10_op20';
    else if (q.includes('더블') || q.includes('교대') || q.includes('1·2번')) key = 'demo_double_gripper';
    else if (q.includes('3x3') || q.includes('g_pick_s')) key = 'demo_pallet_3x3';
    if (!key) return null;

    const DEMOS = {
      demo_pallet_3x3: {
        explanation: '3×3 팔레타이징을 3단계로 설계했습니다. [직관]은 이중 for 루프로 궤적만 빠르게 검증하고, [단순]은 12/03 교안의 g_pick_s/g_place_s 센서 대기(::WAIT_*::)를 결합했으며, [전문가]는 PLC 스텝 릴레이(If/Elsif + persistent 카운터)와 Z축 안전 상승을 완비했습니다.',
        intuitive: {
          summary: '이중 for 루프 기반 최소 검증 코드 (어프로치 -0.05m Tool 후곱)',
          fileName: 'Demo1_Intuitive_3x3.jspf',
          repeat: false,
          localVars: [
            { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
            { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
            { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
          ],
          globalVars: [],
          tasks: [startBlk(), {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '3x3 직관 이중 for 루프', expr: '',
              val: `apr_z = -0.05
movej_pose2(home_3, 0.5, 0.5)
for row = 0, 2 do
    for col = 0, 2 do
        p_pick  = pose_trans(ST_pose,  {col * 0.1, row * 0.1, 0, 0, 0, 0})
        p_place = pose_trans(place_ST, {col * 0.1, row * 0.1, 0, 0, 0, 0})
        movel(pose_trans(p_pick, {0, 0, apr_z, 0, 0, 0}), 0.5, 0.5)
        movel(p_pick, 0.25, 0.25)
        set_standard_digital_out(1, true)
        sleep(0.25)
        movel(pose_trans(p_pick, {0, 0, apr_z, 0, 0, 0}), 0.5, 0.5)
        movel(pose_trans(p_place, {0, 0, apr_z, 0, 0, 0}), 0.5, 0.5)
        movel(p_place, 0.25, 0.25)
        set_standard_digital_out(1, false)
        sleep(0.25)
        movel(pose_trans(p_place, {0, 0, apr_z, 0, 0, 0}), 0.5, 0.5)
    end
end
movej_pose2(home_3, 0.5, 0.5)`
            }
          }]
        },
        simple: {
          summary: 'safe_up 안전 상승 + home_s/g_pick_s/g_place_s 센서 대기 상태 분기',
          fileName: 'Demo1_Simple_3x3_Sensor.jspf',
          repeat: true,
          localVars: [
            { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
            { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
            { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
          ],
          globalVars: [
            { name: 'home_s', type: 0, persistent: false, value: true, valueInit: true, desc: '작업 시작 신호' },
            { name: 'g_pick_s', type: 0, persistent: false, value: false, valueInit: false, desc: '파지 완료 센서' },
            { name: 'g_place_s', type: 0, persistent: false, value: false, valueInit: false, desc: '해제 완료 센서' }
          ],
          tasks: [startBlk(), {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: '안전 상승 + 상태분기 + 센서 대기', expr: '',
              val: `apr_z = -0.05
col = 0; row = 0; pick_cnt = 0; place_cnt = 0
cur = get_tcp_pose()
movel(pose_trans(cur, {0, 0, apr_z, 0, 0, 0}), 0.3, 0.3)
movel(home_3, 0.5, 0.5)

::MAIN_LOOP::
if get_value("home_s") == true then
    if pick_cnt == place_cnt then
        pick_p = pose_trans(ST_pose, {col * 0.1, row * 0.1, 0, 0, 0, 0})
        pick_a = pose_trans(pick_p, {0, 0, apr_z, 0, 0, 0})
        movel(pick_a, 0.5, 0.5)
        movel(pick_p, 0.2, 0.2)
        ::WAIT_PICK::
        if get_value("g_pick_s") == false then sleep(0.05); goto WAIT_PICK end
        movel(pick_a, 0.5, 0.5)
        pick_cnt = pick_cnt + 1
    elseif pick_cnt > place_cnt then
        place_p = pose_trans(place_ST, {col * 0.1, row * 0.1, 0, 0, 0, 0})
        place_a = pose_trans(place_p, {0, 0, apr_z, 0, 0, 0})
        movel(place_a, 0.5, 0.5)
        movel(place_p, 0.2, 0.2)
        ::WAIT_PLACE::
        if get_value("g_place_s") == false then sleep(0.05); goto WAIT_PLACE end
        movel(place_a, 0.5, 0.5)
        place_cnt = place_cnt + 1
        col = col + 1
        if col == 3 then col = 0; row = row + 1 end
        if row == 3 then row = 0 end
    end
end
sleep(0.05)
goto MAIN_LOOP`
            }
          }]
        },
        expert: {
          summary: 'BR_Studio If/Elsif 블록 릴레이 + persistent 카운터 + 센서 타임아웃 알람 완비',
          fileName: 'Demo1_Expert_3x3_Relay.jspf',
          repeat: true,
          localVars: [
            { name: 'home_3', type: 4, valueInit: '{0.45,0,0.3,3.1416,0,3.1416}' },
            { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
            { name: 'place_ST', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
          ],
          globalVars: [
            { name: 'step_no', type: 1, persistent: true, value: 0, valueInit: 0, desc: '0:안전복귀 1:PICK 2:PLACE' },
            { name: 'g_pick_s', type: 0, persistent: false, value: false, valueInit: false, desc: '그리퍼 파지 센서' },
            { name: 'g_place_s', type: 0, persistent: false, value: false, valueInit: false, desc: '그리퍼 해제 센서' },
            { name: 'wk_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: '정전 유지 카운터(0~8)' }
          ],
          tasks: [
            startBlk(),
            {
              tag: 'If', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("step_no") == 0', expr: 'get_value("step_no") == 0', comment: 'STEP 0: 안전 상승 및 홈 복귀' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '안전 상승 후 STEP 1 인계', expr: '', val: `cur = get_tcp_pose()\nif cur[3] < 0.25 then\n    movel(pose_trans(cur, {0, 0, -0.05, 0, 0, 0}), 0.25, 0.25)\nend\nmovej_pose2(home_3, 0.5, 0.5)\nset_value("step_no", 1)` } }]
            },
            {
              tag: 'Elsif', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("step_no") == 1', expr: 'get_value("step_no") == 1', comment: 'STEP 1: PICK + g_pick_s 타임아웃 감시' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '픽업 후 STEP 2 인계', expr: '', val: `idx = get_value("wk_cnt")\ncol = math.floor(idx % 3)\nrow = math.floor(idx / 3)\npick_p = pose_trans(ST_pose, {col * 0.1, row * 0.1, 0, 0, 0, 0})\npick_a = pose_trans(pick_p, {0, 0, -0.05, 0, 0, 0})\nmovel(pick_a, 0.5, 0.5)\nmovel(pick_p, 0.2, 0.2)\nt = timer_start()\nwhile get_value("g_pick_s") == false do\n    if timer_end(t) > 5.0 then message("[ALARM] g_pick_s 타임아웃"); abort() end\n    sleep(0.05)\nend\nmovel(pick_a, 0.5, 0.5)\nset_value("step_no", 2)` } }]
            },
            {
              tag: 'Elsif', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("step_no") == 2', expr: 'get_value("step_no") == 2', comment: 'STEP 2: PLACE + g_place_s 감시 & 카운터 갱신' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '적재 후 카운터 +1 및 STEP 0 복귀', expr: '', val: `idx = get_value("wk_cnt")\ncol = math.floor(idx % 3)\nrow = math.floor(idx / 3)\nplace_p = pose_trans(place_ST, {col * 0.1, row * 0.1, 0, 0, 0, 0})\nplace_a = pose_trans(place_p, {0, 0, -0.05, 0, 0, 0})\nmovel(place_a, 0.5, 0.5)\nmovel(place_p, 0.2, 0.2)\nt = timer_start()\nwhile get_value("g_place_s") == false do\n    if timer_end(t) > 5.0 then message("[ALARM] g_place_s 타임아웃"); abort() end\n    sleep(0.05)\nend\nmovel(place_a, 0.5, 0.5)\nnext_cnt = idx + 1\nif next_cnt >= 9 then next_cnt = 0 end\nset_value("wk_cnt", next_cnt)\nset_value("step_no", 0)` } }]
            }
          ]
        }
      },

      demo_uf1_5x4x2: {
        explanation: 'User Frame("uf1") 전곱(+Z 상승)과 단일 카운터 wk_cnt(0~39) 몫/나머지 패턴으로 5×4×2(40개) 팔레타이징을 3단계로 생성했습니다. [전문가]는 Z축 높이 안전 체크와 정전 유지(persistent) 블록 릴레이를 포함합니다.',
        intuitive: {
          summary: 'for wk_cnt = 0, 39 단일 루프 + uf1 전곱 핵심 검증용',
          fileName: 'Demo2_Intuitive_UF1_40.jspf',
          repeat: false,
          localVars: [{ name: 'p1000', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }],
          globalVars: [],
          tasks: [startBlk(), {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: 'wk_cnt 0~39 uf1 전곱 단일 루프', expr: '',
              val: `for wk_cnt = 0, 39 do
    x = math.floor(wk_cnt % 5)
    y = math.floor((wk_cnt / 5) % 4)
    z = math.floor(wk_cnt / 20)
    x_offs = x * (11.5 / 1000)
    y_offs = y * (11.5 / 1000)
    z_offs = z * (100 / 1000)
    temp = pose_trans({x_offs, y_offs, z_offs, 0, 0, 0}, p1000)
    apr  = pose_trans({x_offs, y_offs, 0.05 + z_offs, 0, 0, 0}, p1000)
    movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
    movel(temp, 0.2, 0.2, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
    set_standard_digital_out(1, false)
    sleep(0.2)
    movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
end`
            }
          }]
        },
        simple: {
          summary: 'safe_up + persistent wk_cnt + 그리퍼 센서(DI1/DI2) 확인 단일 스크립트',
          fileName: 'Demo2_Simple_UF1_40.jspf',
          repeat: true,
          localVars: [
            { name: 'p1000', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' },
            { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' }
          ],
          globalVars: [{ name: 'wk_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: '적재 카운터(0~39)' }],
          tasks: [startBlk(), {
            tag: 'Script', disabled: false,
            params: {
              type: 'block', comment: 'uf1 전곱 + DI1/DI2 센서 대기', expr: '',
              val: `wk_cnt = get_value("wk_cnt")
if wk_cnt >= 40 then
    message("5x4 2단(40개) 완료!")
    set_value("wk_cnt", 0)
    return
end

cur = get_tcp_pose()
movel(pose_trans(cur, {0, 0, -0.05, 0, 0, 0}), 0.3, 0.3)

x = math.floor(wk_cnt % 5)
y = math.floor((wk_cnt / 5) % 4)
z = math.floor(wk_cnt / 20)
x_offs = x * (11.5 / 1000)
y_offs = y * (11.5 / 1000)
z_offs = z * (100 / 1000)

pick_apr = pose_trans(ST_pose, {0, 0, -0.05, 0, 0, 0})
movel(pick_apr, 0.5, 0.5)
movel(ST_pose, 0.2, 0.2)
set_standard_digital_out(1, true)
::W_CLAMP::
if get_standard_digital_in(1) == false then sleep(0.05); goto W_CLAMP end
movel(pick_apr, 0.5, 0.5)

temp = pose_trans({x_offs, y_offs, z_offs, 0, 0, 0}, p1000)
apr  = pose_trans({x_offs, y_offs, 0.05 + z_offs, 0, 0, 0}, p1000)
movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
movel(temp, 0.2, 0.2, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
set_standard_digital_out(1, false)
::W_UNCLAMP::
if get_standard_digital_in(2) == false then sleep(0.05); goto W_UNCLAMP end
movel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)
set_value("wk_cnt", wk_cnt + 1)`
            }
          }]
        },
        expert: {
          summary: 'If/Elsif 스텝 릴레이 + Z축 상한 안전 체크 + DI 타임아웃 알람 + 정전 재개',
          fileName: 'Demo2_Expert_UF1_40_Relay.jspf',
          repeat: true,
          localVars: [
            { name: 'home_3', type: 4, valueInit: '{0.45,0,0.35,3.1416,0,3.1416}' },
            { name: 'ST_pose', type: 4, valueInit: '{0.38,0.2,0.07,3.1416,0,3.1416}' },
            { name: 'p1000', type: 4, valueInit: '{0.345,-0.165,0.07,3.1416,0,3.1416}' }
          ],
          globalVars: [
            { name: 'uf_step', type: 1, persistent: true, value: 0, valueInit: 0, desc: '0:안전복귀 1:픽업 2:uf1적재' },
            { name: 'wk_cnt', type: 1, persistent: true, value: 0, valueInit: 0, desc: '0~39 정전 유지 카운터' }
          ],
          tasks: [
            startBlk(),
            {
              tag: 'If', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("uf_step") == 0', expr: 'get_value("uf_step") == 0', comment: 'STEP 0: Z축 안전 체크 & 홈 복귀' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '낮은 Z일 때만 수직 상승 후 홈', expr: '', val: `cur = get_tcp_pose()\nif cur[3] < 0.28 then\n    movel(pose_trans(cur, {0, 0, -0.05, 0, 0, 0}), 0.25, 0.25)\nend\nmovej_pose2(home_3, 0.5, 0.5)\nset_value("uf_step", 1)` } }]
            },
            {
              tag: 'Elsif', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("uf_step") == 1', expr: 'get_value("uf_step") == 1', comment: 'STEP 1: 투입 감지(DI3) & 픽업(DI1)' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: 'DI3 확인 -> 픽업 -> STEP 2 인계', expr: '', val: `if get_value("wk_cnt") >= 40 then\n    message("40개 팔레트 만재! 교체 후 wk_cnt=0 리셋")\n    sleep(0.5)\n    return\nend\nt = timer_start()\nwhile get_standard_digital_in(3) == false do\n    if timer_end(t) > 15.0 then message("[ALARM] 투입 미감지(DI3)"); abort() end\n    sleep(0.05)\nend\npick_apr = pose_trans(ST_pose, {0, 0, -0.05, 0, 0, 0})\nmovel(pick_apr, 0.5, 0.5)\nmovel(ST_pose, 0.2, 0.2)\nset_standard_digital_out(1, true)\nsleep(0.25)\nmovel(pick_apr, 0.5, 0.5)\nset_value("uf_step", 2)` } }]
            },
            {
              tag: 'Elsif', disabled: false,
              params: { type: 'expr', var: '', val: 'get_value("uf_step") == 2', expr: 'get_value("uf_step") == 2', comment: 'STEP 2: uf1 전곱 다단 적재 & wk_cnt 증가' },
              tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '전곱 +Z 어프로치 적재 후 STEP 0 복귀', expr: '', val: `wk_cnt = get_value("wk_cnt")\nx = math.floor(wk_cnt % 5)\ny = math.floor((wk_cnt / 5) % 4)\nz = math.floor(wk_cnt / 20)\nx_offs = x * (11.5 / 1000)\ny_offs = y * (11.5 / 1000)\nz_offs = z * (100 / 1000)\nif z_offs > 0.35 then message("[ALARM] Z축 상한 초과"); abort() end\ntemp = pose_trans({x_offs, y_offs, z_offs, 0, 0, 0}, p1000)\napr  = pose_trans({x_offs, y_offs, 0.05 + z_offs, 0, 0, 0}, p1000)\nmovel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)\nmovel(temp, 0.2, 0.2, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)\nset_standard_digital_out(1, false)\nsleep(0.25)\nmovel(apr,  0.5, 0.5, 0, {0,0,0,0,0,0}, "default", "uf1", true, "", false)\nset_value("wk_cnt", wk_cnt + 1)\nset_value("uf_step", 0)` } }]
            }
          ]
        }
      },

      demo_dual_op10_op20: (() => {
        const r14 = RECIPES.find(r => r.id === 'r14_mt_dual_op10_op20');
        const exp = r14.build({ doGrip: 1, doOp10Start: 5, doOp20Start: 9 });
        return {
          explanation: '듀얼 가공기(OP10: DI5~8, OP20: DI9~12) 순차 머신텐딩을 3단계로 구성했습니다. [직관]은 투입→OP10→OP20→배출 뼈대 흐름, [단순]은 DI1~12 전 인터락 대기 단일 스크립트, [전문가]는 STEP 10/20/30 If/Elsif 블록 릴레이 현업 표준형입니다.',
          intuitive: {
            summary: '투입 -> OP10 -> OP20 -> 배출 4단계 최소 동선 검증용',
            fileName: 'Demo3_Intuitive_Dual_MT.jspf',
            repeat: false,
            localVars: exp.localVars,
            globalVars: [],
            tasks: [startBlk(), {
              tag: 'Script', disabled: false,
              params: { type: 'block', comment: 'OP10 -> OP20 직관 동선 테스트', expr: '', val: `movej_pose2(home_3, 0.5, 0.5)\nmovel(p_in_conv, 0.3, 0.3)\nset_standard_digital_out(1, true)\nsleep(0.25)\nmovej_pose2(p_op10_ent, 0.5, 0.5)\nmovel(p_op10_chk, 0.2, 0.2)\nset_standard_digital_out(1, false)\nsleep(0.5)\nset_standard_digital_out(1, true)\nmovel(p_op10_ent, 0.4, 0.4)\nmovej_pose2(p_op20_ent, 0.5, 0.5)\nmovel(p_op20_chk, 0.2, 0.2)\nset_standard_digital_out(1, false)\nsleep(0.5)\nset_standard_digital_out(1, true)\nmovel(p_op20_ent, 0.4, 0.4)\nmovej_pose2(p_out_conv, 0.5, 0.5)\nset_standard_digital_out(1, false)\nmovej_pose2(home_3, 0.5, 0.5)` }
            }]
          },
          simple: {
            summary: 'DI1~DI12 전체 인터락 대기 포함 단일 스크립트 실전형',
            fileName: 'Demo3_Simple_Dual_MT.jspf',
            repeat: true,
            localVars: exp.localVars,
            globalVars: [],
            tasks: [startBlk(), {
              tag: 'Script', disabled: false,
              params: { type: 'block', comment: 'DI1~DI12 인터락 체크 단일 스크립트', expr: '', val: `function wait_di_ok(pin, msg)\n    t = timer_start()\n    while get_standard_digital_in(pin) == false do\n        if timer_end(t) > 20.0 then message("[ALARM] " .. msg); abort() end\n        sleep(0.05)\n    end\nend\n\nwait_di_ok(3, "투입 미감지(DI3)")\nmovel(p_in_conv, 0.25, 0.25)\nset_standard_digital_out(1, true)\nwait_di_ok(1, "핸드 클램프(DI1)")\nwait_di_ok(5, "OP10 Door Open(DI5)")\nwait_di_ok(8, "OP10 Unchuck(DI8)")\nmovel(p_op10_chk, 0.2, 0.2)\nset_standard_digital_out(6, true)\nwait_di_ok(7, "OP10 Chuck(DI7)")\nset_standard_digital_out(1, false)\nwait_di_ok(2, "언클램프(DI2)")\nmovel(p_op10_ent, 0.4, 0.4)\nwait_di_ok(9, "OP20 Door Open(DI9)")\nwait_di_ok(12, "OP20 Unchuck(DI12)")\nmovel(p_op20_chk, 0.2, 0.2)\nset_standard_digital_out(10, true)\nwait_di_ok(11, "OP20 Chuck(DI11)")\nwait_di_ok(4, "배출 미감지(DI4)")\nmovel(p_out_conv, 0.25, 0.25)\nset_standard_digital_out(1, false)\nmovej_pose2(home_3, 0.5, 0.5)` }
            }]
          },
          expert: { ...exp, summary: 'STEP 10/20/30 If/Elsif 블록 릴레이 + DI1~12 완전 인터락 현업 표준형' }
        };
      })(),

      demo_double_gripper: (() => {
        const r15 = RECIPES.find(r => r.id === 'r15_mt_double_gripper');
        const simp = r15.build({ doGrip1: 1, doGrip2: 2, doChuck: 6, doStart: 7 });
        return {
          explanation: '더블 그리퍼(1번 DI1~2 신품, 2번 DI11~12 완제품) 고속 교대 텐딩을 3단계로 생성했습니다. [전문가]는 1번 선픽업 · 가공기 고속 스왑 · 배출(DI9)을 If/Elsif 블록 릴레이로 분리해 중단 후 안전 복구가 가능합니다.',
          intuitive: {
            summary: '1번 픽업 -> 2번 취출 -> 1번 투입 -> 2번 배출 핵심 순서 검증용',
            fileName: 'Demo4_Intuitive_DoubleGrip.jspf',
            repeat: false,
            localVars: simp.localVars,
            globalVars: [],
            tasks: [startBlk(), {
              tag: 'Script', disabled: false,
              params: { type: 'block', comment: '더블 그리퍼 교대 최소 코드', expr: '', val: `movej_pose2(p_in_g1, 0.5, 0.5)\nset_standard_digital_out(1, true)\nsleep(0.25)\nmovej_pose2(p_mc_swap, 0.5, 0.5)\nmovel(p_mc_g2_pick, 0.25, 0.25)\nset_standard_digital_out(2, true)\nsleep(0.25)\nmovel(p_mc_swap, 0.4, 0.4)\nmovel(p_mc_g1_load, 0.25, 0.25)\nset_standard_digital_out(1, false)\nsleep(0.25)\nmovel(p_mc_swap, 0.4, 0.4)\nmovej_pose2(p_out_g2, 0.5, 0.5)\nset_standard_digital_out(2, false)\nmovej_pose2(home_3, 0.5, 0.5)` }
            }]
          },
          simple: { ...simp, summary: 'DI1~2, DI11~12, DI3, DI5~9 타임아웃 헬퍼 완비 단일 스크립트 실전형' },
          expert: {
            summary: 'If/Elsif 3스텝 릴레이(1번 선픽업 / 가공기 스왑 / 2번 배출) + DI9 적체 감시',
            fileName: 'Demo4_Expert_DoubleGrip_Relay.jspf',
            repeat: true,
            localVars: simp.localVars,
            globalVars: [{ name: 'dg_step', type: 1, persistent: true, value: 1, valueInit: 1, desc: '1:선픽업 2:교대스왑 3:완제품배출' }],
            tasks: [
              startBlk(),
              {
                tag: 'If', disabled: false,
                params: { type: 'expr', var: '', val: 'get_value("dg_step") == 1', expr: 'get_value("dg_step") == 1', comment: 'STEP 1: 1번 그리퍼(DI1~2) 신품 선픽업' },
                tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: 'DI3 감지 -> 1번 픽업 -> 문앞 대기', expr: '', val: `::W_IN3::\nif get_standard_digital_in(3) == false then sleep(0.05); goto W_IN3 end\nin_apr = pose_trans(p_in_g1, {0, 0, -0.06, 0, 0, 0})\nmovel(in_apr, 0.5, 0.5)\nmovel(p_in_g1, 0.25, 0.25)\nset_standard_digital_out(1, true)\n::W_D1::\nif get_standard_digital_in(1) == false then sleep(0.05); goto W_D1 end\nmovel(in_apr, 0.5, 0.5)\nmovej_pose2(p_mc_swap, 0.6, 0.6)\nset_value("dg_step", 2)` } }]
              },
              {
                tag: 'Elsif', disabled: false,
                params: { type: 'expr', var: '', val: 'get_value("dg_step") == 2', expr: 'get_value("dg_step") == 2', comment: 'STEP 2: Door Open(DI5) -> 2번 취출(DI11) & 1번 투입(DI7)' },
                tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: '고속 교대 스왑 & 가공 재개', expr: '', val: `::W_DOOR::\nif get_standard_digital_in(5) == false then sleep(0.05); goto W_DOOR end\nmovel(p_mc_g2_pick, 0.25, 0.25)\nset_standard_digital_out(2, true)\n::W_D11::\nif get_standard_digital_in(11) == false then sleep(0.05); goto W_D11 end\nset_standard_digital_out(6, false)\n::W_D8::\nif get_standard_digital_in(8) == false then sleep(0.05); goto W_D8 end\nmovel(p_mc_swap, 0.45, 0.45)\nmovel(p_mc_g1_load, 0.25, 0.25)\nset_standard_digital_out(6, true)\n::W_D7::\nif get_standard_digital_in(7) == false then sleep(0.05); goto W_D7 end\nset_standard_digital_out(1, false)\n::W_D2::\nif get_standard_digital_in(2) == false then sleep(0.05); goto W_D2 end\nmovel(p_mc_swap, 0.5, 0.5)\nset_standard_digital_out(5, false)\n::W_D6::\nif get_standard_digital_in(6) == false then sleep(0.05); goto W_D6 end\nset_standard_digital_out(7, true)\nsleep(0.25)\nset_standard_digital_out(7, false)\nset_value("dg_step", 3)` } }]
              },
              {
                tag: 'Elsif', disabled: false,
                params: { type: 'expr', var: '', val: 'get_value("dg_step") == 3', expr: 'get_value("dg_step") == 3', comment: 'STEP 3: 배출 컨베이어 미감지(DI9) 확인 후 2번 배출(DI12)' },
                tasks: [{ tag: 'Script', disabled: false, params: { type: 'block', comment: 'DI9 확인 -> 2번 배출 -> STEP 1 복귀', expr: '', val: `::W_D9::\nif get_standard_digital_in(9) == false then sleep(0.05); goto W_D9 end\nout_apr = pose_trans(p_out_g2, {0, 0, -0.06, 0, 0, 0})\nmovel(out_apr, 0.6, 0.6)\nmovel(p_out_g2, 0.25, 0.25)\nset_standard_digital_out(2, false)\n::W_D12::\nif get_standard_digital_in(12) == false then sleep(0.05); goto W_D12 end\nmovel(out_apr, 0.6, 0.6)\nmovej_pose2(home_3, 0.6, 0.6)\nset_value("dg_step", 1)` } }]
              }
            ]
          }
        };
      })()
    };

    const raw = DEMOS[key];
    return raw ? COPILOT.parseResponse(JSON.stringify(raw), ENGINE) : null;
  };

  export default BRILS_COPILOT;
