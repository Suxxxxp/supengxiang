-- ==========================================================
-- 懂球帝 LLM 应用数据库脚本
-- 学号：24002120405  姓名：spx  时间：2026-12
-- 数据库：MySQL 8.0 / utf8mb4
-- 说明：仅新增 AI 分析记录表，不改动三级项目已有数据表
-- 执行：mysql -u root -p < database/llm_schema.sql
-- ==========================================================

CREATE DATABASE IF NOT EXISTS dqd
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dqd;

DROP TABLE IF EXISTS spx_ai_analysis;

CREATE TABLE spx_ai_analysis (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  input_text   VARCHAR(1000) NOT NULL COMMENT '用户输入的评论原文',
  sentiment    ENUM('positive','neutral','negative') NOT NULL COMMENT '情感倾向',
  confidence   DECIMAL(3,2) NOT NULL COMMENT '模型置信度 0.00-1.00',
  aspects      JSON NOT NULL COMMENT '评论维度数组，最多 3 项',
  entities     JSON NOT NULL COMMENT '实体数组，最多 5 项',
  summary      VARCHAR(100) NOT NULL DEFAULT '' COMMENT '一句话摘要',
  need_review  TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否需要人工复核',
  source       VARCHAR(16) NOT NULL DEFAULT 'llm' COMMENT 'llm / mock / fallback',
  attempts     TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '调用尝试次数',
  elapsed_ms   INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '服务端耗时（毫秒）',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_created_at (created_at),
  KEY idx_sentiment (sentiment)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='AI 评论结构化分析记录';

-- ---------- 测试数据（8 条，覆盖三种情感与兜底场景） ----------
INSERT INTO spx_ai_analysis
  (input_text, sentiment, confidence, aspects, entities, summary, need_review, source, attempts, elapsed_ms)
VALUES
  ('这场球战术太保守了，下半场换人也不及时，看得人着急。', 'negative', 0.88,
   JSON_ARRAY('战术', '换人'), JSON_ARRAY(),
   '批评战术保守与换人不及时', 0, 'llm', 1, 1260),
  ('武磊这脚推射太冷静了，海港这场赢得漂亮！', 'positive', 0.94,
   JSON_ARRAY('球员', '比赛结果'),
   JSON_ARRAY(JSON_OBJECT('name', '武磊', 'type', 'player'), JSON_OBJECT('name', '海港', 'type', 'team')),
   '称赞武磊进球与海港取胜', 0, 'llm', 1, 1180),
  ('裁判这个判罚嘛，真是“公平”，呵呵。', 'negative', 0.55,
   JSON_ARRAY('裁判'), JSON_ARRAY(),
   '疑似反讽裁判判罚', 1, 'llm', 1, 1340),
  ('这票价涨得离谱，主场氛围再好也不想去了。', 'negative', 0.86,
   JSON_ARRAY('俱乐部运营', '观赛体验'), JSON_ARRAY(),
   '抱怨票价过高影响观赛意愿', 0, 'llm', 1, 1120),
  ('国安这个夏窗引援挺有针对性的，中场终于补强了。', 'positive', 0.83,
   JSON_ARRAY('转会', '战术'),
   JSON_ARRAY(JSON_OBJECT('name', '国安', 'type', 'team')),
   '认可国安引援针对性', 0, 'llm', 1, 1210),
  ('中超现在的转播画质比前几年好多了，看着舒服。', 'positive', 0.78,
   JSON_ARRAY('观赛体验'),
   JSON_ARRAY(JSON_OBJECT('name', '中超', 'type', 'league')),
   '肯定转播画质提升', 0, 'llm', 1, 1090),
  ('门将那个出击判断有问题，直接把空门送出去了。', 'negative', 0.9,
   JSON_ARRAY('球员', '战术'), JSON_ARRAY(),
   '批评门将出击失误', 0, 'llm', 1, 1150),
  ('今晚这场我看了一半就关电视了。', 'neutral', 0.58,
   JSON_ARRAY('观赛体验'), JSON_ARRAY(),
   '表达观赛体验不佳', 1, 'mock', 1, 0);
