# 懂球帝 LLM 应用 · 数据库设计说明

- 学号：24002120405
- 姓名：spx
- 时间：2026-12
- 数据库：MySQL 8.0，字符集 utf8mb4
- 脚本：`database/llm_schema.sql`

## 一、设计目标

1. 记录每次 AI 分析的业务输入、结构化输出与调用质量数据，便于复盘。
2. 只新增一张表，不影响三级项目已有的球队、比赛、资讯等数据。
3. 字段与接口返回一一对应，避免前端二次拼装。
4. 保留 `source`、`attempts`、`elapsed_ms`，用于区分真实模型、演示数据与兜底结果。

## 二、表结构：spx_ai_analysis

| 字段 | 类型 | 允许空 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| id | INT UNSIGNED | 否 | 自增 | 主键 |
| input_text | VARCHAR(1000) | 否 | — | 用户评论原文，与接口 1000 字上限一致 |
| sentiment | ENUM | 否 | — | positive / neutral / negative |
| confidence | DECIMAL(3,2) | 否 | — | 置信度，范围 0.00–1.00 |
| aspects | JSON | 否 | — | 维度数组，最多 3 项 |
| entities | JSON | 否 | — | 实体数组，元素为 `{name, type}` |
| summary | VARCHAR(100) | 否 | '' | 一句话摘要，接口限制 60 字 |
| need_review | TINYINT(1) | 否 | 0 | 是否建议人工复核 |
| source | VARCHAR(16) | 否 | 'llm' | llm / mock / fallback |
| attempts | TINYINT UNSIGNED | 否 | 1 | 模型调用尝试次数（最多 2） |
| elapsed_ms | INT UNSIGNED | 否 | 0 | 服务端处理耗时 |
| created_at | DATETIME | 否 | CURRENT_TIMESTAMP | 创建时间 |

索引：

- `PRIMARY KEY (id)`：按主键定位。
- `idx_created_at (created_at)`：最近记录倒序查询。
- `idx_sentiment (sentiment)`：按情感倾向统计。

## 三、查询与写入

写入（`db.js`）：

```sql
INSERT INTO spx_ai_analysis
  (input_text, sentiment, confidence, aspects, entities, summary,
   need_review, source, attempts, elapsed_ms)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
```

读取最近记录：

```sql
SELECT id, input_text, sentiment, confidence, aspects, entities, summary,
       need_review, source, attempts, elapsed_ms, created_at
FROM spx_ai_analysis
ORDER BY id DESC
LIMIT ?;
```

常用统计（可选）：

```sql
SELECT sentiment, COUNT(*) AS total, ROUND(AVG(confidence), 2) AS avg_confidence
FROM spx_ai_analysis
GROUP BY sentiment;
```

## 四、测试数据

脚本内置 8 条记录，覆盖：

- 负面：战术与换人批评、票价抱怨、门将失误、反讽裁判；
- 正面：球员与球队称赞、引援认可、转播画质肯定；
- 中性：观赛体验一般，置信度 0.58 且 `need_review = 1`；
- 来源：7 条 `llm`、1 条 `mock`，用于演示筛选。

## 五、降级策略

后端启动时不强制连接数据库：

1. `DB_HOST` 未配置或 `mysql2` 未安装时，直接使用进程内存数组；
2. 连接或 SQL 执行失败时，记录错误信息并自动改用内存；
3. 内存最多保留最近 50 条，接口行为与 MySQL 模式一致；
4. `/api/ai/status` 返回 `database` 与 `databaseError`，便于定位问题。

> 当前开发机 MySQL 的 root 账号未授权无密码登录，服务自动降级为内存记录；配置正确的 `DB_USER`、`DB_PASSWORD` 并执行 `database/llm_schema.sql` 后即可切换为 MySQL。
