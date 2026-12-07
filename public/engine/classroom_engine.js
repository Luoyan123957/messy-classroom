import { STUDENTS_CONFIG, EVENT_CATALOG, STUDENT_STATES } from '../data/presets.js';

export function isScienceLesson(lesson) {
  const subject = String(lesson?.subject || '');
  const title = String(lesson?.title || lesson?.displayTitle || '');
  return subject.includes('科学') || title.includes('科学') || Boolean(lesson?.isScience);
}

export function getChaosLevelMeta(chaos) {
  if (chaos < 40) {
    return { level: 'calm', label: '平稳可控', color: '#15803D', badgeClass: 'chaos-green' };
  }
  if (chaos <= 70) {
    return { level: 'warning', label: '躁动警戒', color: '#D97706', badgeClass: 'chaos-amber' };
  }
  return { level: 'danger', label: '失控危机', color: '#DC2626', badgeClass: 'chaos-red' };
}

export function trimSpeechToLimit(studentName, rawText) {
  const cfg = STUDENTS_CONFIG.find((s) => s.name === studentName);
  let text = String(rawText || '').replace(/[\r\n]+/g, ' ').trim();
  if (!cfg) return text;

  if (cfg.mustPrefix && !text.startsWith(cfg.mustPrefix)) {
    text = `${cfg.mustPrefix}${text.replace(/^[.。…]+/, '')}`;
  }

  if (text.length > cfg.maxChars) {
    text = text.slice(0, cfg.maxChars);
  }
  return text;
}

export function createInitialState(lesson) {
  const students = {};
  for (const cfg of STUDENTS_CONFIG) {
    students[cfg.id] = {
      id: cfg.id,
      name: cfg.name,
      gender: cfg.gender,
      tag: cfg.tag,
      maxChars: cfg.maxChars,
      mustPrefix: cfg.mustPrefix || '',
      avatarColor: cfg.avatarColor,
      state: cfg.initialState,
      speechCount: 0,
      lastSpokeRound: 0
    };
  }

  return {
    lesson: { ...lesson, isScience: isScienceLesson(lesson) },
    round: 0,
    maxRounds: 15,
    chaos: 30,
    chaosHistory: [30],
    lastChaosDelta: 0,
    lastChaosReasons: [{ label: '开课初始氛围', delta: 0 }],
    consecutiveLectureRounds: 0,
    zhouXiaomoCalledCount: 0,
    wangXiaoyuUrgedCount: 0,
    zhengXiaopaoConflictRounds: 0,
    zhengXiaopaoDefiant: false,
    eventCooldowns: {},
    activeHighEventId: null,
    activeConflictType: null,
    queuedEventId: '',
    students,
    history: [],
    eventLog: [],
    finished: false
  };
}

const REGEX_ZHOU_XIAOMO = /周小默|小默/;
const REGEX_WANG_XIAOYU = /王小雨|小雨/;
const REGEX_ZHENG_XIAOPAO = /郑小炮|小炮/;
const REGEX_ALL_NAMES = /林小淘|陈朵朵|王小雨|赵小接|李真真|孙小跟|周小默|郑小炮|小淘|朵朵|小雨|小接|真真|小跟|小默|小炮/;

const REGEX_YELL_SARCASM = /闭嘴|烦死了|蠢|笨死了|别废话|给我站|滚出去|站到后面|听不懂人话|谁让你们|吵死了/;
const REGEX_CRITICIZE_WORDS = /批评|怪你|又是你|最不守纪律|每次都是你|老是惹事|顶撞/;
const REGEX_QUESTION = /[？?]|猜一猜|怎么看|为什么|觉得呢|说说|大家想|你们认为|谁能|同意吗|是不是/;
const REGEX_PRAISE_SPECIFIC = /写得|观察|想法|注意到了|说得对|有道理|好问题|真仔细|很棒|有科学家|很有条理|关键|勇气|鼓励/;
const REGEX_ADOPT_OR_NON_ACADEMIC = /顺着你|采纳|按你说的|写得特别工整|字很稳|坐姿|乐于助人|帮同学|好点子|实验精神|很有创意/;
const REGEX_SPECIFIC_ACTION = /第\d+[题步页行]|烧杯|量杯|量筒|器材|托盘|黑板|笔记本|实验单|草稿本|双手|放回|放下|停手|翻开|深呼吸|写下|举右手|举左手/;
const REGEX_VAGUE_COMMAND = /安静|别吵了|不要说话|老实点|听话|坐好|都停下来|纪律/;
const REGEX_GENTLE_TONE = /先|请|慢慢|不着急|深呼吸|一起|聊聊|听双方|发生什么|别难过|没关系/;
const REGEX_CALM_SOOTHE = /别哭|不哭|擦干|没关系|不着急|冷静|先停手|先把水|听双方|各自|到底怎么|公平|原委|安抚|深呼吸/;
const REGEX_URGE_WANG = /快说|快点|赶紧说|到底会还是不会|怎么不说话|快回答|站着干嘛/;
const REGEX_OTHER_STUDENT = /林小淘|陈朵朵|小淘|朵朵/;

export function analyzeTeacherTurn(teacherText, state, externalTags = null) {
  const text = String(teacherText || '').trim();
  const tags = externalTags && typeof externalTags === 'object' ? externalTags : {};

  const calledZhouXiaomo = Boolean(tags.calledZhouXiaomo) || REGEX_ZHOU_XIAOMO.test(text);
  const mentionedWangXiaoyu = REGEX_WANG_XIAOYU.test(text);
  const mentionedZhengXiaopao = REGEX_ZHENG_XIAOPAO.test(text);
  const mentionedOtherInConflict = REGEX_OTHER_STUDENT.test(text);

  const yelled = Boolean(tags.yelledOrSarcastic) || REGEX_YELL_SARCASM.test(text);
  const onlyBlamedZheng =
    Boolean(tags.onlyCriticizedOneSide) ||
    (mentionedZhengXiaopao && REGEX_CRITICIZE_WORDS.test(text) && !mentionedOtherInConflict && !/双方|公平|前因/.test(text));
  const yelledOrUnfair = yelled || onlyBlamedZheng;

  const askedQuestion = Boolean(tags.askedQuestion) || REGEX_QUESTION.test(text);
  const praisedSpecific = Boolean(tags.praisedSpecific) || REGEX_PRAISE_SPECIFIC.test(text);
  const adoptedStudentIdea = Boolean(tags.adoptedStudentIdea) || REGEX_ADOPT_OR_NON_ACADEMIC.test(text);
  const specificInstruction = Boolean(tags.specificInstruction) || REGEX_SPECIFIC_ACTION.test(text);
  const vagueCommand = !specificInstruction && (Boolean(tags.vagueCommand) || REGEX_VAGUE_COMMAND.test(text));

  const gentleNamedReminder =
    Boolean(tags.gentleNamedReminder) ||
    (!yelledOrUnfair && REGEX_ALL_NAMES.test(text) && (specificInstruction || REGEX_GENTLE_TONE.test(text)));

  const urgedWangXiaoyu =
    Boolean(tags.urgedWangXiaoyu) ||
    (mentionedWangXiaoyu && !praisedSpecific && !REGEX_CALM_SOOTHE.test(text) && REGEX_URGE_WANG.test(text));

  const addressedConflictFairly =
    Boolean(tags.addressedConflictFairly) ||
    (!yelledOrUnfair &&
      (REGEX_CALM_SOOTHE.test(text) || (mentionedZhengXiaopao && mentionedOtherInConflict) || /双方|各自|前因|放下器材|放回/.test(text)));

  const resolvedHighEventCalmly =
    Boolean(state.activeHighEventId) &&
    !yelledOrUnfair &&
    (Boolean(tags.resolvedHighEventCalmly) || REGEX_CALM_SOOTHE.test(text) || gentleNamedReminder || specificInstruction);

  const isPureLecture =
    !askedQuestion &&
    !praisedSpecific &&
    !adoptedStudentIdea &&
    !specificInstruction &&
    !gentleNamedReminder &&
    !calledZhouXiaomo &&
    !yelledOrUnfair &&
    !vagueCommand &&
    !resolvedHighEventCalmly;

  return {
    calledZhouXiaomo,
    mentionedWangXiaoyu,
    mentionedZhengXiaopao,
    yelledOrUnfair,
    onlyBlamedZheng,
    askedQuestion,
    praisedSpecific,
    adoptedStudentIdea,
    specificInstruction,
    vagueCommand,
    gentleNamedReminder,
    urgedWangXiaoyu,
    addressedConflictFairly,
    resolvedHighEventCalmly,
    isPureLecture
  };
}

function isEventOnCooldown(state, eventId, nextRound) {
  const lastRound = state.eventCooldowns?.[eventId];
  if (!lastRound) return false;
  return nextRound - lastRound < 10;
}

export function selectEventForTurn(state, nextRound, postTeacherChaos, { nextWangUrged, nextZhengConflict, queuedEventId, rng = Math.random }) {
  const sciActive = isScienceLesson(state.lesson);
  const available = EVENT_CATALOG.filter((ev) => (sciActive ? true : !ev.scienceOnly));

  // 1. 导演手动指定事件（录屏辅助）
  if (queuedEventId) {
    const manual = available.find((ev) => ev.id === queuedEventId) || EVENT_CATALOG.find((ev) => ev.id === queuedEventId);
    if (manual) {
      return { event: manual, triggerSource: 'manual' };
    }
  }

  // 2. 确定性强制触发规则：连续催问王小雨 2 次 -> 强制触发“王小雨哭”
  if (nextWangUrged >= 2) {
    const wangCry = available.find((ev) => ev.id === 'high_wang_cry');
    if (wangCry) {
      return { event: wangCry, triggerSource: 'forced_wang_cry' };
    }
  }

  // 3. 确定性强制触发规则：郑小炮争吵连续 2 回合未介入 -> 强制触发“郑小炮拍桌子”
  if (nextZhengConflict >= 2) {
    const zhengSlam = available.find((ev) => ev.id === 'high_zheng_slam');
    if (zhengSlam) {
      return { event: zhengSlam, triggerSource: 'forced_zheng_slam' };
    }
  }

  // 4. 概率抽取：按确定性区间判定层级与概率
  let targetTier = null;
  let prob = 0;
  if (postTeacherChaos > 75) {
    targetTier = 'high';
    prob = 0.2;
  } else if (postTeacherChaos > 50) {
    targetTier = 'mid';
    prob = 0.25;
  } else if (postTeacherChaos >= 30) {
    targetTier = 'low';
    prob = 0.15;
  }

  if (!targetTier || rng() >= prob) {
    return { event: null, triggerSource: 'none' };
  }

  const tierCandidates = available.filter(
    (ev) => ev.tier === targetTier && !isEventOnCooldown(state, ev.id, nextRound)
  );
  if (tierCandidates.length === 0) {
    return { event: null, triggerSource: 'cooldown_skip' };
  }

  // 科学课时优先展示科学实验专属事件（在触发事件时 60% 权重偏向 scienceOnly）
  const sciCandidates = tierCandidates.filter((ev) => ev.scienceOnly);
  const pool = sciActive && sciCandidates.length > 0 && rng() < 0.6 ? sciCandidates : tierCandidates;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return { event: pool[idx], triggerSource: 'random' };
}

export function prepareTurn(state, teacherText, options = {}) {
  const nextRound = state.round + 1;
  const analysis = analyzeTeacherTurn(teacherText, state, options.externalTags);

  // 计算预备状态计数器（用于提前判定是否强制触发王小雨哭 / 郑小炮拍桌子）
  const nextConsecutiveLecture = analysis.isPureLecture ? state.consecutiveLectureRounds + 1 : 0;
  const nextWangUrged = analysis.urgedWangXiaoyu ? state.wangXiaoyuUrgedCount + 1 : 0;

  let nextZhengConflict = state.zhengXiaopaoConflictRounds;
  if (state.activeConflictType === 'zheng') {
    nextZhengConflict = analysis.addressedConflictFairly ? 0 : nextZhengConflict + 1;
  }

  // 先按教师本轮行为估算抽取前混乱度
  let preEventDelta = -2;
  if (nextConsecutiveLecture > 3) preEventDelta += 10;
  if (analysis.askedQuestion && analysis.praisedSpecific) preEventDelta -= 8;
  if (analysis.yelledOrUnfair) preEventDelta += 15;
  if (analysis.specificInstruction) preEventDelta -= 5;
  if (analysis.vagueCommand) preEventDelta += 3;
  if (analysis.gentleNamedReminder) preEventDelta -= 6;
  if (analysis.adoptedStudentIdea) preEventDelta -= 10;
  if (analysis.resolvedHighEventCalmly) preEventDelta -= 15;

  const postTeacherChaos = Math.max(0, Math.min(100, state.chaos + preEventDelta));
  const { event, triggerSource } = selectEventForTurn(state, nextRound, postTeacherChaos, {
    nextWangUrged,
    nextZhengConflict,
    queuedEventId: options.queuedEventId || state.queuedEventId,
    rng: options.rng
  });

  return {
    nextRound,
    analysis,
    triggeredEvent: event,
    triggerSource
  };
}

export function commitTurn(state, teacherText, prepared, modelResponse = {}) {
  const nextRound = prepared.nextRound;
  const rawExternalTags = modelResponse.actionTags || null;
  const analysis = rawExternalTags
    ? analyzeTeacherTurn(teacherText, state, rawExternalTags)
    : prepared.analysis;

  const triggeredEvent = prepared.triggeredEvent;
  const nextConsecutiveLecture = analysis.isPureLecture ? state.consecutiveLectureRounds + 1 : 0;

  // 严格按需求明细做纯 JS 加减结算
  const reasons = [{ label: '每回合自然降温', delta: -2 }];
  let totalDelta = -2;

  const addReason = (label, delta) => {
    totalDelta += delta;
    reasons.push({ label, delta });
  };

  if (nextConsecutiveLecture > 3) {
    addReason('连续讲授超 3 回合无互动', 10);
  }
  if (analysis.askedQuestion && analysis.praisedSpecific) {
    addReason('提问答对并具体表扬', -8);
  }
  if (analysis.yelledOrUnfair) {
    addReason(analysis.onlyBlamedZheng ? '只批评郑小炮单方失公' : '老师吼学生/讽刺失控', 15);
  }
  if (analysis.specificInstruction) {
    addReason('具体动作指令管理', -5);
  }
  if (analysis.vagueCommand) {
    addReason('空泛指令（“安静/别吵了”）', 3);
  }
  if (analysis.gentleNamedReminder) {
    addReason('叫名字+具体温和提醒', -6);
  }
  if (analysis.adoptedStudentIdea) {
    addReason('顺势采纳话茬/夸非学业优点', -10);
  }
  if (analysis.resolvedHighEventCalmly) {
    addReason('妥善安抚处理高级突发事件', -15);
  }
  if (triggeredEvent && triggeredEvent.tier === 'high') {
    addReason(`触发高级事件：${triggeredEvent.name}`, 20);
  }

  const nextChaos = Math.max(0, Math.min(100, state.chaos + totalDelta));
  const actualDelta = nextChaos - state.chaos;

  // 周小默监测 + 王小雨 / 郑小炮状态机
  const zhouIncrement = analysis.calledZhouXiaomo ? 1 : 0;
  const nextZhouCount = state.zhouXiaomoCalledCount + zhouIncrement;

  let nextWangUrged = analysis.urgedWangXiaoyu ? state.wangXiaoyuUrgedCount + 1 : 0;
  if (triggeredEvent?.id === 'high_wang_cry') {
    nextWangUrged = 0;
  }

  const nextZhengDefiant = Boolean(state.zhengXiaopaoDefiant || analysis.onlyBlamedZheng);

  let nextActiveConflict = state.activeConflictType;
  let nextZhengConflictRounds = state.zhengXiaopaoConflictRounds;
  if (nextActiveConflict === 'zheng') {
    if (analysis.addressedConflictFairly) {
      nextActiveConflict = null;
      nextZhengConflictRounds = 0;
    } else {
      nextZhengConflictRounds += 1;
    }
  }
  if (triggeredEvent?.id === 'high_zheng_slam') {
    nextActiveConflict = 'zheng';
    nextZhengConflictRounds = 0;
  } else if (triggeredEvent?.isZhengConflict) {
    nextActiveConflict = 'zheng';
    nextZhengConflictRounds = 1;
  }

  const nextActiveHighEventId = triggeredEvent?.tier === 'high'
    ? triggeredEvent.id
    : analysis.resolvedHighEventCalmly
      ? null
      : state.activeHighEventId;

  const nextCooldowns = { ...state.eventCooldowns };
  if (triggeredEvent) {
    nextCooldowns[triggeredEvent.id] = nextRound;
  }

  // 清洗本轮学生发言（强制执行 8 人字数铁律 + 王小雨“……”开头）
  const rawSpeeches = Array.isArray(modelResponse.speeches) ? modelResponse.speeches : [];
  const speeches = [];
  const spokeNames = new Set();

  for (const item of rawSpeeches) {
    const studentName = String(item?.student || '').trim();
    const cfg = STUDENTS_CONFIG.find((s) => s.name === studentName);
    if (!cfg) continue;
    const cleanedText = trimSpeechToLimit(cfg.name, item?.text || '');
    if (!cleanedText) continue;
    speeches.push({
      studentId: cfg.id,
      student: cfg.name,
      avatarColor: cfg.avatarColor,
      action: String(item?.action || '').trim(),
      text: cleanedText
    });
    spokeNames.add(cfg.id);
  }

  // 更新 8 名学生状态机
  const nextStudents = {};
  for (const cfg of STUDENTS_CONFIG) {
    const prev = state.students[cfg.id];
    const requestedState = modelResponse.stateUpdates?.[cfg.id] || modelResponse.stateUpdates?.[cfg.name];
    let nextStudentState = STUDENT_STATES.includes(requestedState) ? requestedState : prev.state;

    if (triggeredEvent?.stateEffects?.[cfg.id]) {
      nextStudentState = triggeredEvent.stateEffects[cfg.id];
    } else if (spokeNames.has(cfg.id) && !requestedState) {
      nextStudentState = analysis.yelledOrUnfair ? '抵触' : '专注';
    }

    // 郑小炮一旦单方面被批，永久置为抵触态
    if (cfg.id === 'zheng_xiaopao' && nextZhengDefiant) {
      nextStudentState = '抵触';
    }

    nextStudents[cfg.id] = {
      ...prev,
      state: nextStudentState,
      speechCount: prev.speechCount + (spokeNames.has(cfg.id) ? 1 : 0),
      lastSpokeRound: spokeNames.has(cfg.id) ? nextRound : prev.lastSpokeRound
    };
  }

  // 更新事件日志（若本回合妥善处理了高级事件，标记前面未闭环的高级事件为已解决）
  const nextEventLog = state.eventLog.map((ev) =>
    ev.tier === 'high' && !ev.resolved && analysis.resolvedHighEventCalmly
      ? { ...ev, resolved: true, resolveRound: nextRound }
      : ev
  );
  if (triggeredEvent) {
    nextEventLog.push({
      round: nextRound,
      id: triggeredEvent.id,
      name: triggeredEvent.name,
      tier: triggeredEvent.tier,
      scienceOnly: triggeredEvent.scienceOnly,
      teacherSnippet: teacherText.slice(0, 36),
      chaosAfter: nextChaos,
      delta: actualDelta,
      resolved: triggeredEvent.tier !== 'high'
    });
  }

  const nextHistory = [
    ...state.history,
    {
      round: nextRound,
      role: 'teacher',
      text: teacherText.trim(),
      analysis
    },
    {
      round: nextRound,
      role: 'classroom',
      event: triggeredEvent
        ? {
            id: triggeredEvent.id,
            name: triggeredEvent.name,
            tier: triggeredEvent.tier,
            scienceOnly: triggeredEvent.scienceOnly,
            bannerText: triggeredEvent.bannerText,
            triggerSource: prepared.triggerSource
          }
        : null,
      speeches,
      chaosAfter: nextChaos,
      delta: actualDelta,
      reasons
    }
  ];

  return {
    ...state,
    round: nextRound,
    chaos: nextChaos,
    chaosHistory: [...state.chaosHistory, nextChaos],
    lastChaosDelta: actualDelta,
    lastChaosReasons: reasons,
    consecutiveLectureRounds: nextConsecutiveLecture,
    zhouXiaomoCalledCount: nextZhouCount,
    wangXiaoyuUrgedCount: nextWangUrged,
    zhengXiaopaoConflictRounds: nextZhengConflictRounds,
    zhengXiaopaoDefiant: nextZhengDefiant,
    eventCooldowns: nextCooldowns,
    activeHighEventId: nextActiveHighEventId,
    activeConflictType: nextActiveConflict,
    queuedEventId: '',
    students: nextStudents,
    history: nextHistory,
    eventLog: nextEventLog,
    finished: nextRound >= state.maxRounds
  };
}

export function computeWeightedScore(pedagogy, subject, homeroom) {
  const p = Number(pedagogy) || 0;
  const s = Number(subject) || 0;
  const h = Number(homeroom) || 0;
  return Math.round(p * 0.4 + s * 0.3 + h * 0.3);
}
