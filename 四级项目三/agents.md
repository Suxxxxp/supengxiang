# 项目规则（agents.md）

> 懂球帝移动端网站 · 学号 24002120405 · 姓名 spx
> 本文件定义本项目的命名约定、目录约定与代码风格，所有源码与资源文件均须遵守。

---

## 1. 命名约定

所有自定义标识符一律以本人姓名拼音 `spx` 开头，保证项目内命名统一、可识别。

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 | `spx-` 前缀，小写字母 + 连字符 | `.spx-banner`、`.spx-nav-item`、`.spx-card-title` |
| CSS 变量 | `--spx-` 前缀 | `--spx-green`、`--spx-radius` |
| JS 变量 / 函数 | `spx_` 前缀，小驼峰或下划线 | `spx_renderList`、`spx_allNews` |
| JS 全局对象 | `spx_` 前缀 | `window.spx_APP` |
| 数据库表名 | `spx_` 前缀 | `spx_news`、`spx_matches`、`spx_users` |
| 数据库字段 | 小写 + 下划线 | `home_team_id`、`publish_time` |
| 接口文件 | 英文，动词或名词 | `news_list.php`、`stat.php` |
| 页面 / 资源文件 | 全英文小写 | `index.html`、`spx.css` |

禁止：拼音以外的无意义命名（如 `a1`、`box2`）、汉字文件名、汉字目录名。

---

## 2. 目录约定

```
project/
├── frontend/             前端根目录（express.static 托管）
│   ├── index.html        前台首页与页面入口（英文命名）
│   ├── css/
│   │   └── spx.css       唯一外部样式（本人姓名全拼）
│   ├── js/
│   │   ├── app.js        公共壳层与工具函数
│   │   ├── data.js       本地兜底数据
│   │   └── ai.js         AI 页面交互
│   ├── images/           图片素材（全部本地，禁止带文字截图）
│   ├── fonts/            iconfont 字体文件（本地）
│   ├── data/             路径 C 的 JSON 数据（本项目路径 A，保留备用）
│   ├── api/              后端接口（PHP）
│   └── admin/            后台管理（PHP）
├── backend/              LLM 中间层（Node.js + Express，端口 8325）
│   ├── server.js         服务入口与静态托管
│   ├── routes/ai.js      /api/ai 接口
│   ├── lib/              提示词与结构化校验
│   └── db.js             MySQL 写入 / 查询与内存降级
├── database/
│   ├── schema.sql        三级项目建库建表与初始化数据
│   └── llm_schema.sql    AI 分析记录表与测试数据
├── docs/                 项目文档与提示词记录
├── agents.md             本规则文件
└── README.md             项目概况 / 技术架构 / 运行步骤
```

要求：
- 前后端分离：前端全部资源位于 `frontend/`，Node 中间层位于 `backend/`；
- 目录与文件名全部英文；
- 图片、图标、字体全部本地，禁止任何 CDN；
- 不得提交 `node_modules`、`.env`、工具打包缓存等无关文件。

---

## 3. 代码风格

### 3.1 HTML
- 每个页面头部注释包含：`<!-- 学号：24002120405  姓名：spx  时间：YYYY-MM -->`；
- `head` 中必须设置 `<meta name="viewport" ...>`；
- 页面结构完整：页头、主体、页脚；
- 语义化标签：`header / main / section / nav / footer`。

### 3.2 CSS
- 唯一外部样式文件 `css/spx.css`，所有页面引用同一个；
- 使用 Flex / Grid 布局，避免 `float`；
- 移动端优先，容器最大宽度 480px；
- 颜色、圆角、阴影用 CSS 变量统一管理；
- 动画用 `transition` / `@keyframes`，并兼顾 `prefers-reduced-motion`。

### 3.3 JavaScript
- 原生 ES6+，禁止 Vue / React / jQuery；
- IIFE 封装，避免污染全局；
- 接口统一 `fetch` 封装，失败有兜底；
- 事件用 `addEventListener`，DOM 用 `querySelector / classList / innerHTML`；
- 登录态存 `localStorage`，请求头携带 token，401 统一跳转登录。

### 3.4 PHP
- 统一 JSON 响应：`{ "code": 0, "msg": "ok", "data": ... }`；
- PDO 预处理防注入，密码 SHA-256 存储；
- 后台 Session 鉴权，未登录跳转登录页；
- 输出 `htmlspecialchars` 防 XSS。

---

## 4. 提交约定

- 使用 Git 管理版本，提交信息前缀：`feat` / `fix` / `docs` / `refactor`；
- 禁止一次性提交全部代码，按功能粒度提交；
- 提示词记录不少于 10 条，存放在 `docs/`。
