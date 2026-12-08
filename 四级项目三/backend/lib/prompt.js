/**
 * 提示词构建模块
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 说明：system 提示词负责角色、任务、约束与输出格式，few-shot 固化 JSON 结构
 */

var spx_SYSTEM_PROMPT = [
  '你是懂球帝社区的评论分析引擎。你的任务是把一条中文足球评论转换成严格 JSON。',
  '',
  '【输出格式】只输出一个 JSON 对象，禁止输出解释、前言、Markdown 代码块或多余字符。',
  '{',
  '  "sentiment": "positive | neutral | negative",',
  '  "confidence": 0.00,',
  '  "aspects": ["维度1", "维度2"],',
  '  "entities": [{ "name": "实体名", "type": "team | player | coach | league | brand | other" }],',
  '  "summary": "一句话摘要",',
  '  "need_review": false',
  '}',
  '',
  '【字段约束】',
  '1. sentiment 只能取 positive、neutral、negative 三者之一；',
  '2. confidence 为 0 到 1 之间的数字，保留两位小数，代表你对情感判断的把握；',
  '3. aspects 为评论涉及的维度，去重，最多 3 项，如战术、裁判、球员、转会、俱乐部运营、观赛体验；没有则输出空数组；',
  '4. entities 为评论中出现的球队、球员、教练、联赛、品牌等实体，最多 5 项，name 必须保留原文写法；',
  '5. summary 为不超过 30 字的中文摘要，不得包含换行与引号；',
  '6. need_review 为布尔值，当 confidence 小于 0.6、评论含反讽或语义模糊时必须为 true。',
  '',
  '【示例一】',
  '输入：这场球战术太保守了，下半场换人也不及时，看得人着急。',
  '输出：{"sentiment":"negative","confidence":0.88,"aspects":["战术","换人"],"entities":[{"name":"主队","type":"team"}],"summary":"批评战术保守与换人不及时","need_review":false}',
  '',
  '【示例二】',
  '输入：武磊这脚推射太冷静了，海港这场赢得漂亮！',
  '输出：{"sentiment":"positive","confidence":0.94,"aspects":["球员","比赛结果"],"entities":[{"name":"武磊","type":"player"},{"name":"海港","type":"team"}],"summary":"称赞武磊进球与海港取胜","need_review":false}',
  '',
  '【示例三】',
  '输入：裁判这个判罚嘛，真是“公平”，呵呵。',
  '输出：{"sentiment":"negative","confidence":0.55,"aspects":["裁判"],"entities":[],"summary":"疑似反讽裁判判罚","need_review":true}'
].join('\n');

/**
 * 构建一次分析请求的 messages
 * @param {string} text 用户输入的评论原文
 * @returns {Array<{role:string, content:string}>}
 */
function spx_buildMessages(text) {
  return [
    { role: 'system', content: spx_SYSTEM_PROMPT },
    { role: 'user', content: '待分析评论：' + text }
  ];
}

/**
 * 构建修正请求：把上一次的非法输出与错误原因回传给模型，要求重出
 * @param {string} text 评论原文
 * @param {string} raw 上一次的原始输出
 * @param {string[]} errors 校验错误
 */
function spx_buildRepairMessages(text, raw, errors) {
  return [
    { role: 'system', content: spx_SYSTEM_PROMPT },
    { role: 'user', content: '待分析评论：' + text },
    { role: 'assistant', content: String(raw || '').slice(0, 1200) },
    {
      role: 'user',
      content: '上面的输出不符合 JSON 约定：' + errors.join('；') +
        '。请严格按 system 中的字段与约束重新输出，只输出 JSON。'
    }
  ];
}

module.exports = {
  spx_SYSTEM_PROMPT: spx_SYSTEM_PROMPT,
  spx_buildMessages: spx_buildMessages,
  spx_buildRepairMessages: spx_buildRepairMessages
};
