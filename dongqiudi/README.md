# 懂球帝移动端网站

《高级网页设计I》网页元素设计项目作业
学号：24002120405　姓名：spx

一个移动端足球资讯网站，包含 9 个前台页面、PHP + MySQL 数据接口、后台管理系统与完整项目文档。

## 一、快速体验

### 方式 1：直接打开前台（无需环境）

双击 `index.html` 即可浏览全部前台页面。
前台内置 `js/data.js` 演示数据，接口不可用时会自动降级，因此页面始终有内容。

### 方式 2：完整运行（含接口与后台）

1. 安装 XAMPP 或 phpStudy，启动 **Apache** 与 **MySQL**；
2. 打开 phpMyAdmin，新建数据库 `dqd`，导入 `database/schema.sql`；
3. 如数据库账号不是 `root` 且密码为空，修改 `api/config.php` 中的 `DB_USER` / `DB_PASS`；
4. 将整个项目目录放到网站根目录（如 `D:\phpstudy_pro\WWW\dqd`）；
5. 访问：
   - 前台：`http://localhost/dqd/index.html`
   - 后台：`http://localhost/dqd/admin/login.php`

### 演示账号

| 位置 | 账号 | 密码 |
| --- | --- | --- |
| 前台 | spx | spx123456 |
| 后台 | admin | spx123456 |

> 前台在接口未启动时支持本地演示登录（任意用户名 + 6 位以上密码）。

## 二、页面清单（共 9 个）

| 序号 | 页面 | 文件 | 说明 |
| --- | --- | --- | --- |
| 1 | 首页 | `index.html` | 搜索栏、轮播、比分榜、要闻、比赛动态 |
| 2 | 比赛 | `match.html` | 按状态筛选赛程，分组展示比分 |
| 3 | 数据 | `data.html` | 中超 / 英超积分榜与射手榜切换 |
| 4 | 预测 | `predict.html` | 选择比赛、提交比分预测、排行榜 |
| 5 | 资讯列表 | `news.html` | 分类筛选 + 关键词搜索 |
| 6 | 资讯详情 | `news-detail.html` | 正文、标签、相关阅读 |
| 7 | 球队详情 | `team.html` | 球队资料、排名、近期赛程、相关资讯 |
| 8 | 个人中心 | `profile.html` | 用户信息、预测统计、功能菜单 |
| 9 | 登录注册 | `login.html` | 登录 / 注册双表单 |

## 三、目录结构

```
懂球帝/
├── index.html / match.html / data.html / predict.html
├── news.html / news-detail.html / team.html / profile.html / login.html
├── style.css                 前台统一样式
├── js/
│   ├── data.js               演示数据（接口不可用时兜底）
│   └── app.js                公共壳层、接口封装、登录状态
├── 图片素材/                  页面图片资源
├── api/                      PHP 数据接口
│   ├── config.php            数据库配置
│   ├── db.php                PDO 连接与 JSON 输出
│   ├── news_list.php         资讯列表
│   ├── news_detail.php       资讯详情
│   ├── matches.php           比赛列表
│   ├── standings.php         积分榜 / 射手榜
│   ├── team_detail.php       球队详情
│   ├── auth.php              登录 / 注册 / 退出
│   └── predictions.php       比分预测
├── admin/                    后台管理系统
│   ├── login.php / logout.php
│   ├── index.php             数据总览
│   ├── news.php              资讯增删改查
│   ├── matches.php           比赛增删改查
│   ├── users.php             用户管理
│   ├── admin.css
│   └── inc/                  公共头部、数据库、登录校验
├── database/schema.sql       建库建表与初始化数据
├── docs/项目文档.md           完整设计文档
├── docs/AI辅助开发记录.md     提示词、验证与 AI 代码修改记录
└── README.md                 部署与使用说明
```

## 四、技术说明

- 前台：HTML5 + CSS3（Flex / Grid / 媒体查询 / 过渡 / 关键帧动画）+ 原生 JavaScript（ES6：Promise、fetch、模块化 IIFE、箭头函数）
- 动效：CSS3 `transition` / `@keyframes`（卡片入场、进行中呼吸点、导航弹跳、标签下划线），预测页使用 Canvas + `requestAnimationFrame` 绘制动画胜率环形图
- 自适应：移动优先，`max-width: 480px`，并针对 360px 以下小屏单独适配，支持 `prefers-reduced-motion` 降级
- 后台：PHP 7/8（PDO 预处理、Session 登录校验）
- 数据库：MySQL 5.7+ / 8.0，字符集 utf8mb4
- 兼容：移动端优先，最大宽度 480px，桌面端居中显示
- 密码：SHA-256 摘要存储，SQL 使用 `SHA2()` 初始化

详细接口说明、数据库设计与测试记录见 [docs/项目文档.md](docs/项目文档.md)；AI 辅助开发的提示词、验证过程与代码修正见 [docs/AI辅助开发记录.md](docs/AI辅助开发记录.md)。
