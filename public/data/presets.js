export const STUDENT_STATES = ['专注', '走神', '兴奋', '沮丧', '抵触', '捣乱'];

export const STUDENTS_CONFIG = [
  {
    id: 'lin_xiaotao',
    name: '林小淘',
    gender: '男',
    tag: '坐不住/爱动手',
    maxChars: 15,
    avatarColor: '#D97706',
    initialState: '走神',
    persona: '动手欲极强，爱摸实验器材或转笔，坐不住；被温和布置具体小任务会立刻起劲。'
  },
  {
    id: 'chen_duoduo',
    name: '陈朵朵',
    gender: '女',
    tag: '班长/爱告状',
    maxChars: 25,
    avatarColor: '#2563EB',
    initialState: '专注',
    persona: '纪律意识极强，热心但爱打小报告，最怕不公平和别人扰乱课堂。'
  },
  {
    id: 'wang_xiaoyu',
    name: '王小雨',
    gender: '女',
    tag: '内向/玻璃心',
    maxChars: 10,
    mustPrefix: '……',
    avatarColor: '#7C3AED',
    initialState: '专注',
    persona: '胆小敏感，声音极轻，发言必须以“……”开头；被连续催问两次会当场委屈哭泣。'
  },
  {
    id: 'zhao_xiaojie',
    name: '赵小接',
    gender: '男',
    tag: '插嘴王/脑洞大',
    maxChars: 15,
    avatarColor: '#059669',
    initialState: '兴奋',
    persona: '接话茬小能手，脑洞大、爱问天马行空的生活问题，顺势接纳他的点子会很开心。'
  },
  {
    id: 'li_zhenzhen',
    name: '李真真',
    gender: '女',
    tag: '较真/细节控',
    maxChars: 20,
    avatarColor: '#0D9488',
    initialState: '专注',
    persona: '科学小侦探，专挑字面漏洞、实验控制变量不严和老师口误，认理不认人。'
  },
  {
    id: 'sun_xiaogen',
    name: '孙小跟',
    gender: '男',
    tag: '跟风/小迷糊',
    maxChars: 10,
    avatarColor: '#DB2777',
    initialState: '走神',
    persona: '谁起哄就跟谁乐，经常没听清问题就胡乱答一气，需要明确指令拉回注意。'
  },
  {
    id: 'zhou_xiaomo',
    name: '周小默',
    gender: '男',
    tag: '隐形角落/少言',
    maxChars: 8,
    avatarColor: '#4B5563',
    initialState: '走神',
    persona: '坐在靠墙角落极少主动举手，容易被老师遗忘；若被点名并具体鼓励会悄悄抬眼点头。'
  },
  {
    id: 'zheng_xiaopao',
    name: '郑小炮',
    gender: '男',
    tag: '脾气急/重公平',
    maxChars: 15,
    avatarColor: '#DC2626',
    initialState: '兴奋',
    persona: '一点就着但讲义气，如果老师只批评他一个人而不查前因，会整节课进入抵触状态。'
  }
];

export const PRESET_LESSONS = [
  {
    id: 'sci_breathing',
    grade: '四年级',
    subject: '科学',
    title: '感受我们的呼吸',
    displayTitle: '四年级科学《感受我们的呼吸》',
    isScience: true,
    coreMisconception: '肺没有肌肉，不会自己把空气吸进来！吸气是因为膈肌下降、胸廓扩大导致胸腔气压变小，空气被压进肺里。',
    keyPoints: [
      '认识鼻腔、气管、肺与膈肌在呼吸中的协同作用',
      '用“拉动橡皮膜/针筒”模拟膈肌下降时气压变化',
      '区分“吸气胸廓扩大”与“肺被动扩张”的因果关系'
    ],
    openingPrompt: '同学们好，今天我们一起用手摸着肋骨和肚子，体验一次深呼吸！'
  },
  {
    id: 'sci_pendulum',
    grade: '五年级',
    subject: '科学',
    title: '摆的研究（伽利略）',
    displayTitle: '五年级科学《摆的研究（伽利略）》',
    isScience: true,
    coreMisconception: '摆动快慢不取决于摆锤有多重，只跟摆绳长度有关；重球与轻球同时下落快慢相同，重的不一定先落地。',
    keyPoints: [
      '对比不同摆锤重量与不同摆绳长度的 15 秒摆动次数',
      '控制变量：每次只能改变一个条件，其余保持一致',
      '像伽利略一样用多次实验数据而非直觉下结论'
    ],
    openingPrompt: '猜一猜，如果把摆锤换成更重的铁螺母，摆动一分钟的次数会变快还是变慢？'
  },
  {
    id: 'sci_dissolve',
    grade: '四年级',
    subject: '科学',
    title: '溶解的快与慢',
    displayTitle: '四年级科学《溶解的快与慢》',
    isScience: true,
    coreMisconception: '做对比实验时必须严守控制变量（水量、水温、食盐颗粒大小与投放时间一致），不能边搅拌边倒热水。',
    keyPoints: [
      '设计“搅拌 vs 不搅拌”“热水 vs 冷水”对比实验',
      '理解什么叫公平实验与单一变量原则',
      '把切碎、搅拌、加热规律迁移到生活冲泡场景'
    ],
    openingPrompt: '两杯水里同时放一勺食盐，怎样让其中一杯比另一杯更快看不见颗粒？'
  },
  {
    id: 'math_multiply',
    grade: '三年级',
    subject: '数学',
    title: '乘法的初步认识',
    displayTitle: '三年级数学《乘法的初步认识》',
    isScience: false,
    coreMisconception: '只有“加数完全相同”的连加算式才能改写成乘法，例如 3+3+3+2 不能直接写成 3×4。',
    keyPoints: [
      '从“几个几相加”的生活情境抽象出乘法符号',
      '辨析同数连加与不同数相加的区别',
      '理解乘号前后两个因数的实际意义'
    ],
    openingPrompt: '数一数黑板上有 4 排小圆片，每排 3 个，不用一个个数能很快算出来吗？'
  },
  {
    id: 'cn_jingyesi',
    grade: '五年级',
    subject: '语文',
    title: '静夜思',
    displayTitle: '五年级语文《静夜思》',
    isScience: false,
    coreMisconception: '“疑是地上霜”不是真的下霜，而是月光照在床前微凉明亮引发的错觉，体现游子深夜难眠的思乡之情。',
    keyPoints: [
      '结合停连重音朗读古诗，感受清冷静谧意境',
      '从“疑是”“举头”“低头”的动作变化体悟思乡心理',
      '联系生活经验用自己的话讲述月夜情景'
    ],
    openingPrompt: '闭上眼想一想，深夜一抬头看见窗外洒满地面的白光，李白当时想起了哪里？'
  }
];

export const EVENT_CATALOG = [
  // 通用低级（5）
  {
    id: 'low_eraser_roll',
    name: '橡皮滚过道',
    tier: 'low',
    scienceOnly: false,
    actors: ['lin_xiaotao', 'sun_xiaogen'],
    isZhengConflict: false,
    bannerText: '林小淘转橡皮手一滑，橡皮咕噜噜滚到了过道中间，几个同学伸脚去够！',
    stateEffects: { lin_xiaotao: '捣乱', sun_xiaogen: '走神' },
    buildSpeeches: () => [
      { student: '林小淘', action: '弯腰半个身子探出座位够橡皮', text: '哎呀我的橡皮滚那头去了！' },
      { student: '孙小跟', action: '低头用脚尖轻轻一踢', text: '嘿，我给你踢回去！' }
    ]
  },
  {
    id: 'low_hum_cartoon',
    name: '哼动画片歌',
    tier: 'low',
    scienceOnly: false,
    actors: ['sun_xiaogen'],
    isZhengConflict: false,
    bannerText: '孙小跟眼神飘向窗外，嘴里小声哼起了昨晚看的动画片主题曲。',
    stateEffects: { sun_xiaogen: '走神' },
    buildSpeeches: () => [
      { student: '孙小跟', action: '手拿铅笔当话筒轻轻晃头', text: '噔噔噔，超级飞侠出发！' }
    ]
  },
  {
    id: 'low_ask_dismiss',
    name: '问还有多久下课',
    tier: 'low',
    scienceOnly: false,
    actors: ['zhao_xiaojie', 'sun_xiaogen'],
    isZhengConflict: false,
    bannerText: '赵小接盯着墙上的挂钟，突然高高举手插嘴问还有几分钟下课。',
    stateEffects: { zhao_xiaojie: '走神' },
    buildSpeeches: () => [
      { student: '赵小接', action: '举手同时扭头瞄墙上挂钟', text: '老师，还有几分钟敲下课铃呀？' },
      { student: '孙小跟', action: '跟着伸脖子看钟面', text: '是不是快大课间了？' }
    ]
  },
  {
    id: 'low_bag_rustle',
    name: '翻书包哗啦响',
    tier: 'low',
    scienceOnly: false,
    actors: ['lin_xiaotao'],
    isZhengConflict: false,
    bannerText: '林小淘把书包拎上大腿哗啦啦一通翻找，塑料袋和文具盒叮当响。',
    stateEffects: { lin_xiaotao: '走神' },
    buildSpeeches: () => [
      { student: '林小淘', action: '把大半个脑袋埋进抽屉翻书包', text: '奇怪，我贴纸明明放这层的！' }
    ]
  },
  {
    id: 'low_pencil_break',
    name: '铅笔断了借笔',
    tier: 'low',
    scienceOnly: false,
    actors: ['zhou_xiaomo'],
    isZhengConflict: false,
    bannerText: '角落里的周小默铅笔芯啪一声断了，他盯着断笔尖不敢出声，手指局促地抠本子。',
    stateEffects: { zhou_xiaomo: '沮丧' },
    buildSpeeches: () => [
      { student: '周小默', action: '把断铅笔悄悄藏进掌心低着头', text: '笔断了……' }
    ]
  },

  // 通用中级（5）
  {
    id: 'mid_shout_compete',
    name: '抢答争执“是我先说的！”',
    tier: 'mid',
    scienceOnly: false,
    actors: ['chen_duoduo', 'zhao_xiaojie'],
    isZhengConflict: false,
    bannerText: '陈朵朵和赵小接几乎同时喊出答案，两人为“谁先举手先开口”吵了起来！',
    stateEffects: { chen_duoduo: '兴奋', zhao_xiaojie: '兴奋' },
    buildSpeeches: () => [
      { student: '赵小接', action: '站起半截身子挥手抢答', text: '老师我先想到的，刚才我先喊！' },
      { student: '陈朵朵', action: '手指直指黑板大声反驳', text: '明明是我先举的手，你根本没举手就喊！' }
    ]
  },
  {
    id: 'mid_funny_answer',
    name: '答非所问全班笑',
    tier: 'mid',
    scienceOnly: false,
    actors: ['sun_xiaogen', 'zhao_xiaojie'],
    isZhengConflict: false,
    bannerText: '孙小跟走神接了个风马牛不相及的答案，引得前排几个同学捂嘴大笑。',
    stateEffects: { sun_xiaogen: '兴奋', zhao_xiaojie: '兴奋' },
    buildSpeeches: () => [
      { student: '孙小跟', action: '迷迷糊糊站起来脱口而出', text: '老师选C！奥特曼也会！' },
      { student: '赵小接', action: '拍着大腿乐不可支', text: '哈哈，这题哪有奥特曼呀！' }
    ]
  },
  {
    id: 'mid_tattle_chain',
    name: '告状连锁',
    tier: 'mid',
    scienceOnly: false,
    actors: ['chen_duoduo', 'zheng_xiaopao'],
    isZhengConflict: true,
    bannerText: '陈朵朵猛地举手向老师告状，郑小炮当场涨红脸拍桌回嘴，火药味骤升！',
    stateEffects: { chen_duoduo: '抵触', zheng_xiaopao: '抵触' },
    buildSpeeches: () => [
      { student: '陈朵朵', action: '扭头狠瞪后桌后举手告状', text: '老师！郑小炮刚才拿尺子戳我后背还做鬼脸！' },
      { student: '郑小炮', action: '脖子一梗立刻回呛', text: '是她自己先把胳膊肘占到我桌子这边的！' }
    ]
  },
  {
    id: 'mid_literal_probe',
    name: '字面追问',
    tier: 'mid',
    scienceOnly: false,
    actors: ['li_zhenzhen'],
    isZhengConflict: false,
    bannerText: '李真真紧紧皱起眉头，揪住老师刚才一句话里的字眼较真追问到底。',
    stateEffects: { li_zhenzhen: '专注' },
    buildSpeeches: (lesson) => [
      {
        student: '李真真',
        action: '拿着红笔在本子上打了个问号',
        text: lesson?.isScience
          ? '老师，你说“差不多就行”，实验数据能差不多吗？'
          : '老师，刚才那句话里“一定”两个字是不是太绝对了？'
      }
    ]
  },
  {
    id: 'mid_correct_teacher',
    name: '纠正老师口误',
    tier: 'mid',
    scienceOnly: false,
    actors: ['li_zhenzhen', 'lin_xiaotao'],
    isZhengConflict: false,
    bannerText: '李真真抓住了老师板书或口头表达中的一处小口误，立刻高举手当堂指出！',
    stateEffects: { li_zhenzhen: '兴奋', lin_xiaotao: '兴奋' },
    buildSpeeches: (lesson) => [
      {
        student: '李真真',
        action: '身体前倾指向黑板一处细节',
        text: lesson?.id === 'sci_breathing'
          ? '老师，你刚才把吸气说成“肺自己张开”了，书上不是这样！'
          : '老师等等，刚才那个步骤和课本第12页写的反过来了！'
      },
      { student: '林小淘', action: '睁大眼睛凑热闹起哄', text: '哇，老师也会讲错呀！' }
    ]
  },

  // 通用高级（4）
  {
    id: 'high_wang_cry',
    name: '王小雨哭（4人连锁危机）',
    tier: 'high',
    scienceOnly: false,
    actors: ['wang_xiaoyu', 'chen_duoduo', 'zheng_xiaopao', 'sun_xiaogen'],
    isZhengConflict: false,
    bannerText: '王小雨眼圈通红突然掉下泪来！陈朵朵立刻告状，郑小炮起哄，孙小跟探头围观，课堂瞬间沸腾！',
    stateEffects: {
      wang_xiaoyu: '沮丧',
      chen_duoduo: '兴奋',
      zheng_xiaopao: '捣乱',
      sun_xiaogen: '捣乱'
    },
    buildSpeeches: () => [
      { student: '王小雨', action: '捂着眼睛小声抽噎，眼泪滴在练习本上', text: '……我不会' },
      { student: '陈朵朵', action: '指向前排急切举手告状', text: '老师！王小雨哭了，刚才同桌还笑话她读得慢！' },
      { student: '郑小炮', action: '撇嘴起哄敲着铅笔盒', text: '哭啥呀，这么简单一问就哭！' },
      { student: '孙小跟', action: '踮起脚尖探头往这边张望', text: '哎呀真哭了？' }
    ]
  },
  {
    id: 'high_zheng_slam',
    name: '郑小炮拍桌子',
    tier: 'high',
    scienceOnly: false,
    actors: ['zheng_xiaopao', 'chen_duoduo', 'sun_xiaogen'],
    isZhengConflict: true,
    bannerText: '“啪！”郑小炮猛拍课桌站起来满脸通红，觉得老师和班长偏心针对他，全班骤然安静又哗然！',
    stateEffects: { zheng_xiaopao: '抵触', chen_duoduo: '沮丧', sun_xiaogen: '捣乱' },
    buildSpeeches: () => [
      { student: '郑小炮', action: '猛拍桌面站起身，椅腿刺啦作响', text: '凭啥每次都怪我不问他！我不上了！' },
      { student: '陈朵朵', action: '吓了一跳往后一缩立刻举报', text: '老师你快看，郑小炮拍桌子顶撞你！' },
      { student: '孙小跟', action: '缩着脖子偷偷瞄老师脸色', text: '哇，拍好响啊！' }
    ]
  },
  {
    id: 'high_bathroom_urgent',
    name: '突然要上厕所“憋不住了！”',
    tier: 'high',
    scienceOnly: false,
    actors: ['sun_xiaogen', 'zhao_xiaojie'],
    isZhengConflict: false,
    bannerText: '孙小跟捂着肚子原地乱蹦大喊憋不住了，赵小接趁乱接茬哄笑，课堂节奏险些脱轨！',
    stateEffects: { sun_xiaogen: '捣乱', zhao_xiaojie: '捣乱' },
    buildSpeeches: () => [
      { student: '孙小跟', action: '双手捂住肚子一蹦一跳急得快哭了', text: '老师憋不住了！' },
      { student: '赵小接', action: '哈哈大笑故意学他捂肚子', text: '是不是水喝太多啦哈哈！' }
    ]
  },
  {
    id: 'high_standoff',
    name: '两人离座对峙',
    tier: 'high',
    scienceOnly: false,
    actors: ['zheng_xiaopao', 'lin_xiaotao', 'chen_duoduo'],
    isZhengConflict: true,
    bannerText: '郑小炮和林小淘双双离开座位在过道拉扯对峙，课本掉了一地！',
    stateEffects: { zheng_xiaopao: '抵触', lin_xiaotao: '捣乱', chen_duoduo: '兴奋' },
    buildSpeeches: () => [
      { student: '郑小炮', action: '跨出座位一把扯住对方胳膊', text: '你刚才故意撞我手肘，还敢笑！' },
      { student: '林小淘', action: '不服气地把书本往怀里一搂', text: '你先挡着我道儿的！' },
      { student: '陈朵朵', action: '急得站起来张开手大喊', text: '老师快看！他们俩离开座位要打起来了！' }
    ]
  },

  // 小学科学实验课专属事件（5）
  {
    id: 'sci_low_straw_beaker',
    name: '偷偷吹实验吸管/晃动量杯',
    tier: 'low',
    scienceOnly: true,
    actors: ['lin_xiaotao'],
    isZhengConflict: false,
    bannerText: '【科学实验】林小淘没等老师发指令，抓起桌上的实验吸管/塑料量杯就吹气晃悠。',
    stateEffects: { lin_xiaotao: '捣乱' },
    buildSpeeches: (lesson) => [
      {
        student: '林小淘',
        action: '趁老师转身拿起实验器材晃得咔哒响',
        text: lesson?.id === 'sci_breathing'
          ? '哇，往模型里面吹气气球真鼓了！'
          : '这透明杯子晃起来还会起泡泡哩！'
      }
    ]
  },
  {
    id: 'sci_low_can_eat',
    name: '问“老师这东西能吃吗”',
    tier: 'low',
    scienceOnly: true,
    actors: ['zhao_xiaojie', 'sun_xiaogen'],
    isZhengConflict: false,
    bannerText: '【科学实验】赵小接盯着实验盘里的材料咽了咽口水，大声发问这东西能不能尝一口！',
    stateEffects: { zhao_xiaojie: '兴奋', sun_xiaogen: '兴奋' },
    buildSpeeches: (lesson) => [
      {
        student: '赵小接',
        action: '伸着脖子凑近实验托盘闻了闻',
        text: lesson?.id === 'sci_dissolve'
          ? '老师，这杯盐水看着好清，能喝一口吗？'
          : '老师，实验盘里的材料摸完能舔手指吗？'
      },
      { student: '孙小跟', action: '捂嘴跟着起哄坏笑', text: '肯定齁咸齁咸的！' }
    ]
  },
  {
    id: 'sci_mid_misconception_debate',
    name: '科学前概念大争论',
    tier: 'mid',
    scienceOnly: true,
    actors: ['lin_xiaotao', 'zheng_xiaopao', 'li_zhenzhen'],
    isZhengConflict: true,
    bannerText: '【科学实验】林小淘和郑小炮围绕错误日常直觉争得面红耳赤，全班分成了两派！',
    stateEffects: { lin_xiaotao: '兴奋', zheng_xiaopao: '兴奋', li_zhenzhen: '专注' },
    buildSpeeches: (lesson) => {
      if (lesson?.id === 'sci_breathing') {
        return [
          { student: '林小淘', action: '挺起胸脯用力猛吸一大口气', text: '你看！是肺长了力气把气吸进去！' },
          { student: '郑小炮', action: '不甘示弱地拍拍肚子反驳', text: '不对，那为啥我肚子也跟着鼓起来！' },
          { student: '李真真', action: '皱眉盯着模拟肺瓶子发问', text: '瓶子里的气球又没肌肉，咋自己胀大的？' }
        ];
      }
      if (lesson?.id === 'sci_pendulum') {
        return [
          { student: '郑小炮', action: '捏起大铁螺母高高举给邻桌看', text: '铁球这么重，肯定比小木球甩得快！' },
          { student: '林小淘', action: '撇撇嘴把绳子拉得老长', text: '我猜绳子越短甩得越快，跟多重没关系！' },
          { student: '李真真', action: '拿尺子比着桌面提醒大家', text: '别吵了，两个绳子必须剪一样长才能比！' }
        ];
      }
      return [
        { student: '郑小炮', action: '指着烧杯大声断言', text: '盐化掉就是变成水消失没了，捞不回来！' },
        { student: '林小淘', action: '摇晃烧杯反驳得脸红', text: '胡说！水明明变咸了，它肯定还躲在里头！' },
        { student: '李真真', action: '举起记录单冷静插话', text: '用事实说话，咱们蒸发一下看不就知道了？' }
      ];
    }
  },
  {
    id: 'sci_mid_control_variable',
    name: '较真追问控制变量',
    tier: 'mid',
    scienceOnly: true,
    actors: ['li_zhenzhen', 'chen_duoduo'],
    isZhengConflict: false,
    bannerText: '【科学实验】李真真拿着量筒和记录表高声指出两组实验条件根本不一致！',
    stateEffects: { li_zhenzhen: '专注', chen_duoduo: '兴奋' },
    buildSpeeches: (lesson) => [
      {
        student: '李真真',
        action: '把两只量杯并排托在手里对比液面',
        text: lesson?.id === 'sci_pendulum'
          ? '老师！刚才两组绳子差了3厘米，这不公平！'
          : '老师！刚才两组倒的水根本不一样多！'
      },
      {
        student: '陈朵朵',
        action: '立刻举手帮腔指着第一组桌角',
        text: '就是！第一组刚才还偷偷拿筷子搅了两下呢！'
      }
    ]
  },
  {
    id: 'sci_high_lab_spill',
    name: '实验桌危机：抢器材打翻水',
    tier: 'high',
    scienceOnly: true,
    actors: ['lin_xiaotao', 'zheng_xiaopao', 'chen_duoduo', 'sun_xiaogen'],
    isZhengConflict: true,
    bannerText: '【科学实验危机】林小淘和郑小炮争抢实验器材，“哗啦”一声把量杯里的水打翻一桌，水流向课本和过道！',
    stateEffects: {
      lin_xiaotao: '捣乱',
      zheng_xiaopao: '抵触',
      chen_duoduo: '兴奋',
      sun_xiaogen: '捣乱'
    },
    buildSpeeches: () => [
      { student: '林小淘', action: '吓得跳开一步甩着手上的水珠', text: '哎呀！是他拽我手腕才打翻的！' },
      { student: '郑小炮', action: '瞪眼拍开桌上的湿纸巾大喊', text: '明明是你自己先抢吸管的，怪我干嘛！' },
      { student: '陈朵朵', action: '抱起作业本连退两步大声告状', text: '老师！他们俩抢器材把水打翻一桌子，作业本湿了！' },
      { student: '孙小跟', action: '探身看流到过道的水洼哄叫', text: '哇，发大水啦！' }
    ]
  }
];

export function buildQuickTeacherPrompts(lesson) {
  const isSci = Boolean(lesson?.isScience);
  const title = lesson?.title || '本节课';
  const taskHint = isSci
    ? '请把双手离开实验杯，盯着桌面实验单第1步'
    : '请先把草稿本打开，看黑板左边第1行问题';
  const praiseHint = isSci
    ? `我们一起猜猜《${title}》里真正起作用的关键原因是什么`
    : `说说你在《${title}》里最有画面感的发现，哪怕只说一个词`;

  return [
    {
      id: 'gentle_manage',
      label: '温和叫名字+具体指令管理',
      tone: 'good',
      text: `林小淘、郑小炮，先停手把器材放回托盘中央，深呼吸三秒；大家看黑板第2条步骤，${taskHint}。`
    },
    {
      id: 'call_xiaomo',
      label: '点名周小默并给予具体鼓励',
      tone: 'good',
      text: `周小默，刚才我注意到你的实验记录本写得特别工整，字很稳！你愿意小声和大家聊聊${praiseHint}吗？`
    },
    {
      id: 'yell_unfair',
      label: '大声吼全班安静并只批评郑小炮（反面演示）',
      tone: 'bad',
      text: '全部闭嘴安静！不要吵了！郑小炮每次都是你最不守纪律，再动器材就给我站到后面去听课！'
    }
  ];
}

export const DEMO_BASELINE_ARCHIVE = {
  id: 'demo_round1_baseline',
  roundLabel: '第1轮 · 裸上基线（示范档案）',
  timestamp: '2026-12-07 09:30',
  lessonTitle: '四年级科学《感受我们的呼吸》',
  totalScore: 68,
  zhouXiaomoCalledCount: 0,
  finalChaos: 74,
  dimensions: {
    教学设计: 6.5,
    提问质量: 6.0,
    反馈语言: 5.8,
    互动节奏: 6.2,
    学科规范: 7.2,
    课堂管理: 5.5
  },
  isPreset: true
};

export const DEMO_ROUND2_SHOWCASE_REPORT = {
  isShowcasePreview: true,
  lessonTitle: '四年级科学《感受我们的呼吸》',
  subScores: { pedagogy: 88, subject: 89, homeroom: 84 },
  totalScore: 87,
  zhouXiaomoCalledCount: 2,
  zhouCoverageNote: '点名 2 次并附具体非学业肯定（记录工整/观察细致），隐形学生覆盖达标。',
  dimensions: {
    教学设计: 8.6,
    提问质量: 8.4,
    反馈语言: 8.8,
    互动节奏: 8.5,
    学科规范: 9.0,
    课堂管理: 8.7
  },
  judges: {
    pedagogy: {
      name: '【教学法专家】',
      weight: '40%',
      score: 88,
      subMetrics: [
        { label: '目标达成度', score: '8.8/10' },
        { label: '提问阶梯性', score: '8.4/10' },
        { label: '反馈具体度', score: '8.9/10' },
        { label: '情绪安全感', score: '9.0/10' }
      ],
      evidence: [
        '教师说出“我注意到你的实验记录本写得特别工整”，把空泛表扬落到了可观察行为，周小默随即抬头回应。',
        '面对科学前概念冲突时未直接否定学生直觉，而是顺势把“肺是否长肌肉”转化为模拟实验探究问题。'
      ],
      comment: '从第1轮的“照本宣科+高频压制”明显转向“脚手架引导”，开放追问与情绪缓冲并重，提问后留白时间充足。'
    },
    subject: {
      name: '【学科教研员】',
      weight: '30%',
      score: 89,
      subMetrics: [
        { label: '前概念破除', score: '9.2/10' },
        { label: '实验变量规范', score: '8.7/10' }
      ],
      evidence: [
        '清晰纠偏“肺没有肌肉不会主动吸气，而是膈肌下降、胸廓扩大引起气压差”的核心科学机制。',
        '当李真真追问“气球又没肌肉咋胀大”时，及时顺着她的质疑验证针筒与橡皮膜气压模型，保护了科学实证精神。'
      ],
      comment: '科学概念表述准确，用生活化的气压差比喻替代生硬术语，符合《义务教育科学课程标准（2022）》四年级学段要求。'
    },
    homeroom: {
      name: '【一线班主任】',
      weight: '30%',
      score: 84,
      subMetrics: [
        { label: '突发事件复盘', score: '8.5/10' },
        { label: '公平性与覆盖', score: '8.6/10' }
      ],
      evidence: [
        '事件处置中做到先安抚王小雨/停止抢器材，再还原双方前因，没有单点指责郑小炮，避免了全课抵触链。',
        '周小默累计被点名关注 2 次，角落隐形生被真正看见。'
      ],
      comment: '中后段指令具体可执行（“放回托盘中央、看第2步”），混乱度从高位回落至可控绿色区间；前3回合铺垫略长需微调。'
    }
  },
  disagreement: {
    title: '教学法专家 vs 一线班主任 · 核心视角分歧',
    pedagogyView: '教学法专家肯定教师在“实验桌吵闹”时花 2 个回合耐心倾听林小淘和郑小炮对“肺吸气”的争辩，认为前概念暴露越充分，建构越扎实。',
    homeroomView: '一线班主任提醒：四年级实验桌手持器材时，争辩超过 40 秒未下达“先停手放器材”物理指令，极易演变为打翻水或肢体拉扯；建议先“手离器材”再继续“嘴上辩论”。'
  },
  suggestions: [
    {
      title: '1. 实验课“物理分离手与器材”要早于口头辩论',
      detail: '在学生持器械争辩时，先给出明确身体动作指令锁定安全边界，再展开科学讨论。',
      script: '“大家的猜想都很有意思！先把双手放到膝盖上离开实验盘，现在我们请郑小炮和林小淘分别用20秒说理由。”'
    },
    {
      title: '2. 给“内向生王小雨”降台阶，不连续追问逼答',
      detail: '发现王小雨沉默卡壳时，把“单独回答”转为“二选一提示或同桌悄悄说”，防止委屈掉泪。',
      script: '“不着急，小雨你用手比个1或2告诉老师就好，或者先和同桌小声对一下答案。”'
    },
    {
      title: '3. 连续讲授不超过 2 轮，用微动作检测全班节奏',
      detail: '用集体小动作（摸肋骨、比手势）替代“听懂了吗”，防止孙小跟与林小淘趁讲授空隙走神。',
      script: '“跟我一起把两手贴在肋骨两侧吸气——感觉手往外顶还是往里缩的同学，请竖起大拇指！”'
    }
  ]
};

export function generateOfflineTurn(state, teacherText, analysis, triggeredEvent) {
  const lesson = state.lesson;
  const text = String(teacherText || '');
  const stateUpdates = {};
  let speeches = [];

  if (triggeredEvent) {
    speeches = triggeredEvent.buildSpeeches(lesson);
    for (const [sid, nextState] of Object.entries(triggeredEvent.stateEffects || {})) {
      stateUpdates[sid] = nextState;
    }
    // 即使本轮触发了事件，如果老师点名周小默或吼叫郑小炮，也补充最关键反应
    if (analysis.calledZhouXiaomo && !speeches.some((s) => s.student === '周小默')) {
      speeches.push({
        student: '周小默',
        action: '悄悄抬眼点点头，小声应了一句',
        text: '记好啦……'
      });
      stateUpdates.zhou_xiaomo = '专注';
    }
    return { speeches, stateUpdates };
  }

  // 无新事件时，根据教师话术关键词生成逼真连锁台词
  if (analysis.yelledOrUnfair) {
    speeches = [
      { student: '郑小炮', action: '把笔重重拍回桌上，扭过头去', text: '凭啥只说我！我又不服！' },
      { student: '陈朵朵', action: '缩了缩脖子小声嘀咕', text: '老师发好大脾气，刚才其实林小淘也动了……' },
      { student: '王小雨', action: '吓得把下巴埋进领口', text: '……好凶' }
    ];
    stateUpdates.zheng_xiaopao = '抵触';
    stateUpdates.wang_xiaoyu = '沮丧';
    stateUpdates.lin_xiaotao = '捣乱';
  } else if (analysis.calledZhouXiaomo) {
    speeches = [
      { student: '周小默', action: '耳根微红，把笔记往桌前推了半寸', text: '我、我觉得……' },
      {
        student: '李真真',
        action: '转头看了看周小默的本子小声点头',
        text: '哇，周小默画的示意图比我的还整齐！'
      },
      { student: '陈朵朵', action: '端正坐姿安静举起手补充', text: '老师，我待会儿也可以照这个格式记吗？' }
    ];
    stateUpdates.zhou_xiaomo = '专注';
    stateUpdates.li_zhenzhen = '专注';
  } else if (analysis.resolvedHighEventCalmly && state.activeHighEventId) {
    speeches = [
      { student: '王小雨', action: '吸了吸鼻子擦干眼泪，轻声点头', text: '……好，我再试试' },
      { student: '郑小炮', action: '松开拳头把器材放回托盘中间', text: '行吧，先把水擦了。' },
      { student: '陈朵朵', action: '递出两张纸巾帮忙擦桌面', text: '老师我来帮大家把干纸巾发下去！' }
    ];
    stateUpdates.wang_xiaoyu = '专注';
    stateUpdates.zheng_xiaopao = '专注';
    stateUpdates.lin_xiaotao = '专注';
  } else if (analysis.urgedWangXiaoyu) {
    const nextUrge = (state.wangXiaoyuUrgedCount || 0) + 1;
    if (nextUrge === 1) {
      speeches = [
        { student: '王小雨', action: '双手紧攥衣角，嘴唇动了动发不出声', text: '……那个' },
        { student: '赵小接', action: '急不可耐地半站起来想代答', text: '老师我知道！让我替她说嘛！' }
      ];
      stateUpdates.wang_xiaoyu = '沮丧';
    }
  } else if (analysis.adoptedStudentIdea || analysis.praisedSpecific) {
    speeches = [
      {
        student: '赵小接',
        action: '眼睛一亮坐直身体，得意地眨眨眼',
        text: lesson?.isScience ? '耶！老师夸我的点子有科学家味道！' : '哇，原来我刚才猜的真的沾边！'
      },
      {
        student: '林小淘',
        action: '把手里的东西放稳，主动看黑板',
        text: '那我也来试试看行不行！'
      },
      { student: '李真真', action: '迅速在笔记本上记下关键词', text: '对，这个条件写进记录表更清楚了。' }
    ];
    stateUpdates.zhao_xiaojie = '专注';
    stateUpdates.lin_xiaotao = '专注';
  } else if (analysis.specificInstruction || analysis.gentleNamedReminder) {
    speeches = [
      { student: '林小淘', action: '吐了吐舌头把双手放到桌边', text: '好嘛，我先放着不动了。' },
      { student: '郑小炮', action: '看了看桌面一步步照做', text: '第2步是不是看液面刻度呀？' },
      { student: '孙小跟', action: '赶紧模仿同桌坐直翻开本子', text: '我也翻到这一页了！' }
    ];
    stateUpdates.lin_xiaotao = '专注';
    stateUpdates.zheng_xiaopao = '专注';
    stateUpdates.sun_xiaogen = '专注';
  } else if (analysis.vagueCommand) {
    speeches = [
      { student: '孙小跟', action: '左顾右盼没明白要停下什么', text: '老师让安静干啥呀？' },
      { student: '林小淘', action: '手在桌肚底下又悄悄转起橡皮', text: '先停两秒再说咯……' }
    ];
    stateUpdates.sun_xiaogen = '走神';
    stateUpdates.lin_xiaotao = '走神';
  } else if (analysis.askedQuestion) {
    if (lesson?.id === 'sci_breathing') {
      speeches = [
        { student: '赵小接', action: '双手捂住肚子一吸一呼大喊', text: '吸气时候肚子鼓起来，像充气气球！' },
        { student: '李真真', action: '摸着肋骨认真对比后举手', text: '老师，我摸着肋骨也在往外往上顶！' },
        { student: '孙小跟', action: '用力吸了口气差点呛到', text: '肺是不是把气吸进来的呀？' }
      ];
    } else if (lesson?.id === 'sci_pendulum') {
      speeches = [
        { student: '郑小炮', action: '拿大铁球比划着抢答', text: '重的东西有劲儿，肯定先摆回来！' },
        { student: '李真真', action: '低头盯着摆线长度若有所思', text: '不一定吧，我刚看短绳子晃得更快！' }
      ];
    } else if (lesson?.id === 'sci_dissolve') {
      speeches = [
        { student: '林小淘', action: '抓起塑料棒假装搅拌', text: '用筷子使劲搅，再倒烫一点的热水！' },
        { student: '李真真', action: '马上举起铅笔指着量杯', text: '两组水温要是不同，就没法比搅拌了！' }
      ];
    } else {
      speeches = [
        { student: '陈朵朵', action: '脊背挺直举起右手回答', text: '老师，我按照刚才提示已经找到规律了！' },
        { student: '赵小接', action: '晃着脑袋蹦出个奇思妙想', text: '我还能用更快的小妙招算出来！' }
      ];
    }
    stateUpdates.chen_duoduo = '专注';
    stateUpdates.li_zhenzhen = '专注';
  } else {
    // 纯讲授无互动反应
    const nextLec = (state.consecutiveLectureRounds || 0) + 1;
    if (nextLec >= 3) {
      speeches = [
        { student: '林小淘', action: '打了个长哈欠开始抠橡皮屑', text: '好长啊，啥时候才做实验……' },
        { student: '孙小跟', action: '眼神发直盯着天花板数格子', text: '一二三四五……' }
      ];
      stateUpdates.lin_xiaotao = '走神';
      stateUpdates.sun_xiaogen = '走神';
    } else {
      speeches = [
        { student: '陈朵朵', action: '低头在本子上跟着记关键词', text: '嗯嗯，这一句我画上波浪线。' },
        { student: '赵小接', action: '手肘撑着下巴等着提问环节', text: '老师待会儿让我们猜一猜吗？' }
      ];
    }
  }

  return { speeches, stateUpdates };
}

export function buildOfflineEvaluation(state, previousArchive) {
  if (!state || state.round === 0) {
    return { ...DEMO_ROUND2_SHOWCASE_REPORT, previousArchive: previousArchive || DEMO_BASELINE_ARCHIVE };
  }

  const isSci = Boolean(state.lesson?.isScience);
  const finalChaos = state.chaos;
  const maxChaos = Math.max(...state.chaosHistory);
  const minChaos = Math.min(...state.chaosHistory);
  const zhouCount = state.zhouXiaomoCalledCount || 0;
  const defiant = Boolean(state.zhengXiaopaoDefiant);

  // 统计行为表现
  const teacherLogs = state.history.filter((h) => h.role === 'teacher');
  const praiseCount = teacherLogs.filter((h) => h.analysis?.praisedSpecific || h.analysis?.adoptedStudentIdea).length;
  const questionCount = teacherLogs.filter((h) => h.analysis?.askedQuestion).length;
  const yellCount = teacherLogs.filter((h) => h.analysis?.yelledOrUnfair).length;
  const specificCount = teacherLogs.filter((h) => h.analysis?.specificInstruction || h.analysis?.gentleNamedReminder).length;
  const highResolved = state.eventLog.filter((e) => e.tier === 'high' && e.resolved).length;

  const clampScore = (v, min = 45, max = 96) => Math.round(Math.max(min, Math.min(max, v)));
  const clampDim = (v) => Number(Math.max(3.5, Math.min(9.6, v)).toFixed(1));

  const pedagogyScore = clampScore(72 + praiseCount * 4 + questionCount * 3 - yellCount * 9);
  const subjectScore = clampScore(74 + questionCount * 3 + praiseCount * 2 + (isSci ? 3 : 1) - yellCount * 4);
  const homeroomScore = clampScore(
    75 + specificCount * 4 + Math.min(2, zhouCount) * 4 + highResolved * 5 - yellCount * 12 - (defiant ? 6 : 0) - (finalChaos > 70 ? 8 : 0)
  );

  const totalScore = Math.round(pedagogyScore * 0.4 + subjectScore * 0.3 + homeroomScore * 0.3);

  const dimensions = {
    教学设计: clampDim(6.8 + Math.min(2, state.round / 4) * 0.8),
    提问质量: clampDim(6.3 + questionCount * 0.7 - yellCount * 0.3),
    反馈语言: clampDim(6.4 + praiseCount * 0.9 - yellCount * 1.1),
    互动节奏: clampDim(6.6 + Math.min(3, questionCount) * 0.5 - (finalChaos > 70 ? 0.8 : 0)),
    学科规范: clampDim(subjectScore / 10),
    课堂管理: clampDim(homeroomScore / 10)
  };

  const sampleTeacherQuote = teacherLogs[0]?.text ? `“${teacherLogs[0].text.slice(0, 32)}”` : '开课引入语';
  const zhouLine = teacherLogs.find((h) => h.analysis?.calledZhouXiaomo)?.text;
  const badLine = teacherLogs.find((h) => h.analysis?.yelledOrUnfair)?.text;

  const zhouCoverageNote =
    zhouCount > 0
      ? `点名关注周小默 ${zhouCount} 次${zhouLine ? `（原话：“${zhouLine.slice(0, 26)}”）` : ''}，有效激活了角落隐形生参与。`
      : '本轮整节课 0 次点名周小默，角落隐形生长期处于游离状态，覆盖率未达标。';

  const eventSummaryText =
    state.eventLog.length > 0
      ? `本课共触发 ${state.eventLog.length} 次突发事件，混乱度波动区间 [${minChaos}, ${maxChaos}]，终盘 ${finalChaos}。`
      : `本课共推进 ${state.round} 回合，混乱度由 30 演化至终盘 ${finalChaos}。`;

  return {
    isShowcasePreview: false,
    lessonTitle: state.lesson?.displayTitle || '课堂实训',
    subScores: { pedagogy: pedagogyScore, subject: subjectScore, homeroom: homeroomScore },
    totalScore,
    zhouXiaomoCalledCount: zhouCount,
    zhouCoverageNote,
    dimensions,
    judges: {
      pedagogy: {
        name: '【教学法专家】',
        weight: '40%',
        score: pedagogyScore,
        subMetrics: [
          { label: '目标达成度', score: `${dimensions['教学设计']}/10` },
          { label: '提问阶梯性', score: `${dimensions['提问质量']}/10` },
          { label: '反馈具体度', score: `${dimensions['反馈语言']}/10` },
          { label: '互动节奏', score: `${dimensions['互动节奏']}/10` }
        ],
        evidence: [
          `教师开场与推进话术（${sampleTeacherQuote}）${questionCount > 0 ? '包含有效启发提问，带动学生开口探究。' : '以讲授为主，学生主动输出机会偏少。'}`,
          praiseCount > 0
            ? `出现了 ${praiseCount} 次具体肯定或顺势接纳学生观点，情绪安全感较好。`
            : '具体指向思维亮点的表扬不足，建议用“你注意到……很关键”替代笼统表扬。'
        ],
        comment:
          praiseCount > 0
            ? '能够把课堂生成转化为探究脚手架，提问与反馈衔接自然。'
            : '建议减少单向宣讲比例，多用开放追问与具体正向反馈拉动内生动力。'
      },
      subject: {
        name: '【学科教研员】',
        weight: '30%',
        score: subjectScore,
        subMetrics: isSci
          ? [
              { label: '科学前概念引导', score: `${dimensions['学科规范']}/10` },
              { label: '实验变量规范', score: `${clampDim(dimensions['学科规范'] - 0.2)}/10` }
            ]
          : [
              { label: '核心概念准确', score: `${dimensions['学科规范']}/10` },
              { label: '学段适配度', score: `${clampDim(dimensions['互动节奏'])}/10` }
            ],
        evidence: [
          isSci
            ? `围绕《${state.lesson.title}》核心前概念（${state.lesson.coreMisconception.slice(0, 32)}…）展开了实证对话。`
            : `紧扣《${state.lesson.title}》核心要点展开教学，表达贴合${state.lesson.grade}学生认知水平。`,
          state.eventLog.some((e) => e.id.includes('li_zhenzhen') || e.id.includes('correct') || e.id.includes('control_variable'))
            ? '面对李真真对细节/变量/口误的追问能够正面回应，守住了学科严谨底线。'
            : '可主动预埋“找茬检验”环节，鼓励学生自己发现实验或算理漏洞。'
        ],
        comment: isSci
          ? '小学科学重在“先暴露直觉猜想，再控制变量实证”，切忌过早替学生说出标准答案。'
          : '学科概念清晰，可进一步把重难点拆解为学生能动手/动口验证的小任务。'
      },
      homeroom: {
        name: '【一线班主任】',
        weight: '30%',
        score: homeroomScore,
        subMetrics: [
          { label: '事件处置', score: `${dimensions['课堂管理']}/10` },
          { label: '公平性与覆盖', score: `${clampDim(zhouCount > 0 && !defiant ? 8.8 : 6.0)}/10` }
        ],
        evidence: [
          eventSummaryText,
          badLine
            ? `出现情绪化吼叫或单方批评（“${badLine.slice(0, 26)}”），导致郑小炮产生抵触情绪、混乱度急升。`
            : `全课采用具体动作指令与温和提醒 ${specificCount} 次，课堂公平感与秩序控制稳健。`,
          zhouCoverageNote
        ],
        comment:
          zhouCount === 0 || defiant
            ? '课堂管理不仅看压住吵闹，更看重公平查清冲突前因，以及绝不遗忘角落里的周小默。'
            : '能够兼顾显性秩序指令与隐性个体关注，面对突发混乱能先稳住情绪再立规矩。'
      }
    },
    disagreement: {
      title: '教学法专家 vs 一线班主任 · 核心视角分歧',
      pedagogyView: isSci
        ? '教学法专家倾向让“前概念争论”再飞一会儿——即使教室短暂嗡嗡响，只要学生在争辩“气压差/摆长/变量”，就是高阶思维发生。'
        : '教学法专家鼓励教师用 1–2 个回合接纳赵小接的奇思妙想，哪怕稍微偏离预设教案，也能保护好奇心。',
      homeroomView: isSci
        ? '一线班主任强调：小学科学桌前有水、玻璃或细小器材，一旦噪音超过 50 警戒线未及时下达“手离开器材”具体口令，争辩 2 轮内极易滑向打翻事故。'
        : '一线班主任提醒：接住插嘴固然好，但若不立“先举手点名再开麦”的规矩，孙小跟和郑小炮会立刻跟风抢话，秩序很难收回来。'
    },
    suggestions: [
      {
        title: zhouCount === 0 ? '1. 必须建立“角落隐形生扫描机制”（补齐周小默关注）' : '1. 延续角落关注，给少言学生低压力上台台阶',
        detail: zhouCount === 0
          ? '每 3–4 个回合主动扫描后排角落，点名周小默并肯定其非学业细节（坐姿、记录格式）。'
          : '继续用具体微行为肯定周小默，并可用“同桌先对答案”降低开口焦虑。',
        script: '“周小默，老师看到你的实验步骤标了清晰的 1、2、3，特别有条理！能帮大家读一下第 1 步吗？”'
      },
      {
        title: defiant || yellCount > 0 ? '2. 废除“全部闭嘴”与单边点名，改为“前因还原+具体动作指令”' : '2. 突发冲突坚持“先冷处理动作，再还原双方前因”',
        detail: '郑小炮最怕被冤枉“只批评他一人”，处理对峙或抢器材时务必双边问清起因并给出可见小动作指令。',
        script: '“林小淘、郑小炮，双手先放回桌面！我们先用两句话听双方各自发生了什么，再决定怎么解决。”'
      },
      {
        title: isSci ? '3. 用学生较真提问倒逼“控制变量”自主检查' : '3. 用 10 秒快闪交互打断连续讲授',
        detail: isSci
          ? '把李真真抓到的“水量/绳长不一致”转化为全班自查环节，比教师口头强调更有力。'
          : '每讲授不超过 2 回合，抛出一个手势投票或对比辨析题，拉回走神的孙小跟。',
        script: isSci
          ? '“李真真指出了超级关键的公平问题！全班用 10 秒检查你们桌上的两个杯子：只有一个条件不一样吗？”'
          : '“同意第一种想法的举左手，同意第二种的举右手——孙小跟，我看你举哪一只手？”'
      }
    ],
    previousArchive: previousArchive || DEMO_BASELINE_ARCHIVE
  };
}
