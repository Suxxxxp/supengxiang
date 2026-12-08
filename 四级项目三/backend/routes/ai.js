/**
 * AI 接口路由：Harness Engineering 评论结构化输出
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 路径：POST /api/ai/chat、GET /api/ai/records、GET /api/ai/status
 */

var express = require('express');
var router = express.Router();
var promptLib = require('../lib/prompt');
var validateLib = require('../lib/validate');
var db = require('../db');

var spx_MAX_LENGTH = 1000;

function spx_ok(res, data, msg) {
  res.json({ code: 0, msg: msg || 'ok', data: data });
}

function spx_fail(res, code, msg, data) {
  res.json({ code: code, msg: msg, data: data === undefined ? null : data });
}

/**
 * 调用大模型 chat/completions，带超时控制
 * @param {Array} messages
 */
async function spx_callLLM(messages) {
  var controller = new AbortController();
  var timer = setTimeout(function () {
    controller.abort();
  }, Number(process.env.LLM_TIMEOUT_MS || 30000));

  try {
    console.log('===== 请求体 =====');
    console.log(JSON.stringify({
      model: process.env.LLM_MODEL,
      messages: messages,
      stream: false
    }, null, 2));

    var resp = await fetch(process.env.LLM_BASE_URL.replace(/\/$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.LLM_API_KEY
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL,
        messages: messages,
        stream: false,
        temperature: 0.2,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    });

    if (!resp.ok) {
      var text = await resp.text();
      throw new Error('模型服务返回 HTTP ' + resp.status + '：' + text.slice(0, 200));
    }

    var raw = await resp.json();
    var content = raw && raw.choices && raw.choices[0] && raw.choices[0].message
      ? raw.choices[0].message.content
      : '';
    console.log('===== 模型返回 =====');
    console.log(content);
    return content;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * POST /api/ai/chat
 * 请求：{ "text": "评论原文" }
 * 响应：{ code, msg, data: { result, raw, source, attempts, elapsedMs } }
 */
router.post('/chat', async function (req, res) {
  var started = Date.now();
  var text = String((req.body && req.body.text) || '').trim();

  if (!text) {
    return spx_fail(res, 4001, '评论内容不能为空');
  }
  if (text.length > spx_MAX_LENGTH) {
    return spx_fail(res, 4002, '评论内容不能超过 ' + spx_MAX_LENGTH + ' 字');
  }

  var mock = String(process.env.AI_MOCK || '0') === '1' || !process.env.LLM_API_KEY;
  var result = null;
  var raw = '';
  var source = 'llm';
  var attempts = 0;
  var errors = [];

  if (mock) {
    result = validateLib.spx_mockResult(text);
    source = 'mock';
    raw = JSON.stringify(result);
    console.log('===== mock 模式 =====');
    console.log('未配置 LLM_API_KEY，返回结构一致的演示数据');
  } else {
    var messages = promptLib.spx_buildMessages(text);
    for (var attempt = 1; attempt <= 2; attempt += 1) {
      attempts = attempt;
      try {
        raw = await spx_callLLM(messages);
      } catch (e) {
        errors.push(e.name === 'AbortError' ? '请求超时' : e.message);
        break;
      }

      var parsed = validateLib.spx_extractJson(raw);
      if (!parsed.ok) {
        errors.push(parsed.error);
        messages = promptLib.spx_buildRepairMessages(text, raw, [parsed.error]);
        continue;
      }

      var checked = validateLib.spx_normalizeResult(parsed.value);
      if (checked.ok) {
        result = checked.data;
        break;
      }
      errors.push('字段校验失败：' + checked.errors.join('；'));
      messages = promptLib.spx_buildRepairMessages(text, raw, checked.errors);
    }

    if (!result) {
      result = validateLib.spx_fallbackResult(text, errors.join('；') || '模型调用失败');
      source = 'fallback';
    }
  }

  var elapsedMs = Date.now() - started;
  var saved = { storage: 'none', id: null };
  try {
    saved = await db.spx_saveRecord({
      inputText: text,
      result: result,
      source: source,
      attempts: attempts || 1,
      elapsedMs: elapsedMs
    });
  } catch (e) {
    console.error('记录写入失败：', e.message);
  }

  console.log('===== 结构化结果 =====');
  console.log(JSON.stringify(result, null, 2));
  console.log('来源：' + source + '，耗时：' + elapsedMs + 'ms，存储：' + saved.storage);

  spx_ok(res, {
    result: result,
    raw: raw,
    source: source,
    attempts: attempts || 1,
    elapsedMs: elapsedMs,
    storage: saved.storage,
    errors: errors
  });
});

/**
 * GET /api/ai/records?limit=10
 */
router.get('/records', async function (req, res) {
  try {
    var list = await db.spx_listRecords(req.query.limit);
    spx_ok(res, { list: list });
  } catch (e) {
    spx_fail(res, 5002, '读取记录失败：' + e.message);
  }
});

/**
 * GET /api/ai/status —— 返回配置状态，不泄露密钥
 */
router.get('/status', async function (req, res) {
  var ping = await db.spx_pingDb();
  spx_ok(res, {
    mock: String(process.env.AI_MOCK || '0') === '1' || !process.env.LLM_API_KEY,
    model: process.env.LLM_MODEL || '',
    baseUrl: process.env.LLM_BASE_URL ? '已配置' : '未配置',
    keyReady: !!process.env.LLM_API_KEY,
    database: ping.ok ? 'mysql' : 'memory',
    databaseError: ping.error
  });
});

module.exports = router;
