# 懂球帝 LLM 应用 · 后端接口与模块说明

- 学号：24002120405
- 姓名：spx
- 时间：2026-12
- 技术栈：Node.js 24+ / Express 4 / mysql2 / 原生 fetch
- 服务地址：`http://127.0.0.1:8325`
- 页面入口：`http://127.0.0.1:8325/ai.html`

## 一、后端模块清单

| 序号 | 模块 | 文件 | 功能 | 输入 | 输出 / 影响 |
| --- | --- | --- | --- | --- | --- |
| 1 | 应用入口 | `server.js` | 创建 Express 应用、装配中间件、监听 8325 端口 | 环境变量 | 启动 HTTP 服务 |
| 2 | 环境配置 | `backend/.env` | 读取密钥、模型、超时、数据库配置，密钥不进浏览器 | `.env` 文件 | 进程环境变量 |
| 3 | 静态托管 | `server.js` | 托管三级项目前端页面，使前后端同源 | 请求路径 | HTML/CSS/JS/图片 |
| 4 | 目录保护 | `server.js` | 拦截 `/backend`、`node_modules`、`.env` 访问 | 请求路径 | 404 JSON |
| 5 | 跨域处理 | `server.js` | `cors()` 默认允许所有来源调用接口 | Origin | CORS 响应头 |
| 6 | 请求日志 | `server.js` | 打印方法、路径、状态码、耗时 | 每次请求 | 控制台日志 |
| 7 | AI 路由 | `routes/ai.js` | 挂载 `/api/ai` 下三个接口 | 路由请求 | JSON 响应 |
| 8 | 输入校验 | `routes/ai.js` | 评论非空、长度不超过 1000 字 | `text` | 4001 / 4002 错误码 |
| 9 | 提示词构建 | `lib/prompt.js` | system 角色约束 + 3 条 few-shot + JSON 格式约定 | 评论原文 | messages 数组 |
| 10 | 模型调用 | `routes/ai.js` | 调用兼容 OpenAI 的 `/chat/completions` | messages | 模型原始文本 |
| 11 | 超时控制 | `routes/ai.js` | AbortController 控制单次调用超时 | `LLM_TIMEOUT_MS` | 中断并进入重试 |
| 12 | 输出解析 | `lib/validate.js` | 剥离代码块、截取 JSON 对象并解析 | 模型文本 | 对象或解析错误 |
| 13 | 字段校验 | `lib/validate.js` | 枚举、类型、范围、去重、长度逐项校验 | 解析后的对象 | 合法结果或错误列表 |
| 14 | 重试机制 | `routes/ai.js` | 校验失败时携带错误原因要求重出，最多 2 次 | 错误列表 | 第二次模型输出 |
| 15 | 兜底策略 | `lib/validate.js` | 关键词规则生成合法结构并标记 `degraded` | 评论原文 | 兜底结果 |
| 16 | 演示模式 | `lib/validate.js` | 无密钥时返回结构一致的 mock 结果 | 评论原文 | `source=mock` |
| 17 | 数据持久化 | `db.js` | 写入 / 查询 `spx_ai_analysis`，失败降级内存 | 分析记录 | 记录 ID + 存储类型 |
| 18 | 统一响应 | `routes/ai.js` | 统一 `{ code, msg, data }` 结构 | 处理结果 | JSON |
| 19 | 异常处理 | `server.js` | 统一 500 响应与接口 404 | 抛出的异常 | 错误 JSON |
| 20 | 状态接口 | `routes/ai.js` | 返回 mock 状态、模型名、数据库连通性（不含密钥） | 无 | 状态对象 |

## 二、接口说明

### 1. POST /api/ai/chat

把一条球迷评论转换成结构化 JSON。

请求体：

```json
{ "text": "这场球战术太保守了，下半场换人也不及时，看得人着急。" }
```

成功响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "result": {
      "sentiment": "negative",
      "confidence": 0.86,
      "aspects": ["战术", "换人"],
      "entities": [],
      "summary": "批评战术保守与换人不及时",
      "need_review": false
    },
    "raw": "{\"sentiment\":\"negative\",...}",
    "source": "llm",
    "attempts": 1,
    "elapsedMs": 1260,
    "storage": "mysql",
    "errors": []
  }
}
```

字段约定：

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| sentiment | string | 仅 `positive` / `neutral` / `negative` |
| confidence | number | 0–1，保留两位小数 |
| aspects | string[] | 去重，最多 3 项 |
| entities | object[] | `{ name, type }`，最多 5 项，type 取 team/player/coach/league/brand/other |
| summary | string | 非空，不超过 60 字 |
| need_review | boolean | 置信度低于 0.6 时强制为 true |

`source` 取值：`llm`（模型返回）、`mock`（无密钥演示）、`fallback`（重试后仍失败，规则兜底）。

### 2. GET /api/ai/records?limit=10

返回最近分析记录，`limit` 最大 50，字段包含 `inputText`、`sentiment`、`confidence`、`aspects`、`entities`、`summary`、`needReview`、`source`、`attempts`、`elapsedMs`、`createdAt`。

### 3. GET /api/ai/status

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mock": true,
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "baseUrl": "已配置",
    "keyReady": false,
    "database": "memory",
    "databaseError": "Access denied for user 'root'@'localhost'"
  }
}
```

## 三、错误码

| code | 含义 | 处理建议 |
| --- | --- | --- |
| 0 | 成功 | — |
| 4000 | 请求体不是合法 JSON | 检查请求头与 JSON 格式 |
| 4001 | 评论为空 | 前端提示并聚焦输入框 |
| 4002 | 超过 1000 字 | 前端限制输入长度 |
| 404 | 接口或资源不存在 | 检查路径 |
| 5000 | 服务器内部错误 | 查看后端控制台 |
| 5002 | 记录读取失败 | 检查数据库连接 |

## 四、安全与合规

1. 密钥只存在于 `backend/.env`，`.env` 已在 `.gitignore` 中排除，前端不接触。
2. `server.js` 显式拦截 `/backend`、`node_modules` 与 `.env` 的静态访问。
3. 所有模型输出都经过白名单式字段校验，不直接渲染到页面，前端统一 `escapeHtml`。
4. 演示模式与兜底结果分别标记 `source=mock` / `source=fallback`，不冒充真实模型返回。
5. 请求与响应日志仅输出到本机控制台，不收集用户隐私。

## 五、测试记录

测试环境：Windows 10/11、Node.js v24.21.0、Edge 158.0.4370.61、Chrome 155.0.8059.80，服务地址 `http://127.0.0.1:8325`。

### 1. 接口测试（curl / Invoke-WebRequest）

| 序号 | 用例 | 请求 | 实际结果 | 结论 |
| --- | --- | --- | --- | --- |
| 1 | 正常输入 | `{"text":"武磊这脚推射太冷静了，海港赢得漂亮"}` | `code=0`，sentiment=positive，entities 含海港/武磊 | 通过 |
| 2 | 空输入 | `{"text":"   "}` | `{"code":4001,"msg":"评论内容不能为空"}` | 通过 |
| 3 | 超长输入 | 1001 个汉字 | `{"code":4002,"msg":"评论内容不能超过 1000 字"}` | 通过 |
| 4 | 特殊字符 | `<script>alert(1)</script> 裁判 & "引号"` | `code=0`，原文保留在 summary，前端转义渲染 | 通过 |
| 5 | 非法 JSON | `{bad json` | HTTP 400，`{"code":4000,"msg":"请求体不是合法 JSON"}` | 通过 |
| 6 | 未知接口 | `GET /api/nope` | HTTP 404，`{"code":404,...}` | 通过 |
| 7 | 目录保护 | `GET /backend/.env`、`GET /backend/server.js` | 均返回 404 | 通过 |
| 8 | 记录查询 | `GET /api/ai/records?limit=3` | `code=0`，返回最近记录数组 | 通过 |
| 9 | 请求超时 | 假模型服务不响应，`LLM_TIMEOUT_MS=2000` | 2169ms 返回 `source=fallback`、`errors=["请求超时"]`、`need_review=true` | 通过 |
| 10 | 模型不可达 | `LLM_BASE_URL=http://127.0.0.1:9/v1` | `source=fallback`、`degraded=true`、`need_review=true` | 通过 |

### 2. 浏览器测试（Edge / Chrome，CDP 驱动）

| 序号 | 用例 | 结果 |
| --- | --- | --- |
| 1 | 视口 360 / 390 / 430 / 462 宽度 | `scrollWidth == innerWidth`，均无横向溢出 |
| 2 | 特殊字符渲染 | `summary` 的 innerHTML 为 `&lt;script&gt;...`，页面未生成 script 节点，未弹出 alert |
| 3 | 连续快速发送 5 次 | 无脚本异常，按钮恢复“开始分析”，结果与历史正常更新 |
| 4 | Enter 发送 / Shift+Enter 换行 | Enter 触发分析；Shift+Enter 保留输入内容换行 |
| 5 | 网络中断（CDP 离线模拟） | 显示“无法连接后端服务，请先运行 backend 中的 npm start”，加载条关闭、按钮恢复 |
| 6 | 控制台日志 | 每次请求与响应均有 `[AI 请求]` / `[AI 响应]` 输出，失败时 `console.error` |

### 3. 安全检查

- 前端全部源码与 `git ls-files` 结果中未出现 `sk-` 开头的密钥。
- `.env` 已被 `.gitignore` 的第 2 行命中，`git ls-files` 无 `.env` 记录。
- `GET /backend/.env` 被服务端拦截为 404。

### 4. 待补证据

真实密钥尚未配置，`/api/ai/chat` 当前返回 `source=mock`。配置 `LLM_API_KEY` 并把 `AI_MOCK` 改为 0 后，需补拍终端中的“请求体 / 模型返回”截图，替换报告第六、七章占位图。
