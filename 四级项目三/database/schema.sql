-- ==========================================================
-- 懂球帝移动端网站 —— MySQL 数据库脚本
-- 学号：24002120405  姓名：spx  时间：2026-12
-- 使用方式：在 phpMyAdmin 中新建数据库 dqd 后导入本文件，
--           或命令行执行：mysql -uroot -p < database/schema.sql
-- ==========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `dqd` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `dqd`;

-- ---------- 用户表 ----------
DROP TABLE `spx_users`;
CREATE TABLE `spx_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(32) NOT NULL COMMENT '登录名',
  `password` CHAR(64) NOT NULL COMMENT 'SHA-256 密码摘要',
  `nickname` VARCHAR(32) NOT NULL DEFAULT '',
  `avatar` VARCHAR(255) NOT NULL DEFAULT 'images/头像.jpg',
  `level` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `is_admin` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='网站用户';

-- ---------- 球队表 ----------
DROP TABLE `spx_teams`;
CREATE TABLE `spx_teams` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `en_name` VARCHAR(80) NOT NULL DEFAULT '',
  `logo` VARCHAR(255) NOT NULL DEFAULT '',
  `league` VARCHAR(20) NOT NULL DEFAULT '中超',
  `city` VARCHAR(30) NOT NULL DEFAULT '',
  `coach` VARCHAR(50) NOT NULL DEFAULT '',
  `stadium` VARCHAR(80) NOT NULL DEFAULT '',
  `founded` VARCHAR(10) NOT NULL DEFAULT '',
  `intro` TEXT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='球队';

-- ---------- 比赛表 ----------
DROP TABLE `spx_matches`;
CREATE TABLE `spx_matches` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `league` VARCHAR(20) NOT NULL,
  `round` VARCHAR(20) NOT NULL,
  `home_team_id` INT UNSIGNED NOT NULL,
  `away_team_id` INT UNSIGNED NOT NULL,
  `home_score` TINYINT UNSIGNED DEFAULT NULL,
  `away_score` TINYINT UNSIGNED DEFAULT NULL,
  `status` ENUM('live','finished','upcoming') NOT NULL DEFAULT 'upcoming',
  `minute` VARCHAR(10) NOT NULL DEFAULT '',
  `match_time` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_home` (`home_team_id`),
  KEY `idx_away` (`away_team_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='赛程与比分';

-- ---------- 积分榜 ----------
DROP TABLE `spx_standings`;
CREATE TABLE `spx_standings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `league` VARCHAR(20) NOT NULL,
  `season` VARCHAR(10) NOT NULL DEFAULT '2026',
  `team_id` INT UNSIGNED NOT NULL,
  `played` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `win` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `draw` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `loss` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `goals_for` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `goals_against` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `points` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_league` (`league`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分榜';

-- ---------- 射手榜 ----------
DROP TABLE `spx_scorers`;
CREATE TABLE `spx_scorers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `league` VARCHAR(20) NOT NULL,
  `season` VARCHAR(10) NOT NULL DEFAULT '2026',
  `name` VARCHAR(50) NOT NULL,
  `team_id` INT UNSIGNED NOT NULL,
  `goals` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_league` (`league`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='射手榜';

-- ---------- 资讯表 ----------
DROP TABLE `spx_news`;
CREATE TABLE `spx_news` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `summary` VARCHAR(500) NOT NULL DEFAULT '',
  `cover` VARCHAR(255) NOT NULL DEFAULT '',
  `category` VARCHAR(20) NOT NULL DEFAULT '中超',
  `tags` VARCHAR(200) NOT NULL DEFAULT '',
  `content` TEXT,
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_top` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `publish_time` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_time` (`publish_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资讯';

-- ---------- 预测表 ----------
DROP TABLE `spx_predictions`;
CREATE TABLE `spx_predictions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `match_id` INT UNSIGNED NOT NULL,
  `home_score` TINYINT UNSIGNED NOT NULL,
  `away_score` TINYINT UNSIGNED NOT NULL,
  `result` VARCHAR(10) NOT NULL DEFAULT '待开奖',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_match` (`match_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='比分预测';

-- ==========================================================
-- 初始化数据
-- ==========================================================

-- 用户：admin / spx123456（管理员）、spx / spx123456（普通用户）
INSERT INTO `spx_users` (`username`, `password`, `nickname`, `avatar`, `level`, `is_admin`) VALUES
('admin', SHA2('spx123456', 256), '管理员', 'images/头像.jpg', 10, 1),
('spx',   SHA2('spx123456', 256), 'spx',   'images/头像.jpg', 8, 0);

-- 球队
INSERT INTO `spx_teams` (`id`, `name`, `en_name`, `logo`, `league`, `city`, `coach`, `stadium`, `founded`, `intro`) VALUES
(1, '上海海港', 'Shanghai Port', 'images/海港队标.jpg', '中超', '上海', '穆斯卡特', '浦东足球场', '2005', '上海海港足球俱乐部成立于2005年，主场位于浦东足球场。球队以传控配合和边路进攻见长，多次获得中超联赛冠军，是近年国内赛场最具竞争力的球队之一。'),
(2, '成都蓉城', 'Chengdu Rongcheng', 'images/成都队标.jpg', '中超', '成都', '徐正源', '凤凰山体育公园', '2018', '成都蓉城足球俱乐部成立于2018年，主场凤凰山体育公园以火爆的主场氛围闻名。球队作风硬朗、防守稳固，是中超赛场上冉冉升起的新势力。'),
(3, '利兹联', 'Leeds United', 'images/利兹联队标.jpg', '英超', '利兹', '丹尼尔·法尔克', '埃兰路球场', '1919', '利兹联足球俱乐部成立于1919年，主场埃兰路球场。球队历史上曾多次问鼎英格兰顶级联赛，以高强度的逼抢和快速反击著称。'),
(4, '曼联', 'Manchester United', 'images/曼联队标.jpg', '英超', '曼彻斯特', '滕哈赫', '老特拉福德球场', '1878', '曼彻斯特联足球俱乐部成立于1878年，主场老特拉福德被誉为“梦剧场”。球队拥有辉煌的历史，是英格兰足球最具影响力的俱乐部之一。'),
(5, '上海申花', 'Shanghai Shenhua', '', '中超', '上海', '斯卢茨基', '上海体育场', '1993', '上海申花足球俱乐部成立于1993年，是中国职业足球联赛的创始球队之一。球队底蕴深厚，拥有庞大的球迷群体。'),
(6, '阿森纳', 'Arsenal', '', '英超', '伦敦', '阿尔特塔', '酋长球场', '1886', '阿森纳足球俱乐部成立于1886年，主场酋长球场。球队以流畅的技术流打法著称，长期位居英超争冠集团。'),
(7, '武汉三镇', 'Wuhan Three Towns', '', '中超', '武汉', '佩德罗', '武汉体育中心', '2013', '武汉三镇足球俱乐部成立于2013年，主场武汉体育中心。球队曾在2022赛季夺得中超冠军，目前正为保级而战。');

-- 赛程
INSERT INTO `spx_matches` (`id`, `league`, `round`, `home_team_id`, `away_team_id`, `home_score`, `away_score`, `status`, `minute`, `match_time`) VALUES
(1, '中超', '第28轮', 1, 2, 3, 0, 'finished', '', '2026-11-30 19:35:00'),
(2, '英超', '第7轮',  3, 4, 0, 1, 'live',     '48\'', '2026-12-02 20:30:00'),
(3, '中超', '第28轮', 7, 5, 1, 3, 'finished', '', '2026-12-01 15:30:00'),
(4, '英超', '第8轮',  6, 3, NULL, NULL, 'upcoming', '', '2026-12-06 22:00:00'),
(5, '中超', '第29轮', 2, 5, NULL, NULL, 'upcoming', '', '2026-12-07 19:35:00'),
(6, '英超', '第8轮',  4, 6, NULL, NULL, 'upcoming', '', '2026-12-08 00:30:00');

-- 积分榜
INSERT INTO `spx_standings` (`league`, `season`, `team_id`, `played`, `win`, `draw`, `loss`, `goals_for`, `goals_against`, `points`) VALUES
('中超', '2026', 1, 28, 20, 5, 3, 62, 25, 65),
('中超', '2026', 2, 28, 16, 6, 6, 48, 30, 54),
('中超', '2026', 5, 28, 15, 7, 6, 45, 28, 52),
('中超', '2026', 7, 28, 10, 8, 10, 38, 37, 38),
('英超', '2026', 6, 7, 5, 1, 1, 15, 6, 16),
('英超', '2026', 4, 7, 4, 2, 1, 12, 7, 14),
('英超', '2026', 3, 7, 2, 2, 3, 8, 10, 8);

-- 射手榜
INSERT INTO `spx_scorers` (`league`, `season`, `name`, `team_id`, `goals`) VALUES
('中超', '2026', '武磊', 1, 21),
('中超', '2026', '费利佩', 2, 15),
('中超', '2026', '路易斯', 5, 13),
('中超', '2026', '古斯塔沃', 1, 11),
('英超', '2026', '萨卡', 6, 6),
('英超', '2026', '拉什福德', 4, 5),
('英超', '2026', '班福德', 3, 3);

-- 资讯
INSERT INTO `spx_news` (`id`, `title`, `summary`, `cover`, `category`, `tags`, `content`, `views`, `is_top`, `publish_time`) VALUES
(1, '三镇1-3申花保级希望渺茫，阿苏埃、路易斯破门', '中超第28轮，武汉三镇主场1-3不敌上海申花，保级形势愈发严峻。', 'images/csl-wuhan.jpg', '中超', '武汉三镇,上海申花,中超',
'北京时间12月1日15:30，中超联赛第28轮，武汉三镇坐镇主场迎战上海申花。\n上半场第18分钟，申花外援阿苏埃接队友直塞单刀破门，帮助客队取得领先。易边再战，路易斯在第63分钟头球扩大比分。\n第78分钟，三镇由小将扳回一城，但补时阶段申花再入一球，最终将比分锁定为3-1。\n此役过后，武汉三镇的保级形势愈发严峻，而上海申花则继续保留冲击亚冠资格的希望。',
18342, 1, '2026-12-01 21:40:00'),
(2, '下场天王山！成都0-3海港继续推迟夺冠，武磊破门', '中超第28轮焦点战，上海海港客场3-0击败成都蓉城，冠军悬念延续。', 'images/csl-haigang.jpg', '中超', '上海海港,成都蓉城,争冠',
'中超第28轮一场焦点大战在凤凰山体育公园打响，成都蓉城主场迎战上海海港。\n开场仅12分钟，武磊接奥斯卡直塞推射远角得手，海港客场取得梦幻开局。\n下半场第55分钟，王东升不慎自摆乌龙；第82分钟，古斯塔沃再下一城，海港3-0锁定胜局。\n本场失利后，成都蓉城的夺冠希望基本破灭，而上海海港则将冠军悬念保持到了下一轮。',
23981, 1, '2026-11-30 22:05:00'),
(3, '曼联换人调整，利马被马拉维拉换下', '英超第7轮，曼联客场挑战利兹联，下半场进行换人调整。', 'images/epl-action.jpg', '英超', '曼联,利兹联,英超',
'英超第7轮，曼联客场挑战利兹联。比赛进行到第48分钟，场上比分仍是利兹联0-1曼联。\n曼联教练组做出换人调整，利桑德罗·马丁内斯被马拉维拉换下，加强中场拦截。\n换人之后，曼联的防守站位更加紧凑，利兹联的进攻空间被进一步压缩。',
9862, 0, '2026-12-02 21:20:00'),
(4, '镜头给到看台上的弗格森爵士，老爵爷神情专注', '利兹联对阵曼联的比赛转播镜头给到看台上的弗格森爵士。', 'images/epl-crowd.jpg', '英超', '曼联,弗格森',
'利兹联与曼联的比赛进行中，转播镜头给到了看台上的弗格森爵士。\n老爵爷身穿深色大衣，神情专注地注视着球场，身旁是熟悉的曼联工作人员。\n作为曼联历史上最伟大的主教练，弗格森几乎每场关键比赛都会到现场为球队助威。',
7421, 0, '2026-12-02 21:05:00'),
(5, '中超争冠形势解读：海港掌握主动，成都仅剩理论希望', '随着第28轮战罢，中超争冠格局已经非常明朗。', 'images/预测.png', '深度', '中超,争冠,积分榜',
'中超联赛第28轮战罢，上海海港客场3-0击败成都蓉城，积分优势扩大到11分。\n在联赛仅剩两轮的情况下，海港只需再拿1分即可锁定冠军；成都蓉城则仅剩理论上的争冠可能。\n从赛程来看，海港最后两轮的对手实力相对有限，夺冠几乎没有太大悬念。',
12560, 0, '2026-11-30 23:10:00'),
(6, '懂球帝赛后评分：武磊9.2分全场最高，奥斯卡8.9分', '海港3-0击败成都的比赛中，武磊与奥斯卡分列评分前两位。', 'images/比赛.png', '评分', '评分,武磊,上海海港',
'懂球帝赛后评分出炉，上海海港客场3-0击败成都蓉城一役，武磊获得全场最高的9.2分。\n武磊本场贡献1粒进球和1次助攻，跑动距离达到11.3公里，攻防两端表现积极。\n奥斯卡以8.9分位居次席，他在中场的组织调度是海港取胜的关键。',
6634, 0, '2026-11-30 22:40:00');

-- 预测记录（spx）
INSERT INTO `spx_predictions` (`user_id`, `match_id`, `home_score`, `away_score`, `result`, `created_at`) VALUES
(2, 2, 0, 1, '命中', '2026-12-02 20:10:00'),
(2, 1, 2, 0, '未中', '2026-11-30 18:00:00');

SET FOREIGN_KEY_CHECKS = 1;
