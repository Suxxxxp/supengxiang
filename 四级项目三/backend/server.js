/**
 * 懂球帝 LLM 应用中间层
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 职责：托管前端页面、转发大模型请求、统一响应、日志与跨域
 * 启动：cd backend && npm install && npm start   访问 http://127.0.0.1:8325/index.html
 */

var path = require('path');
var express = require('express');
var cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

var aiRouter = require('./routes/ai');

var app = express();
var spx_PORT = Number(process.env.PORT || 8325);
var spx_ROOT = path.join(__dirname, '..', 'frontend');

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

/* 请求 / 响应日志：方法、路径、状态码、耗时与请求体、响应体，便于取证 */
app.use(function (req, res, next) {
  var started = Date.now();
  var spx_json = res.json.bind(res);
  res.json = function (payload) {
    console.log('[响应体] ' + req.method + ' ' + req.originalUrl + ' ' + JSON.stringify(payload));
    return spx_json(payload);
  };
  if (req.body && Object.keys(req.body).length) {
    console.log('[请求体] ' + req.method + ' ' + req.originalUrl + ' ' + JSON.stringify(req.body));
  }
  res.on('finish', function () {
    console.log('[' + new Date().toLocaleString('zh-CN', { hour12: false }) + '] ' +
      req.method + ' ' + req.originalUrl + ' ' + res.statusCode + ' ' + (Date.now() - started) + 'ms');
  });
  next();
});

/* 静态资源：直接托管三级项目前端，但禁止访问 backend 源码与 .env */
app.use(function (req, res, next) {
  if (/^\/(backend|node_modules)(\/|$)/.test(req.path) || /\.env/.test(req.path)) {
    return res.status(404).json({ code: 404, msg: '资源不存在', data: null });
  }
  next();
});

app.use('/api/ai', aiRouter);
app.use(express.static(spx_ROOT, { dotfiles: 'ignore', extensions: ['html'] }));

app.use('/api', function (req, res) {
  res.status(404).json({ code: 404, msg: '接口不存在：' + req.method + ' ' + req.originalUrl, data: null });
});

app.use(function (err, req, res, next) {
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({ code: 4000, msg: '请求体不是合法 JSON', data: null });
  }
  console.error('服务器异常：', err);
  res.status(500).json({ code: 5000, msg: '服务器内部错误：' + err.message, data: null });
});

app.listen(spx_PORT, function () {
  console.log('=================================================');
  console.log('懂球帝 LLM 中间层已启动：http://127.0.0.1:' + spx_PORT);
  console.log('AI 分析页面：http://127.0.0.1:' + spx_PORT + '/ai.html');
  console.log('前端目录：' + spx_ROOT);
  console.log('模型：' + (process.env.LLM_MODEL || '未配置') +
    ' | 密钥：' + (process.env.LLM_API_KEY ? '已配置' : '未配置（mock 演示模式）'));
  console.log('=================================================');
});
