<?php
/**
 * 后台公共头部与导航
 * 学号：24002120405  姓名：spx  时间：2026-12
 * 使用：$pageTitle、$active 由具体页面定义
 */
$pageTitle = isset($pageTitle) ? $pageTitle : '后台管理';
$active = isset($active) ? $active : '';
$flash = get_flash();
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo h($pageTitle); ?> - 懂球帝后台</title>
  <link rel="stylesheet" href="admin.css">
</head>
<body>
  <header class="adm-top">
    <a class="adm-brand" href="index.php">懂球帝<span>后台管理</span></a>
    <div class="adm-user">
      <span><?php echo h(admin_user()['nickname']); ?></span>
      <a href="../index.html" target="_blank">查看前台</a>
      <a href="logout.php">退出</a>
    </div>
  </header>

  <div class="adm-layout">
    <aside class="adm-side">
      <a class="adm-nav<?php echo $active === 'index' ? ' active' : ''; ?>" href="index.php">数据总览</a>
      <a class="adm-nav<?php echo $active === 'news' ? ' active' : ''; ?>" href="news.php">资讯管理</a>
      <a class="adm-nav<?php echo $active === 'matches' ? ' active' : ''; ?>" href="matches.php">比赛管理</a>
      <a class="adm-nav<?php echo $active === 'users' ? ' active' : ''; ?>" href="users.php">用户管理</a>
    </aside>

    <main class="adm-main">
      <h1 class="adm-page-title"><?php echo h($pageTitle); ?></h1>
      <?php if ($flash !== ''): ?>
        <div class="adm-flash"><?php echo h($flash); ?></div>
      <?php endif; ?>
