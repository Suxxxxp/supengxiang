<?php
/**
 * 后台仪表盘统计接口（供 admin/index.php 图表 fetch 调用，数据真实来自数据库）
 * GET api/stat.php
 * 返回 { "code":0, "msg":"ok", "data":{ "trend":{"labels":[...],"values":[...]}, "categories":[{"name":...,"count":...}] } }
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

/* 近 7 天资讯发布量 */
$trendRows = db()->query(
    'SELECT DATE(publish_time) AS d, COUNT(*) AS c
     FROM news
     WHERE publish_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(publish_time)'
)->fetchAll();

$trendMap = array();
foreach ($trendRows as $row) {
    $trendMap[$row['d']] = (int) $row['c'];
}
$trendLabels = array();
$trendValues = array();
for ($i = 6; $i >= 0; $i--) {
    $day = date('Y-m-d', strtotime('-' . $i . ' day'));
    $trendLabels[] = date('m-d', strtotime($day));
    $trendValues[] = isset($trendMap[$day]) ? $trendMap[$day] : 0;
}

/* 资讯分类分布 */
$catRows = db()->query('SELECT category, COUNT(*) AS c FROM news GROUP BY category ORDER BY c DESC')->fetchAll();
$categories = array();
foreach ($catRows as $row) {
    $categories[] = array(
        'name'  => $row['category'],
        'count' => (int) $row['c'],
    );
}

jsonOk(array(
    'trend'      => array('labels' => $trendLabels, 'values' => $trendValues),
    'categories' => $categories,
));
