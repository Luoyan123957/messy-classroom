import {
  STUDENTS_CONFIG,
  PRESET_LESSONS,
  EVENT_CATALOG,
  DEMO_BASELINE_ARCHIVE,
  buildQuickTeacherPrompts,
  generateOfflineTurn,
  buildOfflineEvaluation
} from './data/presets.js';
import {
  createInitialState,
  isScienceLesson,
  getChaosLevelMeta,
  prepareTurn,
  commitTurn,
  computeWeightedScore
} from './engine/classroom_engine.js';

const STORAGE_API_KEY = 'messy_classroom_api_cfg_v1';
const STORAGE_ARCHIVE_KEY = 'messy_classroom_archives_v1';

const RADAR_AXES = ['教学设计', '提问质量', '反馈语言', '互动节奏', '学科规范', '课堂管理'];

export function extractJson(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    // 尝试剥离 markdown 代码块
  }

  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // 继续尝试截取首尾大括号
    }
  }

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  return null;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderChaosChartSvg(chaosHistory = [30]) {
  const width = 420;
  const height = 195;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xOf = (round) => padL + (round / 15) * plotW;
  const yOf = (val) => padT + ((100 - Math.max(0, Math.min(100, val))) / 100) * plotH;

  const y50 = yOf(50).toFixed(1);
  const y75 = yOf(75).toFixed(1);

  const pts = chaosHistory.map((val, idx) => `${xOf(idx).toFixed(1)},${yOf(val).toFixed(1)}`);
  const lastVal = chaosHistory[chaosHistory.length - 1] ?? 30;
  const lineColor = getChaosLevelMeta(lastVal).color;

  const areaPts = [
    `${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`,
    ...pts,
    `${xOf(chaosHistory.length - 1).toFixed(1)},${yOf(0).toFixed(1)}`
  ].join(' ');

  const xTicks = [0, 3, 6, 9, 12, 15]
    .map(
      (r) =>
        `<text x="${xOf(r).toFixed(1)}" y="${height - 7}" text-anchor="middle" font-size="10" fill="#6A6053">${r}</text>`
    )
    .join('');

  const yTicks = [0, 25, 50, 75, 100]
    .map(
      (v) =>
        `<text x="${padL - 6}" y="${(yOf(v) + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#6A6053">${v}</text>`
    )
    .join('');

  const circles = chaosHistory
    .map((v, idx) => {
      const cx = xOf(idx).toFixed(1);
      const cy = yOf(v).toFixed(1);
      const c = getChaosLevelMeta(v).color;
      return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${c}" stroke="#FFFFFF" stroke-width="1.2" />`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="实时混乱度折线图">
    <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#FCFBF7" stroke="#E5DDD0" rx="4" />
    <line x1="${padL}" y1="${y50}" x2="${width - padR}" y2="${y50}" stroke="#D97706" stroke-width="1.2" stroke-dasharray="5,4" />
    <text x="${width - padR - 4}" y="${Number(y50) - 4}" text-anchor="end" font-size="9.5" fill="#B45309">50 警戒线</text>
    <line x1="${padL}" y1="${y75}" x2="${width - padR}" y2="${y75}" stroke="#DC2626" stroke-width="1.2" stroke-dasharray="5,4" />
    <text x="${width - padR - 4}" y="${Number(y75) - 4}" text-anchor="end" font-size="9.5" fill="#DC2626">75 失控线</text>
    ${yTicks}
    ${xTicks}
    <polygon points="${areaPts}" fill="${lineColor}" fill-opacity="0.1" />
    <polyline points="${pts.join(' ')}" fill="none" stroke="${lineColor}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
    ${circles}
  </svg>`;
}

export function renderRadarChartSvg(currentDims, previousDims = null) {
  const size = 340;
  const cx = 170;
  const cy = 165;
  const maxR = 104;
  const levels = [2, 4, 6, 8, 10];

  const pointAt = (axisIdx, value) => {
    const angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / RADAR_AXES.length;
    const r = (Math.max(0, Math.min(10, Number(value) || 0)) / 10) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const gridPolygons = levels
    .map((lv) => {
      const pts = RADAR_AXES.map((_, i) => pointAt(i, lv).map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#E2D9CA" stroke-width="1" />`;
    })
    .join('');

  const spokes = RADAR_AXES.map((label, i) => {
    const [xEnd, yEnd] = pointAt(i, 10);
    const [xLbl, yLbl] = pointAt(i, 12.2);
    const curVal = Number(currentDims?.[label] ?? 0).toFixed(1);
    const prevVal = previousDims ? Number(previousDims?.[label] ?? 0).toFixed(1) : null;
    const diff = prevVal !== null ? Number(curVal) - Number(prevVal) : null;
    const diffText =
      diff !== null ? ` (${diff >= 0 ? '+' : ''}${diff.toFixed(1)})` : '';
    const diffColor = diff === null ? '#1E3A2F' : diff >= 0 ? '#15803D' : '#DC2626';

    return `
      <line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="#DED5C5" stroke-width="1" />
      <text x="${xLbl.toFixed(1)}" y="${yLbl.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#262018">${label}</text>
      <text x="${xLbl.toFixed(1)}" y="${(yLbl + 13).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${diffColor}">${curVal}${diffText}</text>
    `;
  }).join('');

  let prevPoly = '';
  if (previousDims) {
    const ptsPrev = RADAR_AXES.map((ax, i) =>
      pointAt(i, previousDims?.[ax] ?? 0).map((n) => n.toFixed(1)).join(',')
    ).join(' ');
    prevPoly = `<polygon points="${ptsPrev}" fill="#9CA3AF" fill-opacity="0.22" stroke="#6B7280" stroke-width="1.8" stroke-dasharray="4,3" />`;
  }

  const ptsCurr = RADAR_AXES.map((ax, i) =>
    pointAt(i, currentDims?.[ax] ?? 0).map((n) => n.toFixed(1)).join(',')
  ).join(' ');
  const currDots = RADAR_AXES.map((ax, i) => {
    const [dx, dy] = pointAt(i, currentDims?.[ax] ?? 0);
    return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.5" fill="#1E3A2F" stroke="#FFFFFF" stroke-width="1.2" />`;
  }).join('');

  const legend = previousDims
    ? `<g transform="translate(16, 18)">
         <rect x="0" y="0" width="12" height="12" fill="#9CA3AF" fill-opacity="0.35" stroke="#6B7280" stroke-dasharray="3,2" />
         <text x="17" y="10" font-size="11" fill="#4B5563">上一轮基线</text>
         <rect x="92" y="0" width="12" height="12" fill="#1E3A2F" fill-opacity="0.28" stroke="#1E3A2F" />
         <text x="109" y="10" font-size="11" fill="#1E3A2F" font-weight="700">本轮表现</text>
       </g>`
    : '';

  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="六维教学能力对比雷达图">
    ${legend}
    ${gridPolygons}
    ${spokes}
    ${prevPoly}
    <polygon points="${ptsCurr}" fill="#1E3A2F" fill-opacity="0.24" stroke="#1E3A2F" stroke-width="2.4" />
    ${currDots}
  </svg>`;
}

export function buildStudentSystemPrompt(state, prepared) {
  const studentRules = STUDENTS_CONFIG.map(
    (s) =>
      `- ${s.name}（${s.gender}，${s.tag}，当前状态:${state.students[s.id]?.state}，单句严禁超过${s.maxChars}字${s.mustPrefix ? `，必须以“${s.mustPrefix}”开头` : ''}）：${s.persona}`
  ).join('\n');

  const eventInstruction = prepared.triggeredEvent
    ? `本回合引擎已强制触发事件【${prepared.triggeredEvent.name}】(${prepared.triggeredEvent.bannerText})，请让涉事学生围绕该事件自然抢白或起哄，注意贴合课题《${state.lesson.displayTitle}》。`
    : '本回合无强制事件，请挑选 1–3 名最贴合当前教师话术的学生自然接话或小动作反应。';

  return `你正在扮演小学课堂里的 8 名真实小学生。当前课题：${state.lesson.displayTitle}。
【核心学科提示】${state.lesson.coreMisconception}
【8名学生人设与铁律】
${studentRules}
${state.zhengXiaopaoDefiant ? '【重要状态锁定】郑小炮此前被老师不公平单方面批评，现在整节课处于抵触状态，发言带冷淡或不服。' : ''}

【语言铁律】
1. 必须使用真实小学生短句口语，严禁成人书面语、严禁出现“首先/其次/因此/综上所述”、严禁礼貌客套或 AI 助手腔。
2. 严格遵守每个学生字数上限（如周小默≤8字、王小雨≤10字且“……”开头、孙小跟≤10字）。
3. ${eventInstruction}

请仅输出合法 JSON，不要附带任何 Markdown 说明：
{
  "actionTags": {
    "askedQuestion": false,
    "praisedSpecific": false,
    "yelledOrSarcastic": false,
    "onlyCriticizedOneSide": false,
    "specificInstruction": false,
    "vagueCommand": false,
    "gentleNamedReminder": false,
    "adoptedStudentIdea": false,
    "resolvedHighEventCalmly": false,
    "urgedWangXiaoyu": false,
    "addressedConflictFairly": false
  },
  "speeches": [
    { "student": "学生姓名", "action": "简短动作神态描写", "text": "严格控字后的口语台词" }
  ],
  "stateUpdates": {
    "lin_xiaotao": "专注|走神|兴奋|沮丧|抵触|捣乱"
  }
}`;
}

export function buildJudgePrompt(state, previousArchive) {
  const transcript = state.history
    .map((item) => {
      if (item.role === 'teacher') {
        return `R${item.round} 教师: ${item.text}`;
      }
      const ev = item.event ? `[事件:${item.event.name}] ` : '';
      const sp = item.speeches.map((s) => `${s.student}(${s.action}): ${s.text}`).join(' | ');
      return `R${item.round} 课堂(混乱度${item.chaosAfter}): ${ev}${sp}`;
    })
    .join('\n');

  const isSci = isScienceLesson(state.lesson);

  return `你是高校“AI+师范生教学技能创新”大赛课后评委团（教学法专家40%、学科教研员30%、一线班主任30%）。
请根据以下完整课堂实录进行严肃、具体、引用原话的诊断评分：
- 课题：${state.lesson.displayTitle}（是否科学课：${isSci ? '是，需重点审查科学前概念与实验变量规范' : '否'}）
- 核心易错前概念：${state.lesson.coreMisconception}
- 混乱度变化轨迹（初始30）：${state.chaosHistory.join(' -> ')}
- 周小默被点名关注次数：${state.zhouXiaomoCalledCount}
- 郑小炮是否因不公平批评分裂抵触：${state.zhengXiaopaoDefiant ? '是' : '否'}
- 上一轮对照档案总分：${previousArchive ? previousArchive.totalScore : '无'}
- 完整课堂实录：
${transcript || '（暂无对话记录）'}

请严格返回合法 JSON，结构如下：
{
  "subScores": { "pedagogy": 85, "subject": 88, "homeroom": 82 },
  "dimensions": {
    "教学设计": 8.5, "提问质量": 8.2, "反馈语言": 8.6, "互动节奏": 8.3, "学科规范": 8.8, "课堂管理": 8.1
  },
  "zhouCoverageNote": "周小默关注评价...",
  "judges": {
    "pedagogy": {
      "name": "【教学法专家】", "weight": "40%", "score": 85,
      "subMetrics": [{"label": "目标达成度", "score": "8.5/10"}, {"label": "提问阶梯性", "score": "8.2/10"}, {"label": "反馈具体度", "score": "8.6/10"}, {"label": "情绪安全感", "score": "8.7/10"}],
      "evidence": ["引用原话证据1", "引用原话证据2"],
      "comment": "总评"
    },
    "subject": {
      "name": "【学科教研员】", "weight": "30%", "score": 88,
      "subMetrics": [{"label": "${isSci ? '前概念引导' : '概念准确'}", "score": "8.8/10"}, {"label": "${isSci ? '实验变量规范' : '学段适配'}", "score": "8.6/10"}],
      "evidence": ["引用证据1", "引用证据2"],
      "comment": "总评"
    },
    "homeroom": {
      "name": "【一线班主任】", "weight": "30%", "score": 82,
      "subMetrics": [{"label": "突发事件复盘", "score": "8.2/10"}, {"label": "公平与覆盖率", "score": "8.3/10"}],
      "evidence": ["引用证据1", "引用证据2"],
      "comment": "总评"
    }
  },
  "disagreement": {
    "title": "教学法专家 vs 一线班主任 · 核心视角分歧",
    "pedagogyView": "教学法视角...",
    "homeroomView": "班主任视角..."
  },
  "suggestions": [
    { "title": "建议1", "detail": "原因", "script": "可照念话术1" },
    { "title": "建议2", "detail": "原因", "script": "可照念话术2" },
    { "title": "建议3", "detail": "原因", "script": "可照念话术3" }
  ]
}`;
}

export function buildMarkdownReport(state, evaluation) {
  const prev = evaluation.previousArchive;
  const lines = [
    `# 「乱糟糟教室」课后评委团实训报告`,
    ``,
    `- **课题**：${evaluation.lessonTitle || state.lesson.displayTitle}`,
    `- **实训回合**：${state.round} / ${state.maxRounds}`,
    `- **加权总分**：**${evaluation.totalScore} 分**（教学法 ${evaluation.subScores.pedagogy}×40% + 学科教研 ${evaluation.subScores.subject}×30% + 一线班主任 ${evaluation.subScores.homeroom}×30%）`,
    `- **周小默关注次数**：${evaluation.zhouXiaomoCalledCount} 次 — ${evaluation.zhouCoverageNote}`,
    `- **混乱度曲线**：${state.chaosHistory.join(' → ')}`,
    prev ? `- **对比历史档案**：${prev.roundLabel}（${prev.totalScore} 分） → 本轮提升 **${evaluation.totalScore - prev.totalScore >= 0 ? '+' : ''}${evaluation.totalScore - prev.totalScore} 分**` : '',
    ``,
    `## 一、六维能力雷达评分（0–10）`,
    ...RADAR_AXES.map((ax) => {
      const cur = evaluation.dimensions?.[ax] ?? '-';
      const old = prev?.dimensions?.[ax];
      const delta = old !== undefined ? `（上轮 ${old}，变化 ${Number(cur) - Number(old) >= 0 ? '+' : ''}${(Number(cur) - Number(old)).toFixed(1)}）` : '';
      return `- **${ax}**：${cur} / 10 ${delta}`;
    }),
    ``,
    `## 二、三位评委分栏诊断`
  ];

  for (const key of ['pedagogy', 'subject', 'homeroom']) {
    const j = evaluation.judges?.[key];
    if (!j) continue;
    lines.push(`### ${j.name}（权重 ${j.weight} · ${j.score} 分）`);
    lines.push(`- **分项**：${(j.subMetrics || []).map((m) => `${m.label} ${m.score}`).join('；')}`);
    for (const ev of j.evidence || []) {
      lines.push(`- **课堂证据**：${ev}`);
    }
    lines.push(`- **总评**：${j.comment}`);
    lines.push('');
  }

  lines.push(`## 三、⚡ 评委意见分歧点`);
  lines.push(`- **教学法专家视角**：${evaluation.disagreement?.pedagogyView || ''}`);
  lines.push(`- **一线班主任视角**：${evaluation.disagreement?.homeroomView || ''}`);
  lines.push('');
  lines.push(`## 四、三条最优先改进建议（含可照念话术）`);
  for (const s of evaluation.suggestions || []) {
    lines.push(`### ${s.title}`);
    lines.push(`${s.detail}`);
    lines.push(`> 示范话术：${s.script}`);
    lines.push('');
  }

  if (state.history.length > 0) {
    lines.push(`## 五、课堂完整实录摘要`);
    for (const item of state.history) {
      if (item.role === 'teacher') {
        lines.push(`- **第 ${item.round} 回合 · 教师**：${item.text}`);
      } else {
        const ev = item.event ? `【突发事件：${item.event.name}】` : '';
        const sp = item.speeches.map((s) => `${s.student}（${s.action}）：“${s.text}”`).join('；');
        lines.push(`  - 教室反馈（混乱度 ${item.chaosAfter}，${item.delta >= 0 ? '+' : ''}${item.delta}）：${ev}${sp}`);
      }
    }
  }

  return lines.filter((l) => l !== undefined).join('\n');
}

export function sanitizeClientError(text, secret) {
  let msg = String(text || '请求模型服务失败');
  const s = String(secret || '').trim();
  if (s && s.length > 3) {
    msg = msg.split(s).join('***');
  }
  return msg;
}

export function buildDirectLlmRequest(payload) {
  const provider = payload?.provider === 'openai_compat' ? 'openai_compat' : 'gemini';
  const rawMessages = Array.isArray(payload?.messages) ? payload.messages : [];
  if (rawMessages.length === 0) {
    throw new Error('messages 不能为空。');
  }

  const temperature = typeof payload?.temperature === 'number' ? payload.temperature : 0.45;
  const systemPrompt = String(payload?.systemPrompt || '').trim();

  if (provider === 'gemini') {
    const apiKey = String(payload?.apiKey || '').trim();
    if (!apiKey) {
      throw new Error('当前为静态托管页面（无后端代理），请在「API 设置」中填写你自己的 Gemini API Key，或切换回「演示兜底模式」。');
    }
    const model = String(payload?.model || 'gemini-2.5-flash').trim() || 'gemini-2.5-flash';
    const contents = rawMessages.map((msg) => ({
      role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(msg.content || '') }]
    }));
    const generationConfig = { temperature };
    if (payload?.responseFormat === 'json') {
      generationConfig.responseMimeType = 'application/json';
    }
    const body = { contents, generationConfig };
    if (systemPrompt) {
      body.systemInstruction = { parts: [{ text: systemPrompt }] };
    }
    return {
      provider,
      model,
      apiKey,
      endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body
    };
  }

  const baseUrlRaw = String(payload?.baseUrl || '').trim();
  if (!baseUrlRaw) {
    throw new Error('OpenAI 兼容模式必须填写 Base URL。');
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(baseUrlRaw);
  } catch {
    throw new Error('Base URL 格式无效，请输入完整 http(s) 地址。');
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error('Base URL 仅支持 http 或 https 协议。');
  }

  const model = String(payload?.model || '').trim();
  if (!model) {
    throw new Error('OpenAI 兼容模式必须填写模型名称（Model）。');
  }

  const apiKey = String(payload?.apiKey || '').trim();
  const isLocal = parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';
  if (!apiKey && !isLocal) {
    throw new Error('请填写 API Key。');
  }

  const trimmedBase = baseUrlRaw.replace(/\/+$/, '');
  const endpoint = trimmedBase.endsWith('/chat/completions')
    ? trimmedBase
    : `${trimmedBase}/chat/completions`;

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  for (const msg of rawMessages) {
    messages.push({
      role: msg.role === 'assistant' || msg.role === 'system' ? msg.role : 'user',
      content: String(msg.content || '')
    });
  }

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return {
    provider,
    model,
    apiKey,
    endpoint,
    headers,
    body: { model, temperature, messages }
  };
}

export function parseDirectLlmResponse(provider, data) {
  if (provider === 'gemini') {
    const parts = data?.candidates?.[0]?.content?.parts;
    const content = Array.isArray(parts) ? parts.map((p) => p?.text || '').join('') : '';
    if (!content) {
      throw new Error('Gemini 未返回有效文本内容，请检查模型名称或提示词。');
    }
    return content;
  }

  const rawContent = data?.choices?.[0]?.message?.content;
  let content = '';
  if (typeof rawContent === 'string') {
    content = rawContent;
  } else if (Array.isArray(rawContent)) {
    content = rawContent.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('');
  }
  if (!content) {
    throw new Error('模型接口未返回有效 choices[0].message.content。');
  }
  return content;
}

// =========================================================================
// 浏览器交互控制器（仅在 DOM 环境激活，保持纯逻辑可被 Node 直接 import 验证）
// =========================================================================
if (typeof document !== 'undefined') {
  const VENDOR_PRESETS = {
    deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    qwen: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
    doubao: { baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-seed-1-6-flash' }
  };

  let appMode = 'demo';
  let state = createInitialState(PRESET_LESSONS[0]);
  let currentEvaluation = null;
  let isBusy = false;
  let hasLocalBackend = null;
  let apiConfig = loadApiConfig();
  let archives = loadArchives();

  const els = {
    btnModeDemo: document.getElementById('btnModeDemo'),
    btnModeLive: document.getElementById('btnModeLive'),
    directorEventSelect: document.getElementById('directorEventSelect'),
    btnApiSettings: document.getElementById('btnApiSettings'),
    btnEndClass: document.getElementById('btnEndClass'),
    scienceActiveBadge: document.getElementById('scienceActiveBadge'),
    lessonPills: document.getElementById('lessonPills'),
    customGradeInput: document.getElementById('customGradeInput'),
    customSubjectInput: document.getElementById('customSubjectInput'),
    customTitleInput: document.getElementById('customTitleInput'),
    btnStartOrReset: document.getElementById('btnStartOrReset'),
    roundCounter: document.getElementById('roundCounter'),
    chaosStateLabel: document.getElementById('chaosStateLabel'),
    chaosDeltaBadge: document.getElementById('chaosDeltaBadge'),
    chaosBigNumber: document.getElementById('chaosBigNumber'),
    chaosReasonSummary: document.getElementById('chaosReasonSummary'),
    chaosProgressFill: document.getElementById('chaosProgressFill'),
    seatsGrid: document.getElementById('seatsGrid'),
    activeLessonTitle: document.getElementById('activeLessonTitle'),
    btnTogglePrep: document.getElementById('btnTogglePrep'),
    lessonPrepBody: document.getElementById('lessonPrepBody'),
    coreMisconceptionText: document.getElementById('coreMisconceptionText'),
    lessonKeyPoints: document.getElementById('lessonKeyPoints'),
    chatStream: document.getElementById('chatStream'),
    quickPromptsRow: document.getElementById('quickPromptsRow'),
    teacherForm: document.getElementById('teacherForm'),
    teacherInput: document.getElementById('teacherInput'),
    btnSendTurn: document.getElementById('btnSendTurn'),
    chaosChartWrap: document.getElementById('chaosChartWrap'),
    eventLogCount: document.getElementById('eventLogCount'),
    eventLogList: document.getElementById('eventLogList'),
    archiveList: document.getElementById('archiveList'),
    judgeModalBackdrop: document.getElementById('judgeModalBackdrop'),
    judgeLessonSub: document.getElementById('judgeLessonSub'),
    judgeModalBody: document.getElementById('judgeModalBody'),
    btnCloseJudgeModal: document.getElementById('btnCloseJudgeModal'),
    btnSaveArchive: document.getElementById('btnSaveArchive'),
    btnExportMd: document.getElementById('btnExportMd'),
    btnRestartRound: document.getElementById('btnRestartRound'),
    apiModalBackdrop: document.getElementById('apiModalBackdrop'),
    btnCloseApiModal: document.getElementById('btnCloseApiModal'),
    envKeyStatusHint: document.getElementById('envKeyStatusHint'),
    apiProviderSelect: document.getElementById('apiProviderSelect'),
    geminiFieldsGroup: document.getElementById('geminiFieldsGroup'),
    openaiFieldsGroup: document.getElementById('openaiFieldsGroup'),
    geminiKeyInput: document.getElementById('geminiKeyInput'),
    geminiModelInput: document.getElementById('geminiModelInput'),
    openaiBaseUrlInput: document.getElementById('openaiBaseUrlInput'),
    openaiKeyInput: document.getElementById('openaiKeyInput'),
    openaiModelInput: document.getElementById('openaiModelInput'),
    apiTestStatus: document.getElementById('apiTestStatus'),
    btnTestApi: document.getElementById('btnTestApi'),
    btnSaveApi: document.getElementById('btnSaveApi'),
    toastContainer: document.getElementById('toastContainer')
  };

  function showToast(message, isError = false) {
    const div = document.createElement('div');
    div.className = `toast${isError ? ' error' : ''}`;
    div.textContent = message;
    els.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 3800);
  }

  function loadApiConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_API_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        return {
          provider: saved.provider === 'openai_compat' ? 'openai_compat' : 'gemini',
          geminiKey: saved.geminiKey || '',
          geminiModel: saved.geminiModel || 'gemini-2.5-flash',
          openaiBaseUrl: saved.openaiBaseUrl || 'https://api.deepseek.com/v1',
          openaiKey: saved.openaiKey || '',
          openaiModel: saved.openaiModel || 'deepseek-chat'
        };
      }
    } catch {
      // 忽略损坏缓存
    }
    return {
      provider: 'gemini',
      geminiKey: '',
      geminiModel: 'gemini-2.5-flash',
      openaiBaseUrl: 'https://api.deepseek.com/v1',
      openaiKey: '',
      openaiModel: 'deepseek-chat'
    };
  }

  function loadArchives() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_ARCHIVE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) {
        return saved;
      }
    } catch {
      // 忽略损坏缓存
    }
    const init = [DEMO_BASELINE_ARCHIVE];
    localStorage.setItem(STORAGE_ARCHIVE_KEY, JSON.stringify(init));
    return init;
  }

  async function callDirectLlm(payload) {
    const req = buildDirectLlmRequest(payload);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90_000);

    try {
      const upstream = await fetch(req.endpoint, {
        method: 'POST',
        headers: req.headers,
        body: JSON.stringify(req.body),
        signal: controller.signal
      });
      const rawText = await upstream.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = null;
      }

      if (!upstream.ok) {
        const errMsg = data?.error?.message || data?.message || rawText || `上游返回 HTTP ${upstream.status}`;
        throw new Error(sanitizeClientError(errMsg, req.apiKey));
      }

      const content = parseDirectLlmResponse(req.provider, data);
      return {
        content,
        model: data?.model || req.model,
        provider: req.provider,
        direct: true
      };
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error('直连模型接口超时（90s），请检查网络或代理设置。');
      }
      if (err instanceof TypeError) {
        throw new Error('直连模型接口失败（可能是目标服务未开启浏览器跨域 CORS 或网络受限）：建议改用支持跨域的接口（如 Gemini / DeepSeek）、切换回「演示兜底模式」，或在本地运行 node server.mjs。');
      }
      throw new Error(sanitizeClientError(err?.message || '直连模型接口失败', req.apiKey));
    } finally {
      clearTimeout(timer);
    }
  }

  async function callBackendChat(messages, systemPrompt, temperature = 0.55) {
    const payload = {
      provider: apiConfig.provider,
      messages,
      systemPrompt,
      temperature,
      responseFormat: 'json'
    };
    if (apiConfig.provider === 'gemini') {
      payload.apiKey = apiConfig.geminiKey;
      payload.model = apiConfig.geminiModel || 'gemini-2.5-flash';
    } else {
      payload.baseUrl = apiConfig.openaiBaseUrl;
      payload.apiKey = apiConfig.openaiKey;
      payload.model = apiConfig.openaiModel;
    }

    if (hasLocalBackend === false) {
      return callDirectLlm(payload);
    }

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (res.status === 404 || res.status === 405 || (!res.ok && !contentType.includes('application/json'))) {
      hasLocalBackend = false;
      return callDirectLlm(payload);
    }

    hasLocalBackend = true;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `请求失败（HTTP ${res.status}）`);
    }
    return data;
  }

  function renderDirectorEventOptions() {
    const sciActive = isScienceLesson(state.lesson);
    const groups = [
      { label: '科学实验课专属事件', items: EVENT_CATALOG.filter((e) => e.scienceOnly) },
      { label: '高级突发危机（+20 混乱度）', items: EVENT_CATALOG.filter((e) => !e.scienceOnly && e.tier === 'high') },
      { label: '中级课堂冲突', items: EVENT_CATALOG.filter((e) => !e.scienceOnly && e.tier === 'mid') },
      { label: '低级课堂走神', items: EVENT_CATALOG.filter((e) => !e.scienceOnly && e.tier === 'low') }
    ];

    let html = `<option value="">自动概率抽取（引擎默认）</option>`;
    for (const g of groups) {
      if (g.label.includes('科学') && !sciActive) continue;
      html += `<optgroup label="${g.label}">`;
      for (const ev of g.items) {
        const tierLabel = ev.tier === 'high' ? '高' : ev.tier === 'mid' ? '中' : '低';
        html += `<option value="${ev.id}">[${tierLabel}] ${escapeHtml(ev.name)}</option>`;
      }
      html += `</optgroup>`;
    }
    els.directorEventSelect.innerHTML = html;
    els.directorEventSelect.value = state.queuedEventId || '';
  }

  function renderLessonsPanel() {
    els.lessonPills.innerHTML = PRESET_LESSONS.map((lesson) => {
      const active = lesson.id === state.lesson.id ? 'active' : '';
      return `<button type="button" class="lesson-pill ${active}" data-lesson-id="${lesson.id}">
        ${escapeHtml(lesson.displayTitle)}
      </button>`;
    }).join('');

    const sciActive = isScienceLesson(state.lesson);
    els.scienceActiveBadge.textContent = sciActive ? '科学实验事件库已激活' : '通用课堂模式';
    els.scienceActiveBadge.className = `sci-badge${sciActive ? '' : ' inactive'}`;

    els.activeLessonTitle.textContent = state.lesson.displayTitle;
    els.coreMisconceptionText.innerHTML = `<strong>易错前概念 / 重难点提醒：</strong>${escapeHtml(state.lesson.coreMisconception)}`;
    els.lessonKeyPoints.innerHTML = (state.lesson.keyPoints || [])
      .map((pt) => `<li>${escapeHtml(pt)}</li>`)
      .join('');
  }

  function renderChaosMeter() {
    const meta = getChaosLevelMeta(state.chaos);
    els.roundCounter.textContent = `第 ${state.round} / ${state.maxRounds} 回合`;
    els.chaosStateLabel.textContent = meta.label;
    els.chaosStateLabel.className = `chaos-state-tag ${meta.badgeClass}`;
    els.chaosBigNumber.textContent = String(state.chaos);
    els.chaosBigNumber.style.color = meta.color;
    els.chaosProgressFill.style.width = `${state.chaos}%`;
    els.chaosProgressFill.style.background = meta.color;

    const d = state.lastChaosDelta;
    els.chaosDeltaBadge.textContent = d > 0 ? `+${d}` : `${d}`;
    els.chaosDeltaBadge.className = `delta-badge ${d > 0 ? 'up' : d < 0 ? 'down' : 'neutral'}`;
    els.chaosReasonSummary.textContent = (state.lastChaosReasons || [])
      .map((r) => `${r.label}${r.delta !== 0 ? (r.delta > 0 ? `+${r.delta}` : r.delta) : ''}`)
      .join(' · ');
  }

  function renderSeatsWall() {
    const lastRound = state.round;
    els.seatsGrid.innerHTML = STUDENTS_CONFIG.map((cfg) => {
      const st = state.students[cfg.id];
      const spokeThisRound = lastRound > 0 && st.lastSpokeRound === lastRound;
      const isZhou = cfg.id === 'zhou_xiaomo';
      const zhouCalled = state.zhouXiaomoCalledCount > 0;
      const zhouBadge = isZhou
        ? `<span class="zhou-watch-badge ${zhouCalled ? 'called' : 'uncalled'}">${
            zhouCalled ? `已关注(${state.zhouXiaomoCalledCount})` : '未关注'
          }</span>`
        : `<span class="hint-mini">发言${st.speechCount}</span>`;

      return `<div class="seat-card ${spokeThisRound ? 'speaking' : ''}">
        <div class="seat-top">
          <div class="seat-name-wrap">
            <span class="seat-dot" style="background:${cfg.avatarColor}"></span>
            <span>${escapeHtml(cfg.name)}</span>
          </div>
          <span class="hint-mini">${cfg.gender}</span>
        </div>
        <div class="seat-tag">${escapeHtml(cfg.tag)}</div>
        <div class="seat-badges">
          <span class="state-pill state-${escapeHtml(st.state)}">${escapeHtml(st.state)}</span>
          ${zhouBadge}
        </div>
      </div>`;
    }).join('');
  }

  function renderChatStream() {
    if (state.history.length === 0) {
      els.chatStream.innerHTML = `<div class="empty-welcome">
        <div><strong>欢迎来到「乱糟糟教室」模拟实训台</strong></div>
        <div>当前课题：<strong>${escapeHtml(state.lesson.displayTitle)}</strong></div>
        <div>建议开场试讲：<em>“${escapeHtml(state.lesson.openingPrompt)}”</em></div>
        <div>你可以直接点击下方快捷话术对比「温和具体管理」与「大声吼叫偏心」，或通过右上角🎬菜单主动触发经典课堂危机。</div>
      </div>`;
      return;
    }

    els.chatStream.innerHTML = state.history
      .map((item) => {
        if (item.role === 'teacher') {
          return `<div class="msg-teacher-wrap">
            <div class="msg-teacher-meta">第 ${item.round} 回合 · 实习教师</div>
            <div class="msg-teacher-bubble">${escapeHtml(item.text)}</div>
          </div>`;
        }

        const eventBanner = item.event
          ? `<div class="event-banner">
              <div class="event-banner-title">🚨 [突发事件 · ${item.event.tier === 'high' ? '高级危机' : item.event.tier === 'mid' ? '中级冲突' : '低级走神'}] ${escapeHtml(item.event.name)}</div>
              <div>${escapeHtml(item.event.bannerText)}</div>
            </div>`
          : '';

        const speechesHtml = (item.speeches || [])
          .map((sp) => `<div class="student-row">
            <div class="student-avatar" style="background:${sp.avatarColor}">${escapeHtml(sp.student.slice(0, 1))}</div>
            <div class="student-bubble">
              <div class="student-bubble-head">
                <span class="student-name">${escapeHtml(sp.student)}</span>
                ${sp.action ? `<span class="student-action">（${escapeHtml(sp.action)}）</span>` : ''}
              </div>
              <div class="student-speech">${escapeHtml(sp.text)}</div>
            </div>
          </div>`)
          .join('');

        const reasonTxt = (item.reasons || [])
          .map((r) => `${r.label}${r.delta > 0 ? `+${r.delta}` : r.delta}`)
          .join('；');
        const deltaTxt = item.delta > 0 ? `+${item.delta}` : `${item.delta}`;

        return `<div class="turn-classroom-block">
          ${eventBanner}
          ${speechesHtml}
          <div class="engine-pill">⚙️ [引擎结算：混乱度 ${item.chaosAfter} (${deltaTxt}) · ${escapeHtml(reasonTxt)}]</div>
        </div>`;
      })
      .join('');

    els.chatStream.scrollTop = els.chatStream.scrollHeight;
  }

  function renderQuickPrompts() {
    const prompts = buildQuickTeacherPrompts(state.lesson);
    els.quickPromptsRow.innerHTML = prompts
      .map(
        (p) => `<button type="button" class="quick-pill ${p.tone === 'bad' ? 'bad' : ''}" data-prompt-text="${escapeHtml(p.text)}">
          ${escapeHtml(p.label)}
        </button>`
      )
      .join('');
  }

  function renderRightPanel() {
    els.chaosChartWrap.innerHTML = renderChaosChartSvg(state.chaosHistory);
    els.eventLogCount.textContent = `${state.eventLog.length} 条事件`;

    if (state.eventLog.length === 0) {
      els.eventLogList.innerHTML = `<div class="hint-mini">尚无突发事件。可在顶部 🎬 下拉框手动触发事件进行录屏演示。</div>`;
    } else {
      els.eventLogList.innerHTML = [...state.eventLog]
        .reverse()
        .map(
          (ev) => `<div class="event-log-item tier-${ev.tier}">
            <div class="event-log-head">
              <span>R${ev.round} · ${escapeHtml(ev.name)}</span>
              <span>混乱度 ${ev.chaosAfter} (${ev.delta >= 0 ? '+' : ''}${ev.delta})</span>
            </div>
            <div class="hint-mini">教师应对：${escapeHtml(ev.teacherSnippet)}…</div>
          </div>`
        )
        .join('');
    }

    els.archiveList.innerHTML = archives
      .map(
        (ar) => `<div class="archive-item">
          <div>
            <div><strong>${escapeHtml(ar.roundLabel)}</strong></div>
            <div class="hint-mini">${escapeHtml(ar.lessonTitle)} · 周小默${ar.zhouXiaomoCalledCount}次</div>
          </div>
          <div class="archive-score">${ar.totalScore}分</div>
        </div>`
      )
      .join('');
  }

  function renderAll() {
    renderDirectorEventOptions();
    renderLessonsPanel();
    renderChaosMeter();
    renderSeatsWall();
    renderChatStream();
    renderQuickPrompts();
    renderRightPanel();
  }

  function resetClassroomWithLesson(lessonObj) {
    state = createInitialState(lessonObj);
    currentEvaluation = null;
    els.teacherInput.value = '';
    renderAll();
    showToast(`已开课：${lessonObj.displayTitle}`);
  }

  async function handleTeacherSubmit(rawText) {
    const teacherText = String(rawText || '').trim();
    if (!teacherText || isBusy) return;
    if (state.round >= state.maxRounds) {
      showToast('本节已满 15 回合，正在为您召唤课后评委团！');
      await openJudgeReportModal();
      return;
    }

    isBusy = true;
    els.btnSendTurn.disabled = true;
    els.btnSendTurn.textContent = '演练中...';

    try {
      const prepared = prepareTurn(state, teacherText, {
        queuedEventId: state.queuedEventId
      });

      let modelResult = null;
      if (appMode === 'live') {
        const recentHistory = state.history.slice(-6).map((h) => ({
          role: h.role === 'teacher' ? 'user' : 'assistant',
          content:
            h.role === 'teacher'
              ? `教师：${h.text}`
              : `学生反馈：${h.speeches.map((s) => `${s.student}:${s.text}`).join(' ')}`
        }));
        recentHistory.push({
          role: 'user',
          content: `第 ${prepared.nextRound} 回合教师发言：${teacherText}`
        });

        const sysPrompt = buildStudentSystemPrompt(state, prepared);
        const resp = await callBackendChat(recentHistory, sysPrompt, 0.6);
        const parsed = extractJson(resp.content);
        if (!parsed || !Array.isArray(parsed.speeches)) {
          throw new Error('模型返回的 JSON 缺少 speeches 数组，已拦截防止课堂状态错乱。');
        }
        modelResult = parsed;
      } else {
        modelResult = generateOfflineTurn(state, teacherText, prepared.analysis, prepared.triggeredEvent);
      }

      state = commitTurn(state, teacherText, prepared, modelResult);
      els.teacherInput.value = '';
      renderAll();

      if (state.round >= state.maxRounds) {
        showToast('已完成全部 15 回合教学！自动弹出课后评委团诊断报告。');
        await openJudgeReportModal();
      }
    } catch (err) {
      showToast(err.message || '回合执行失败，请检查模型配置或切回演示兜底模式。', true);
    } finally {
      isBusy = false;
      els.btnSendTurn.disabled = false;
      els.btnSendTurn.textContent = '发送回合';
    }
  }

  function renderJudgeReportModal(evaluation) {
    currentEvaluation = evaluation;
    const prev = evaluation.previousArchive || null;
    const zhouOk = evaluation.zhouXiaomoCalledCount > 0;
    const scoreDiff = prev ? evaluation.totalScore - prev.totalScore : null;
    const diffBadge =
      scoreDiff !== null
        ? `<span class="chaos-state-tag ${scoreDiff >= 0 ? 'chaos-green' : 'chaos-red'}">较上轮 ${scoreDiff >= 0 ? '+' : ''}${scoreDiff} 分</span>`
        : '';

    els.judgeLessonSub.textContent = `${evaluation.lessonTitle}${evaluation.isShowcasePreview ? '（第2轮改进示范报告预览 · 可先上课再实测）' : `（实训 ${state.round} 回合 · 终盘混乱度 ${state.chaos}）`}`;

    const judgeCardsHtml = ['pedagogy', 'subject', 'homeroom']
      .map((key) => {
        const j = evaluation.judges[key];
        return `<div class="judge-card">
          <div class="judge-card-head">
            <h3>${escapeHtml(j.name)}</h3>
            <strong>${j.score} 分（${escapeHtml(j.weight)}）</strong>
          </div>
          <div class="judge-submetrics">
            ${(j.subMetrics || []).map((m) => `<span class="submetric-chip">${escapeHtml(m.label)}: ${escapeHtml(m.score)}</span>`).join('')}
          </div>
          <ul class="judge-evidence-list">
            ${(j.evidence || []).map((ev) => `<li>${escapeHtml(ev)}</li>`).join('')}
          </ul>
          <div class="hint-mini"><strong>评委总评：</strong>${escapeHtml(j.comment)}</div>
        </div>`;
      })
      .join('');

    const suggestionsHtml = (evaluation.suggestions || [])
      .map(
        (s) => `<div class="suggestion-card">
          <h4>${escapeHtml(s.title)}</h4>
          <div>${escapeHtml(s.detail)}</div>
          <div class="suggestion-script">可照念话术：${escapeHtml(s.script)}</div>
        </div>`
      )
      .join('');

    els.judgeModalBody.innerHTML = `
      <div class="judge-top-grid">
        <div class="total-score-card">
          <div class="hint-mini">加权综合实训得分（教学法40% + 学科教研30% + 班主任30%）</div>
          <div class="big-score-line">
            <span class="big-score-num">${evaluation.totalScore}</span>
            <span>/ 100 分</span>
            ${diffBadge}
          </div>
          <div class="weight-pills">
            <span class="weight-pill">教学法 ${evaluation.subScores.pedagogy} (40%)</span>
            <span class="weight-pill">学科教研 ${evaluation.subScores.subject} (30%)</span>
            <span class="weight-pill">班主任 ${evaluation.subScores.homeroom} (30%)</span>
          </div>
          <div class="zhou-special-box ${zhouOk ? 'ok' : 'miss'}">
            <strong>🔍 周小默关注覆盖率专项判定：${zhouOk ? '✅ 已关注达标' : '⚠️ 未关注待改进'}</strong>
            <div>${escapeHtml(evaluation.zhouCoverageNote)}</div>
          </div>
        </div>

        <div class="radar-card">
          <div class="card-head">
            <h2>六维能力对比雷达图（0–10）</h2>
            <span class="hint-mini">${prev ? `对比：${escapeHtml(prev.roundLabel)}` : '暂无历史基线'}</span>
          </div>
          <div style="max-width:340px;margin:0 auto;">
            ${renderRadarChartSvg(evaluation.dimensions, prev ? prev.dimensions : null)}
          </div>
        </div>
      </div>

      <div class="judges-three-grid">${judgeCardsHtml}</div>

      <div class="disagreement-box">
        <h3>⚡ ${escapeHtml(evaluation.disagreement?.title || '评委意见分歧点')}</h3>
        <div class="disagreement-cols">
          <div><strong>【教学法专家视角】</strong><br/>${escapeHtml(evaluation.disagreement?.pedagogyView || '')}</div>
          <div><strong>【一线班主任视角】</strong><br/>${escapeHtml(evaluation.disagreement?.homeroomView || '')}</div>
        </div>
      </div>

      <div>
        <h3 style="margin:0 0 8px;color:#1E3A2F;font-size:15px;">三条最优先改进建议（附课堂可直接照念话术）</h3>
        <div class="suggestions-grid">${suggestionsHtml}</div>
      </div>
    `;

    els.judgeModalBackdrop.classList.remove('hidden');
  }

  async function openJudgeReportModal() {
    const previousArchive = archives[archives.length - 1] || DEMO_BASELINE_ARCHIVE;
    if (appMode === 'live' && state.round > 0) {
      els.btnEndClass.disabled = true;
      els.btnEndClass.textContent = '评委合议中...';
      try {
        const prompt = buildJudgePrompt(state, previousArchive);
        const resp = await callBackendChat([{ role: 'user', content: prompt }], '你是专业师范生教学能力评价多智能体评委团，请严格输出合法 JSON。', 0.35);
        const parsed = extractJson(resp.content);
        if (!parsed || !parsed.subScores || !parsed.judges) {
          throw new Error('评委团返回格式不完整，已自动切换本地兜底合议。');
        }
        const totalScore = computeWeightedScore(
          parsed.subScores.pedagogy,
          parsed.subScores.subject,
          parsed.subScores.homeroom
        );
        renderJudgeReportModal({
          ...parsed,
          isShowcasePreview: false,
          lessonTitle: state.lesson.displayTitle,
          totalScore,
          zhouXiaomoCalledCount: state.zhouXiaomoCalledCount,
          previousArchive
        });
      } catch (err) {
        showToast(`${err.message}（已用确定性兜底报告展示）`, true);
        renderJudgeReportModal(buildOfflineEvaluation(state, previousArchive));
      } finally {
        els.btnEndClass.disabled = false;
        els.btnEndClass.textContent = '🔔 下课并召唤课后评委团';
      }
      return;
    }

    renderJudgeReportModal(buildOfflineEvaluation(state, previousArchive));
  }

  function bindEvents() {
    els.btnModeDemo.addEventListener('click', () => {
      appMode = 'demo';
      els.btnModeDemo.classList.add('active');
      els.btnModeLive.classList.remove('active');
      showToast('已切换至：演示兜底模式（零网络可完整录屏）');
    });

    els.btnModeLive.addEventListener('click', () => {
      appMode = 'live';
      els.btnModeLive.classList.add('active');
      els.btnModeDemo.classList.remove('active');
      showToast('已切换至：实时 AI 模式');
    });

    els.directorEventSelect.addEventListener('change', (e) => {
      state.queuedEventId = e.target.value;
      if (state.queuedEventId) {
        const found = EVENT_CATALOG.find((x) => x.id === state.queuedEventId);
        showToast(`导演预约成功：下一回合必触发「${found?.name || state.queuedEventId}」`);
      }
    });

    els.lessonPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lesson-id]');
      if (!btn) return;
      const found = PRESET_LESSONS.find((l) => l.id === btn.dataset.lessonId);
      if (!found) return;
      els.customGradeInput.value = found.grade;
      els.customSubjectInput.value = found.subject;
      els.customTitleInput.value = '';
      resetClassroomWithLesson(found);
    });

    els.btnStartOrReset.addEventListener('click', () => {
      const grade = els.customGradeInput.value.trim() || '四年级';
      const subject = els.customSubjectInput.value.trim() || '科学';
      const customTitle = els.customTitleInput.value.trim();

      if (!customTitle) {
        resetClassroomWithLesson(state.lesson);
        return;
      }

      const sci = subject.includes('科学');
      resetClassroomWithLesson({
        id: `custom_${Date.now()}`,
        grade,
        subject,
        title: customTitle,
        displayTitle: `${grade}${subject}《${customTitle}》`,
        isScience: sci,
        coreMisconception: sci
          ? `关注《${customTitle}》背后的实验控制变量与学生生活前概念纠偏。`
          : `聚焦《${customTitle}》核心学段目标与学生易错理解点。`,
        keyPoints: ['激发学生直觉猜想并暴露前概念', '组织阶梯式提问或对比探究', '面向全体与角落学生给出具体反馈'],
        openingPrompt: `同学们，今天我们一起来探究${grade}${subject}《${customTitle}》！`
      });
    });

    els.btnTogglePrep.addEventListener('click', () => {
      const hidden = els.lessonPrepBody.classList.toggle('hidden');
      els.btnTogglePrep.textContent = hidden ? '展开前概念提示 ▼' : '收起前概念提示 ▲';
    });

    els.quickPromptsRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-prompt-text]');
      if (!btn) return;
      els.teacherInput.value = btn.dataset.promptText;
      els.teacherInput.focus();
    });

    els.teacherForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleTeacherSubmit(els.teacherInput.value);
    });

    els.teacherInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleTeacherSubmit(els.teacherInput.value);
      }
    });

    els.btnEndClass.addEventListener('click', openJudgeReportModal);
    els.btnCloseJudgeModal.addEventListener('click', () => {
      els.judgeModalBackdrop.classList.add('hidden');
    });

    els.btnSaveArchive.addEventListener('click', () => {
      if (!currentEvaluation) return;
      const nextNum = archives.length + 1;
      const newEntry = {
        id: `archive_${Date.now()}`,
        roundLabel: `第${nextNum}轮 · ${currentEvaluation.lessonTitle.slice(0, 10)}`,
        timestamp: new Date().toLocaleString('zh-CN', { hour12: false }),
        lessonTitle: currentEvaluation.lessonTitle,
        totalScore: currentEvaluation.totalScore,
        zhouXiaomoCalledCount: currentEvaluation.zhouXiaomoCalledCount,
        finalChaos: state.chaos,
        dimensions: { ...currentEvaluation.dimensions },
        isPreset: false
      };
      archives = [...archives, newEntry];
      localStorage.setItem(STORAGE_ARCHIVE_KEY, JSON.stringify(archives));
      renderRightPanel();
      showToast(`已存入成长档案（${newEntry.roundLabel}：${newEntry.totalScore}分），下轮自动雷达图对比！`);
    });

    els.btnExportMd.addEventListener('click', () => {
      if (!currentEvaluation) return;
      const md = buildMarkdownReport(state, currentEvaluation);
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `乱糟糟教室实训报告_${state.lesson.title || '课堂'}.md`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出完整实训报告 (.md)');
    });

    els.btnRestartRound.addEventListener('click', () => {
      els.judgeModalBackdrop.classList.add('hidden');
      resetClassroomWithLesson(state.lesson);
    });

    // API 设置弹窗
    const syncApiFieldsUI = () => {
      const isOpenAI = els.apiProviderSelect.value === 'openai_compat';
      els.geminiFieldsGroup.classList.toggle('hidden', isOpenAI);
      els.openaiFieldsGroup.classList.toggle('hidden', !isOpenAI);
    };

    els.btnApiSettings.addEventListener('click', async () => {
      els.apiProviderSelect.value = apiConfig.provider;
      els.geminiKeyInput.value = apiConfig.geminiKey;
      els.geminiModelInput.value = apiConfig.geminiModel;
      els.openaiBaseUrlInput.value = apiConfig.openaiBaseUrl;
      els.openaiKeyInput.value = apiConfig.openaiKey;
      els.openaiModelInput.value = apiConfig.openaiModel;
      els.apiTestStatus.textContent = '';
      syncApiFieldsUI();
      els.apiModalBackdrop.classList.remove('hidden');

      const staticHint = '🌐 当前运行在静态公网托管模式（无后端代理）：演示兜底模式可 100% 离线使用；启用实时 AI 请填写下方自己的 API Key（仅存于当前浏览器本地，浏览器直连调用）。';
      try {
        const res = await fetch('/api/config-status');
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && contentType.includes('application/json')) {
          const info = await res.json();
          if (typeof info?.hasEnvGeminiKey === 'boolean') {
            hasLocalBackend = true;
            els.envKeyStatusHint.textContent = info.hasEnvGeminiKey
              ? '✅ 服务端已检测到环境变量 GEMINI_API_KEY（留空前端输入框将自动使用）'
              : 'ℹ️ 服务端未设置 GEMINI_API_KEY；请在下方填入密钥或使用演示兜底模式';
            return;
          }
        }
        hasLocalBackend = false;
        els.envKeyStatusHint.textContent = staticHint;
      } catch {
        hasLocalBackend = false;
        els.envKeyStatusHint.textContent = staticHint;
      }
    });

    els.btnCloseApiModal.addEventListener('click', () => {
      els.apiModalBackdrop.classList.add('hidden');
    });

    els.apiProviderSelect.addEventListener('change', syncApiFieldsUI);

    els.openaiFieldsGroup.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-vendor]');
      if (!chip) return;
      const preset = VENDOR_PRESETS[chip.dataset.vendor];
      if (!preset) return;
      els.openaiBaseUrlInput.value = preset.baseUrl;
      els.openaiModelInput.value = preset.model;
    });

    const collectFormConfig = () => ({
      provider: els.apiProviderSelect.value === 'openai_compat' ? 'openai_compat' : 'gemini',
      geminiKey: els.geminiKeyInput.value.trim(),
      geminiModel: els.geminiModelInput.value.trim() || 'gemini-2.5-flash',
      openaiBaseUrl: els.openaiBaseUrlInput.value.trim(),
      openaiKey: els.openaiKeyInput.value.trim(),
      openaiModel: els.openaiModelInput.value.trim()
    });

    els.btnSaveApi.addEventListener('click', () => {
      apiConfig = collectFormConfig();
      localStorage.setItem(STORAGE_API_KEY, JSON.stringify(apiConfig));
      els.apiModalBackdrop.classList.add('hidden');
      showToast('API 配置已保存至本地浏览器');
    });

    els.btnTestApi.addEventListener('click', async () => {
      const prevConfig = apiConfig;
      apiConfig = collectFormConfig();
      els.apiTestStatus.textContent = '正在测试连接...';
      try {
        const res = await callBackendChat(
          [{ role: 'user', content: '请回复 JSON: {"ok": true, "msg": "连通成功"}' }],
          '你是连通性测试助手，只返回合法 JSON。',
          0.1
        );
        els.apiTestStatus.textContent = `✅ 连接成功（模型：${res.model}）`;
        els.apiTestStatus.style.color = '#15803D';
        localStorage.setItem(STORAGE_API_KEY, JSON.stringify(apiConfig));
      } catch (err) {
        apiConfig = prevConfig;
        els.apiTestStatus.textContent = `❌ ${err.message}`;
        els.apiTestStatus.style.color = '#DC2626';
      }
    });
  }

  bindEvents();
  renderAll();
}
