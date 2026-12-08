/**
 * 结构化输出校验模块
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 职责：解析模型返回的 JSON、字段与类型校验、兜底策略
 * 原则：不信任模型输出，任何一项不合约定都视为失败并触发重试
 */

var SPX_SENTIMENTS = ['positive', 'neutral', 'negative'];
var SPX_ENTITY_TYPES = ['team', 'player', 'coach', 'league', 'brand', 'other'];

/**
 * 从模型原始文本中提取 JSON 对象，兼容 ```json 代码块与前后废话
 */
function spx_extractJson(raw) {
  var text = String(raw == null ? '' : raw).trim();
  text = text.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  var start = text.indexOf('{');
  var end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    return { ok: false, error: '未找到 JSON 对象' };
  }
  try {
    return { ok: true, value: JSON.parse(text.slice(start, end + 1)) };
  } catch (e) {
    return { ok: false, error: 'JSON 解析失败：' + e.message };
  }
}

/**
 * 校验并归一化字段
 * @param {any} input 解析后的对象
 * @returns {{ok:boolean, data:object|null, errors:string[]}}
 */
function spx_normalizeResult(input) {
  var errors = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, data: null, errors: ['输出不是 JSON 对象'] };
  }

  /* sentiment */
  var sentiment = String(input.sentiment || '').trim().toLowerCase();
  if (SPX_SENTIMENTS.indexOf(sentiment) === -1) {
    errors.push('sentiment 必须是 positive/neutral/negative 之一');
  }

  /* confidence */
  var confidence = Number(input.confidence);
  if (!isFinite(confidence) || confidence < 0 || confidence > 1) {
    errors.push('confidence 必须是 0 到 1 之间的数字');
  } else {
    confidence = Math.round(confidence * 100) / 100;
  }

  /* aspects */
  var aspects = [];
  if (!Array.isArray(input.aspects)) {
    errors.push('aspects 必须是数组');
  } else {
    input.aspects.forEach(function (item) {
      var value = String(item == null ? '' : item).trim();
      if (value && aspects.indexOf(value) === -1 && aspects.length < 3) aspects.push(value.slice(0, 12));
    });
  }

  /* entities */
  var entities = [];
  if (!Array.isArray(input.entities)) {
    errors.push('entities 必须是数组');
  } else {
    input.entities.forEach(function (item) {
      if (!item || typeof item !== 'object') {
        errors.push('entities 的每一项必须是对象');
        return;
      }
      var name = String(item.name == null ? '' : item.name).trim();
      if (!name) {
        errors.push('entities 中的 name 不能为空');
        return;
      }
      if (entities.length >= 5) return;
      var type = String(item.type || 'other').trim().toLowerCase();
      if (SPX_ENTITY_TYPES.indexOf(type) === -1) type = 'other';
      entities.push({ name: name.slice(0, 30), type: type });
    });
  }

  /* summary */
  var summary = String(input.summary == null ? '' : input.summary)
    .replace(/[\r\n]+/g, ' ')
    .replace(/["“”]/g, '')
    .trim();
  if (!summary) {
    errors.push('summary 不能为空');
  } else if (summary.length > 60) {
    summary = summary.slice(0, 60) + '…';
  }

  /* need_review：模型给布尔值，低置信度强制复核 */
  var needReview = input.need_review === true;
  if (typeof input.need_review !== 'boolean') {
    errors.push('need_review 必须是布尔值');
  }
  if (isFinite(confidence) && confidence < 0.6) needReview = true;

  if (errors.length) return { ok: false, data: null, errors: errors };

  return {
    ok: true,
    data: {
      sentiment: sentiment,
      confidence: confidence,
      aspects: aspects,
      entities: entities,
      summary: summary,
      need_review: needReview
    },
    errors: []
  };
}

/* ==========================================================
   兜底与演示数据：模型不可用或多次校验失败时使用
   ========================================================== */

var SPX_POSITIVE_WORDS = ['漂亮', '精彩', '太强', '稳', '赢', '绝杀', '冷静', '满意', '点赞', '牛', '喜欢', '厉害', '神了', '无可挑剔'];
var SPX_NEGATIVE_WORDS = ['太差', '糟糕', '失望', '保守', '不及时', '离谱', '黑哨', '假球', '看不下去', '拉胯', '无语', '呵呵', '着急', '崩了', '烂'];

var SPX_ASPECT_WORDS = [
  { word: '战术', aspect: '战术' },
  { word: '阵型', aspect: '战术' },
  { word: '换人', aspect: '换人' },
  { word: '裁判', aspect: '裁判' },
  { word: '判罚', aspect: '裁判' },
  { word: '点球', aspect: '裁判' },
  { word: '转会', aspect: '转会' },
  { word: '引援', aspect: '转会' },
  { word: '票价', aspect: '俱乐部运营' },
  { word: '主场', aspect: '观赛体验' },
  { word: '解围', aspect: '球员' },
  { word: '门将', aspect: '球员' },
  { word: '前锋', aspect: '球员' }
];

var SPX_ENTITIES = [
  { names: ['海港', '上海海港', 'SHB'], type: 'team' },
  { names: ['申花', '上海申花'], type: 'team' },
  { names: ['泰山', '山东泰山'], type: 'team' },
  { names: ['国安', '北京国安'], type: 'team' },
  { names: ['蓉城', '成都蓉城'], type: 'team' },
  { names: ['曼联'], type: 'team' },
  { names: ['利物浦'], type: 'team' },
  { names: ['利兹联'], type: 'team' },
  { names: ['阿森纳'], type: 'team' },
  { names: ['皇马', '皇家马德里'], type: 'team' },
  { names: ['巴萨', '巴塞罗那'], type: 'team' },
  { names: ['武磊'], type: 'player' },
  { names: ['韦世豪'], type: 'player' },
  { names: ['孙兴慜'], type: 'player' },
  { names: ['哈兰德'], type: 'player' },
  { names: ['姆巴佩'], type: 'player' },
  { names: ['中超'], type: 'league' },
  { names: ['英超'], type: 'league' },
  { names: ['西甲'], type: 'league' },
  { names: ['亚冠'], type: 'league' }
];

/**
 * 基于关键词的规则兜底，保证接口在模型异常时仍返回合法结构
 * @param {string} text 评论原文
 * @param {string} reason 降级原因
 */
function spx_fallbackResult(text, reason) {
  var content = String(text || '');
  var positive = 0;
  var negative = 0;
  SPX_POSITIVE_WORDS.forEach(function (word) {
    if (content.indexOf(word) !== -1) positive += 1;
  });
  SPX_NEGATIVE_WORDS.forEach(function (word) {
    if (content.indexOf(word) !== -1) negative += 1;
  });

  var sentiment = 'neutral';
  if (positive > negative) sentiment = 'positive';
  if (negative > positive) sentiment = 'negative';

  var aspects = [];
  SPX_ASPECT_WORDS.forEach(function (item) {
    if (content.indexOf(item.word) !== -1 && aspects.indexOf(item.aspect) === -1 && aspects.length < 3) {
      aspects.push(item.aspect);
    }
  });

  var entities = [];
  SPX_ENTITIES.forEach(function (item) {
    if (entities.length >= 5) return;
    item.names.forEach(function (name) {
      if (content.indexOf(name) !== -1 && entities.length < 5) {
        entities.push({ name: name, type: item.type });
      }
    });
  });

  return {
    sentiment: sentiment,
    confidence: 0.5,
    aspects: aspects,
    entities: entities,
    summary: (content.slice(0, 24) + (content.length > 24 ? '…' : '')) || '空评论',
    need_review: true,
    degraded: true,
    degrade_reason: reason || '模型输出不合约定，已按关键词规则兜底'
  };
}

/**
 * mock 演示结果：无密钥时使用，结构与真实模型输出完全一致
 */
function spx_mockResult(text) {
  var result = spx_fallbackResult(text, '');
  result.degraded = false;
  result.degrade_reason = '';
  result.confidence = result.sentiment === 'neutral' ? 0.72 : 0.86;
  result.need_review = result.sentiment === 'neutral';
  if (!result.aspects.length) result.aspects = ['观赛体验'];
  if (!result.summary) result.summary = '评论内容较简短';
  return result;
}

module.exports = {
  spx_extractJson: spx_extractJson,
  spx_normalizeResult: spx_normalizeResult,
  spx_fallbackResult: spx_fallbackResult,
  spx_mockResult: spx_mockResult
};
