/**
 * 数据访问层
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 说明：优先写入 MySQL；数据库不可用时自动降级为进程内存记录，保证接口可用
 */

var spx_pool = null;
var spx_memoryRecords = [];
var spx_memoryId = 0;
var spx_dbReady = false;
var spx_lastDbError = '';

function spx_initDb() {
  if (spx_pool) return spx_pool;
  var host = process.env.DB_HOST;
  if (!host) {
    spx_lastDbError = '未配置 DB_HOST，使用内存记录';
    return null;
  }
  try {
    var mysql = require('mysql2/promise');
    spx_pool = mysql.createPool({
      host: host,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dqd',
      waitForConnections: true,
      connectionLimit: 5,
      charset: 'utf8mb4'
    });
    spx_dbReady = true;
  } catch (e) {
    spx_lastDbError = 'mysql2 未安装：' + e.message;
    spx_pool = null;
  }
  return spx_pool;
}

/**
 * 写入一条分析记录
 * @param {object} record
 */
async function spx_saveRecord(record) {
  var row = {
    input_text: record.inputText,
    sentiment: record.result.sentiment,
    confidence: record.result.confidence,
    aspects: JSON.stringify(record.result.aspects || []),
    entities: JSON.stringify(record.result.entities || []),
    summary: record.result.summary || '',
    need_review: record.result.need_review ? 1 : 0,
    source: record.source || 'llm',
    attempts: record.attempts || 1,
    elapsed_ms: record.elapsedMs || 0
  };

  var pool = spx_initDb();
  if (pool) {
    try {
      var sql = 'INSERT INTO spx_ai_analysis ' +
        '(input_text, sentiment, confidence, aspects, entities, summary, need_review, source, attempts, elapsed_ms) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
      var params = [row.input_text, row.sentiment, row.confidence, row.aspects, row.entities,
        row.summary, row.need_review, row.source, row.attempts, row.elapsed_ms];
      var result = await pool.query(sql, params);
      return { saved: true, id: result[0].insertId, storage: 'mysql' };
    } catch (e) {
      spx_lastDbError = e.message;
    }
  }

  spx_memoryId += 1;
  row.id = spx_memoryId;
  row.created_at = new Date().toISOString();
  spx_memoryRecords.unshift(row);
  if (spx_memoryRecords.length > 50) spx_memoryRecords.length = 50;
  return { saved: true, id: row.id, storage: 'memory' };
}

/**
 * 读取最近的分析记录
 * @param {number} limit
 */
async function spx_listRecords(limit) {
  limit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  var pool = spx_initDb();
  if (pool) {
    try {
      var sql = 'SELECT id, input_text, sentiment, confidence, aspects, entities, summary, ' +
        'need_review, source, attempts, elapsed_ms, created_at ' +
        'FROM spx_ai_analysis ORDER BY id DESC LIMIT ?';
      var rows = await pool.query(sql, [limit]);
      return rows[0].map(spx_mapRow);
    } catch (e) {
      spx_lastDbError = e.message;
    }
  }
  return spx_memoryRecords.slice(0, limit).map(spx_mapRow);
}

function spx_mapRow(row) {
  function parseJson(value, fallback) {
    if (value == null) return fallback;
    if (typeof value === 'object') return value;
    try {
      return JSON.parse(value);
    } catch (e) {
      return fallback;
    }
  }
  return {
    id: row.id,
    inputText: row.input_text,
    sentiment: row.sentiment,
    confidence: Number(row.confidence),
    aspects: parseJson(row.aspects, []),
    entities: parseJson(row.entities, []),
    summary: row.summary,
    needReview: !!row.need_review,
    source: row.source,
    attempts: row.attempts,
    elapsedMs: row.elapsed_ms,
    createdAt: row.created_at
  };
}

function spx_dbStatus() {
  return { ready: spx_dbReady, error: spx_lastDbError };
}

/**
 * 实际探测数据库连通性，供 /api/ai/status 使用
 */
async function spx_pingDb() {
  var pool = spx_initDb();
  if (!pool) return { ok: false, error: spx_lastDbError || '未初始化连接池' };
  try {
    await pool.query('SELECT 1');
    spx_dbReady = true;
    return { ok: true, error: '' };
  } catch (e) {
    spx_dbReady = false;
    spx_lastDbError = e.message;
    return { ok: false, error: e.message };
  }
}

module.exports = {
  spx_saveRecord: spx_saveRecord,
  spx_listRecords: spx_listRecords,
  spx_dbStatus: spx_dbStatus,
  spx_pingDb: spx_pingDb
};
