/* ==========================================================
   懂球帝移动端网站 —— 本地演示数据
   说明：前台优先读取 PHP 接口，接口不可用时使用本文件数据，
        保证直接双击打开 HTML 也能完整浏览。
   ========================================================== */
window.spx_DATA = {
  /* ---------- 球队 ---------- */
  teams: [
    {
      id: 1,
      name: "上海海港",
      enName: "Shanghai Port",
      logo: "images/海港队标.jpg",
      league: "中超",
      city: "上海",
      coach: "穆斯卡特",
      stadium: "浦东足球场",
      founded: "2005",
      rank: 1,
      intro:
        "上海海港足球俱乐部成立于2005年，主场位于浦东足球场。球队以传控配合和边路进攻见长，多次获得中超联赛冠军，是近年国内赛场最具竞争力的球队之一。"
    },
    {
      id: 2,
      name: "成都蓉城",
      enName: "Chengdu Rongcheng",
      logo: "images/成都队标.jpg",
      league: "中超",
      city: "成都",
      coach: "徐正源",
      stadium: "凤凰山体育公园",
      founded: "2018",
      rank: 2,
      intro:
        "成都蓉城足球俱乐部成立于2018年，主场凤凰山体育公园以火爆的主场氛围闻名。球队作风硬朗、防守稳固，是中超赛场上冉冉升起的新势力。"
    },
    {
      id: 3,
      name: "利兹联",
      enName: "Leeds United",
      logo: "images/利兹联队标.jpg",
      league: "英超",
      city: "利兹",
      coach: "丹尼尔·法尔克",
      stadium: "埃兰路球场",
      founded: "1919",
      rank: 6,
      intro:
        "利兹联足球俱乐部成立于1919年，主场埃兰路球场。球队历史上曾多次问鼎英格兰顶级联赛，以高强度的逼抢和快速反击著称。"
    },
    {
      id: 4,
      name: "曼联",
      enName: "Manchester United",
      logo: "images/曼联队标.jpg",
      league: "英超",
      city: "曼彻斯特",
      coach: "滕哈赫",
      stadium: "老特拉福德球场",
      founded: "1878",
      rank: 5,
      intro:
        "曼彻斯特联足球俱乐部成立于1878年，主场老特拉福德被誉为“梦剧场”。球队拥有辉煌的历史，是英格兰足球最具影响力的俱乐部之一。"
    },
    {
      id: 5,
      name: "上海申花",
      enName: "Shanghai Shenhua",
      logo: "",
      league: "中超",
      city: "上海",
      coach: "斯卢茨基",
      stadium: "上海体育场",
      founded: "1993",
      rank: 3,
      intro:
        "上海申花足球俱乐部成立于1993年，是中国职业足球联赛的创始球队之一。球队底蕴深厚，拥有庞大的球迷群体。"
    },
    {
      id: 6,
      name: "阿森纳",
      enName: "Arsenal",
      logo: "",
      league: "英超",
      city: "伦敦",
      coach: "阿尔特塔",
      stadium: "酋长球场",
      founded: "1886",
      rank: 1,
      intro:
        "阿森纳足球俱乐部成立于1886年，主场酋长球场。球队以流畅的技术流打法著称，长期位居英超争冠集团。"
    },
    {
      id: 7,
      name: "武汉三镇",
      enName: "Wuhan Three Towns",
      logo: "",
      league: "中超",
      city: "武汉",
      coach: "佩德罗",
      stadium: "武汉体育中心",
      founded: "2013",
      rank: 4,
      intro:
        "武汉三镇足球俱乐部成立于2013年，主场武汉体育中心。球队曾在2022赛季夺得中超冠军，目前正为保级而战。"
    }
  ],

  /* ---------- 比赛 ---------- */
  matches: [
    {
      id: 1,
      league: "中超",
      round: "第28轮",
      homeId: 1,
      awayId: 2,
      homeScore: 3,
      awayScore: 0,
      status: "finished",
      minute: "",
      time: "2026-11-30 19:35",
      date: "11-30"
    },
    {
      id: 2,
      league: "英超",
      round: "第7轮",
      homeId: 3,
      awayId: 4,
      homeScore: 0,
      awayScore: 1,
      status: "live",
      minute: "48'",
      time: "2026-12-02 20:30",
      date: "12-02"
    },
    {
      id: 3,
      league: "中超",
      round: "第28轮",
      homeId: 7,
      awayId: 5,
      homeScore: 1,
      awayScore: 3,
      status: "finished",
      minute: "",
      time: "2026-12-01 15:30",
      date: "12-01"
    },
    {
      id: 4,
      league: "英超",
      round: "第8轮",
      homeId: 6,
      awayId: 3,
      homeScore: null,
      awayScore: null,
      status: "upcoming",
      minute: "",
      time: "2026-12-06 22:00",
      date: "12-06"
    },
    {
      id: 5,
      league: "中超",
      round: "第29轮",
      homeId: 2,
      awayId: 5,
      homeScore: null,
      awayScore: null,
      status: "upcoming",
      minute: "",
      time: "2026-12-07 19:35",
      date: "12-07"
    },
    {
      id: 6,
      league: "英超",
      round: "第8轮",
      homeId: 4,
      awayId: 6,
      homeScore: null,
      awayScore: null,
      status: "upcoming",
      minute: "",
      time: "2026-12-08 00:30",
      date: "12-08"
    }
  ],

  /* ---------- 积分榜 ---------- */
  standings: {
    中超: [
      { teamId: 1, played: 28, win: 20, draw: 5, loss: 3, goalsFor: 62, goalsAgainst: 25, points: 65 },
      { teamId: 2, played: 28, win: 16, draw: 6, loss: 6, goalsFor: 48, goalsAgainst: 30, points: 54 },
      { teamId: 5, played: 28, win: 15, draw: 7, loss: 6, goalsFor: 45, goalsAgainst: 28, points: 52 },
      { teamId: 7, played: 28, win: 10, draw: 8, loss: 10, goalsFor: 38, goalsAgainst: 37, points: 38 }
    ],
    英超: [
      { teamId: 6, played: 7, win: 5, draw: 1, loss: 1, goalsFor: 15, goalsAgainst: 6, points: 16 },
      { teamId: 4, played: 7, win: 4, draw: 2, loss: 1, goalsFor: 12, goalsAgainst: 7, points: 14 },
      { teamId: 3, played: 7, win: 2, draw: 2, loss: 3, goalsFor: 8, goalsAgainst: 10, points: 8 }
    ]
  },

  /* ---------- 射手榜 ---------- */
  scorers: {
    中超: [
      { name: "武磊", teamId: 1, goals: 21 },
      { name: "费利佩", teamId: 2, goals: 15 },
      { name: "路易斯", teamId: 5, goals: 13 },
      { name: "古斯塔沃", teamId: 1, goals: 11 }
    ],
    英超: [
      { name: "萨卡", teamId: 6, goals: 6 },
      { name: "拉什福德", teamId: 4, goals: 5 },
      { name: "班福德", teamId: 3, goals: 3 }
    ]
  },

  /* ---------- 资讯 ---------- */
  news: [
    {
      id: 1,
      title: "三镇1-3申花保级希望渺茫，阿苏埃、路易斯破门",
      summary: "中超第28轮，武汉三镇主场1-3不敌上海申花，保级形势愈发严峻。",
      cover: "images/csl-wuhan.jpg",
      category: "中超",
      tags: ["武汉三镇", "上海申花", "中超"],
      views: 18342,
      isTop: 1,
      time: "2026-12-01 21:40",
      content: [
        "北京时间12月1日15:30，中超联赛第28轮，武汉三镇坐镇主场迎战上海申花。",
        "上半场第18分钟，申花外援阿苏埃接队友直塞单刀破门，帮助客队取得领先。易边再战，路易斯在第63分钟头球扩大比分。",
        "第78分钟，三镇由小将扳回一城，但补时阶段申花再入一球，最终将比分锁定为3-1。",
        "此役过后，武汉三镇的保级形势愈发严峻，而上海申花则继续保留冲击亚冠资格的希望。"
      ]
    },
    {
      id: 2,
      title: "下场天王山！成都0-3海港继续推迟夺冠，武磊破门",
      summary: "中超第28轮焦点战，上海海港客场3-0击败成都蓉城，冠军悬念延续。",
      cover: "images/csl-haigang.jpg",
      category: "中超",
      tags: ["上海海港", "成都蓉城", "争冠"],
      views: 23981,
      isTop: 1,
      time: "2026-11-30 22:05",
      content: [
        "中超第28轮一场焦点大战在凤凰山体育公园打响，成都蓉城主场迎战上海海港。",
        "开场仅12分钟，武磊接奥斯卡直塞推射远角得手，海港客场取得梦幻开局。",
        "下半场第55分钟，王东升不慎自摆乌龙；第82分钟，古斯塔沃再下一城，海港3-0锁定胜局。",
        "本场失利后，成都蓉城的夺冠希望基本破灭，而上海海港则将冠军悬念保持到了下一轮。"
      ]
    },
    {
      id: 3,
      title: "曼联换人调整，利马被马拉维拉换下",
      summary: "英超第7轮，曼联客场挑战利兹联，下半场进行换人调整。",
      cover: "images/epl-action.jpg",
      category: "英超",
      tags: ["曼联", "利兹联", "英超"],
      views: 9862,
      isTop: 0,
      time: "2026-12-02 21:20",
      content: [
        "英超第7轮，曼联客场挑战利兹联。比赛进行到第48分钟，场上比分仍是利兹联0-1曼联。",
        "曼联教练组做出换人调整，利桑德罗·马丁内斯被马拉维拉换下，加强中场拦截。",
        "换人之后，曼联的防守站位更加紧凑，利兹联的进攻空间被进一步压缩。"
      ]
    },
    {
      id: 4,
      title: "镜头给到看台上的弗格森爵士，老爵爷神情专注",
      summary: "利兹联对阵曼联的比赛转播镜头给到看台上的弗格森爵士。",
      cover: "images/epl-crowd.jpg",
      category: "英超",
      tags: ["曼联", "弗格森"],
      views: 7421,
      isTop: 0,
      time: "2026-12-02 21:05",
      content: [
        "利兹联与曼联的比赛进行中，转播镜头给到了看台上的弗格森爵士。",
        "老爵爷身穿深色大衣，神情专注地注视着球场，身旁是熟悉的曼联工作人员。",
        "作为曼联历史上最伟大的主教练，弗格森几乎每场关键比赛都会到现场为球队助威。"
      ]
    },
    {
      id: 5,
      title: "中超争冠形势解读：海港掌握主动，成都仅剩理论希望",
      summary: "随着第28轮战罢，中超争冠格局已经非常明朗。",
      cover: "images/预测.png",
      category: "深度",
      tags: ["中超", "争冠", "积分榜"],
      views: 12560,
      isTop: 0,
      time: "2026-11-30 23:10",
      content: [
        "中超联赛第28轮战罢，上海海港客场3-0击败成都蓉城，积分优势扩大到11分。",
        "在联赛仅剩两轮的情况下，海港只需再拿1分即可锁定冠军；成都蓉城则仅剩理论上的争冠可能。",
        "从赛程来看，海港最后两轮的对手实力相对有限，夺冠几乎没有太大悬念。"
      ]
    },
    {
      id: 6,
      title: "懂球帝赛后评分：武磊9.2分全场最高，奥斯卡8.9分",
      summary: "海港3-0击败成都的比赛中，武磊与奥斯卡分列评分前两位。",
      cover: "images/比赛.png",
      category: "评分",
      tags: ["评分", "武磊", "上海海港"],
      views: 6634,
      isTop: 0,
      time: "2026-11-30 22:40",
      content: [
        "懂球帝赛后评分出炉，上海海港客场3-0击败成都蓉城一役，武磊获得全场最高的9.2分。",
        "武磊本场贡献1粒进球和1次助攻，跑动距离达到11.3公里，攻防两端表现积极。",
        "奥斯卡以8.9分位居次席，他在中场的组织调度是海港取胜的关键。"
      ]
    }
  ],

  /* ---------- 我的预测（演示） ---------- */
  predictions: [
    { id: 1, matchId: 2, homeScore: 0, awayScore: 1, result: "命中", time: "2026-12-02 20:10" },
    { id: 2, matchId: 1, homeScore: 2, awayScore: 0, result: "未中", time: "2026-11-30 18:00" }
  ],

  /* ---------- 当前演示用户 ---------- */
  user: {
    id: 1,
    username: "spx",
    nickname: "辽宁尼斯小田",
    avatar: "images/头像.jpg",
    desc: "懂球帝 · 资深球迷",
    level: 8
  }
};
